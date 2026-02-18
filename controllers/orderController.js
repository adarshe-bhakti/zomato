const Order = require('../models/Order');

// Create Order
exports.createOrder = async (req, res) => {
    try {
        const { items, totalAmount } = req.body;
        const newOrder = new Order({
            user: req.user.userId,
            items,
            totalAmount
        });
        const savedOrder = await newOrder.save();
        res.json(savedOrder);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to place order' });
    }
};

// Get User Orders
exports.getUserOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user.userId }).populate('items.food');
        res.json(orders);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server Error' });
    }
};
