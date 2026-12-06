import mongoose from 'mongoose';

const globalCache = globalThis.__mongooseCache || { conn: null, promise: null };
globalThis.__mongooseCache = globalCache;

/**
 * Connect to MongoDB using a cached promise safe for both persistent servers
 * and Vercel serverless functions.
 */
const connectDB = async ({ exitOnFailure = false } = {}) => {
  if (globalCache.conn && mongoose.connection.readyState === 1) {
    return globalCache.conn;
  }

  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    const err = new Error('MONGO_URI is not defined in environment variables');
    if (exitOnFailure) {
      console.error(`MongoDB connection error: ${err.message}`);
      process.exit(1);
    }
    throw err;
  }

  if (!globalCache.promise) {
    globalCache.promise = mongoose
      .connect(mongoUri, {
        serverSelectionTimeoutMS: 10000,
      })
      .then((mongooseInstance) => {
        console.log(`MongoDB Connected: ${mongooseInstance.connection.host}`);
        return mongooseInstance;
      })
      .catch((error) => {
        globalCache.promise = null;
        throw error;
      });
  }

  try {
    globalCache.conn = await globalCache.promise;
    return globalCache.conn;
  } catch (error) {
    if (exitOnFailure) {
      console.error(`MongoDB connection error: ${error.message}`);
      process.exit(1);
    }
    throw error;
  }
};

export default connectDB;
