import express from 'express';
import MenuItem from '../models/MenuItem.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

// Get all menu items (with optional category filter) - Public
router.get('/', async (req, res) => {
    try {
        const { category, available } = req.query;
        const filter = {};

        if (category) filter.category = category;
        if (available === 'true') filter.isAvailable = true;

        const menuItems = await MenuItem.find(filter)
            .populate('category')
            .sort({ sortOrder: 1, name: 1 });
        res.json(menuItems);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch menu items', message: error.message });
    }
});

// Get single menu item - Public
router.get('/:id', async (req, res) => {
    try {
        const menuItem = await MenuItem.findById(req.params.id).populate('category');
        if (!menuItem) {
            return res.status(404).json({ error: 'Menu item not found' });
        }
        res.json(menuItem);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch menu item', message: error.message });
    }
});

// Create new menu item - Protected
router.post('/', authMiddleware, async (req, res) => {
    try {
        const menuItem = new MenuItem(req.body);
        await menuItem.save();
        const populatedItem = await MenuItem.findById(menuItem._id).populate('category');
        res.status(201).json(populatedItem);
    } catch (error) {
        res.status(400).json({ error: 'Failed to create menu item', message: error.message });
    }
});

// Update menu item - Protected
router.put('/:id', authMiddleware, async (req, res) => {
    try {
        const menuItem = await MenuItem.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        ).populate('category');
        if (!menuItem) {
            return res.status(404).json({ error: 'Menu item not found' });
        }
        res.json(menuItem);
    } catch (error) {
        res.status(400).json({ error: 'Failed to update menu item', message: error.message });
    }
});

// Delete menu item - Protected
router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        const menuItem = await MenuItem.findByIdAndDelete(req.params.id);
        if (!menuItem) {
            return res.status(404).json({ error: 'Menu item not found' });
        }
        res.json({ message: 'Menu item deleted successfully', menuItem });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete menu item', message: error.message });
    }
});

export default router;
