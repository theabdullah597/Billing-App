import { useState, useEffect, useRef } from 'react';
import { menuAPI, categoryAPI, orderAPI, settingsAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';

function POSBilling() {
    const { user } = useAuth();
    const [menuItems, setMenuItems] = useState([]);
    const [categories, setCategories] = useState([]);
    const [settings, setSettings] = useState(null);
    const [selectedCategory, setSelectedCategory] = useState('');
    const [cart, setCart] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showReceipt, setShowReceipt] = useState(false);
    const [lastOrder, setLastOrder] = useState(null);
    const [discount, setDiscount] = useState(0);
    const [paymentMethod, setPaymentMethod] = useState('Cash');
    const [amountPaid, setAmountPaid] = useState(0);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');
    const receiptRef = useRef();

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        if (selectedCategory) {
            fetchMenuByCategory(selectedCategory);
        } else {
            fetchMenu();
        }
    }, [selectedCategory]);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [menuRes, categoriesRes, settingsRes] = await Promise.all([
                menuAPI.getAll(null, true),
                categoryAPI.getAll(),
                settingsAPI.get()
            ]);
            setMenuItems(menuRes.data);
            setCategories(categoriesRes.data.filter(c => c.isActive));
            setSettings(settingsRes.data);
        } catch (error) {
            setError('Failed to load data');
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchMenu = async () => {
        try {
            const response = await menuAPI.getAll(null, true);
            setMenuItems(response.data);
        } catch (error) {
            console.error('Error fetching menu:', error);
        }
    };

    const fetchMenuByCategory = async (categoryId) => {
        try {
            const response = await menuAPI.getAll(categoryId, true);
            setMenuItems(response.data);
        } catch (error) {
            console.error('Error fetching menu:', error);
        }
    };

    const addToCart = (item, variant = null) => {
        const cartItem = {
            menuItem: item._id,
            itemName: item.name,
            basePrice: item.basePrice || 0,
            variant: variant,
            addOns: [],
            quantity: 1
        };

        // Calculate item price
        let itemPrice = variant ? variant.price : item.basePrice;
        cartItem.itemTotal = itemPrice;

        setCart([...cart, cartItem]);
        setSuccess(`Added ${item.name} to cart`);
        setTimeout(() => setSuccess(''), 2000);
    };

    const updateQuantity = (index, change) => {
        const newCart = [...cart];
        newCart[index].quantity = Math.max(1, newCart[index].quantity + change);

        // Recalculate item total
        let itemPrice = newCart[index].variant ? newCart[index].variant.price : newCart[index].basePrice;
        if (newCart[index].addOns && newCart[index].addOns.length > 0) {
            itemPrice += newCart[index].addOns.reduce((sum, addon) => sum + addon.price, 0);
        }
        newCart[index].itemTotal = itemPrice * newCart[index].quantity;

        setCart(newCart);
    };

    const removeFromCart = (index) => {
        setCart(cart.filter((_, i) => i !== index));
    };

    const toggleAddOn = (cartIndex, addOn) => {
        const newCart = [...cart];
        const item = newCart[cartIndex];

        const existingIndex = item.addOns.findIndex(a => a.name === addOn.name);

        if (existingIndex >= 0) {
            item.addOns.splice(existingIndex, 1);
        } else {
            item.addOns.push(addOn);
        }

        // Recalculate item total
        let itemPrice = item.variant ? item.variant.price : item.basePrice;
        if (item.addOns && item.addOns.length > 0) {
            itemPrice += item.addOns.reduce((sum, addon) => sum + addon.price, 0);
        }
        item.itemTotal = itemPrice * item.quantity;

        setCart(newCart);
    };

    const calculateSubtotal = () => {
        return cart.reduce((sum, item) => sum + item.itemTotal, 0);
    };

    const calculateTax = () => {
        const subtotal = calculateSubtotal();
        const taxRate = settings?.taxRate || 0;
        return (subtotal * taxRate) / 100;
    };

    const calculateTotal = () => {
        return calculateSubtotal() + calculateTax() - discount;
    };

    const clearCart = () => {
        if (cart.length > 0 && !window.confirm('Clear all items from cart?')) {
            return;
        }
        setCart([]);
        setDiscount(0);
        setAmountPaid(0);
        setPaymentMethod('Cash');
    };

    const handlePlaceOrder = async () => {
        if (cart.length === 0) {
            setError('Cart is empty!');
            setTimeout(() => setError(''), 3000);
            return;
        }

        const total = calculateTotal();
        const paid = amountPaid || total;

        try {
            setError(''); // Clear any previous errors
            const orderData = {
                items: cart,
                discount,
                paymentMethod,
                amountPaid: paid,
                change: Math.max(0, paid - total),
                cashier: user._id || user.id // Fix: Ensure correct ID is used
            };

            const response = await orderAPI.create(orderData);
            setLastOrder(response.data);
            setShowReceipt(true);
            setSuccess(`Order placed! Receipt #${response.data.receiptNumber}`);

            // Clear cart after successful order
            setCart([]);
            setDiscount(0);
            setAmountPaid(0);
            setPaymentMethod('Cash');

            setTimeout(() => setSuccess(''), 3000);
        } catch (error) {
            console.error('Order creation error:', error);
            // Fix: Show specific error message from backend
            const detailedError = error.response?.data?.message || error.response?.data?.error || error.message;
            const errorMsg = `Order Failed: ${detailedError}`;
            setError(errorMsg);
            setTimeout(() => setError(''), 10000); // 10s to read
        }
    };

    const printReceipt = () => {
        window.print();
    };

    if (loading) {
        return (
            <div className="flex-center" style={{ minHeight: '400px' }}>
                <div className="loading" style={{ width: '50px', height: '50px', borderWidth: '5px' }}></div>
            </div>
        );
    }

    return (
        <div>
            <div className="flex-between mb-lg">
                <h1 className="flex-center gap-sm">🛒 <span style={{ fontSize: '1.8rem' }}>POS Terminal</span></h1>
                {cart.length > 0 && (
                    <button onClick={clearCart} className="btn btn-outline btn-danger-hover">
                        🗑️ Clear Cart
                    </button>
                )}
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

            <div className="pos-layout" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--spacing-lg)' }}>
                {/* Menu Section */}
                <div className="menu-section" style={{ gridColumn: 'span 2' }}>
                    {/* Category Tabs */}
                    <div className="category-scroll" style={{
                        display: 'flex',
                        gap: 'var(--spacing-sm)',
                        marginBottom: 'var(--spacing-lg)',
                        overflowX: 'auto',
                        paddingBottom: '5px'
                    }}>
                        <button
                            onClick={() => setSelectedCategory('')}
                            className={`btn ${selectedCategory === '' ? 'btn-primary' : 'btn-outline'}`}
                            style={{ whiteSpace: 'nowrap' }}
                        >
                            All Items
                        </button>
                        {categories.map((cat) => (
                            <button
                                key={cat._id}
                                onClick={() => setSelectedCategory(cat._id)}
                                className={`btn ${selectedCategory === cat._id ? 'btn-primary' : 'btn-outline'}`}
                                style={{ whiteSpace: 'nowrap' }}
                            >
                                {cat.name}
                            </button>
                        ))}
                    </div>

                    {/* Menu Grid */}
                    <div className="grid grid-3">
                        {menuItems.map((item) => (
                            <div key={item._id} className="card menu-item-card" onClick={() => !item.variants?.length ? addToCart(item) : null} style={{ cursor: 'pointer', transition: 'all 0.2s' }}>
                                <div className="card-header" style={{ paddingBottom: 'var(--spacing-xs)', border: 'none', marginBottom: 'var(--spacing-xs)' }}>
                                    <div className="flex-between">
                                        <h4 className="card-title" style={{ fontSize: '1.1rem', margin: 0 }}>{item.name}</h4>
                                        {item.isVegetarian && <span className="badge badge-success" style={{ fontSize: '0.7rem' }}>VEG</span>}
                                    </div>
                                </div>
                                <div className="card-body" style={{ marginBottom: 'var(--spacing-sm)' }}>
                                    <p style={{ fontSize: '0.85rem', color: 'var(--neutral-600)', marginBottom: 'var(--spacing-md)', minHeight: '40px', lineHeight: '1.4' }}>
                                        {item.description}
                                    </p>

                                    {/* Variants */}
                                    {item.variants && item.variants.length > 0 ? (
                                        <div className="variant-options">
                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                                                {item.variants.map((variant) => (
                                                    <button
                                                        key={variant.name}
                                                        onClick={(e) => { e.stopPropagation(); addToCart(item, variant); }}
                                                        className="btn btn-primary btn-sm"
                                                        style={{ fontSize: '0.8rem', padding: '4px 8px' }}
                                                    >
                                                        {variant.name} ${variant.price.toFixed(2)}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    ) : (
                                        <div style={{ fontWeight: 'bold', color: 'var(--primary-600)', fontSize: '1.1rem' }}>
                                            ${item.basePrice.toFixed(2)}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>

                    {menuItems.length === 0 && (
                        <div className="card text-center">
                            <div className="card-body">
                                <p style={{ color: 'var(--neutral-600)' }}>No items available in this category</p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Cart Section */}
                <div className="cart-section" style={{ minWidth: '300px' }}>
                    <div className="card" style={{ position: 'sticky', top: 'calc(var(--spacing-lg) + 80px)', maxHeight: 'calc(100vh - 120px)', display: 'flex', flexDirection: 'column' }}>
                        <div className="card-header" style={{ marginBottom: 'var(--spacing-md)' }}>
                            <h3 className="card-title flex-between">
                                <span>Current Order</span>
                                <span className="badge badge-primary">{cart.reduce((acc, item) => acc + item.quantity, 0)} Items</span>
                            </h3>
                        </div>
                        <div className="card-body" style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', padding: 0, marginBottom: 0 }}>
                            {cart.length === 0 ? (
                                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--neutral-500)', flexDirection: 'column' }}>
                                    <span style={{ fontSize: '3rem', marginBottom: '1rem' }}>🛒</span>
                                    <p>Cart is empty</p>
                                </div>
                            ) : (
                                <>
                                    <div className="cart-items" style={{ overflowY: 'auto', flex: 1, paddingRight: '5px', marginBottom: 'var(--spacing-md)' }}>
                                        {cart.map((item, index) => {
                                            const menuItem = menuItems.find(m => m._id === item.menuItem);
                                            return (
                                                <div key={index} style={{
                                                    padding: 'var(--spacing-sm)',
                                                    background: 'var(--neutral-50)',
                                                    borderRadius: 'var(--radius-md)',
                                                    marginBottom: 'var(--spacing-sm)',
                                                    border: '1px solid var(--neutral-200)'
                                                }}>
                                                    <div className="flex-between" style={{ marginBottom: 'var(--spacing-xs)' }}>
                                                        <strong style={{ fontSize: '0.9rem', color: 'var(--neutral-800)' }}>{item.itemName}</strong>
                                                        <span style={{ fontSize: '0.9rem', fontWeight: 'bold' }}>${item.itemTotal.toFixed(2)}</span>
                                                    </div>

                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                                        <div style={{ fontSize: '0.8rem', color: 'var(--neutral-600)' }}>
                                                            {item.variant && <div>Size: {item.variant.name}</div>}
                                                            {menuItem && menuItem.addOns && menuItem.addOns.length > 0 && (
                                                                <div style={{ marginTop: '4px' }}>
                                                                    {menuItem.addOns.map((addon) => (
                                                                        <div key={addon.name} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                                            <input
                                                                                type="checkbox"
                                                                                checked={item.addOns.some(a => a.name === addon.name)}
                                                                                onChange={() => toggleAddOn(index, addon)}
                                                                                style={{ width: '12px', height: '12px' }}
                                                                            />
                                                                            {addon.name} (+${addon.price})
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            )}
                                                        </div>

                                                        <div className="flex-center gap-xs" style={{ background: 'white', borderRadius: 'var(--radius-sm)', border: '1px solid var(--neutral-300)' }}>
                                                            <button onClick={() => updateQuantity(index, -1)} className="btn-icon-sm" style={{ padding: '0 6px' }}>-</button>
                                                            <span style={{ fontSize: '0.9rem', width: '20px', textAlign: 'center', fontWeight: '600' }}>{item.quantity}</span>
                                                            <button onClick={() => updateQuantity(index, 1)} className="btn-icon-sm" style={{ padding: '0 6px' }}>+</button>
                                                        </div>
                                                    </div>

                                                    <div style={{ textAlign: 'right', marginTop: '4px' }}>
                                                        <button onClick={() => removeFromCart(index)} style={{ color: 'var(--error)', background: 'none', border: 'none', fontSize: '0.75rem', cursor: 'pointer', textDecoration: 'underline' }}>Remove</button>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {/* Bill Summary */}
                                    <div style={{
                                        padding: 'var(--spacing-md)',
                                        background: 'var(--primary-900)',
                                        color: 'white',
                                        borderRadius: 'var(--radius-lg)',
                                        marginTop: 'auto'
                                    }}>
                                        <div className="flex-between" style={{ marginBottom: '4px', opacity: 0.9, fontSize: '0.9rem' }}>
                                            <span>Subtotal</span>
                                            <span>${calculateSubtotal().toFixed(2)}</span>
                                        </div>
                                        <div className="flex-between" style={{ marginBottom: '4px', opacity: 0.9, fontSize: '0.9rem' }}>
                                            <span>Tax</span>
                                            <span>${calculateTax().toFixed(2)}</span>
                                        </div>
                                        <div className="flex-between" style={{ marginBottom: '8px', opacity: 0.9, fontSize: '0.9rem' }}>
                                            <span>Discount</span>
                                            <input
                                                type="number"
                                                value={discount}
                                                onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                                                style={{ width: '60px', textAlign: 'right', padding: '2px', borderRadius: '4px', border: 'none', color: 'black' }}
                                            />
                                        </div>
                                        <div className="flex-between" style={{
                                            paddingTop: '8px',
                                            borderTop: '1px solid rgba(255,255,255,0.2)',
                                            fontSize: '1.4rem',
                                            fontWeight: '700'
                                        }}>
                                            <span>Total</span>
                                            <span>${calculateTotal().toFixed(2)}</span>
                                        </div>
                                    </div>

                                    {/* Payment */}
                                    <div style={{ marginTop: 'var(--spacing-md)' }}>
                                        <div className="grid grid-2 gap-sm" style={{ marginBottom: 'var(--spacing-sm)' }}>
                                            <select
                                                className="form-select"
                                                value={paymentMethod}
                                                onChange={(e) => setPaymentMethod(e.target.value)}
                                                style={{ padding: '8px' }}
                                            >
                                                <option value="Cash">💵 Cash</option>
                                                <option value="Card">💳 Card</option>
                                                <option value="Digital Wallet">📱 Wallet</option>
                                            </select>
                                            <input
                                                type="number"
                                                className="form-input"
                                                value={amountPaid}
                                                onChange={(e) => setAmountPaid(parseFloat(e.target.value) || 0)}
                                                placeholder="Paid Amount"
                                                style={{ padding: '8px' }}
                                            />
                                        </div>

                                        <button
                                            onClick={handlePlaceOrder}
                                            className="btn btn-primary btn-lg"
                                            style={{ width: '100%', fontSize: '1.2rem', padding: '1rem' }}
                                        >
                                            Pay & Print
                                        </button>

                                        {amountPaid > 0 && amountPaid >= calculateTotal() && (
                                            <div className="text-center mt-sm" style={{ color: 'var(--success)', fontWeight: 'bold' }}>
                                                Change Due: ${(amountPaid - calculateTotal()).toFixed(2)}
                                            </div>
                                        )}
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Receipt Modal - Optimized for Thermal Printer */}
            {showReceipt && lastOrder && (
                <div className="modal-overlay" onClick={() => setShowReceipt(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '350px', padding: 0 }}>
                        <div className="modal-header" style={{ padding: '10px 15px' }}>
                            <h3 className="modal-title" style={{ fontSize: '1.2rem' }}>Receipt</h3>
                            <button onClick={() => setShowReceipt(false)} className="modal-close" style={{ width: '24px', height: '24px', fontSize: '1.2rem' }}>✕</button>
                        </div>

                        {/* Printable Area */}
                        <div className="modal-body receipt-print" ref={receiptRef} style={{
                            fontFamily: '"Courier New", Courier, monospace',
                            fontSize: '12px',
                            lineHeight: '1.2',
                            padding: '10px',
                            color: '#000',
                            textAlign: 'center',
                            width: '100%'
                        }}>
                            <div style={{ fontWeight: 'bold', fontSize: '16px', marginBottom: '5px', textTransform: 'uppercase' }}>
                                {settings?.shopName || 'FAST FOOD'}
                            </div>
                            <div style={{ marginBottom: '8px' }}>
                                {settings?.address && <div>{settings.address}</div>}
                                {settings?.phone && <div>Tel: {settings.phone}</div>}
                            </div>

                            <div style={{ borderTop: '1px dashed #000', borderBottom: '1px dashed #000', padding: '5px 0', marginBottom: '8px', textAlign: 'left' }}>
                                <div className="flex-between"><span>Rcpt: {lastOrder.receiptNumber.split('-').pop()}</span> <span>{new Date(lastOrder.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span></div>
                                <div>Date: {new Date(lastOrder.createdAt).toLocaleDateString()}</div>
                            </div>

                            <div style={{ textAlign: 'left', marginBottom: '8px' }}>
                                {lastOrder.items.map((item, idx) => (
                                    <div key={idx} style={{ marginBottom: '4px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <span style={{ overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', maxWidth: '70%' }}>
                                                {item.quantity} x {item.itemName}
                                            </span>
                                            <span>{(item.itemTotal).toFixed(2)}</span>
                                        </div>
                                        {(item.variant || (item.addOns && item.addOns.length > 0)) && (
                                            <div style={{ fontSize: '10px', paddingLeft: '15px' }}>
                                                {item.variant && <span>[{item.variant.name}] </span>}
                                                {item.addOns.map(a => `+${a.name}`).join(' ')}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>

                            <div style={{ borderTop: '1px dashed #000', paddingTop: '5px', textAlign: 'right' }}>
                                {/* User requested NO tax amount on receipt, showing only total */}
                                <div style={{ fontSize: '18px', fontWeight: 'bold', marginTop: '5px' }}>
                                    TOTAL: ${lastOrder.total.toFixed(2)}
                                </div>
                            </div>

                            <div style={{ marginTop: '10px', textAlign: 'left', fontSize: '11px' }}>
                                <div>Paid ({lastOrder.paymentMethod}): ${lastOrder.amountPaid.toFixed(2)}</div>
                                <div>Change: ${lastOrder.change.toFixed(2)}</div>
                            </div>

                            <div style={{ marginTop: '15px', borderTop: '1px dashed #000', paddingTop: '5px', fontSize: '11px' }}>
                                {settings?.receiptFooter || 'Thank you!'}
                            </div>
                        </div>

                        <div className="modal-footer" style={{ padding: '10px 15px' }}>
                            <button onClick={printReceipt} className="btn btn-primary" style={{ width: '100%' }}>
                                🖨️ Print
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default POSBilling;

