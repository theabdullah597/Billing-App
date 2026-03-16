import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
    receiptNumber: {
        type: String,
        required: true,
        unique: true
    },
    items: [{
        menuItem: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'MenuItem',
            required: true
        },
        itemName: String,
        variant: {
            name: String,
            price: Number
        },
        addOns: [{
            name: String,
            price: Number
        }],
        basePrice: {
            type: Number,
            required: true
        },
        quantity: {
            type: Number,
            required: true,
            min: 1
        },
        itemTotal: {
            type: Number,
            required: true
        }
    }],
    subtotal: {
        type: Number,
        required: true,
        default: 0
    },
    taxRate: {
        type: Number,
        default: 0
    },
    taxAmount: {
        type: Number,
        default: 0
    },
    discount: {
        type: Number,
        default: 0
    },
    total: {
        type: Number,
        required: true,
        default: 0
    },
    paymentMethod: {
        type: String,
        enum: ['Cash', 'Card', 'Digital Wallet'],
        default: 'Cash'
    },
    amountPaid: {
        type: Number,
        default: 0
    },
    change: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        enum: ['Completed', 'Cancelled', 'Refunded'],
        default: 'Completed'
    },
    notes: {
        type: String,
        trim: true
    },
    cashier: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, {
    timestamps: true
});

// Auto-generate receipt number before validation
orderSchema.pre('validate', async function (next) {
    if (this.isNew && !this.receiptNumber) {
        const date = new Date();
        const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');

        // Use a new date object for query to avoid mutating the original date used for dateStr
        const queryDate = new Date(date);

        try {
            const count = await mongoose.model('Order').countDocuments({
                createdAt: {
                    $gte: new Date(queryDate.setHours(0, 0, 0, 0)),
                    $lt: new Date(queryDate.setHours(23, 59, 59, 999))
                }
            });
            this.receiptNumber = `RCP-${dateStr}-${String(count + 1).padStart(4, '0')}`;
        } catch (error) {
            console.error('Error generating receipt number:', error);
            // Fallback random number if count fails to avoid blocking order
            this.receiptNumber = `RCP-${dateStr}-${Math.floor(1000 + Math.random() * 9000)}`;
        }
    }
    next();
});

const Order = mongoose.model('Order', orderSchema);

export default Order;
