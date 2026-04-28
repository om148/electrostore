const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const { protect, admin } = require('../middleware/auth');

// @route POST /api/orders
router.post('/', protect, async (req, res) => {
    try {
        if (req.user.role === 'admin') {
            return res.status(403).json({ message: 'Admins cannot place orders.' });
        }
        const { orderItems, shippingAddress, paymentMethod, itemsPrice, shippingPrice, taxPrice, totalPrice } = req.body;
        if (!orderItems || orderItems.length === 0) return res.status(400).json({ message: 'No order items' });

        const order = await Order.create({
            user: req.user._id,
            orderItems, shippingAddress, paymentMethod,
            itemsPrice, shippingPrice, taxPrice, totalPrice
        });

        // Update stock
        for (const item of orderItems) {
            await Product.findByIdAndUpdate(item.product, {
                $inc: { stock: -item.qty, sold: item.qty }
            });
        }

        res.status(201).json(order);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route GET /api/orders/my
router.get('/my', protect, async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.json(orders);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route GET /api/orders  (admin)
router.get('/', protect, admin, async (req, res) => {
    try {
        const orders = await Order.find({}).populate('user', 'name email').sort({ createdAt: -1 });
        res.json(orders);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route GET /api/orders/:id
router.get('/:id', protect, async (req, res) => {
    try {
        const order = await Order.findById(req.params.id).populate('user', 'name email');
        if (!order) return res.status(404).json({ message: 'Order not found' });
        res.json(order);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route PUT /api/orders/:id/status  (admin)
router.put('/:id/status', protect, admin, async (req, res) => {
    try {
        const { status } = req.body;
        const updateData = { status };
        
        if (status === 'Delivered') {
            updateData.isDelivered = true;
            updateData.deliveredAt = Date.now();
        }

        const order = await Order.findByIdAndUpdate(req.params.id, updateData, { new: true });
        if (!order) return res.status(404).json({ message: 'Order not found' });
        res.json(order);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route PUT /api/orders/:id/cancel  (user - cancel own order)
router.put('/:id/cancel', protect, async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) return res.status(404).json({ message: 'Order not found' });

        // Only the order owner can cancel
        if (order.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to cancel this order' });
        }

        // Only allow cancel if Pending or Processing
        if (!['Pending', 'Processing'].includes(order.status)) {
            return res.status(400).json({ message: `Cannot cancel order with status "${order.status}". Only Pending or Processing orders can be cancelled.` });
        }

        // Restore stock
        for (const item of order.orderItems) {
            await Product.findByIdAndUpdate(item.product, {
                $inc: { stock: item.qty, sold: -item.qty }
            });
        }

        order.status = 'Cancelled';
        await order.save();

        res.json({ message: 'Order cancelled successfully', order });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route GET /api/orders/verify-purchase/:productId
// @desc  Verify if user has purchased the product
// @access Private
router.get('/verify-purchase/:productId', protect, async (req, res) => {
    try {
        const order = await Order.findOne({
            user: req.user._id,
            status: 'Delivered',
            'orderItems.product': req.params.productId
        });
        res.json({ purchased: !!order });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
