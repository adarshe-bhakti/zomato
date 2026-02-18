const express = require('express');
const router = express.Router();
const foodController = require('../controllers/foodController');

// Get All Food Items
router.get('/', foodController.getAllFoods);

// Add Food Item (Admin/Seed)
router.post('/', foodController.createFood);

module.exports = router;
