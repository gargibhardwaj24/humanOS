const mongoose = require("mongoose");
require("dotenv").config();
const Intent = require("./models/Intent");
const ActionSystem = require("./models/ActionSystem");
const DailyTask = require("./models/DailyTask");
const BehaviorLog = require("./models/BehaviorLog");

async function clearGoals() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB.");

    const r1 = await Intent.deleteMany({});
    const r2 = await ActionSystem.deleteMany({});
    const r3 = await DailyTask.deleteMany({});
    const r4 = await BehaviorLog.deleteMany({});

    console.log("Deleted:", r1.deletedCount, "intents,", r2.deletedCount, "systems,", r3.deletedCount, "tasks,", r4.deletedCount, "behavior logs");
  } catch (error) {
    console.error("Error:", error);
  } finally {
    await mongoose.disconnect();
    console.log("Done.");
    process.exit(0);
  }
}

clearGoals();
