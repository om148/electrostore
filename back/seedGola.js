require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');
const Category = mongoose.models.Category || mongoose.model('Category', new mongoose.Schema({
    name: { type: String, required: true, trim: true, unique: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, default: '' },
    icon: { type: String, default: '📦' },
    color: { type: String, default: '#0071e3' },
    isActive: { type: Boolean, default: true }
}, { timestamps: true }));

const golaCategories = [
    { name: 'Gola', slug: 'gola', icon: '🍧', color: '#ff4d4d' },
    { name: 'Special Ice Dish', slug: 'special-ice-dish', icon: '🍨', color: '#9b59b6' }
];

const golaProducts = [
    // Golas
    { name: 'Plain Gola', brand: 'Local', category: 'Gola', price: 20, originalPrice: 20, stock: 100, badge: 'Classic', featured: false, description: 'Classic shaved ice with flavored syrups.', images: ['https://images.unsplash.com/photo-1563805042-7684c8a9e9cb?w=500'] },
    { name: 'Malai Gola', brand: 'Local', category: 'Gola', price: 30, originalPrice: 30, stock: 100, badge: 'Sweet', featured: true, description: 'Gola topped with rich malai and syrups.', images: ['https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=500'] },
    { name: 'Chocobar Gola', brand: 'Local', category: 'Gola', price: 40, originalPrice: 40, stock: 100, badge: '', featured: false, description: 'Chocobar-shaped ice gola.', images: ['https://images.unsplash.com/photo-1551024601-bec78aea704b?w=500'] },
    { name: 'Chocobar Malai Gola', brand: 'Local', category: 'Gola', price: 50, originalPrice: 50, stock: 100, badge: 'Popular', featured: true, description: 'Chocobar ice gola coated with malai.', images: ['https://images.unsplash.com/photo-1501443762994-82bd5dace89a?w=500'] },

    // Special Ice Dishes
    { name: 'Regular Dish', brand: 'Local', category: 'Special Ice Dish', price: 50, originalPrice: 50, stock: 100, badge: '', featured: false, description: 'Regular special ice dish with assorted toppings.', images: ['https://images.unsplash.com/photo-1559404284-486a6352cde3?w=500'] },
    { name: 'Chocochips Dry Fruit', brand: 'Local', category: 'Special Ice Dish', price: 100, originalPrice: 100, stock: 100, badge: '', featured: false, description: 'Ice dish loaded with chocochips and dry fruits.', images: ['https://images.unsplash.com/photo-1515037022241-118bd96013fe?w=500'] },
    { name: 'Chocoballs Dry Fruit', brand: 'Local', category: 'Special Ice Dish', price: 100, originalPrice: 100, stock: 100, badge: '', featured: false, description: 'Delicious ice dish with chocoballs and premium dry fruits.', images: ['https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=500'] },
    { name: 'Cookies Cream Dry Fruit', brand: 'Local', category: 'Special Ice Dish', price: 100, originalPrice: 100, stock: 100, badge: '', featured: false, description: 'Cookies and cream layered ice dish with dry fruits.', images: ['https://images.unsplash.com/photo-1551024601-bec78aea704b?w=500'] },
    { name: 'Mava Malai Dry Fruit', brand: 'Local', category: 'Special Ice Dish', price: 100, originalPrice: 100, stock: 100, badge: 'Rich', featured: true, description: 'Rich mava and malai flavor combined with dry fruits.', images: ['https://images.unsplash.com/photo-1501443762994-82bd5dace89a?w=500'] },
    { name: 'Sp. Black Forest Dry Fruit', brand: 'Local', category: 'Special Ice Dish', price: 140, originalPrice: 140, stock: 100, badge: 'Premium', featured: true, description: 'Special black forest inspired ice dish loaded with dry fruits.', images: ['https://images.unsplash.com/photo-1563805042-7684c8a9e9cb?w=500'] },
    { name: 'Sp. Antila Mini Tower', brand: 'Local', category: 'Special Ice Dish', price: 200, originalPrice: 200, stock: 50, badge: 'Ultimate', featured: true, description: 'A massive tower of ice dish filled with exotic flavors and toppings.', images: ['https://images.unsplash.com/photo-1559404284-486a6352cde3?w=500'] }
];

async function seedGolaData() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Connected to MongoDB');

        // Create Categories
        for (const cat of golaCategories) {
            const exists = await Category.findOne({ name: cat.name });
            if (!exists) {
                await Category.create(cat);
                console.log(`Added category: ${cat.name}`);
            } else {
                console.log(`Category already exists: ${cat.name}`);
            }
        }

        // Create Products
        let addedProducts = 0;
        let skippedProducts = 0;
        for (const p of golaProducts) {
            const exists = await Product.findOne({ name: p.name });
            if (!exists) {
                await Product.create({
                    ...p,
                    rating: +(Math.random() * 1.5 + 3.5).toFixed(1),
                    numReviews: Math.floor(Math.random() * 180 + 20)
                });
                addedProducts++;
            } else {
                skippedProducts++;
            }
        }

        console.log(`✅ Finished seeding! Added ${addedProducts} products, skipped ${skippedProducts} products.`);
        process.exit(0);

    } catch (err) {
        console.error('❌ Error seeding golas:', err.message);
        process.exit(1);
    }
}

seedGolaData();
