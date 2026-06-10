require("dotenv").config();
const mongoose = require("mongoose");
const Food = require("./src/models/Food");

async function updateDB() {
  try {
    await mongoose.connect(process.env.Mongo_URI);
    console.log("Connected to DB, updating images...");
    
    await Food.updateMany({ name: /pizza/i }, { $set: { image: "/images/pizza.png" } });
    await Food.updateMany({ name: /burger/i }, { $set: { image: "/images/burger.png" } });
    await Food.updateMany({ name: /sandwich/i }, { $set: { image: "/images/sandwich.png" } });
    await Food.updateMany({ name: /momo/i }, { $set: { image: "/images/momos.png" } });

    console.log("Database updated successfully");
    process.exit(0);
  } catch (error) {
    console.log("Error updating DB:", error.message);
    process.exit(1);
  }
}
updateDB();
