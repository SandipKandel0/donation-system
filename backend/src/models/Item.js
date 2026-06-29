import mongoose from 'mongoose';

const itemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: '' },
    category: {
      type: String,
      enum: ['furniture', 'clothing', 'electronics', 'books', 'toys', 'kitchen', 'other'],
      default: 'other',
    },
    condition: {
      type: String,
      enum: ['new', 'like-new', 'good', 'fair', 'poor'],
      default: 'good',
    },
    imageUrl: { type: String, default: '' },
    location: { type: String, default: '' },
    donor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: {
      type: String,
      enum: ['available', 'reserved', 'donated'],
      default: 'available',
    },
  },
  { timestamps: true }
);

export default mongoose.model('Item', itemSchema);
