import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Category from './models/Category.js';
import MenuItem from './models/MenuItem.js';
import Settings from './models/Settings.js';

dotenv.config();

const seedDatabase = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // Clear existing data
        await User.deleteMany({});
        await Category.deleteMany({});
        await MenuItem.deleteMany({});
        await Settings.deleteMany({});
        console.log('🗑️  Cleared existing data');

        // Create default admin user
        const admin = await User.create({
            username: 'admin',
            password: 'admin123',
            name: 'Administrator',
            role: 'admin'
        });
        console.log('👤 Created admin user (username: admin, password: admin123)');

        // Create default settings
        await Settings.create({
            shopName: 'Fast Food Shop',
            address: '123 Main Street, City',
            phone: '+1 234 567 8900',
            email: 'info@fastfoodshop.com',
            taxRate: 10,
            currency: '$',
            receiptFooter: 'Thank you for your order! Visit us again!',
            receiptHeader: 'Welcome to Fast Food Shop'
        });
        console.log('⚙️  Created default settings');

        // Create categories
        const categories = await Category.insertMany([
            {
                name: 'Burgers',
                description: 'Delicious burgers with fresh ingredients',
                isActive: true
            },
            {
                name: 'Pizza',
                description: 'Hot and fresh pizzas',
                isActive: true
            },
            {
                name: 'Sides',
                description: 'Fries, nuggets, and more',
                isActive: true
            },
            {
                name: 'Drinks',
                description: 'Cold and hot beverages',
                isActive: true
            },
            {
                name: 'Combos',
                description: 'Value combo meals',
                isActive: true
            },
            {
                name: 'Desserts',
                description: 'Sweet treats',
                isActive: true
            }
        ]);
        console.log('📁 Created categories');

        // Create sample menu items
        const burgerCategory = categories.find(c => c.name === 'Burgers');
        const pizzaCategory = categories.find(c => c.name === 'Pizza');
        const sidesCategory = categories.find(c => c.name === 'Sides');
        const drinksCategory = categories.find(c => c.name === 'Drinks');
        const combosCategory = categories.find(c => c.name === 'Combos');

        await MenuItem.insertMany([
            // Burgers
            {
                name: 'Classic Burger',
                description: 'Beef patty, lettuce, tomato, onion, pickles',
                category: burgerCategory._id,
                basePrice: 5.99,
                variants: [],
                addOns: [
                    { name: 'Extra Cheese', price: 0.50 },
                    { name: 'Bacon', price: 1.00 },
                    { name: 'Avocado', price: 1.50 }
                ],
                isAvailable: true,
                isVegetarian: false
            },
            {
                name: 'Veggie Burger',
                description: 'Plant-based patty with fresh vegetables',
                category: burgerCategory._id,
                basePrice: 6.49,
                variants: [],
                addOns: [
                    { name: 'Extra Cheese', price: 0.50 },
                    { name: 'Avocado', price: 1.50 }
                ],
                isAvailable: true,
                isVegetarian: true
            },
            {
                name: 'Double Burger',
                description: 'Two beef patties with all the fixings',
                category: burgerCategory._id,
                basePrice: 8.99,
                variants: [],
                addOns: [
                    { name: 'Extra Cheese', price: 0.50 },
                    { name: 'Bacon', price: 1.00 }
                ],
                isAvailable: true,
                isVegetarian: false
            },
            // Pizzas
            {
                name: 'Margherita Pizza',
                description: 'Classic tomato sauce, mozzarella, basil',
                category: pizzaCategory._id,
                variants: [
                    { name: 'Small', price: 8.99 },
                    { name: 'Medium', price: 12.99 },
                    { name: 'Large', price: 16.99 }
                ],
                addOns: [
                    { name: 'Extra Cheese', price: 1.50 },
                    { name: 'Olives', price: 1.00 },
                    { name: 'Mushrooms', price: 1.00 }
                ],
                isAvailable: true,
                isVegetarian: true
            },
            {
                name: 'Pepperoni Pizza',
                description: 'Loaded with pepperoni and cheese',
                category: pizzaCategory._id,
                variants: [
                    { name: 'Small', price: 9.99 },
                    { name: 'Medium', price: 13.99 },
                    { name: 'Large', price: 17.99 }
                ],
                addOns: [
                    { name: 'Extra Cheese', price: 1.50 },
                    { name: 'Extra Pepperoni', price: 2.00 }
                ],
                isAvailable: true,
                isVegetarian: false
            },
            // Sides
            {
                name: 'French Fries',
                description: 'Crispy golden fries',
                category: sidesCategory._id,
                variants: [
                    { name: 'Small', price: 2.49 },
                    { name: 'Medium', price: 3.49 },
                    { name: 'Large', price: 4.49 }
                ],
                addOns: [
                    { name: 'Cheese Sauce', price: 0.75 },
                    { name: 'Bacon Bits', price: 1.00 }
                ],
                isAvailable: true,
                isVegetarian: true
            },
            {
                name: 'Chicken Nuggets',
                description: 'Crispy chicken nuggets',
                category: sidesCategory._id,
                variants: [
                    { name: '6 Pieces', price: 4.99 },
                    { name: '10 Pieces', price: 7.99 },
                    { name: '20 Pieces', price: 14.99 }
                ],
                addOns: [
                    { name: 'BBQ Sauce', price: 0.50 },
                    { name: 'Honey Mustard', price: 0.50 }
                ],
                isAvailable: true,
                isVegetarian: false
            },
            {
                name: 'Onion Rings',
                description: 'Crispy battered onion rings',
                category: sidesCategory._id,
                basePrice: 3.99,
                variants: [],
                addOns: [
                    { name: 'Ranch Dip', price: 0.50 }
                ],
                isAvailable: true,
                isVegetarian: true
            },
            // Drinks
            {
                name: 'Soft Drink',
                description: 'Coca-Cola, Sprite, Fanta',
                category: drinksCategory._id,
                variants: [
                    { name: 'Small', price: 1.99 },
                    { name: 'Medium', price: 2.49 },
                    { name: 'Large', price: 2.99 }
                ],
                addOns: [],
                isAvailable: true,
                isVegetarian: true
            },
            {
                name: 'Milkshake',
                description: 'Chocolate, Vanilla, or Strawberry',
                category: drinksCategory._id,
                variants: [
                    { name: 'Regular', price: 4.49 },
                    { name: 'Large', price: 5.99 }
                ],
                addOns: [
                    { name: 'Whipped Cream', price: 0.50 }
                ],
                isAvailable: true,
                isVegetarian: true
            },
            {
                name: 'Coffee',
                description: 'Freshly brewed coffee',
                category: drinksCategory._id,
                variants: [
                    { name: 'Small', price: 1.99 },
                    { name: 'Medium', price: 2.49 },
                    { name: 'Large', price: 2.99 }
                ],
                addOns: [
                    { name: 'Extra Shot', price: 0.75 }
                ],
                isAvailable: true,
                isVegetarian: true
            },
            // Combos
            {
                name: 'Burger Combo',
                description: 'Burger + Fries + Drink',
                category: combosCategory._id,
                basePrice: 9.99,
                variants: [],
                addOns: [],
                isAvailable: true,
                isVegetarian: false,
                isCombo: true,
                comboItems: ['Classic Burger', 'Medium Fries', 'Medium Drink']
            },
            {
                name: 'Family Meal',
                description: '2 Burgers + 2 Fries + 2 Drinks + 10 Nuggets',
                category: combosCategory._id,
                basePrice: 24.99,
                variants: [],
                addOns: [],
                isAvailable: true,
                isVegetarian: false,
                isCombo: true,
                comboItems: ['2 Burgers', '2 Medium Fries', '2 Medium Drinks', '10 Nuggets']
            }
        ]);
        console.log('🍔 Created sample menu items');

        console.log('\n✅ Database seeded successfully!');
        console.log('\n📝 Login credentials:');
        console.log('   Username: admin');
        console.log('   Password: admin123');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding database:', error);
        process.exit(1);
    }
};

seedDatabase();
