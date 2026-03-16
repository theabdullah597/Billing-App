import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema({
    shopName: {
        type: String,
        required: true,
        default: 'Fast Food Shop'
    },
    shopLogo: {
        type: String,
        default: ''
    },
    address: {
        type: String,
        default: ''
    },
    phone: {
        type: String,
        default: ''
    },
    email: {
        type: String,
        default: ''
    },
    taxRate: {
        type: Number,
        required: true,
        default: 0,
        min: 0,
        max: 100
    },
    currency: {
        type: String,
        default: '$'
    },
    receiptFooter: {
        type: String,
        default: 'Thank you for your order!'
    },
    receiptHeader: {
        type: String,
        default: ''
    }
}, {
    timestamps: true
});

const Settings = mongoose.model('Settings', settingsSchema);

export default Settings;
