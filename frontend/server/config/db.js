const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const College = require('../models/College');
const { generateCompleteDataset } = require('../utils/seed');

let mongod = null;

const connectDB = async () => {
  try {
    let dbUri = process.env.MONGODB_URI;

    if (!dbUri) {
      console.log('No MONGODB_URI found in environment. Starting MongoMemoryServer for local development...');
      mongod = await MongoMemoryServer.create();
      dbUri = mongod.getUri();
      console.log(`MongoMemoryServer started at: ${dbUri}`);
    }

    console.log(`Connecting to MongoDB...`);
    const conn = await mongoose.connect(dbUri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);

    // Proactively seed if empty (crucial for in-memory DB or fresh database)
    const collegeCount = await College.countDocuments();
    if (collegeCount === 0) {
      console.log('College collection is empty. Seeding 75 realistic college records...');
      const dataset = generateCompleteDataset();
      await College.insertMany(dataset);
      console.log('Seeding completed successfully!');
    } else {
      console.log(`Database already has ${collegeCount} colleges. Skipping auto-seed.`);
    }
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

const disconnectDB = async () => {
  try {
    await mongoose.disconnect();
    if (mongod) {
      await mongod.stop();
      console.log('MongoMemoryServer stopped.');
    }
  } catch (error) {
    console.error(`Error disconnecting database: ${error.message}`);
  }
};

module.exports = { connectDB, disconnectDB };
