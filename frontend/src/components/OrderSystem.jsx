import { useState, useEffect } from 'react';
import { pizzaAPI, categoryAPI, orderAPI } from '../utils/api';

function OrderSystem() {
    const [pizzas, setPizzas] = useState([]);
    const [categories, setCategories] = useState([]);
    const [cart, setCart] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState('');
    const [showCheckout, setShowCheckout] = useState(false);
    const [customerInfo, setCustomerInfo] = useState({
        customerName: '',
        customerPhone: '',
        customerAddress: '',
        notes: ''
    });
    const [billSettings, setBillSettings] = useState({
        deliveryCharges: 5.00,
        tax: 0,
        discount: 0
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [orders, setOrders] = useState([]);
    const [showOrders, setShowOrders] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        if (selectedCategory) {
            fetchPizzasByCategory(selectedCategory);
        } else {
            fetchPizzas();
        }
    }, [selectedCategory]);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [pizzasRes, categoriesRes, ordersRes] = await Promise.all([
                pizzaAPI.getAll(),
                categoryAPI.getAll(),
                orderAPI.getAll()
            ]);
            setPizzas(pizzasRes.data.filter(p => p.isAvailable));
            setCategories(categoriesRes.data);
            setOrders(ordersRes.data);
        } catch (error) {
            setError('Failed to fetch data');
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchPizzas = async () => {
        try {
            const response = await pizzaAPI.getAll();
            setPizzas(response.data.filter(p => p.isAvailable));
        } catch (error) {
            console.error('Error fetching pizzas:', error);
        }
    };

    const fetchPizzasByCategory = async (categoryId) => {
        try {
            const response = await pizzaAPI.getAll(categoryId);
            setPizzas(response.data.filter(p => p.isAvailable));
        } catch (error) {
            console.error('Error fetching pizzas:', error);
        }
    };

    const addToCart = (pizza, size) => {
        const sizeInfo = pizza.sizes.find(s => s.name === size);
        if (!sizeInfo) return;

        const cartItem = {
            pizza: pizza._id,
            pizzaName: pizza.name,
            size: size,
            price: sizeInfo.price,
            quantity: 1
        };

        const existingIndex = cart.findIndex(
            item => item.pizza === pizza._id && item.size === size
        );

        if (existingIndex >= 0) {
            const newCart = [...cart];
            newCart[existingIndex].quantity += 1;
            setCart(newCart);
        } else {
            setCart([...cart, cartItem]);
        }

        setSuccess(`Added ${pizza.name} (${size}) to cart!`);
        setTimeout(() => setSuccess(''), 2000);
    };

    const updateQuantity = (index, change) => {
        const newCart = [...cart];
        newCart[index].quantity = Math.max(1, newCart[index].quantity + change);
        setCart(newCart);
    };

    const removeFromCart = (index) => {
        setCart(cart.filter((_, i) => i !== index));
    };

    const calculateSubtotal = () => {
        return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    };

    const calculateTotal = () => {
        const subtotal = calculateSubtotal();
        return subtotal + billSettings.deliveryCharges + billSettings.tax - billSettings.discount;
    };

    const handleCustomerInfoChange = (e) => {
        const { name, value } = e.target;
        setCustomerInfo(prev => ({ ...prev, [name]: value }));
    };

    const handleBillSettingsChange = (e) => {
        const { name, value } = e.target;
        setBillSettings(prev => ({ ...prev, [name]: parseFloat(value) || 0 }));
    };

    const handlePlaceOrder = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (cart.length === 0) {
            setError('Your cart is empty!');
            return;
        }

        const orderData = {
            ...customerInfo,
            items: cart,
            subtotal: calculateSubtotal(),
            deliveryCharges: billSettings.deliveryCharges,
            tax: billSettings.tax,
            discount: billSettings.discount,
            total: calculateTotal()
        };

        try {
            await orderAPI.create(orderData);
            setSuccess('Order placed successfully!');
            setCart([]);
            setCustomerInfo({
                customerName: '',
                customerPhone: '',
                customerAddress: '',
                notes: ''
            });
            setShowCheckout(false);
            fetchData();
            setTimeout(() => setSuccess(''), 3000);
        } catch (error) {
            setError(error.response?.data?.error || 'Failed to place order');
        }
    };

    const handleUpdateOrderStatus = async (orderId, newStatus) => {
        try {
            await orderAPI.update(orderId, { status: newStatus });
            setSuccess('Order status updated!');
            fetchData();
            setTimeout(() => setSuccess(''), 2000);
        } catch (error) {
            setError('Failed to update order status');
        }
    };

    const getStatusBadgeClass = (status) => {
        const statusMap = {
            'Pending': 'badge-warning',
            'Confirmed': 'badge-info',
            'Preparing': 'badge-info',
            'Out for Delivery': 'badge-primary',
            'Delivered': 'badge-success',
            'Cancelled': 'badge-error'
        };
        return statusMap[status] || 'badge-info';
    };

    if (loading) {
        return (
            <div className="flex-center" style={{ minHeight: '400px' }}>
                <div className="loading" style={{ width: '40px', height: '40px', borderWidth: '4px' }}></div>
            </div>
        );
    }

    return (
        <div>
            <div className="flex-between mb-xl">
                <h1>Order System</h1>
                <div className="flex gap-sm">
                    <button
                        onClick={() => setShowOrders(!showOrders)}
                        className="btn btn-secondary"
                    >
                        {showOrders ? '🛒 New Order' : '📦 View Orders'}
                    </button>
                    {cart.length > 0 && !showOrders && (
                        <button onClick={() => setShowCheckout(true)} className="btn btn-primary btn-lg">
                            🛒 Checkout ({cart.length})
                        </button>
                    )}
                </div>
            </div>

            {success && (
                <div className="alert alert-success">
                    <span>✅</span>
                    <span>{success}</span>
                </div>
            )}

            {error && (
                <div className="alert alert-error">
                    <span>❌</span>
                    <span>{error}</span>
                </div>
            )}

            {showOrders ? (
                <div>
                    <h2 className="mb-lg">All Orders</h2>
                    {orders.length === 0 ? (
                        <div className="card text-center">
                            <div className="card-body">
                                <div style={{ fontSize: '4rem', marginBottom: 'var(--spacing-lg)' }}>📦</div>
                                <h3>No Orders Yet</h3>
                                <p style={{ color: 'var(--neutral-600)' }}>Orders will appear here once placed</p>
                            </div>
                        </div>
                    ) : (
                        <div className="grid grid-2">
                            {orders.map((order) => (
                                <div key={order._id} className="card">
                                    <div className="card-header">
                                        <div>
                                            <h4 className="card-title">{order.customerName}</h4>
                                            <p style={{ fontSize: '0.9rem', color: 'var(--neutral-500)', margin: 0 }}>
                                                {order.customerPhone}
                                            </p>
                                        </div>
                                        <span className={`badge ${getStatusBadgeClass(order.status)}`}>
                                            {order.status}
                                        </span>
                                    </div>
                                    <div className="card-body">
                                        <p style={{ marginBottom: 'var(--spacing-sm)' }}>
                                            <strong>Address:</strong> {order.customerAddress}
                                        </p>
                                        <p style={{ marginBottom: 'var(--spacing-md)' }}>
                                            <strong>Items:</strong>
                                        </p>
                                        <ul style={{ listStyle: 'none', padding: 0, marginBottom: 'var(--spacing-md)' }}>
                                            {order.items.map((item, idx) => (
                                                <li key={idx} className="flex-between" style={{ marginBottom: 'var(--spacing-xs)' }}>
                                                    <span>{item.pizzaName} ({item.size}) x{item.quantity}</span>
                                                    <span>${item.subtotal.toFixed(2)}</span>
                                                </li>
                                            ))}
                                        </ul>
                                        <div style={{ borderTop: '1px solid var(--neutral-200)', paddingTop: 'var(--spacing-sm)' }}>
                                            <div className="flex-between" style={{ marginBottom: 'var(--spacing-xs)' }}>
                                                <span>Subtotal:</span>
                                                <span>${order.subtotal.toFixed(2)}</span>
                                            </div>
                                            <div className="flex-between" style={{ marginBottom: 'var(--spacing-xs)' }}>
                                                <span>Delivery:</span>
                                                <span>${order.deliveryCharges.toFixed(2)}</span>
                                            </div>
                                            {order.tax > 0 && (
                                                <div className="flex-between" style={{ marginBottom: 'var(--spacing-xs)' }}>
                                                    <span>Tax:</span>
                                                    <span>${order.tax.toFixed(2)}</span>
                                                </div>
                                            )}
                                            {order.discount > 0 && (
                                                <div className="flex-between" style={{ marginBottom: 'var(--spacing-xs)', color: 'var(--success)' }}>
                                                    <span>Discount:</span>
                                                    <span>-${order.discount.toFixed(2)}</span>
                                                </div>
                                            )}
                                            <div className="flex-between" style={{ fontWeight: '700', fontSize: '1.1rem', marginTop: 'var(--spacing-sm)' }}>
                                                <span>Total:</span>
                                                <span style={{ color: 'var(--primary-600)' }}>${order.total.toFixed(2)}</span>
                                            </div>
                                        </div>
                                        {order.notes && (
                                            <p style={{ marginTop: 'var(--spacing-md)', fontSize: '0.9rem', color: 'var(--neutral-600)' }}>
                                                <strong>Notes:</strong> {order.notes}
                                            </p>
                                        )}
                                    </div>
                                    <div className="card-footer">
                                        <select
                                            className="form-select"
                                            value={order.status}
                                            onChange={(e) => handleUpdateOrderStatus(order._id, e.target.value)}
                                            style={{ flex: 1 }}
                                        >
                                            <option value="Pending">Pending</option>
                                            <option value="Confirmed">Confirmed</option>
                                            <option value="Preparing">Preparing</option>
                                            <option value="Out for Delivery">Out for Delivery</option>
                                            <option value="Delivered">Delivered</option>
                                            <option value="Cancelled">Cancelled</option>
                                        </select>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            ) : (
                <>
                    {categories.length > 0 && (
                        <div className="card mb-lg">
                            <div className="card-body">
                                <label className="form-label">Filter by Category</label>
                                <select
                                    className="form-select"
                                    value={selectedCategory}
                                    onChange={(e) => setSelectedCategory(e.target.value)}
                                >
                                    <option value="">All Categories</option>
                                    {categories.map((cat) => (
                                        <option key={cat._id} value={cat._id}>{cat.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    )}

                    {pizzas.length === 0 ? (
                        <div className="card text-center">
                            <div className="card-body">
                                <div style={{ fontSize: '4rem', marginBottom: 'var(--spacing-lg)' }}>🍕</div>
                                <h3>No Pizzas Available</h3>
                                <p style={{ color: 'var(--neutral-600)' }}>
                                    {selectedCategory ? 'No pizzas available in this category' : 'Please add some pizzas first'}
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="grid grid-3">
                            {pizzas.map((pizza) => (
                                <div key={pizza._id} className="card">
                                    {pizza.image && (
                                        <div style={{
                                            width: '100%',
                                            height: '180px',
                                            background: `url(${pizza.image}) center/cover`,
                                            borderRadius: 'var(--radius-lg)',
                                            marginBottom: 'var(--spacing-md)'
                                        }}></div>
                                    )}
                                    <div className="card-header">
                                        <h3 className="card-title">{pizza.name}</h3>
                                        {pizza.isVegetarian && <span className="badge badge-success">🌱 Veg</span>}
                                    </div>
                                    <div className="card-body">
                                        <p style={{ color: 'var(--neutral-600)', marginBottom: 'var(--spacing-md)' }}>
                                            {pizza.description}
                                        </p>
                                        <div>
                                            <strong style={{ display: 'block', marginBottom: 'var(--spacing-sm)' }}>Select Size:</strong>
                                            {pizza.sizes.map((size) => (
                                                <button
                                                    key={size.name}
                                                    onClick={() => addToCart(pizza, size.name)}
                                                    className="btn btn-outline btn-sm"
                                                    style={{ marginRight: 'var(--spacing-xs)', marginBottom: 'var(--spacing-xs)' }}
                                                >
                                                    {size.name} - ${size.price.toFixed(2)}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </>
            )}

            {showCheckout && (
                <div className="modal-overlay" onClick={() => setShowCheckout(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '800px' }}>
                        <div className="modal-header">
                            <h2 className="modal-title">Checkout</h2>
                            <button onClick={() => setShowCheckout(false)} className="modal-close">
                                ✕
                            </button>
                        </div>
                        <form onSubmit={handlePlaceOrder}>
                            <div className="modal-body">
                                {error && (
                                    <div className="alert alert-error">
                                        <span>❌</span>
                                        <span>{error}</span>
                                    </div>
                                )}

                                <h3 style={{ marginBottom: 'var(--spacing-md)' }}>Cart Items</h3>
                                <div style={{ marginBottom: 'var(--spacing-xl)' }}>
                                    {cart.map((item, index) => (
                                        <div key={index} className="flex-between" style={{
                                            padding: 'var(--spacing-md)',
                                            background: 'var(--neutral-50)',
                                            borderRadius: 'var(--radius-md)',
                                            marginBottom: 'var(--spacing-sm)'
                                        }}>
                                            <div>
                                                <strong>{item.pizzaName}</strong> ({item.size})
                                                <br />
                                                <span style={{ color: 'var(--neutral-600)' }}>
                                                    ${item.price.toFixed(2)} each
                                                </span>
                                            </div>
                                            <div className="flex gap-sm" style={{ alignItems: 'center' }}>
                                                <button
                                                    type="button"
                                                    onClick={() => updateQuantity(index, -1)}
                                                    className="btn btn-outline btn-sm"
                                                >
                                                    −
                                                </button>
                                                <span style={{ minWidth: '30px', textAlign: 'center', fontWeight: '600' }}>
                                                    {item.quantity}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => updateQuantity(index, 1)}
                                                    className="btn btn-outline btn-sm"
                                                >
                                                    +
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => removeFromCart(index)}
                                                    className="btn btn-danger btn-sm"
                                                >
                                                    🗑️
                                                </button>
                                                <span style={{ minWidth: '80px', textAlign: 'right', fontWeight: '600', color: 'var(--primary-600)' }}>
                                                    ${(item.price * item.quantity).toFixed(2)}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <h3 style={{ marginBottom: 'var(--spacing-md)' }}>Bill Summary</h3>
                                <div style={{
                                    padding: 'var(--spacing-lg)',
                                    background: 'var(--primary-50)',
                                    borderRadius: 'var(--radius-lg)',
                                    marginBottom: 'var(--spacing-xl)'
                                }}>
                                    <div className="flex-between" style={{ marginBottom: 'var(--spacing-sm)' }}>
                                        <span>Subtotal:</span>
                                        <strong>${calculateSubtotal().toFixed(2)}</strong>
                                    </div>
                                    <div className="flex-between" style={{ marginBottom: 'var(--spacing-sm)' }}>
                                        <span>Delivery Charges:</span>
                                        <input
                                            type="number"
                                            name="deliveryCharges"
                                            value={billSettings.deliveryCharges}
                                            onChange={handleBillSettingsChange}
                                            className="form-input"
                                            min="0"
                                            step="0.01"
                                            style={{ width: '120px', textAlign: 'right', padding: 'var(--spacing-xs)' }}
                                        />
                                    </div>
                                    <div className="flex-between" style={{ marginBottom: 'var(--spacing-sm)' }}>
                                        <span>Tax:</span>
                                        <input
                                            type="number"
                                            name="tax"
                                            value={billSettings.tax}
                                            onChange={handleBillSettingsChange}
                                            className="form-input"
                                            min="0"
                                            step="0.01"
                                            style={{ width: '120px', textAlign: 'right', padding: 'var(--spacing-xs)' }}
                                        />
                                    </div>
                                    <div className="flex-between" style={{ marginBottom: 'var(--spacing-md)' }}>
                                        <span>Discount:</span>
                                        <input
                                            type="number"
                                            name="discount"
                                            value={billSettings.discount}
                                            onChange={handleBillSettingsChange}
                                            className="form-input"
                                            min="0"
                                            step="0.01"
                                            style={{ width: '120px', textAlign: 'right', padding: 'var(--spacing-xs)' }}
                                        />
                                    </div>
                                    <div className="flex-between" style={{
                                        paddingTop: 'var(--spacing-md)',
                                        borderTop: '2px solid var(--primary-300)',
                                        fontSize: '1.25rem',
                                        fontWeight: '700'
                                    }}>
                                        <span>Total:</span>
                                        <span style={{ color: 'var(--primary-600)' }}>${calculateTotal().toFixed(2)}</span>
                                    </div>
                                </div>

                                <h3 style={{ marginBottom: 'var(--spacing-md)' }}>Customer Information</h3>
                                <div className="form-group">
                                    <label htmlFor="customerName" className="form-label">Name *</label>
                                    <input
                                        type="text"
                                        id="customerName"
                                        name="customerName"
                                        className="form-input"
                                        value={customerInfo.customerName}
                                        onChange={handleCustomerInfoChange}
                                        required
                                        placeholder="Enter customer name"
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="customerPhone" className="form-label">Phone *</label>
                                    <input
                                        type="tel"
                                        id="customerPhone"
                                        name="customerPhone"
                                        className="form-input"
                                        value={customerInfo.customerPhone}
                                        onChange={handleCustomerInfoChange}
                                        required
                                        placeholder="Enter phone number"
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="customerAddress" className="form-label">Delivery Address *</label>
                                    <textarea
                                        id="customerAddress"
                                        name="customerAddress"
                                        className="form-textarea"
                                        value={customerInfo.customerAddress}
                                        onChange={handleCustomerInfoChange}
                                        required
                                        placeholder="Enter delivery address"
                                    ></textarea>
                                </div>

                                <div className="form-group">
                                    <label htmlFor="notes" className="form-label">Special Instructions</label>
                                    <textarea
                                        id="notes"
                                        name="notes"
                                        className="form-textarea"
                                        value={customerInfo.notes}
                                        onChange={handleCustomerInfoChange}
                                        placeholder="Any special requests or notes"
                                    ></textarea>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" onClick={() => setShowCheckout(false)} className="btn btn-outline">
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary btn-lg">
                                    Place Order - ${calculateTotal().toFixed(2)}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default OrderSystem;
