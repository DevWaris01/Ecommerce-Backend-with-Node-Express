const mongoose = require('mongoose')
const ConnectDB = require('../Config/db')

jest.mock('mongoose', () => ({
  connect: jest.fn()
}))

describe('ConnectDB', () => {
  const originalEnv = process.env

  beforeEach(() => {
    jest.resetModules()
    process.env = { ...originalEnv, DATABASE_URI: 'mongodb://test' }
    jest.spyOn(console, 'log').mockImplementation(() => {})
    jest.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    process.env = originalEnv
    jest.restoreAllMocks()
  })

  test('logs "Database is up." when connection succeeds', async () => {
    mongoose.connect.mockResolvedValue({ /* mock connection object */ })
    await ConnectDB()
    expect(console.log).toHaveBeenCalledWith('Database is up.')
    expect(console.error).not.toHaveBeenCalled()
  })

  test('logs "Database is not connected." when connect resolves to null', async () => {
    mongoose.connect.mockResolvedValue(null)
    await ConnectDB()
    expect(console.log).toHaveBeenCalledWith('Database is not connected.')
    expect(console.error).not.toHaveBeenCalled()
  })

  test('logs error when connection throws', async () => {
    const err = new Error('connection failed')
    mongoose.connect.mockRejectedValue(err)
    await ConnectDB()
    expect(console.error).toHaveBeenCalledWith(
      'Database connection failed:',
      err
    )
    expect(console.log).not.toHaveBeenCalled()
  })
})