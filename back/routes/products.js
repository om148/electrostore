const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const { protect, admin } = require('../middleware/auth');

// @route GET /api/products  – list with filters
router.get('/', async (req, res) => {
    try {
        const { category, brand, minPrice, maxPrice, search, featured, page = 1, limit = 12 } = req.query;
        const query = {};
        if (category) query.category = new RegExp('^' + category + '$', 'i');
        if (brand) query.brand = new RegExp(brand, 'i');
        if (featured === 'true') query.featured = true;
        if (minPrice !== undefined || maxPrice !== undefined) {
            query.price = {};
            if (minPrice !== undefined && minPrice !== '') query.price.$gte = Number(minPrice);
            if (maxPrice !== undefined && maxPrice !== '') query.price.$lte = Number(maxPrice);
            if (Object.keys(query.price).length === 0) delete query.price;
        }
        if (search) query.$or = [
            { name: new RegExp(search, 'i') },
            { description: new RegExp(search, 'i') },
            { brand: new RegExp(search, 'i') }
        ];
        const total = await Product.countDocuments(query);
        const products = await Product.find(query)
            .sort({ createdAt: -1 })
            .skip((+page - 1) * +limit)
            .limit(+limit);
        res.json({ products, total, page: +page, pages: Math.ceil(total / +limit) });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route GET /api/products/:id
router.get('/:id', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ message: 'Product not found' });
        res.json(product);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route POST /api/products  (admin)
router.post('/', protect, admin, async (req, res) => {
    try {
        const product = await Product.create(req.body);
        res.status(201).json(product);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route PUT /api/products/:id  (admin)
router.put('/:id', protect, admin, async (req, res) => {
    try {
        const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!product) return res.status(404).json({ message: 'Product not found' });
        res.json(product);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route DELETE /api/products/:id  (admin)
router.delete('/:id', protect, admin, async (req, res) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);
        if (!product) return res.status(404).json({ message: 'Product not found' });
        res.json({ message: 'Product deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route POST /api/products/:id/reviews
router.post('/:id/reviews', protect, async (req, res) => {
    try {
        const { rating, comment } = req.body;
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ message: 'Product not found' });
        const already = product.reviews.find(r => r.user.toString() === req.user._id.toString());
        if (already) return res.status(400).json({ message: 'Already reviewed' });
        product.reviews.push({ user: req.user._id, name: req.user.name, rating: +rating, comment });
        product.updateRating();
        await product.save();
        res.status(201).json({ message: 'Review added' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
