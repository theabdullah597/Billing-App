import express from 'express';
import Order from '../models/Order.js';
import Settings from '../models/Settings.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

// Get all orders - Protected
router.get('/', authMiddleware, async (req, res) => {
    try {
        const { limit, date } = req.query;
        let query = {};

        if (date) {
            const targetDate = new Date(date);
            const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
            const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));
            query.createdAt = { $gte: startOfDay, $lte: endOfDay };
        }

        let ordersQuery = Order.find(query)
            .populate('items.menuItem')
            .populate('cashier', 'name username')
            .sort({ createdAt: -1 });

        if (limit) {
            ordersQuery = ordersQuery.limit(parseInt(limit));
        }

        const orders = await ordersQuery;
        res.json(orders);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch orders', message: error.message });
    }
});

// Get single order by ID or receipt number
router.get('/:identifier', async (req, res) => {
    try {
        let order;

        // Try to find by receipt number first
        if (req.params.identifier.startsWith('RCP-')) {
            order = await Order.findOne({ receiptNumber: req.params.identifier })
                .populate('items.menuItem')
                .populate('cashier', 'name username');
        } else {
            // Try to find by ID
            order = await Order.findById(req.params.identifier)
                .populate('items.menuItem')
                .populate('cashier', 'name username');
        }

        if (!order) {
            return res.status(404).json({ error: 'Order not found' });
        }
        res.json(order);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch order', message: error.message });
    }
});

// Create new order
router.post('/', async (req, res) => {
    try {
        // Get settings for tax rate
        const settings = await Settings.findOne();
        const taxRate = settings?.taxRate || 0;

        // Calculate totals
        let subtotal = 0;
        const items = req.body.items.map(item => {
            let itemPrice = item.basePrice;

            // Add variant price if exists
            if (item.variant && item.variant.price) {
                itemPrice = item.variant.price;
            }

            // Add add-ons prices
            if (item.addOns && item.addOns.length > 0) {
                const addOnsTotal = item.addOns.reduce((sum, addon) => sum + (addon.price || 0), 0);
                itemPrice += addOnsTotal;
            }

            const itemTotal = itemPrice * item.quantity;
            subtotal += itemTotal;

            return {
                ...item,
                itemTotal
            };
        });

        const taxAmount = (subtotal * taxRate) / 100;
        const discount = req.body.discount || 0;
        const total = subtotal + taxAmount - discount;

        const orderData = {
            items,
            subtotal,
            taxRate,
            taxAmount,
            discount,
            total,
            paymentMethod: req.body.paymentMethod || 'Cash',
            amountPaid: req.body.amountPaid || total,
            change: req.body.change || 0,
            notes: req.body.notes || '',
            cashier: req.body.cashier || null
        };

        const order = new Order(orderData);
        await order.save();

        const populatedOrder = await Order.findById(order._id)
            .populate('items.menuItem')
            .populate('cashier', 'name username');

        res.status(201).json(populatedOrder);
    } catch (error) {
        console.error('Order creation error:', error);
        res.status(400).json({ error: 'Failed to create order', message: error.message });
    }
});

// Update order (status, payment info) - Protected
router.put('/:id', authMiddleware, async (req, res) => {
    try {
        const order = await Order.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        ).populate('items.menuItem').populate('cashier', 'name username');

        if (!order) {
            return res.status(404).json({ error: 'Order not found' });
        }
        res.json(order);
    } catch (error) {
        res.status(400).json({ error: 'Failed to update order', message: error.message });
    }
});

// Delete order - Protected
router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        const order = await Order.findByIdAndDelete(req.params.id);
        if (!order) {
            return res.status(404).json({ error: 'Order not found' });
        }
        res.json({ message: 'Order deleted successfully', order });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete order', message: error.message });
    }
});

export default router;
