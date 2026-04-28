const express = require('express');
const router = express.Router();
const Cart = require('../models/Cart');
const { protect } = require('../middleware/auth');

// @route GET /api/cart
// @desc  Get user cart
// @access Private
router.get('/', protect, async (req, res) => {
    try {
        let cart = await Cart.findOne({ user: req.user._id }).populate('cartItems.product');
        if (!cart) {
            cart = await Cart.create({ user: req.user._id, cartItems: [] });
        }
        res.json(cart);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route POST /api/cart
// @desc  Sync cart items
// @access Private
router.post('/', protect, async (req, res) => {
    try {
        const { cartItems } = req.body;
        let cart = await Cart.findOne({ user: req.user._id });

        if (cart) {
            cart.cartItems = cartItems;
            await cart.save();
        } else {
            cart = await Cart.create({
                user: req.user._id,
                cartItems
            });
        }
        res.json(cart);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route DELETE /api/cart
// @desc  Clear cart
// @access Private
router.delete('/', protect, async (req, res) => {
    try {
        const cart = await Cart.findOne({ user: req.user._id });
        if (cart) {
            cart.cartItems = [];
            await cart.save();
        }
        res.json({ message: 'Cart cleared' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
