require('dotenv').config();
const mongoose = require('mongoose');

// Need to match the Category model definition
const categorySchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true, unique: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, default: '' },
    icon: { type: String, default: '📦' },
    color: { type: String, default: '#0071e3' },
    isActive: { type: Boolean, default: true }
}, { timestamps: true });

categorySchema.pre('save', function () {
    if (this.isModified('name')) {
        this.slug = this.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    }
});

// Avoid OverwriteModelError
const Category = mongoose.models.Category || mongoose.model('Category', categorySchema);

const newCategories = [
    { name: 'Samsung', slug: 'samsung', icon: '📱', color: '#1428A0' },
    { name: 'Apple / iPhone', slug: 'apple-iphone', icon: '📱', color: '#A3AAAE' },
    { name: 'Mi', slug: 'mi', icon: '📱', color: '#FF6900' },
    { name: 'Vivo', slug: 'vivo', icon: '📱', color: '#3A2E80' },
    { name: 'Realme', slug: 'realme', icon: '📱', color: '#FFCA28' }
];

async function seedCategories() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Connected to MongoDB');

        for (const cat of newCategories) {
            const exists = await Category.findOne({ name: cat.name });
            if (!exists) {
                await Category.create(cat);
                console.log(`Added category: ${cat.name}`);
            } else {
                console.log(`Category already exists: ${cat.name}`);
            }
        }
        console.log('✅ All smartphone categories seeded successfully.');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding categories:', error.message);
        process.exit(1);
    }
}

seedCategories();
