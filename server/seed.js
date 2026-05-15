require('dotenv').config();
const bcrypt = require('bcryptjs');
const { connectDB, getDB, closeDB } = require('./config/db');

async function seed() {
    console.log('🌱 Seeding database...');
    await connectDB();
    const db = getDB();
    
    await db.collection('users').deleteMany({});
    await db.collection('orders').deleteMany({});
    await db.collection('inspections').deleteMany({});
    
    const users = [
        {
            username: 'inspector1',
            passwordHash: await bcrypt.hash('password123', 12),
            fullName: 'Li Wei',
            role: 'inspector',
            createdAt: new Date()
        },
        {
            username: 'manager1',
            passwordHash: await bcrypt.hash('password123', 12),
            fullName: 'Wang Wei',
            role: 'manager',
            createdAt: new Date()
        },
        {
            username: 'admin1',
            passwordHash: await bcrypt.hash('password123', 12),
            fullName: 'Chen Mei',
            role: 'admin',
            createdAt: new Date()
        }
    ];
    
    await db.collection('users').insertMany(users);
    
    console.log('✅ Test users created:');
    console.log('   inspector1 / password123 (inspector role)');
    console.log('   manager1 / password123 (manager role)');
    console.log('   admin1 / password123 (admin role)');
    
    await closeDB();
    console.log('✅ Seeding complete!');
}

seed().catch(console.error);