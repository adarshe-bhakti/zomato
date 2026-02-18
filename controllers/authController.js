const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// Register User
exports.registerUser = async (req, res) => {
    try {
        const { name, email, password, address, role } = req.body;

        // Check if user exists
        let user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ error: 'User already exists' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        user = new User({
            name,
            email,
            password: hashedPassword,
            address,
            role: role || 'user'
        });

        await user.save();

        // Create Token
        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET || 'secretKey', { expiresIn: '1d' });

        res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email, address: user.address, role: user.role } });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server Error' });
    }
};

// Login User
exports.loginUser = async (req, res) => {
    try {
        let { email, password } = req.body;

        // Debugging: Trim inputs
        email = email.trim();
        // password = password.trim(); // Optional: decided not to trim password to allow spaces if intentional, but warn user.

        console.log('Login attempt for:', email);

        // Check user
        const user = await User.findOne({ email });
        if (!user) {
            console.log('User not found');
            // TEMPORARY: Detailed error for debugging
            // Revert to generic 'Invalid Credentials' before production
            return res.status(400).json({ error: 'User not found. Please Sign Up.' });
        }

        // Check password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            console.log('Password does not match');
            // TEMPORARY: Detailed error for debugging
            return res.status(400).json({ error: 'Incorrect Password.' });
        }

        console.log('Login successful');
        // Create Token
        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET || 'secretKey', { expiresIn: '1d' });

        res.json({ token, user: { id: user._id, name: user.name, email: user.email, address: user.address, role: user.role } });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server Error' });
    }
};
