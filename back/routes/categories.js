const express = require('express');
const router = express.Router();
const Category = require('../models/Category');
const { protect, admin } = require('../middleware/auth');

// Helper: generate slug from name
const makeSlug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

// GET all categories (public)
router.get('/', async (req, res) => {
    try {
        const categories = await Category.find({}).sort({ name: 1 });
        res.json(categories);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET single category
router.get('/:id', async (req, res) => {
    try {
        const cat = await Category.findById(req.params.id);
        if (!cat) return res.status(404).json({ message: 'Category not found' });
        res.json(cat);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST create category (admin only)
router.post('/', protect, admin, async (req, res) => {
    try {
        const { name, description, icon, image, color, parentCategory } = req.body;
        const exists = await Category.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') } });
        if (exists) return res.status(400).json({ message: 'Category already exists' });
        const slug = makeSlug(name);
        const category = await Category.create({ name, description, icon, image, color, slug, parentCategory: parentCategory || null });
        res.status(201).json(category);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// PUT update category (admin only)
router.put('/:id', protect, admin, async (req, res) => {
    try {
        const updateData = { ...req.body };
        if (updateData.name) {
            updateData.slug = makeSlug(updateData.name);
        }
        const category = await Category.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true });
        if (!category) return res.status(404).json({ message: 'Category not found' });
        res.json(category);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// DELETE category (admin only)
router.delete('/:id', protect, admin, async (req, res) => {
    try {
        const category = await Category.findByIdAndDelete(req.params.id);
        if (!category) return res.status(404).json({ message: 'Category not found' });
        res.json({ message: 'Category deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
