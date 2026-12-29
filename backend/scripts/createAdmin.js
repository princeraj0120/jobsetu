import dotenv from 'dotenv'
import mongoose from 'mongoose'
import User from '../models/User.js'

dotenv.config()

const [, , name, email, password] = process.argv

if (!name || !email || !password) {
  console.log('Usage: node scripts/createAdmin.js "Name" email@example.com "Password123"')
  process.exit(1)
}

await mongoose.connect(process.env.MONGO_URI)

const exists = await User.findOne({ email })
if (exists) {
  console.log('A user with this email already exists.')
} else {
  await User.create({ name, email, password, role: 'admin', isEmailVerified: true })
  console.log(`Admin created: ${email}`)
}

await mongoose.disconnect()