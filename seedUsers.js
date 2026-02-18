const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
require('dotenv').config();

const seedUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/zomato_clone');
        console.log('MongoDB Connected');

        // Clear existing users with these emails
        await User.deleteMany({ email: { $in: ['user@test.com', 'admin@test.com'] } });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('password123', salt);

        const users = [
            {
                name: 'Test User',
                email: 'user@test.com',
                password: hashedPassword,
                address: '123 Test St',
                role: 'user'
            },
            {
                name: 'Admin User',
                email: 'admin@test.com',
                password: hashedPassword,
                address: '456 Admin Ave',
                role: 'admin'
            }
        ];

        await User.insertMany(users);
        console.log('Users Seeded Successfully!');
        console.log('-----------------------------------');
        console.log('User Email: user@test.com');
        console.log('User Password: password123');
        console.log('-----------------------------------');
        console.log('Admin Email: admin@test.com');
        console.log('Admin Password: password123');
        console.log('-----------------------------------');

        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

seedUsers();
