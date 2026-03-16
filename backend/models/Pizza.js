import mongoose from 'mongoose';

const pizzaSchema = new mongoose.Schema({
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
    sizes: [{
        name: {
            type: String,
            required: true,
            enum: ['Small', 'Medium', 'Large', 'Extra Large']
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
    }
}, {
    timestamps: true
});

const Pizza = mongoose.model('Pizza', pizzaSchema);

export default Pizza;
