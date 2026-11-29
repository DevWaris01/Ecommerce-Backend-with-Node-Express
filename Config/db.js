const mongoose = require('mongoose')
const dotenv = require('dotenv').config()

const ConnectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.DATABASE_URI)
    if (!conn) {
      console.log('Database is not connected.')
    } else {
      console.log('Database is up.')
    }
  } catch (error) {
    console.error('Database connection error:', error)
    process.exit(1)
  }
}

module.exports = ConnectDB