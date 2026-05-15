const express = require('express');
const { ObjectId } = require('mongodb');
const { getDB } = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

const DEFECT_TYPES = ['stain', 'hole', 'weaving_error', 'colour_variation', 'oil_mark', 'selvage_issue'];
const DEFECT_THRESHOLD = 10;

router.post('/', authenticateToken, async (req, res) => {
    try {
        const db = getDB();
        const { orderId, batchNumber, defects, notes } = req.body;
        
        if (!orderId || !defects || !defects.length) {
            return res.status(400).json({ error: 'Missing required fields' });
        }
        
        for (const defect of defects) {
            if (!DEFECT_TYPES.includes(defect.type)) {
                return res.status(400).json({ error: `Invalid defect type: ${defect.type}` });
            }
            if (defect.count < 0) {
                return res.status(400).json({ error: 'Defect count must be non-negative' });
            }
        }
        
        // Get order to fetch batch number if not provided
        let finalBatchNumber = batchNumber;
        if (!finalBatchNumber) {
            const order = await db.collection('orders').findOne({ _id: new ObjectId(orderId) });
            finalBatchNumber = order?.batchNumber || `BATCH-${Date.now()}`;
        }
        
        const totalDefects = defects.reduce((sum, d) => sum + d.count, 0);
        const passFail = totalDefects <= DEFECT_THRESHOLD;
        
        const inspection = {
            orderId: new ObjectId(orderId),
            batchNumber: finalBatchNumber,
            inspectionDate: new Date(),
            inspectorId: new ObjectId(req.user.id),
            inspectorName: req.user.username,
            defects,
            totalDefects,
            passFail,
            notes: notes || '',
            auditLog: [{
                action: 'create',
                timestamp: new Date(),
                userId: new ObjectId(req.user.id),
                changes: { initial: true }
            }]
        };
        
        const result = await db.collection('inspections').insertOne(inspection);
        
        await db.collection('orders').updateOne(
            { _id: new ObjectId(orderId) },
            { $set: { status: 'inspected' } }
        );
        
        res.status(201).json({
            id: result.insertedId,
            passFail,
            totalDefects,
            batchNumber: finalBatchNumber,
            message: 'Inspection recorded successfully'
        });
    } catch (error) {
        console.error('Inspection creation error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

router.get('/order/:orderId', authenticateToken, async (req, res) => {
    try {
        const db = getDB();
        const inspections = await db.collection('inspections')
            .find({ orderId: new ObjectId(req.params.orderId) })
            .sort({ inspectionDate: -1 })
            .toArray();
        res.json(inspections);
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

router.get('/analytics/summary', authenticateToken, async (req, res) => {
    try {
        const db = getDB();
        const { days = 30 } = req.query;
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - parseInt(days));
        
        const inspections = await db.collection('inspections')
            .find({ inspectionDate: { $gte: startDate } })
            .toArray();
        
        const totalBatches = inspections.length;
        const passedBatches = inspections.filter(i => i.passFail).length;
        const passRate = totalBatches > 0 ? (passedBatches / totalBatches) * 100 : 0;
        
        const defectCounts = {};
        for (const inspection of inspections) {
            for (const defect of inspection.defects) {
                defectCounts[defect.type] = (defectCounts[defect.type] || 0) + defect.count;
            }
        }
        
        res.json({
            totalBatches,
            passedBatches,
            passRate: Math.round(passRate * 10) / 10,
            defectFrequency: defectCounts,
            periodDays: parseInt(days)
        });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;
