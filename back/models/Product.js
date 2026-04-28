const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true }
}, { timestamps: true });

const productSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    originalPrice: { type: Number, default: 0 },
    category: {
        type: String,
        required: true
    },
    brand: { type: String, required: true },
    images: [{ type: String }],
    stock: { type: Number, required: true, default: 0 },
    sold: { type: Number, default: 0 },
    rating: { type: Number, default: 0 },
    numReviews: { type: Number, default: 0 },
    reviews: [reviewSchema],
    featured: { type: Boolean, default: false },
    badge: { type: String, default: '' }, // 'New', 'Hot', 'Sale', etc.
    specs: { type: Map, of: String },
    warranty: {
        type: String,
        enum: ['No Warranty', '6 Months', '1 Year', '2 Years', '3 Years'],
        default: 'No Warranty'
    },
    deliveryType: {
        type: String,
        enum: ['Free Delivery', 'Paid Delivery'],
        default: 'Free Delivery'
    }
}, { timestamps: true });

// Update rating on save
productSchema.methods.updateRating = function () {
    if (this.reviews.length === 0) { this.rating = 0; this.numReviews = 0; return; }
    this.numReviews = this.reviews.length;
    this.rating = this.reviews.reduce((acc, r) => acc + r.rating, 0) / this.reviews.length;
};

module.exports = mongoose.model('Product', productSchema);
