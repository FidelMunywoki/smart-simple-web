const { MongoClient } = require('mongodb');

let client;
let db;

async function connectDB() {
    try {
        client = new MongoClient(process.env.MONGODB_URI, {
            maxPoolSize: 10,
            serverSelectionTimeoutMS: 5000
        });
        await client.connect();
        db = client.db(process.env.DB_NAME);
        console.log('✅ MongoDB connected successfully');
        
        // Create indexes for performance
        await db.collection('orders').createIndex({ orderNumber: 1 }, { unique: true });
        await db.collection('inspections').createIndex({ orderId: 1 });
        await db.collection('inspections').createIndex({ inspectionDate: -1 });
        
        return db;
    } catch (error) {
        console.error('❌ MongoDB connection error:', error);
        process.exit(1);
    }
}

function getDB() {
    if (!db) throw new Error('Database not connected');
    return db;
}

async function closeDB() {
    if (client) await client.close();
}

module.exports = { connectDB, getDB, closeDB };