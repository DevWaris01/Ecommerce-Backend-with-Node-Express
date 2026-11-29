const cloudinary = require('cloudinary')
const dotenv = require('dotenv')

jest.mock('cloudinary', () => ({
  v2: {
    config: jest.fn()
  }
}))

jest.mock('dotenv', () => ({
  config: jest.fn()
}))

describe('cloudinary config', () => {
  const originalEnv = process.env

  beforeEach(() => {
    jest.resetModules()
    process.env = { ...originalEnv }
  })

  afterAll(() => {
    process.env = originalEnv
  })

  test('uses CLOUD_NAME, CLOUD_API_KEY, CLOUD_API_SECRET from env', () => {
    process.env.CLOUD_NAME = 'my-cloud'
    process.env.CLOUD_API_KEY = '12345'
    process.env.CLOUD_API_SECRET = 'secret'

    require('./../Config/cloudinary')

    expect(cloudinary.v2.config).toHaveBeenCalledWith({
      cloud_name: 'my-cloud',
      api_key: '12345',
      api_secret: 'secret'
    })
  })

  test('does not throw if env vars are missing', () => {
    delete process.env.CLOUD_NAME
    delete process.env.CLOUD_API_KEY
    delete process.env.CLOUD_API_SECRET

    expect(() => require('./../Config/cloudinary')).not.toThrow()
    expect(cloudinary.v2.config).toHaveBeenCalledWith({
      cloud_name: undefined,
      api_key: undefined,
      api_secret: undefined
    })
  })

  test('dotenv.config is called once', () => {
    require('./../Config/cloudinary')
    expect(dotenv.config).toHaveBeenCalledTimes(1)
  })
})