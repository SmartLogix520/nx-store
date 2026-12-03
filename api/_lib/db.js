import mongoose from 'mongoose';
const cache = globalThis._mongo || (globalThis._mongo = { conn: null, promise: null });
export async function db() {
  if (cache.conn) return cache.conn;
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI manquant');
  cache.promise ||= mongoose.connect(process.env.MONGODB_URI, { bufferCommands: false });
  cache.conn = await cache.promise;
  return cache.conn;
}
export const isAdmin = (req) =>
  !!process.env.ADMIN_KEY && req.headers['x-admin-key'] === process.env.ADMIN_KEY;
