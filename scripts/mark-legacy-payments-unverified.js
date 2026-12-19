require("dotenv").config();
const mongoose = require("mongoose");
const orderModel = require("../models/oderModel");

async function migrateLegacyPayments() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is missing from the project .env file");
  }

  await mongoose.connect(process.env.MONGO_URI);

  const result = await orderModel.updateMany(
    {
      "payment.method": "online",
      "payment.status": "paid",
    },
    {
      $set: { "payment.status": "unverified" },
    }
  );

  console.log(`Matched ${result.matchedCount} legacy order(s).`);
  console.log(`Marked ${result.modifiedCount} payment(s) as unverified.`);
}

migrateLegacyPayments()
  .catch((error) => {
    console.error("Legacy payment migration failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  });
