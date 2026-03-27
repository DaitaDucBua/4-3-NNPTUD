const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');
require('dotenv').config();

// Create email transporter using Mailtrap
const transporter = nodemailer.createTransport({
    host: "sandbox.smtp.mailtrap.io",
    port: 2525,
    auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
    },
});

// Send password email
async function sendPasswordEmail(email, username, password) {
    try {
        const info = await transporter.sendMail({
            from: 'admin@hehehe.com',
            to: email,
            subject: "Your Account Password - Please Change After Login",
            html: `
                <body style="font-family: Arial, sans-serif; background-color: #f4f4f4; padding: 20px;">
                    <div style="background-color: white; padding: 30px; border-radius: 5px; max-width: 600px; margin: 0 auto;">
                        <h2 style="color: #333;">Welcome to Our Platform</h2>
                        <p>Hello <strong>${username}</strong>,</p>
                        
                        <p>Your account has been successfully created. Here are your login credentials:</p>
                        
                        <div style="background-color: #f9f9f9; padding: 15px; border-left: 4px solid #007bff; margin: 20px 0;">
                            <p><strong>Username:</strong> ${username}</p>
                            <p><strong>Email:</strong> ${email}</p>
                            <p><strong>Password:</strong> <code style="background-color: #e9ecef; padding: 5px 10px; border-radius: 3px; font-family: monospace;">${password}</code></p>
                        </div>
                        
                        <p style="color: #d32f2f; font-weight: bold;">⚠️ IMPORTANT:</p>
                        <ul>
                            <li>Please change your password after your first login</li>
                            <li>Do not share this password with anyone</li>
                            <li>Keep this email in a safe place</li>
                        </ul>
                        
                        <p>If you have any questions, please contact our support team.</p>
                        
                        <p style="color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #ddd; padding-top: 20px;">
                            This is an automated email. Please do not reply.
                        </p>
                    </div>
                </body>
            `
        });
        
        console.log(`✓ Email sent to ${email}`);
        return true;
    } catch (error) {
        console.error(`✗ Failed to send email to ${email}:`, error.message);
        return false;
    }
}

// Main function
async function sendAllEmails() {
    try {
        // Read passwords file
        const passwordFile = path.join(__dirname, '../imported_passwords.json');
        
        if (!fs.existsSync(passwordFile)) {
            console.error('✗ imported_passwords.json not found!');
            console.error('Please run: node scripts/importUsersToFile.js first');
            process.exit(1);
        }

        const fileContent = fs.readFileSync(passwordFile, 'utf-8');
        const users = JSON.parse(fileContent);

        console.log(`\nStarting to send ${users.length} emails...\n`);

        let successCount = 0;
        let failCount = 0;

        // Send email to each user
        for (let i = 0; i < users.length; i++) {
            const user = users[i];
            const sent = await sendPasswordEmail(user.email, user.username, user.password);
            
            if (sent) {
                successCount++;
            } else {
                failCount++;
            }

            // Add delay between emails to avoid rate limiting
            if (i < users.length - 1) {
                await new Promise(resolve => setTimeout(resolve, 5000)); // 5 giây
            }
        }

        console.log(`\n=${"=".repeat(50)}=`);
        console.log(`✓ Email sending completed!`);
        console.log(`  - Successfully sent: ${successCount}`);
        console.log(`  - Failed: ${failCount}`);
        console.log(`=${"=".repeat(50)}=\n`);

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

// Run
console.log('\n📧 Email Password Sender\n');
sendAllEmails();
