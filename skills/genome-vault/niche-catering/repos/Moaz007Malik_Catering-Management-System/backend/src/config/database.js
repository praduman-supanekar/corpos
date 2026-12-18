import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.warn('MONGODB_URI is not set');
}

/**
 * Cached connection for serverless (Vercel) — reuses connection across warm invocations.
 */
export async function connectDB() {
  if (!MONGODB_URI) {
    throw new Error('MONGODB_URI environment variable is not defined');
  }

  mongoose.set('bufferCommands', false);

  const cache = global.mongoose;
  if (cache?.conn) {
    return cache.conn;
  }

  if (!cache) {
    global.mongoose = { conn: null, promise: null };
  }

  if (!global.mongoose.promise) {
    const opts = {
      serverSelectionTimeoutMS: 15000,
      socketTimeoutMS: 45000,
      maxPoolSize: 10,
      family: 4,
    };

    global.mongoose.promise = mongoose.connect(MONGODB_URI, opts).then((m) => {
      console.log(`MongoDB connected: ${m.connection.host}`);
      return m;
    });
  }

  try {
    global.mongoose.conn = await global.mongoose.promise;
  } catch (err) {
    global.mongoose.promise = null;
    throw err;
  }

  return global.mongoose.conn;
}
