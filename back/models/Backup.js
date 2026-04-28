const mongoose = require('mongoose');

const backupSchema = new mongoose.Schema({
    filename: { type: String, required: true },
    path: { type: String, required: true },
    size: { type: String, required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

backupSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Backup', backupSchema);
