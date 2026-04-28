const mongoose = require('mongoose');
require('dotenv').config();

const CategorySchema = new mongoose.Schema({
    name: String,
    image: String
}, { collection: 'categories' });

const Category = mongoose.model('Category', CategorySchema);

const imgs = {
    'Head Phone': 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80',
    'Laptop': 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500&q=80',
    'T.V.': 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=500&q=80',
    'phone': 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&q=80'
};

async function inject() {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGO_URI);
        
        for (const [name, url] of Object.entries(imgs)) {
            const res = await Category.updateOne(
                { name: { $regex: new RegExp(`^${name}$`, 'i') } },
                { $set: { image: url } }
            );
            console.log(`Updated ${name}: ${res.modifiedCount} matches`);
        }
        
        console.log('✅ Successfully injected all category images!');
        process.exit(0);
    } catch (err) {
        console.error('❌ Error injecting images:', err);
        process.exit(1);
    }
}

inject();
