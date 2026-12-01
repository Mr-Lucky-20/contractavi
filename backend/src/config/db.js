import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

let mongodInstance = null;

export const connectDB = async () => {
  // If already connected, return immediately
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const uri = process.env.MONGODB_URI || 'mongodb+srv://editingtution99:kLKimOFEX1MN1v0G@cluster0.fxbujjd.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';

  try {
    // Attempt connecting to the configured MongoDB URI with a generous 15-second timeout for cloud Atlas
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 15000,
      dbName: 'test',
    });
    console.log(`[DB] Connected to MongoDB Atlas at ${mongoose.connection.host}:${mongoose.connection.port} (DB: ${mongoose.connection.name})`);
  } catch (err) {
    console.warn(`[DB] Atlas connection warning: ${err.message}. Retrying or launching resilient fallback...`);
    try {
      if (!mongodInstance) {
        const { MongoMemoryServer } = await import('mongodb-memory-server');
        mongodInstance = await MongoMemoryServer.create();
      }
      const memUri = mongodInstance.getUri();
      if (mongoose.connection.readyState !== 1) {
        await mongoose.connect(memUri);
      }
      console.log(`[DB] In-Memory MongoDB running successfully at ${memUri}`);
    } catch (memErr) {
      console.error('[DB] Failed to initialize MongoMemoryServer fallback:', memErr);
      throw memErr;
    }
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
