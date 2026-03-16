import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { categoryAPI, menuAPI, orderAPI, salesAPI } from '../utils/api';

function Dashboard() {
    const [stats, setStats] = useState({
        categories: 0,
        menuItems: 0,
        todayOrders: 0,
        todaySales: 0,
        totalRevenue: 0
    });
    const [loading, setLoading] = useState(true);
    const [recentOrders, setRecentOrders] = useState([]);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            const [categoriesRes, menuRes, ordersRes, summaryRes] = await Promise.all([
                categoryAPI.getAll(),
                menuAPI.getAll(),
                orderAPI.getAll({ limit: 10 }),
                salesAPI.getSummary()
            ]);

            setStats({
                categories: categoriesRes.data.length,
                menuItems: menuRes.data.length,
                todayOrders: summaryRes.data.todayOrders || 0,
                todaySales: summaryRes.data.todaySales || 0,
                totalRevenue: summaryRes.data.totalRevenue || 0
            });

            setRecentOrders(ordersRes.data.slice(0, 5));
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadgeClass = (status) => {
        const statusMap = {
            'Completed': 'badge-success',
            'Cancelled': 'badge-error',
            'Refunded': 'badge-warning'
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
            <div className="hero">
                <div className="hero-content">
                    <h1>🍔 Fast Food POS System</h1>
                    <p>Complete Point of Sale system for your fast food shop</p>
                </div>
            </div>

            <div className="grid grid-4 mt-xl">
                <div className="card">
                    <div className="card-body">
                        <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>💰</div>
                        <h3 style={{ fontSize: '2.5rem', margin: '0.5rem 0' }}>${stats.todaySales.toFixed(2)}</h3>
                        <p style={{ color: 'var(--neutral-600)', fontSize: '1.1rem' }}>Today's Sales</p>
                    </div>
                    <div className="card-footer">
                        <Link to="/sales" className="btn btn-primary btn-sm">
                            View Reports
                        </Link>
                    </div>
                </div>

                <div className="card">
                    <div className="card-body">
                        <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>📦</div>
                        <h3 style={{ fontSize: '2.5rem', margin: '0.5rem 0' }}>{stats.todayOrders}</h3>
                        <p style={{ color: 'var(--neutral-600)', fontSize: '1.1rem' }}>Today's Orders</p>
                    </div>
                    <div className="card-footer">
                        <Link to="/pos" className="btn btn-primary btn-sm">
                            New Order
                        </Link>
                    </div>
                </div>

                <div className="card">
                    <div className="card-body">
                        <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🍔</div>
                        <h3 style={{ fontSize: '2.5rem', margin: '0.5rem 0' }}>{stats.menuItems}</h3>
                        <p style={{ color: 'var(--neutral-600)', fontSize: '1.1rem' }}>Menu Items</p>
                    </div>
                    <div className="card-footer">
                        <Link to="/menu" className="btn btn-primary btn-sm">
                            Manage
                        </Link>
                    </div>
                </div>

                <div className="card">
                    <div className="card-body">
                        <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>📊</div>
                        <h3 style={{ fontSize: '2.5rem', margin: '0.5rem 0' }}>${stats.totalRevenue.toFixed(2)}</h3>
                        <p style={{ color: 'var(--neutral-600)', fontSize: '1.1rem' }}>Total Revenue</p>
                    </div>
                    <div className="card-footer">
                        <span className="badge badge-success">All Time</span>
                    </div>
                </div>
            </div>

            {recentOrders.length > 0 && (
                <div className="card mt-xl">
                    <div className="card-header">
                        <h3 className="card-title">Recent Orders</h3>
                    </div>
                    <div className="table-container">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Receipt #</th>
                                    <th>Items</th>
                                    <th>Total</th>
                                    <th>Payment</th>
                                    <th>Status</th>
                                    <th>Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentOrders.map((order) => (
                                    <tr key={order._id}>
                                        <td>
                                            <strong style={{ color: 'var(--primary-600)' }}>
                                                {order.receiptNumber}
                                            </strong>
                                        </td>
                                        <td>{order.items.length} item(s)</td>
                                        <td>
                                            <strong style={{ color: 'var(--primary-600)' }}>
                                                ${order.total.toFixed(2)}
                                            </strong>
                                        </td>
                                        <td>{order.paymentMethod}</td>
                                        <td>
                                            <span className={`badge ${getStatusBadgeClass(order.status)}`}>
                                                {order.status}
                                            </span>
                                        </td>
                                        <td>{new Date(order.createdAt).toLocaleString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            <div className="grid grid-3 mt-xl">
                <div className="card">
                    <div className="card-header">
                        <h4 className="card-title">Quick Actions</h4>
                    </div>
                    <div className="card-body">
                        <div className="flex" style={{ flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                            <Link to="/pos" className="btn btn-primary">
                                🛒 New Order
                            </Link>
                            <Link to="/menu" className="btn btn-primary">
                                ➕ Add Menu Item
                            </Link>
                            <Link to="/sales" className="btn btn-secondary">
                                📊 View Sales
                            </Link>
                        </div>
                    </div>
                </div>

                <div className="card">
                    <div className="card-header">
                        <h4 className="card-title">Features</h4>
                    </div>
                    <div className="card-body">
                        <ul style={{ listStyle: 'none', padding: 0 }}>
                            <li style={{ marginBottom: 'var(--spacing-sm)' }}>✅ POS Billing System</li>
                            <li style={{ marginBottom: 'var(--spacing-sm)' }}>✅ Menu Management</li>
                            <li style={{ marginBottom: 'var(--spacing-sm)' }}>✅ Receipt Generation</li>
                            <li style={{ marginBottom: 'var(--spacing-sm)' }}>✅ Sales Reporting</li>
                            <li style={{ marginBottom: 'var(--spacing-sm)' }}>✅ Tax Calculation</li>
                            <li style={{ marginBottom: 'var(--spacing-sm)' }}>✅ Add-ons & Variants</li>
                        </ul>
                    </div>
                </div>

                <div className="card">
                    <div className="card-header">
                        <h4 className="card-title">System Info</h4>
                    </div>
                    <div className="card-body">
                        <p style={{ marginBottom: 'var(--spacing-sm)' }}>
                            <strong>Backend:</strong> Express.js + MongoDB
                        </p>
                        <p style={{ marginBottom: 'var(--spacing-sm)' }}>
                            <strong>Frontend:</strong> React + Vite
                        </p>
                        <p style={{ marginBottom: 'var(--spacing-sm)' }}>
                            <strong>Status:</strong> <span className="badge badge-success">Online</span>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
