const mongoose = require("mongoose");
require("dotenv").config();

const DB_HOST = process.env.DB_HOST || "mongodb://127.0.0.1:27017/db-contacts";

const connectDB = async () => {
  return mongoose.connect(DB_HOST);
};

module.exports = connectDB;
