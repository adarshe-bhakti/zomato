const Food = require('../models/Food');

// Get All Food Items
exports.getAllFoods = async (req, res) => {
    try {
        const foods = await Food.find({ isAvailable: true });
        res.json(foods);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server Error' });
    }
};

// Create Food Item
exports.createFood = async (req, res) => {
    try {
        const { name, description, price, image, category } = req.body;
        const newFood = new Food({
            name,
            description,
            price,
            image,
            category
        });
        const savedFood = await newFood.save();
        res.json(savedFood);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server Error' });
    }
};
