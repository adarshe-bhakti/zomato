const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const jwt = require('jsonwebtoken');

// Middleware to verify token
const auth = (req, res, next) => {
    const token = req.header('Authorization');
    if (!token) return res.status(401).json({ error: 'No token, authorization denied' });

    try {
        // Bearer Token
        const decoded = jwt.verify(token.replace('Bearer ', ''), process.env.JWT_SECRET || 'secretKey');
        req.user = decoded;
        next();
    } catch (e) {
        res.status(400).json({ error: 'Token is not valid' });
    }
};

// Create Order
router.post('/', auth, orderController.createOrder);

// Get User Orders
router.get('/', auth, orderController.getUserOrders);

module.exports = router;
