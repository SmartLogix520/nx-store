import mongoose from 'mongoose';
const { Schema } = mongoose;
const productSchema = new Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  image: { type: String, default: '' },
  durations: [{ label: String, price: Number }],
  active: { type: Boolean, default: true }
}, { timestamps: true });
const orderSchema = new Schema({
  name: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  email: String, note: String,
  productId: String, product: String, duration: String, price: Number,
  payment: String,
  status: { type: String, enum: ['new', 'paid', 'delivered', 'cancelled'], default: 'new' }
}, { timestamps: true });
const reviewSchema = new Schema({
  name: { type: String, required: true, trim: true },
  rating: { type: Number, min: 1, max: 5, default: 5 },
  text: { type: String, required: true },
  approved: { type: Boolean, default: false }
}, { timestamps: true });
const messageSchema = new Schema({
  name: String, email: String, phone: String,
  message: { type: String, required: true },
  read: { type: Boolean, default: false }
}, { timestamps: true });
const m = (n, s) => mongoose.models[n] || mongoose.model(n, s);
export const Product = m('Product', productSchema);
export const Order = m('Order', orderSchema);
export const Review = m('Review', reviewSchema);
export const Message = m('Message', messageSchema);
