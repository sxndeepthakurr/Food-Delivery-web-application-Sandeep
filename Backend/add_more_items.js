require("dotenv").config();
const mongoose = require("mongoose");
const Food = require("./src/models/Food");

async function updateDB() {
  try {
    await mongoose.connect(process.env.Mongo_URI);
    console.log("Connected to DB, updating images and items...");
    
    // Update Samosa image
    await Food.updateMany({ name: /samosa/i }, { $set: { image: "/images/samosa.png" } });

    // Insert new item Pasta
    const pastaExists = await Food.findOne({ name: "Pasta" });
    if (!pastaExists) {
        await new Food({
            name: "Pasta",
            description: "Creamy Tomato Penne Pasta",
            price: 150,
            image: "/images/pasta.png",
            category: "Italian",
            isAvailable: true
        }).save();
        console.log("Pasta added successfully");
    }

    console.log("Database updated successfully");
    process.exit(0);
  } catch (error) {
    console.log("Error updating DB:", error.message);
    process.exit(1);
  }
}
updateDB();
