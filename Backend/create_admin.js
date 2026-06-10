require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./src/models/user");

async function seedAdmin() {
  try {
    await mongoose.connect(process.env.Mongo_URI);
    console.log("Connected to DB, checking for admin...");

    const existingAdmin = await User.findOne({ email: "admin@test.com" });
    if (existingAdmin) {
      console.log("Admin already exists (admin@test.com / admin123)");
      process.exit(0);
    }

    const hashedPassword = await bcrypt.hash("admin123", 10);

    const admin = new User({
      name: "Super Admin",
      email: "admin@test.com",
      password: hashedPassword,
      role: "admin"
    });

    await admin.save();
    console.log("SUCCESS: Admin account created!");
    console.log("Email: admin@test.com");
    console.log("Password: admin123");

    process.exit(0);
  } catch (error) {
    console.log("Error seeding admin:", error.message);
    process.exit(1);
  }
}
seedAdmin();
