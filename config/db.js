const mongoose = require('mongoose');

// function mongodb database connection
const connectDb = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${mongoose.connection.host}`);
  } catch (error) {
    console.log('DATABASE ERROR', error);   
  }
};
module.exports = connectDb;