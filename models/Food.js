const mongoose = require('mongoose');

// Food Item Schema
const foodSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    image: {
        type: String, // URL to image
        required: true
    },
    category: {
        type: String,
        required: true // e.g., 'Pizza', 'Burger', 'Sushi'
    },
    rating: {
        type: Number,
        default: 0
    },
    isAvailable: {
        type: Boolean,
        default: true
    }
});

module.exports = mongoose.model('Food', foodSchema);
