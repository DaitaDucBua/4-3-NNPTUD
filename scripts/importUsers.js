const fs = require('fs');
const path = require('path');
const csv = require('csv-parse/sync');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
require('dotenv').config();

const userModel = require('../schemas/users');
const roleModel = require('../schemas/roles');
const { sendMail } = require('../utils/senMailHandler');

// Generate random 16-character password
function generatePassword() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    let password = '';
    for (let i = 0; i < 16; i++) {
        password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
}

// Send password to user email
async function sendPasswordEmail(email, username, password) {
    try {
        const info = await require('nodemailer').createTransport({
            host: "sandbox.smtp.mailtrap.io",
            port: 2525,
            secure: false,
            auth: {
                user: process.env.MAIL_USER || "",
                pass: process.env.MAIL_PASS || "",
            },
        }).sendMail({
            from: 'admin@hehehe.com',
            to: email,
            subject: "Your Account Password",
            text: `Hello ${username},\n\nYour account has been created.\n\nUsernameame: ${username}\nPassword: ${password}\n\nPlease use these credentials to log in.`,
            html: `<p>Hello ${username},</p><p>Your account has been created.</p><p><strong>Username:</strong> ${username}</p><p><strong>Password:</strong> ${password}</p><p>Please use these credentials to log in.</p>`
        });
        console.log(`✓ Password sent to ${email}`);
    } catch (error) {
        console.error(`✗ Failed to send email to ${email}:`, error.message);
    }
}

// Main import function
async function importUsers() {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/your_db');
        console.log('Connected to MongoDB');

        // Read CSV file
        const filePath = path.join(__dirname, '../users_import_data.csv');
        const fileContent = fs.readFileSync(filePath, 'utf-8');
        const records = csv.parse(fileContent, {
            columns: true,
            skip_empty_lines: true
        });
        console.log(`Found ${records.length} users to import`);

        // Get the "user" role
        let userRole = await roleModel.findOne({ name: 'user' });
        if (!userRole) {
            console.error('✗ "user" role not found in database');
            console.log('Please create a "user" role first');
            process.exit(1);
        }

        const passwords = [];
        let successCount = 0;
        let failCount = 0;

        // Import each user
        for (const record of records) {
            try {
                const username = record.username.trim();
                const email = record.email.trim();
                const password = generatePassword();

                // Hash password
                const hashedPassword = await bcrypt.hash(password, 10);

                // Create user
                const newUser = new userModel({
                    username: username,
                    password: hashedPassword,
                    email: email,
                    fullName: username,
                    avatarUrl: 'https://i.sstatic.net/l60Hf.png',
                    status: false,
                    role: userRole._id,
                    loginCount: 0
                });

                await newUser.save();
                console.log(`✓ Created user: ${username} (${email})`);

                // Send password email
                await sendPasswordEmail(email, username, password);

                // Store password for reference
                passwords.push({
                    username: username,
                    email: email,
                    password: password
                });

                successCount++;
            } catch (error) {
                console.error(`✗ Failed to create user ${record.username}:`, error.message);
                failCount++;
            }
        }

        // Save passwords to file for backup
        const passwordFile = path.join(__dirname, '../imported_passwords.json');
        fs.writeFileSync(passwordFile, JSON.stringify(passwords, null, 2));
        console.log(`\nPassword backup saved to: ${passwordFile}`);

        console.log(`\n✓ Import completed: ${successCount} successful, ${failCount} failed`);
        process.exit(0);
    } catch (error) {
        console.error('Import failed:', error);
        process.exit(1);
    } finally {
        await mongoose.connection.close();
    }
}

// Run import
importUsers();
