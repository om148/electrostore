const express = require('express');
const router = express.Router();
const Wishlist = require('../models/Wishlist');
const { protect } = require('../middleware/auth');

// @route GET /api/wishlist
// @access Private
router.get('/', protect, async (req, res) => {
    try {
        let wishlist = await Wishlist.findOne({ user: req.user._id }).populate('products');
        if (!wishlist) {
            wishlist = await Wishlist.create({ user: req.user._id, products: [] });
        }
        res.json(wishlist.products);
    } catch (err) {
        res.status(500).json({ message: 'Server Error', error: err.message });
    }
});

// @route POST /api/wishlist/:id
// @access Private
router.post('/:id', protect, async (req, res) => {
    try {
        let wishlist = await Wishlist.findOne({ user: req.user._id });
        if (!wishlist) {
            wishlist = await Wishlist.create({ user: req.user._id, products: [] });
        }
        if (!wishlist.products.includes(req.params.id)) {
            wishlist.products.push(req.params.id);
            await wishlist.save();
        }
        await wishlist.populate('products');
        res.json(wishlist.products);
    } catch (err) {
        res.status(500).json({ message: 'Server Error', error: err.message });
    }
});

// @route DELETE /api/wishlist/:id
// @access Private
router.delete('/:id', protect, async (req, res) => {
    try {
        let wishlist = await Wishlist.findOne({ user: req.user._id });
        if (wishlist) {
            wishlist.products = wishlist.products.filter(p => p.toString() !== req.params.id);
            await wishlist.save();
        }
        if (wishlist) {
            await wishlist.populate('products');
            res.json(wishlist.products);
        } else {
            res.json([]);
        }
    } catch (err) {
        res.status(500).json({ message: 'Server Error', error: err.message });
    }
});

module.exports = router;
