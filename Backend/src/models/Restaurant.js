const mongoose = require("mongoose");

const RestaurantSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    image: {
        type: String,
        required: true
    },
    cuisine: [{
        type: String,
        required: true
    }],
    rating: {
        type: Number,
        default: 4.0
    },
    deliveryTime: {
        type: Number, // in minutes
        required: true
    },
    distance: {
        type: Number, // in km
        required: true
    },
    address: {
        type: String,
        required: true
    },
    coordinates: {
        lat: { type: Number, required: true },
        lng: { type: Number, required: true }
    },
    isWorking: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model("Restaurant", RestaurantSchema);
