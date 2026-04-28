require('dotenv').config();
const mongoose = require('mongoose');

// Same schema needed to connect to the collection
const categorySchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true, unique: true },
    slug: { type: String, required: true, unique: true, lowercase: true }
});
const Category = mongoose.models.Category || mongoose.model('Category', categorySchema);

const categoriesToRemove = ['Samsung', 'Apple / iPhone', 'Mi', 'Vivo', 'Realme'];

async function removeCategories() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Connected to MongoDB');

        const result = await Category.deleteMany({ name: { $in: categoriesToRemove } });
        console.log(`✅ Removed ${result.deletedCount} categories.`);

        process.exit(0);
    } catch (error) {
        console.error('❌ Error removing categories:', error.message);
        process.exit(1);
    }
}

removeCategories();
