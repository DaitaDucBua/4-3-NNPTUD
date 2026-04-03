const mongoose = require('mongoose');
const userModel = require('../schemas/users');
const roleModel = require('../schemas/roles');
const bcrypt = require('bcrypt');

async function createNewUser() {
    try {
        // Connect to MongoDB
        await mongoose.connect('mongodb://localhost:27017/NNPTUD-C6');
        console.log('Connected to MongoDB');

        // Get a role (USER role)
        let role = await roleModel.findOne({ name: 'USER' });
        
        if (!role) {
            // If no USER role, create one
            role = new roleModel({
                name: 'USER',
                description: 'Regular user'
            });
            await role.save();
            console.log('Created USER role:', role._id);
        }

        // Create new user
        const newUser = new userModel({
            username: 'user2',
            password: '123456',
            email: 'user2@hutech.edu.vn',
            fullName: 'User Two',
            avatarUrl: 'https://i.sstatic.net/l60Hf.png',
            status: true,
            role: role._id,
            loginCount: 0
        });

        await newUser.save();
        console.log('✅ User created successfully:');
        console.log('Username:', newUser.username);
        console.log('Email:', newUser.email);
        console.log('User ID:', newUser._id);
        console.log('Role ID:', newUser.role);

        // Disconnect
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB');
    } catch (error) {
        console.error('❌ Error creating user:', error.message);
        await mongoose.disconnect();
    }
}

createNewUser();
