import dotenv from 'dotenv';
dotenv.config();
import bcrypt from 'bcrypt';
import connectDB from './config/database.js';
import User from './modules/schemas/User.js';
import { encryption } from './middleware/header.validator.js';

const adminData = {
    role: 'admin',
    first_name: 'Site',
    last_name: 'Admin',
    email: 'admin@petadoption.com',
    password: 'Admin@123',
    phone_number: '7491949434',
    country_code: '+91',
    is_active: true,
    is_verified: true,
};

const createAdmin = async () => {
    await connectDB();

    const existing = await User.findOne({ email: adminData.email });
    if (existing) {
        console.log('Admin already exists:', adminData.email);
        process.exit(0);
    }

    const encryptedPassword = await encryption(adminData.password)
    const admin = await User.create({ ...adminData, password: encryptedPassword });

    console.log('Admin created successfully:', admin.email);
    process.exit(0);
};

createAdmin().catch((err) => {
    console.error('Error creating admin:', err.message);
    process.exit(1);
});
