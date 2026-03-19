const mongoose = require("mongoose");
require("dotenv").config();
const Entry = require("./models/Entry");

async function clearData() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB.");
    
    const result = await Entry.deleteMany({});
    console.log(`Successfully deleted ${result.deletedCount} mood entries.`);

  } catch (error) {
    console.error("Error clearing data:", error);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB.");
    process.exit(0);
  }
}

clearData();
