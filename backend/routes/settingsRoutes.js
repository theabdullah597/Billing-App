import express from 'express';
import Settings from '../models/Settings.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

// Get settings - Public (needed for receipt generation)
router.get('/', async (req, res) => {
    try {
        let settings = await Settings.findOne();

        // Create default settings if none exist
        if (!settings) {
            settings = new Settings({
                shopName: 'Fast Food Shop',
                taxRate: 0,
                currency: '$',
                receiptFooter: 'Thank you for your order!'
            });
            await settings.save();
        }

        res.json(settings);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch settings', message: error.message });
    }
});

// Update settings - Protected
router.put('/', authMiddleware, async (req, res) => {
    try {
        let settings = await Settings.findOne();

        if (!settings) {
            settings = new Settings(req.body);
        } else {
            Object.assign(settings, req.body);
        }

        await settings.save();
        res.json(settings);
    } catch (error) {
        res.status(400).json({ error: 'Failed to update settings', message: error.message });
    }
});

export default router;
