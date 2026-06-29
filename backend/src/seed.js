import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import Item from './models/Item.js';
import Request from './models/Request.js';
import mongoose from 'mongoose';

dotenv.config();

if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET is not set. Add it to backend/.env (see .env.example).');
}

async function seed() {
  await connectDB(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/donation_system');

  await Promise.all([
    User.deleteMany({}),
    Item.deleteMany({}),
    Request.deleteMany({}),
  ]);

  const admin = await User.create({
    name: 'Admin', email: 'admin@demo.com', password: 'admin123', role: 'admin',
  });
  const donor = await User.create({
    name: 'Sita Sharma', email: 'donor@demo.com', password: 'donor123', role: 'donor',
    phone: '9800000001', address: 'Chitwan',
  });
  const receiver = await User.create({
    name: 'Ram Thapa', email: 'receiver@demo.com', password: 'receiver123', role: 'receiver',
    phone: '9800000002', address: 'Pokhara',
  });

  const items = await Item.insertMany([
    { title: 'Wooden Study Desk', description: 'Sturdy desk, minor scratches.', category: 'furniture', condition: 'good', location: 'Chitwan', donor: donor._id },
    { title: 'Winter Jackets (3)', description: 'Warm jackets, size M.', category: 'clothing', condition: 'like-new', location: 'Chitwan', donor: donor._id },
    { title: 'Old Laptop', description: 'Works, battery weak.', category: 'electronics', condition: 'fair', location: 'Chitwan', donor: donor._id },
  ]);

  await Request.create({
    item: items[0]._id, receiver: receiver._id, message: 'I need this for my studies.',
  });

  console.log('Seeded:');
  console.log('  admin@demo.com / admin123');
  console.log('  donor@demo.com / donor123');
  console.log('  receiver@demo.com / receiver123');

  await mongoose.connection.close();
}

seed();
