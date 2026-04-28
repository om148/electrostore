const mongoose = require('mongoose');
require('dotenv').config();

const CategorySchema = new mongoose.Schema({
    name: String,
    image: String,
    icon: String
}, { collection: 'categories' });

const Category = mongoose.model('Category', CategorySchema);

async function check() {
    try {
        console.log('Connecting to:', process.env.MONGO_URI);
        await mongoose.connect(process.env.MONGO_URI);
        const cats = await Category.find({});
        console.log('Total categories:', cats.length);
        cats.forEach(c => {
            console.log(`- ${c.name}: image exists = ${!!c.image}, length = ${c.image ? c.image.length : 0}, icon = ${c.icon}`);
        });
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

check();
