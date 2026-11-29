const path = require('path')
const jest = require('jest-mock')

describe('cloudinary config', () => {
  let cloudinaryMock
  let originalEnv

  beforeAll(() => {
    originalEnv = { ...process.env }
  })

  afterAll(() => {
    process.env = originalEnv
  })

  beforeEach(() => {
    // Reset modules to ensure fresh require
    jest.resetModules()

    // Mock cloudinary.v2
    cloudinaryMock = {
      config: jest.fn()
    }
    jest.mock('cloudinary', () => ({
      v2: cloudinaryMock
    }))

    // Mock dotenv to avoid reading real .env
    jest.mock('dotenv', () => ({
      config: jest.fn()
    }))
  })

  test('config is called with correct environment variables', () => {
    process.env.CLOUD_NAME = 'my-cloud'
    process.env.CLOUD_API_KEY = '12345'
    process.env.CLOUD_API_SECRET = 'secret'

    require(path.resolve(__dirname, '../Config/cloudinary.js'))

    expect(cloudinaryMock.config).toHaveBeenCalledWith({
      cloud_name: 'my-cloud',
      api_key: '12345',
      api_secret: 'secret'
    })
  })

  test('config receives undefined when environment variables are missing', () => {
    delete process.env.CLOUD_NAME
    delete process.env.CLOUD_API_KEY
    delete process.env.CLOUD_API_SECRET

    require(path.resolve(__dirname, '../Config/cloudinary.js'))

    expect(cloudinaryMock.config).toHaveBeenCalledWith({
      cloud_name: undefined,
      api_key: undefined,
      api_secret: undefined
    })
  })

  test('api_secret uses CLOUD_API_SECRET, not a misspelled variable', () => {
    process.env.CLOUD_NAME = 'cloud'
    process.env.CLOUD_API_KEY = 'key'
    // Intentionally set wrong variable
    process.env.CLOUD_API_KEY_SECRET = 'wrong'
    // Correct variable is missing
    delete process.env.CLOUD_API_SECRET

    require(path.resolve(__dirname, '../Config/cloudinary.js'))

    expect(cloudinaryMock.config).toHaveBeenCalledWith({
      cloud_name: 'cloud',
      api_key: 'key',
      api_secret: undefined
    })
  })
})