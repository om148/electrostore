const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, 'back', '.env') });

const CategorySchema = new mongoose.Schema({
    name: String,
    image: String,
    icon: String
});

const Category = mongoose.model('Category', CategorySchema);

async function check() {
    try {
        console.log('Connecting to:', process.env.MONGO_URI);
        await mongoose.connect(process.env.MONGO_URI);
        const cats = await Category.find({});
        console.log('Total categories:', cats.length);
        cats.forEach(c => {
            console.log(`- ${c.name}: image length = ${c.image ? c.image.length : 0}, icon = ${c.icon}`);
        });
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

check();
