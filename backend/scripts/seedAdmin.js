require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../src/models/User');

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, { dbName: process.env.DB_NAME || 'bettertrello' });
    console.log('Connected to MongoDB');

    const existingAdmin = await User.findOne({ email: 'admin@bettertrello.com' });
    if (existingAdmin) {
      // Update existing admin to have emailVerified = true
      if (!existingAdmin.emailVerified) {
        existingAdmin.emailVerified = true;
        await existingAdmin.save();
        console.log('Admin user updated with emailVerified = true');
      } else {
        console.log('Admin user already exists');
      }
      process.exit(0);
    }

    const hashedPassword = await bcrypt.hash('admin123', 10);
    const admin = await User.create({
      name: 'Admin',
      email: 'admin@bettertrello.com',
      password: hashedPassword,
      role: 'admin',
      emailVerified: true,
    });

    console.log('Admin user created:', admin.email);
    console.log('Password: admin123');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

seedAdmin();
