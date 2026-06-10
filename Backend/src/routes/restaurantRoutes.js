const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const isAdmin = require("../middleware/isAdmin");

const {
    getRestaurants,
    getRestaurantById,
    addRestaurant,
    updateRestaurant,
    deleteRestaurant
} = require("../controllers/restaurantController");

// Public routes
router.get("/", getRestaurants);
router.get("/:id", getRestaurantById);

// Admin-only routes
router.post("/", auth, isAdmin, addRestaurant);
router.put("/:id", auth, isAdmin, updateRestaurant);
router.delete("/:id", auth, isAdmin, deleteRestaurant);

module.exports = router;
