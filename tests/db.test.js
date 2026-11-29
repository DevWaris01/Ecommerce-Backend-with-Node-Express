const mongoose = require('mongoose')
const ConnectDB = require('../Config/db')

jest.mock('mongoose', () => ({
  connect: jest.fn()
}))

describe('ConnectDB', () => {
  const originalEnv = process.env
  const originalExit = process.exit
  const originalLog = console.log
  const originalError = console.error

  beforeEach(() => {
    process.env = { ...originalEnv, DATABASE_URI: 'mongodb://test' }
    process.exit = jest.fn()
    console.log = jest.fn()
    console.error = jest.fn()
    jest.clearAllMocks()
  })

  afterAll(() => {
    process.env = originalEnv
    process.exit = originalExit
    console.log = originalLog
    console.error = originalError
  })

  test('logs success message when connection succeeds', async () => {
    mongoose.connect.mockResolvedValue({ connection: {} })
    await ConnectDB()
    expect(console.log).toHaveBeenCalledWith('Database is up.')
    expect(process.exit).not.toHaveBeenCalled()
  })

  test('logs failure message when connection returns null', async () => {
    mongoose.connect.mockResolvedValue(null)
    await ConnectDB()
    expect(console.log).toHaveBeenCalledWith('Database is not connected.')
    expect(process.exit).not.toHaveBeenCalled()
  })

  test('exits process on connection error', async () => {
    const err = new Error('connection failed')
    mongoose.connect.mockRejectedValue(err)
    await ConnectDB()
    expect(console.error).toHaveBeenCalledWith('Database connection error:', err)
    expect(process.exit).toHaveBeenCalledWith(1)
  })
})