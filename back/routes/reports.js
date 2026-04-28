const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const { Parser } = require('json2csv');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const Category = require('../models/Category');
const Backup = require('../models/Backup');
const { protect, admin } = require('../middleware/auth');

// @route GET /api/reports/sales
// @desc  Download Sales Report as CSV
// @access Private/Admin
router.get('/sales', protect, admin, async (req, res) => {
    try {
        const orders = await Order.find({}).populate('user', 'name email').sort({ createdAt: -1 });

        const data = orders.map(order => ({
            OrderID: order._id.toString(),
            Date: order.createdAt.toISOString().split('T')[0],
            CustomerName: order.user ? order.user.name : 'Guest',
            CustomerEmail: order.user ? order.user.email : 'N/A',
            ItemsCount: order.orderItems.length,
            TotalPrice: order.totalPrice,
            PaymentMethod: order.paymentMethod,
            Status: order.status
        }));

        const fields = ['OrderID', 'Date', 'CustomerName', 'CustomerEmail', 'ItemsCount', 'TotalPrice', 'PaymentMethod', 'Status'];
        const json2csvParser = new Parser({ fields });
        const csv = json2csvParser.parse(data);

        res.header('Content-Type', 'text/csv');
        res.attachment(`Sales_Report_${new Date().toISOString().split('T')[0]}.csv`);
        res.send(csv);
    } catch (err) {
        console.error('Error generating sales report:', err);
        res.status(500).json({ message: 'Error generating report' });
    }
});

// @route GET /api/reports/products
// @desc  Download Product Inventory Report as CSV
// @access Private/Admin
router.get('/products', protect, admin, async (req, res) => {
    try {
        const products = await Product.find({}).sort({ createdAt: -1 });

        const data = products.map(product => ({
            ProductID: product._id.toString(),
            Name: product.name,
            Brand: product.brand,
            Category: product.category,
            Price: product.price,
            OriginalPrice: product.originalPrice || 0,
            Stock: product.stock,
            Sold: product.sold,
            Rating: product.rating,
            NumReviews: product.numReviews,
            Featured: product.featured ? 'Yes' : 'No'
        }));

        const fields = ['ProductID', 'Name', 'Brand', 'Category', 'Price', 'OriginalPrice', 'Stock', 'Sold', 'Rating', 'NumReviews', 'Featured'];
        const json2csvParser = new Parser({ fields });
        const csv = json2csvParser.parse(data);

        res.header('Content-Type', 'text/csv');
        res.attachment(`Product_Inventory_${new Date().toISOString().split('T')[0]}.csv`);
        res.send(csv);
    } catch (err) {
        console.error('Error generating product report:', err);
        res.status(500).json({ message: 'Error generating report' });
    }
});

// @route GET /api/reports/stats
// @desc  Get Sales Statistics for Dashboard
// @access Private/Admin
router.get('/stats', protect, admin, async (req, res) => {
    try {
        const orders = await Order.find({});
        
        // 1. Monthly Revenue (Last 12 months)
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const now = new Date();
        const revenueByMonth = [];
        
        for (let i = 11; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const monthName = months[d.getMonth()];
            const yearShort = d.getFullYear().toString().slice(-2);
            const label = `${monthName} ${yearShort}`;
            
            const monthRevenue = orders
                .filter(o => {
                    const oDate = new Date(o.createdAt);
                    return oDate.getMonth() === d.getMonth() && oDate.getFullYear() === d.getFullYear();
                })
                .reduce((sum, o) => sum + (o.totalPrice || 0), 0);
                
            revenueByMonth.push({ label, value: monthRevenue });
        }

        // 2. Sales by Category
        const catMap = {};
        orders.forEach(o => {
            o.orderItems.forEach(item => {
                const cat = item.category || 'Other';
                catMap[cat] = (catMap[cat] || 0) + (item.price * item.qty);
            });
        });
        const categorySales = Object.entries(catMap)
            .map(([label, val]) => ({ label, value: val }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 5);

        // 3. Top Products
        const prodMap = {};
        orders.forEach(o => {
            o.orderItems.forEach(item => {
                const name = item.name;
                if (!prodMap[name]) {
                    prodMap[name] = { name, brand: item.brand, category: item.category, sales: 0, revenue: 0, image: item.image };
                }
                prodMap[name].sales += item.qty;
                prodMap[name].revenue += (item.price * item.qty);
            });
        });
        const topProducts = Object.values(prodMap)
            .sort((a, b) => b.sales - a.sales)
            .slice(0, 6);

        res.json({
            revenueByMonth,
            categorySales,
            topProducts,
            totalOrders: orders.length,
            totalRevenue: orders.reduce((sum, o) => sum + (o.totalPrice || 0), 0)
        });
    } catch (err) {
        console.error('Error fetching stats:', err);
        res.status(500).json({ message: 'Error fetching dashboard statistics' });
    }
});

// @route POST /api/reports/backup
// @desc  Create a full system backup
// @access Private/Admin
router.post('/backup', protect, admin, async (req, res) => {
    try {
        const users = await User.find({}).select('-password').lean();
        const products = await Product.find({}).lean();
        const orders = await Order.find({}).populate('user', 'name email').lean();
        const categories = await Category.find({}).lean();

        const totalRevenue = orders.reduce((sum, o) => sum + (o.totalPrice || 0), 0);
        const prodMap = {};
        orders.forEach(o => {
            o.orderItems.forEach(item => {
                const name = item.name;
                if (!prodMap[name]) prodMap[name] = { name, sales: 0, revenue: 0 };
                prodMap[name].sales += item.qty;
                prodMap[name].revenue += (item.price * item.qty);
            });
        });
        const topProducts = Object.values(prodMap).sort((a, b) => b.sales - a.sales).slice(0, 10);

        const backupData = {
            version: '1.2',
            timestamp: new Date().toISOString(),
            stats: {
                totalRevenue,
                totalOrders: orders.length,
                totalProducts: products.length,
                totalUsers: users.length
            },
            topProducts,
            users,
            products,
            orders,
            categories
        };

        const backupString = JSON.stringify(backupData);
        const filename = `Full_Backup_${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
        const sizeInKB = (Buffer.byteLength(backupString) / 1024).toFixed(2);
        const size = sizeInKB + ' KB';

        const dir = path.join(__dirname, '../backups');
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        
        const filePath = path.join(dir, filename);
        fs.writeFileSync(filePath, backupString);

        const backup = new Backup({
            filename,
            path: filePath,
            size,
            createdBy: req.user._id
        });

        await backup.save();

        res.header('Content-Type', 'application/json');
        res.attachment(filename);
        res.send(backupString);

    } catch (err) {
        console.error('Error creating backup:', err);
        res.status(500).json({ message: err.message || 'Error creating system backup' });
    }
});

// @route GET /api/reports/backups
// @desc  Get list of previous backups
// @access Private/Admin
router.get('/backups', protect, admin, async (req, res) => {
    try {
        const backups = await Backup.find({})
            .populate('createdBy', 'name')
            .sort({ createdAt: -1 })
            .limit(20);
        res.json(backups);
    } catch (err) {
        console.error('Error fetching backups:', err);
        res.status(500).json({ message: 'Error fetching backups' });
    }
});

// @route GET /api/reports/backups/:id
// @desc  Download a specific backup
// @access Private/Admin
router.get('/backups/:id', protect, admin, async (req, res) => {
    try {
        const backup = await Backup.findById(req.params.id);
        if (!backup) return res.status(404).json({ message: 'Backup not found' });

        if (!fs.existsSync(backup.path)) {
            return res.status(404).json({ message: 'Backup file not found on server' });
        }

        res.header('Content-Type', 'application/json');
        res.attachment(backup.filename);
        res.download(backup.path, backup.filename);
    } catch (err) {
        console.error('Error downloading backup:', err);
        res.status(500).json({ message: 'Error downloading backup' });
    }
});

module.exports = router;
