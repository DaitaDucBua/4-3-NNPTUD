const fs = require('fs');
const path = require('path');
const csv = require('csv-parse/sync');

// Generate random 16-character password
function generatePassword() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    let password = '';
    for (let i = 0; i < 16; i++) {
        password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
}

// Main import function
async function importUsers() {
    try {
        // Read CSV file
        const filePath = path.join(__dirname, '../users_import_data.csv');
        const fileContent = fs.readFileSync(filePath, 'utf-8');
        const records = csv.parse(fileContent, {
            columns: true,
            skip_empty_lines: true
        });
        console.log(`Found ${records.length} users to import`);

        const passwords = [];

        // Generate password for each user
        for (const record of records) {
            try {
                const username = record.username.trim();
                const email = record.email.trim();
                const password = generatePassword();

                console.log(`✓ Generated password for: ${username} (${email})`);

                // Store password info
                passwords.push({
                    username: username,
                    email: email,
                    password: password
                });
            } catch (error) {
                console.error(`✗ Failed to process user ${record.username}:`, error.message);
            }
        }

        // Save passwords to file
        const passwordFile = path.join(__dirname, '../imported_passwords.json');
        fs.writeFileSync(passwordFile, JSON.stringify(passwords, null, 2));
        console.log(`\n✓ Password file saved to: ${passwordFile}`);
        console.log(`✓ Total users: ${passwords.length}`);

        // Also save as CSV for easier viewing
        const csvFile = path.join(__dirname, '../imported_passwords.csv');
        let csvContent = 'Username,Email,Password\n';
        passwords.forEach(p => {
            csvContent += `${p.username},${p.email},${p.password}\n`;
        });
        fs.writeFileSync(csvFile, csvContent);
        console.log(`✓ CSV file saved to: ${csvFile}`);

        console.log('\n✓ Import completed successfully');
        process.exit(0);
    } catch (error) {
        console.error('Import failed:', error);
        process.exit(1);
    }
}

// Run import
importUsers();
