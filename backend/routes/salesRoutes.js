import express from 'express';
import Order from '../models/Order.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

// Get daily sales summary
router.get('/daily', authMiddleware, async (req, res) => {
    try {
        const { date } = req.query;
        const targetDate = date ? new Date(date) : new Date();

        const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
        const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));

        const orders = await Order.find({
            createdAt: { $gte: startOfDay, $lte: endOfDay },
            status: 'Completed'
        });

        const totalSales = orders.reduce((sum, order) => sum + order.total, 0);
        const totalOrders = orders.length;
        const averageOrder = totalOrders > 0 ? totalSales / totalOrders : 0;

        res.json({
            date: targetDate.toISOString().split('T')[0],
            totalSales,
            totalOrders,
            averageOrder,
            orders
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch daily sales', message: error.message });
    }
});

// Get sales by date range
router.get('/range', authMiddleware, async (req, res) => {
    try {
        const { startDate, endDate } = req.query;

        if (!startDate || !endDate) {
            return res.status(400).json({ error: 'Start date and end date are required' });
        }

        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);

        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);

        const orders = await Order.find({
            createdAt: { $gte: start, $lte: end },
            status: 'Completed'
        }).sort({ createdAt: -1 });

        const totalSales = orders.reduce((sum, order) => sum + order.total, 0);
        const totalOrders = orders.length;
        const averageOrder = totalOrders > 0 ? totalSales / totalOrders : 0;

        res.json({
            startDate: start.toISOString().split('T')[0],
            endDate: end.toISOString().split('T')[0],
            totalSales,
            totalOrders,
            averageOrder,
            orders
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch sales range', message: error.message });
    }
});

// Get overall statistics
router.get('/summary', authMiddleware, async (req, res) => {
    try {
        const totalOrders = await Order.countDocuments({ status: 'Completed' });
        const orders = await Order.find({ status: 'Completed' });
        const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
        const averageOrder = totalOrders > 0 ? totalRevenue / totalOrders : 0;

        // Today's stats
        const today = new Date();
        const startOfDay = new Date(today.setHours(0, 0, 0, 0));
        const endOfDay = new Date(today.setHours(23, 59, 59, 999));

        const todayOrders = await Order.find({
            createdAt: { $gte: startOfDay, $lte: endOfDay },
            status: 'Completed'
        });

        const todaySales = todayOrders.reduce((sum, order) => sum + order.total, 0);

        res.json({
            totalOrders,
            totalRevenue,
            averageOrder,
            todayOrders: todayOrders.length,
            todaySales
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch summary', message: error.message });
    }
});

export default router;
