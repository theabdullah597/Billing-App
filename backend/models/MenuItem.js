import mongoose from 'mongoose';

const menuItemSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true,
        trim: true
    },
    category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
        required: true
    },
    image: {
        type: String,
        default: ''
    },
    // Base price (for items without variants)
    basePrice: {
        type: Number,
        min: 0,
        default: 0
    },
    // Variants (sizes) - e.g., Small, Medium, Large
    variants: [{
        name: {
            type: String,
            required: true
        },
        price: {
            type: Number,
            required: true,
            min: 0
        }
    }],
    // Add-ons - e.g., Extra Cheese, Bacon, Sauce
    addOns: [{
        name: {
            type: String,
            required: true
        },
        price: {
            type: Number,
            required: true,
            min: 0
        }
    }],
    isAvailable: {
        type: Boolean,
        default: true
    },
    isVegetarian: {
        type: Boolean,
        default: false
    },
    // For combo items
    isCombo: {
        type: Boolean,
        default: false
    },
    comboItems: [{
        type: String
    }],
    // Popular/Featured flag
    isFeatured: {
        type: Boolean,
        default: false
    },
    // Sort order
    sortOrder: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

const MenuItem = mongoose.model('MenuItem', menuItemSchema);

export default MenuItem;
