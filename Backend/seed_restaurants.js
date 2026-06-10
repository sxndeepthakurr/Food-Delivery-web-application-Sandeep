require("dotenv").config();
const mongoose = require("mongoose");
const Restaurant = require("./src/models/Restaurant");
const Food = require("./src/models/Food");

const mockRestaurants = [
    {
        name: "La Bella Italia",
        image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=500&auto=format&fit=crop&q=60",
        cuisine: ["Italian", "Pizza", "Pasta"],
        rating: 4.6,
        deliveryTime: 25,
        distance: 1.5,
        address: "Block C, Connaught Place, New Delhi",
        coordinates: { lat: 28.6304, lng: 77.2177 },
        isWorking: true
    },
    {
        name: "Spice Symphony",
        image: "https://images.unsplash.com/photo-1585938338392-50a59970d8ee?w=500&auto=format&fit=crop&q=60",
        cuisine: ["Indian", "Snacks", "Street Food"],
        rating: 4.4,
        deliveryTime: 30,
        distance: 2.8,
        address: "Market Road, Karol Bagh, New Delhi",
        coordinates: { lat: 28.6448, lng: 77.1873 },
        isWorking: true
    },
    {
        name: "Dragon Wok",
        image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=500&auto=format&fit=crop&q=60",
        cuisine: ["Chinese", "Asian", "Momos"],
        rating: 4.2,
        deliveryTime: 35,
        distance: 4.2,
        address: "Defense Colony Market, New Delhi",
        coordinates: { lat: 28.5726, lng: 77.2238 },
        isWorking: true
    },
    {
        name: "Burger Bistro",
        image: "https://images.unsplash.com/photo-1550547660-d9450f859349?w=500&auto=format&fit=crop&q=60",
        cuisine: ["Fast Food", "Burgers", "American"],
        rating: 4.8,
        deliveryTime: 15,
        distance: 0.9,
        address: "Rajouri Garden, West Delhi, New Delhi",
        coordinates: { lat: 28.6415, lng: 77.1235 },
        isWorking: true
    }
];

async function seed() {
    try {
        await mongoose.connect(process.env.Mongo_URI);
        console.log("Connected to DB for seeding restaurants...");

        // Clear existing restaurants
        await Restaurant.deleteMany({});
        console.log("Deleted old restaurants");

        // Insert new restaurants
        const createdRestaurants = await Restaurant.insertMany(mockRestaurants);
        console.log("Inserted mock restaurants successfully!");

        // Map restaurant names to created objects
        const restaurantMap = {};
        createdRestaurants.forEach(r => {
            restaurantMap[r.name] = r._id;
        });

        // Update existing food items to point to correct restaurants
        // Pizza and Pasta to La Bella Italia
        const bellaId = restaurantMap["La Bella Italia"];
        await Food.updateMany({ category: /italian/i }, { $set: { restaurant: bellaId } });
        await Food.updateMany({ name: /pizza/i }, { $set: { restaurant: bellaId } });
        await Food.updateMany({ name: /pasta/i }, { $set: { restaurant: bellaId } });

        // Samosa and Sandwich to Spice Symphony
        const spiceId = restaurantMap["Spice Symphony"];
        await Food.updateMany({ name: /samosa/i }, { $set: { restaurant: spiceId } });
        await Food.updateMany({ name: /sandwich/i }, { $set: { restaurant: spiceId } });

        // Momos to Dragon Wok
        const dragonId = restaurantMap["Dragon Wok"];
        await Food.updateMany({ name: /momos/i }, { $set: { restaurant: dragonId } });

        // Burger to Burger Bistro
        const burgerId = restaurantMap["Burger Bistro"];
        await Food.updateMany({ name: /burger/i }, { $set: { restaurant: burgerId } });

        // Any leftover foods (if any) get assigned to a default restaurant
        await Food.updateMany({ restaurant: { $exists: false } }, { $set: { restaurant: burgerId } });
        await Food.updateMany({ restaurant: null }, { $set: { restaurant: burgerId } });

        console.log("Associated all foods with their respective restaurants.");
        process.exit(0);
    } catch (error) {
        console.log("Error seeding restaurants:", error.message);
        process.exit(1);
    }
}

seed();
