require("dotenv").config();
const mongoose = require("mongoose");
const Food = require("./src/models/Food");

async function check() {
  try {
    await mongoose.connect(process.env.Mongo_URI);
    console.log("Connected to DB");
    const foods = await Food.find({});
    console.log(JSON.stringify(foods, null, 2));
    process.exit(0);
  } catch (error) {
    console.log("Error finding DB:", error.message);
    process.exit(1);
  }
}
check();
