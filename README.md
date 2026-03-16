# 🍔 Fast Food Shop Billing System - POS

A complete Point of Sale (POS) system for fast food shops built with the MERN stack. This system is designed for single-shop, counter-based operations with one authorized user (cashier/admin).

## ✨ Key Features

### 🔐 Authentication
- Single user login system
- JWT token-based authentication
- Password change functionality
- Secure session management

### 🍕 Menu Management
- Support for **all fast food items**: Burgers, Pizza, Fries, Drinks, Combos, Desserts, etc.
- **Multiple variants** (sizes) per item: Small, Medium, Large, Extra Large
- **Add-ons** with individual pricing: Extra Cheese, Bacon, Sauces, etc.
- Category organization
- Vegetarian indicators
- Availability status
- Combo meal support

### 🛒 POS Billing Interface
- **Touch-friendly** menu grid for fast ordering
- Category-based filtering
- Real-time cart management
- Quantity controls
- Add-on selection per item
- **Automatic bill calculation**:
  - Subtotal
  - Tax (configurable rate)
  - Discount
  - Final total
- Multiple payment methods (Cash, Card, Digital Wallet)
- Change calculation
- **Auto-generated receipt numbers** (RCP-YYYYMMDD-XXXX)
- **Printable receipts**

### 📊 Sales Reporting
- Daily sales summaries
- Total revenue tracking
- Order count and average order value
- Order history with filtering
- Receipt reprinting

### ⚙️ Settings
- Shop information (name, address, phone, email)
- **Configurable tax rate**
- Currency symbol
- Receipt header and footer customization
- Password management

## 🚀 Tech Stack

### Backend
- **Node.js** + **Express.js** - Server framework
- **MongoDB** + **Mongoose** - Database
- **JWT** - Authentication
- **bcryptjs** - Password hashing

### Frontend
- **React** + **Vite** - UI framework
- **React Router** - Navigation
- **Axios** - HTTP client
- **Context API** - State management
- **Modern CSS** - Custom design system

## 📋 Prerequisites

- **Node.js** (v14+)
- **MongoDB** (local or Atlas)
- **npm** or **yarn**

## 🛠️ Installation

### 1. Navigate to Project

```bash
cd c:\Users\DELL\.gemini\antigravity\playground\ionic-juno
```

### 2. Backend Setup

```bash
cd backend

# Dependencies are already installed
# If needed: npm install

# Configure MongoDB connection in .env
# Default: mongodb://localhost:27017/pizza-management
```

**Environment Variables** (`backend/.env`):
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/pizza-management
JWT_SECRET=your-secret-key-change-this-in-production
```

### 3. Seed Database

```bash
npm run seed
```

This creates:
- ✅ Admin user (username: `admin`, password: `admin123`)
- ✅ 6 categories (Burgers, Pizza, Sides, Drinks, Combos, Desserts)
- ✅ 15+ sample menu items with variants and add-ons
- ✅ Default shop settings (10% tax rate)

### 4. Frontend Setup

```bash
cd ../frontend

# Dependencies are already installed
# If needed: npm install
```

## 🎯 Running the Application

### Start Backend

```bash
cd backend
npm run dev
```

Backend runs on: **http://localhost:5000**

### Start Frontend

```bash
cd frontend
npm run dev
```

Frontend runs on: **http://localhost:3000**

## 📱 Using the System

### 1. Login

- Navigate to `http://localhost:3000`
- **Username**: `admin`
- **Password**: `admin123`

### 2. POS Billing (Main Interface)

**Creating an Order:**
1. Select category or view all items
2. Click on item size/variant to add to cart
3. Select add-ons for each item (optional)
4. Adjust quantities using +/- buttons
5. Enter discount if applicable
6. Select payment method
7. Enter amount paid
8. Click "Complete Order"
9. View and print receipt

**Features:**
- Real-time total calculation
- Automatic tax application
- Change calculation
- Receipt generation with unique number

### 3. Sales Reports

- View daily sales summaries
- Filter by date
- See total revenue, order count, average order
- View detailed order history
- Reprint receipts

### 4. Menu Management

**Adding Menu Items:**
1. Go to Menu page
2. Click "Add Menu Item"
3. Fill in details:
   - Name and description
   - Select category
   - Add image URL (optional)
   - **For items with sizes**: Add variants (e.g., Small $8.99, Medium $12.99)
   - **For fixed-price items**: Set base price
   - Add add-ons with prices
   - Mark as vegetarian/combo if applicable
4. Click "Create"

**Managing Items:**
- Edit existing items
- Toggle availability
- Delete items
- Filter by category

### 5. Category Management

- Create categories (Burgers, Pizza, etc.)
- Edit category details
- Delete unused categories
- Toggle active status

### 6. Settings

**Shop Settings:**
- Update shop name, address, phone, email
- Set tax rate (percentage)
- Configure currency symbol

**Receipt Settings:**
- Customize receipt header
- Customize receipt footer

**Security:**
- Change password

## 🗂️ Project Structure

```
ionic-juno/
├── backend/
│   ├── models/
│   │   ├── User.js           # User authentication
│   │   ├── Category.js       # Food categories
│   │   ├── MenuItem.js       # Menu items with variants/add-ons
│   │   ├── Order.js          # Orders with auto receipt numbers
│   │   └── Settings.js       # Shop configuration
│   ├── routes/
│   │   ├── authRoutes.js     # Login, verify, change password
│   │   ├── categoryRoutes.js # Category CRUD
│   │   ├── menuRoutes.js     # Menu item CRUD
│   │   ├── orderRoutes.js    # Order processing
│   │   ├── salesRoutes.js    # Sales reporting
│   │   └── settingsRoutes.js # Settings management
│   ├── middleware/
│   │   └── authMiddleware.js # JWT verification
│   ├── seed.js               # Database seeding
│   ├── server.js             # Express server
│   └── .env                  # Environment config
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Login.jsx          # Login page
    │   │   ├── POSBilling.jsx     # Main POS interface
    │   │   ├── MenuManager.jsx    # Menu management
    │   │   ├── CategoryManager.jsx # Category management
    │   │   ├── SalesReport.jsx    # Sales dashboard
    │   │   ├── Settings.jsx       # Settings page
    │   │   ├── Dashboard.jsx      # Overview dashboard
    │   │   └── ProtectedRoute.jsx # Route protection
    │   ├── context/
    │   │   └── AuthContext.jsx    # Auth state management
    │   ├── utils/
    │   │   └── api.js             # API client
    │   ├── App.jsx                # Main app component
    │   ├── main.jsx               # Entry point
    │   └── index.css              # Design system
    ├── index.html
    └── vite.config.js
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `GET /api/auth/verify` - Verify token
- `POST /api/auth/change-password` - Change password

### Categories
- `GET /api/categories` - Get all categories
- `POST /api/categories` - Create category (protected)
- `PUT /api/categories/:id` - Update category (protected)
- `DELETE /api/categories/:id` - Delete category (protected)

### Menu Items
- `GET /api/menu` - Get all menu items (query: ?category=id&available=true)
- `POST /api/menu` - Create menu item (protected)
- `PUT /api/menu/:id` - Update menu item (protected)
- `DELETE /api/menu/:id` - Delete menu item (protected)

### Orders
- `GET /api/orders` - Get all orders (protected)
- `GET /api/orders/:id` - Get order by ID or receipt number
- `POST /api/orders` - Create order (auto-calculates total)
- `PUT /api/orders/:id` - Update order (protected)

### Sales
- `GET /api/sales/daily?date=YYYY-MM-DD` - Daily sales (protected)
- `GET /api/sales/range?startDate=...&endDate=...` - Date range (protected)
- `GET /api/sales/summary` - Overall statistics (protected)

### Settings
- `GET /api/settings` - Get shop settings
- `PUT /api/settings` - Update settings (protected)

## 💡 Key Concepts

### Receipt Number Format
- Pattern: `RCP-YYYYMMDD-XXXX`
- Example: `RCP-20260110-0001`
- Auto-increments daily

### Bill Calculation
```
Subtotal = Sum of all (item price × quantity)
Tax Amount = Subtotal × (Tax Rate / 100)
Total = Subtotal + Tax Amount - Discount
Change = Amount Paid - Total
```

### Item Pricing
- **Base Price**: For items without variants
- **Variant Price**: Overrides base price when selected
- **Add-ons**: Added to base/variant price
- **Item Total**: (Base/Variant + Add-ons) × Quantity

### Menu Item Types
1. **Simple Items**: Fixed price (e.g., Onion Rings - $3.99)
2. **Variant Items**: Multiple sizes (e.g., Pizza - S/M/L)
3. **Combo Items**: Bundle deals with fixed price

## 🎨 Design Features

- **POS-Optimized**: Large touch-friendly buttons
- **Real-time Updates**: Instant cart and total calculations
- **Responsive**: Works on desktop, tablet, mobile
- **Print-Ready**: Optimized receipt layout
- **Modern UI**: Gradients, shadows, smooth animations
- **Accessible**: Clear labels, good contrast

## 🐛 Troubleshooting

### MongoDB Connection Error
```bash
# Start MongoDB service
net start MongoDB  # Windows
sudo systemctl start mongod  # Linux/Mac
```

### Port Already in Use
- Backend (5000): Change in `backend/.env`
- Frontend (3000): Change in `frontend/vite.config.js`

### Authentication Issues
- Clear browser localStorage
- Re-login with credentials
- Check JWT_SECRET in `.env`

### Receipt Not Printing
- Use browser print (Ctrl+P / Cmd+P)
- Check print preview
- Ensure receipt modal is open

## 🔒 Security Notes

- Change default admin password after first login
- Update JWT_SECRET in production
- Use HTTPS in production
- Keep MongoDB credentials secure
- Regular backups recommended

## 📝 Default Data

**Admin User:**
- Username: `admin`
- Password: `admin123`

**Categories:**
- Burgers, Pizza, Sides, Drinks, Combos, Desserts

**Sample Items:**
- Classic Burger, Veggie Burger, Double Burger
- Margherita Pizza, Pepperoni Pizza
- French Fries, Chicken Nuggets, Onion Rings
- Soft Drinks, Milkshakes, Coffee
- Burger Combo, Family Meal

**Settings:**
- Tax Rate: 10%
- Currency: $
- Shop Name: Fast Food Shop

## 🚀 Production Deployment

1. Set strong JWT_SECRET
2. Use MongoDB Atlas or secure MongoDB instance
3. Enable HTTPS
4. Set NODE_ENV=production
5. Build frontend: `npm run build`
6. Serve with nginx or similar
7. Regular database backups
8. Monitor logs and errors

## 📄 License

This project is for educational and commercial use.

---

**Built with ❤️ using the MERN Stack**

**Happy Billing! 🍔🍕**
