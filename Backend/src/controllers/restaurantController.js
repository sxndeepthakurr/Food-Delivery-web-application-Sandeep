const Restaurant = require("../models/Restaurant");
const Food = require("../models/Food");

// Helper to calculate distance in km using Haversine formula
const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Radius of the earth in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return parseFloat((R * c).toFixed(2));
};

// Get all restaurants
const getRestaurants = async (req, res) => {
    try {
        const { lat, lng, maxDistance, cuisine, sortBy } = req.query;
        let query = {};

        if (cuisine) {
            query.cuisine = { $in: [cuisine] };
        }

        let restaurants = await Restaurant.find(query);

        if (lat && lng) {
            const userLat = parseFloat(lat);
            const userLng = parseFloat(lng);

            restaurants = restaurants.map(r => {
                const rObj = r.toObject();
                if (rObj.coordinates && rObj.coordinates.lat && rObj.coordinates.lng) {
                    rObj.distance = calculateDistance(userLat, userLng, rObj.coordinates.lat, rObj.coordinates.lng);
                }
                return rObj;
            });

            // Filter by maxDistance if specified
            if (maxDistance) {
                const maxD = parseFloat(maxDistance);
                restaurants = restaurants.filter(r => r.distance <= maxD);
            }
        } else if (maxDistance) {
            // Fallback to static distance
            query.distance = { $lte: parseFloat(maxDistance) };
            restaurants = await Restaurant.find(query);
        }

        // Sorting options
        if (sortBy === "rating") {
            restaurants.sort((a, b) => b.rating - a.rating);
        } else if (sortBy === "distance" || sortBy === "proximity") {
            restaurants.sort((a, b) => a.distance - b.distance);
        } else if (sortBy === "deliveryTime") {
            restaurants.sort((a, b) => a.deliveryTime - b.deliveryTime);
        }

        return res.status(200).json({
            success: true,
            data: restaurants
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Error fetching restaurants",
            error: error.message
        });
    }
};

// Get a single restaurant by ID and populate its menu items (foods)
const getRestaurantById = async (req, res) => {
    try {
        const { id } = req.params;
        const restaurant = await Restaurant.findById(id);

        if (!restaurant) {
            return res.status(404).json({
                success: false,
                message: "Restaurant not found"
            });
        }

        // Find foods associated with this restaurant
        const menu = await Food.find({ restaurant: id });

        return res.status(200).json({
            success: true,
            data: {
                restaurant,
                menu
            }
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Error fetching restaurant details",
            error: error.message
        });
    }
};

// Add a restaurant (Admin)
const addRestaurant = async (req, res) => {
    try {
        const { name, image, cuisine, deliveryTime, distance, address, coordinates } = req.body;

        const newRestaurant = new Restaurant({
            name,
            image,
            cuisine: Array.isArray(cuisine) ? cuisine : cuisine.split(",").map(c => c.trim()),
            deliveryTime: Number(deliveryTime),
            distance: Number(distance),
            address,
            coordinates
        });

        await newRestaurant.save();

        return res.status(201).json({
            success: true,
            message: "Restaurant added successfully",
            data: newRestaurant
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Error adding restaurant",
            error: error.message
        });
    }
};

// Update a restaurant (Admin)
const updateRestaurant = async (req, res) => {
    try {
        const { id } = req.params;
        const updatedData = req.body;

        if (updatedData.cuisine && !Array.isArray(updatedData.cuisine)) {
            updatedData.cuisine = updatedData.cuisine.split(",").map(c => c.trim());
        }

        const restaurant = await Restaurant.findByIdAndUpdate(id, updatedData, { new: true });

        if (!restaurant) {
            return res.status(404).json({
                success: false,
                message: "Restaurant not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Restaurant updated successfully",
            data: restaurant
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Error updating restaurant",
            error: error.message
        });
    }
};

// Delete a restaurant (Admin)
const deleteRestaurant = async (req, res) => {
    try {
        const { id } = req.params;
        const restaurant = await Restaurant.findByIdAndDelete(id);

        if (!restaurant) {
            return res.status(404).json({
                success: false,
                message: "Restaurant not found"
            });
        }

        // Dissociate foods or keep them, but let's set restaurant field in food to null or delete them
        await Food.updateMany({ restaurant: id }, { $unset: { restaurant: "" } });

        return res.status(200).json({
            success: true,
            message: "Restaurant deleted successfully"
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Error deleting restaurant",
            error: error.message
        });
    }
};

module.exports = {
    getRestaurants,
    getRestaurantById,
    addRestaurant,
    updateRestaurant,
    deleteRestaurant
};
