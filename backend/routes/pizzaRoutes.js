import express from 'express';
import Pizza from '../models/Pizza.js';

const router = express.Router();

// Get all pizzas (with optional category filter)
router.get('/', async (req, res) => {
    try {
        const { category } = req.query;
        const filter = category ? { category } : {};
        const pizzas = await Pizza.find(filter).populate('category').sort({ name: 1 });
        res.json(pizzas);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch pizzas', message: error.message });
    }
});

// Get single pizza
router.get('/:id', async (req, res) => {
    try {
        const pizza = await Pizza.findById(req.params.id).populate('category');
        if (!pizza) {
            return res.status(404).json({ error: 'Pizza not found' });
        }
        res.json(pizza);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch pizza', message: error.message });
    }
});

// Create new pizza
router.post('/', async (req, res) => {
    try {
        const pizza = new Pizza(req.body);
        await pizza.save();
        const populatedPizza = await Pizza.findById(pizza._id).populate('category');
        res.status(201).json(populatedPizza);
    } catch (error) {
        res.status(400).json({ error: 'Failed to create pizza', message: error.message });
    }
});

// Update pizza
router.put('/:id', async (req, res) => {
    try {
        const pizza = await Pizza.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        ).populate('category');
        if (!pizza) {
            return res.status(404).json({ error: 'Pizza not found' });
        }
        res.json(pizza);
    } catch (error) {
        res.status(400).json({ error: 'Failed to update pizza', message: error.message });
    }
});

// Delete pizza
router.delete('/:id', async (req, res) => {
    try {
        const pizza = await Pizza.findByIdAndDelete(req.params.id);
        if (!pizza) {
            return res.status(404).json({ error: 'Pizza not found' });
        }
        res.json({ message: 'Pizza deleted successfully', pizza });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete pizza', message: error.message });
    }
});

export default router;
