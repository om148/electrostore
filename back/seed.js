require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');
const User = require('./models/User');

const products = [
    {
        name: 'iPhone 15 Pro Max',
        description: 'Apple\'s most powerful iPhone with A17 Pro chip, 48MP camera system, and titanium design.',
        price: 1199, originalPrice: 1299, category: 'Smartphones', brand: 'Apple',
        images: ['https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=500'],
        stock: 50, featured: true, badge: 'New',
        specs: { Display: '6.7" Super Retina XDR', Chip: 'A17 Pro', Storage: '256GB', Camera: '48MP + 12MP + 12MP', Battery: '4422mAh' }
    },
    {
        name: 'Samsung Galaxy S24 Ultra',
        description: 'The ultimate Samsung flagship with S Pen, 200MP camera, and AI-powered features.',
        price: 1099, originalPrice: 1199, category: 'Smartphones', brand: 'Samsung',
        images: ['https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=500'],
        stock: 40, featured: true, badge: 'Hot',
        specs: { Display: '6.8" Dynamic AMOLED 2X', Chip: 'Snapdragon 8 Gen 3', Storage: '256GB', Camera: '200MP + 12MP + 50MP + 10MP', Battery: '5000mAh' }
    },
    {
        name: 'MacBook Pro 16" M3 Pro',
        description: 'Supercharged by M3 Pro chip. Stunning Liquid Retina XDR display. All-day battery life.',
        price: 2499, originalPrice: 2699, category: 'Laptops', brand: 'Apple',
        images: ['https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500'],
        stock: 25, featured: true, badge: 'New',
        specs: { Chip: 'M3 Pro', RAM: '36GB', Storage: '512GB SSD', Display: '16.2" Liquid Retina XDR', Battery: 'Up to 22 hours' }
    },
    {
        name: 'Dell XPS 15',
        description: 'Premium Windows laptop with OLED display and 13th Gen Intel Core i9 processor.',
        price: 1899, originalPrice: 2099, category: 'Laptops', brand: 'Dell',
        images: ['https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=500'],
        stock: 20, featured: false, badge: 'Sale',
        specs: { Processor: 'Intel Core i9-13900H', RAM: '32GB DDR5', Storage: '1TB SSD', Display: '15.6" OLED 3.5K', GPU: 'NVIDIA RTX 4070' }
    },
    {
        name: 'Sony WH-1000XM5',
        description: 'Industry-leading noise canceling headphones with 30-hour battery life.',
        price: 349, originalPrice: 399, category: 'Audio', brand: 'Sony',
        images: ['https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=500'],
        stock: 80, featured: true, badge: 'Hot',
        specs: { Type: 'Over-ear', 'Noise Canceling': 'Yes', Battery: '30 hours', Driver: '30mm', Connectivity: 'Bluetooth 5.2' }
    },
    {
        name: 'iPad Pro 12.9" M2',
        description: 'iPad Pro with M2 chip, ProMotion display, and Apple Pencil hover support.',
        price: 1099, originalPrice: 1199, category: 'Tablets', brand: 'Apple',
        images: ['https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=500'],
        stock: 35, featured: true, badge: 'New',
        specs: { Chip: 'Apple M2', Display: '12.9" Liquid Retina XDR', Storage: '256GB', Camera: '12MP + 10MP', Battery: 'Up to 10 hours' }
    },
    {
        name: 'Sony A7 IV Camera',
        description: 'Full-frame mirrorless camera with 33MP sensor and 4K 60fps video.',
        price: 2499, originalPrice: 2799, category: 'Cameras', brand: 'Sony',
        images: ['https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=500'],
        stock: 15, featured: false, badge: '',
        specs: { Sensor: '33MP Full Frame BSI CMOS', Video: '4K 60fps', ISO: '100-51200', 'AF Points': '759', Mount: 'Sony E-mount' }
    },
    {
        name: 'PlayStation 5',
        description: 'Next-gen gaming console with SSD, 4K gaming, and DualSense controller.',
        price: 499, originalPrice: 549, category: 'Gaming', brand: 'Sony',
        images: ['https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=500'],
        stock: 10, featured: true, badge: 'Hot',
        specs: { CPU: 'AMD Zen 2 8-Core', GPU: 'AMD RDNA 2 10.28 TFLOPs', Storage: '825GB SSD', RAM: '16GB GDDR6', Resolution: 'Up to 8K' }
    },
    {
        name: 'Samsung 65" QLED 4K TV',
        description: 'Quantum Dot technology delivers stunning 4K picture quality with smart features.',
        price: 1299, originalPrice: 1499, category: 'TVs', brand: 'Samsung',
        images: ['https://images.unsplash.com/photo-1593784991095-a205069470b6?w=500'],
        stock: 12, featured: false, badge: 'Sale',
        specs: { Display: '65" QLED 4K', Resolution: '3840x2160', HDR: 'HDR10+', 'Smart TV': 'Tizen OS', 'Refresh Rate': '120Hz' }
    },
    {
        name: 'AirPods Pro 2nd Gen',
        description: 'Active Noise Cancellation, Adaptive Transparency, and Personalized Spatial Audio.',
        price: 249, originalPrice: 279, category: 'Audio', brand: 'Apple',
        images: ['https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=500'],
        stock: 100, featured: true, badge: '',
        specs: { Chip: 'H2', ANC: 'Yes', Battery: '30hrs with case', Connectivity: 'Bluetooth 5.3', 'Water Resistance': 'IPX4' }
    },
    {
        name: 'Apple Watch Ultra 2',
        description: 'The most rugged and capable Apple Watch for extreme sports and adventures.',
        price: 799, originalPrice: 849, category: 'Accessories', brand: 'Apple',
        images: ['https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?w=500'],
        stock: 30, featured: true, badge: 'New',
        specs: { Chip: 'S9 SiP', Display: '49mm Always-On Retina', GPS: 'Precision dual-frequency', Battery: 'Up to 60 hours', 'Water Resistance': '100m' }
    },
    {
        name: 'ASUS ROG Strix G16 Gaming Laptop',
        description: 'Powerful gaming laptop with RTX 4080, 240Hz QHD display, and RGB lighting.',
        price: 2199, originalPrice: 2499, category: 'Laptops', brand: 'ASUS',
        images: ['https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=500'],
        stock: 18, featured: false, badge: 'Sale',
        specs: { CPU: 'Intel Core i9-13980HX', GPU: 'NVIDIA RTX 4080', RAM: '32GB DDR5', Storage: '1TB NVMe SSD', Display: '16" QHD 240Hz' }
    }
];

async function seed() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Connected to MongoDB');

        await Product.deleteMany({});
        await User.deleteMany({});
        console.log('🗑️  Cleared existing data');

        await Product.insertMany(products);
        console.log(`✅ Seeded ${products.length} products`);

        const bcrypt = require('bcryptjs');
        const salt = await bcrypt.genSalt(10);

        // Create admin user (hash password manually to avoid pre-save middleware issues in seed)
        await User.collection.insertOne({
            name: 'Omkar',
            email: 'omkar@gmail.com',
            password: await bcrypt.hash('admin123', salt),
            role: 'admin',
            avatar: '',
            createdAt: new Date(),
            updatedAt: new Date()
        });
        // Create demo user
        await User.collection.insertOne({
            name: 'John Doe',
            email: 'john@example.com',
            password: await bcrypt.hash('password123', salt),
            role: 'user',
            avatar: '',
            createdAt: new Date(),
            updatedAt: new Date()
        });
        console.log('✅ Seeded admin (admin@electrostore.com / admin123) and demo user (john@example.com / password123)');

        process.exit(0);
    } catch (err) {
        console.error('❌ Seed failed:', err.message);
        process.exit(1);
    }
}

seed();

