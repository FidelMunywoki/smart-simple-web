const express = require('express');
const { ObjectId } = require('mongodb');
const { getDB } = require('../config/db');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

const router = express.Router();

function generateBatchNumber() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `BATCH-${year}${month}${day}-${random}`;
}

router.get('/', authenticateToken, async (req, res) => {
    try {
        const db = getDB();
        const { status, limit = 50 } = req.query;
        
        let query = {};
        if (status) query.status = status;
        
        const orders = await db.collection('orders')
            .find(query)
            .sort({ createdAt: -1 })
            .limit(parseInt(limit))
            .toArray();
        
        res.json(orders);
    } catch (error) {
        console.error('Get orders error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

router.get('/:id', authenticateToken, async (req, res) => {
    try {
        const db = getDB();
        const order = await db.collection('orders').findOne({
            _id: new ObjectId(req.params.id)
        });
        
        if (!order) {
            return res.status(404).json({ error: 'Order not found' });
        }
        res.json(order);
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

router.post('/', authenticateToken, authorizeRole('manager', 'admin'), async (req, res) => {
    try {
        const db = getDB();
        const { orderNumber, customerName, productType, quantityMetres } = req.body;
        
        if (!orderNumber || !customerName || !productType) {
            return res.status(400).json({ error: 'Missing required fields' });
        }
        
        const batchNumber = generateBatchNumber();
        
        const order = {
            orderNumber,
            customerName,
            customerReference: req.body.customerReference || '',
            productType,
            quantityMetres: quantityMetres || 0,
            batchNumber: batchNumber,
            status: 'pending',
            createdAt: new Date(),
            createdBy: new ObjectId(req.user.id)
        };
        
        const result = await db.collection('orders').insertOne(order);
        res.status(201).json({ ...order, _id: result.insertedId });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ error: 'Order number already exists' });
        }
        console.error('Create order error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

router.patch('/:id/status', authenticateToken, authorizeRole('manager', 'admin'), async (req, res) => {
    try {
        const db = getDB();
        const { status } = req.body;
        
        const result = await db.collection('orders').updateOne(
            { _id: new ObjectId(req.params.id) },
            { $set: { status, updatedAt: new Date() } }
        );
        
        if (result.matchedCount === 0) {
            return res.status(404).json({ error: 'Order not found' });
        }
        res.json({ message: 'Order status updated' });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

router.delete('/:id', authenticateToken, authorizeRole('manager', 'admin'), async (req, res) => {
    try {
        const db = getDB();
        const result = await db.collection('orders').deleteOne({
            _id: new ObjectId(req.params.id)
        });
        
        if (result.deletedCount === 0) {
            return res.status(404).json({ error: 'Order not found' });
        }
        res.json({ message: 'Order deleted successfully' });
    } catch (error) {
        console.error('Delete order error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;
