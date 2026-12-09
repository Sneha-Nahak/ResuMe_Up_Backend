const mongoose = require("mongoose");

const positiveIntegerOrDefault = (value, fallback) => {
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : fallback;
};

const DB_OPERATION_TIMEOUT_MS = positiveIntegerOrDefault(
  process.env.DB_OPERATION_TIMEOUT_MS,
  5000
);
const DB_CONNECT_TIMEOUT_MS = positiveIntegerOrDefault(
  process.env.DB_CONNECT_TIMEOUT_MS,
  5000
);
const DB_SERVER_SELECTION_TIMEOUT_MS = positiveIntegerOrDefault(
  process.env.DB_SERVER_SELECTION_TIMEOUT_MS,
  5000
);

const connectToDB = async () => {
  mongoose.set("bufferTimeoutMS", DB_OPERATION_TIMEOUT_MS);

  try {
    await mongoose.connect(process.env.MONGO_URI, {
      connectTimeoutMS: DB_CONNECT_TIMEOUT_MS,
      serverSelectionTimeoutMS: DB_SERVER_SELECTION_TIMEOUT_MS,
      socketTimeoutMS: 10000,
    });
    console.log("MongoDB connected successfully...");
  } catch (error) {
    console.log("MongoDB connection failed", error.message);
    process.exit(1);
  }
};

module.exports = { connectToDB, DB_OPERATION_TIMEOUT_MS };
