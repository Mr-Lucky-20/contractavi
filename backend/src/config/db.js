import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

let mongodInstance = null;

export const connectDB = async () => {
  // If already connected, return immediately
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const uri = process.env.MONGODB_URI;
  const isProd = process.env.NODE_ENV === 'production';

  if (uri) {
    try {
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 15000,
        dbName: process.env.MONGODB_DB_NAME || 'test',
      });
      console.log(
        `[DB] Connected to MongoDB at ${mongoose.connection.host}:${mongoose.connection.port} (DB: ${mongoose.connection.name})`
      );
      return mongoose.connection;
    } catch (err) {
      if (isProd) {
        console.error('[DB] Production MongoDB connection failed:', err.message);
        throw err;
      }
      console.warn(`[DB] MongoDB connection warning: ${err.message}. Launching local in-memory fallback...`);
    }
  } else if (isProd) {
    throw new Error('MONGODB_URI environment variable is required in production.');
  } else {
    console.warn('[DB] MONGODB_URI not set. Launching local in-memory MongoDB for development...');
  }

  try {
    if (!mongodInstance) {
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      mongodInstance = await MongoMemoryServer.create();
    }
    const memUri = mongodInstance.getUri();
    if (mongoose.connection.readyState !== 1) {
      await mongoose.connect(memUri);
    }
    console.log('[DB] In-Memory MongoDB running successfully for local development.');
  } catch (memErr) {
    console.error('[DB] Failed to initialize MongoMemoryServer fallback:', memErr);
    throw memErr;
  }

  return mongoose.connection;
};

export const closeDB = async () => {
  try {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
    if (mongodInstance) {
      await mongodInstance.stop();
      mongodInstance = null;
    }
  } catch (err) {
    console.error('[DB] Error closing MongoDB connection:', err);
  }
};
