import { useState, useEffect } from 'react';
import { salesAPI, orderAPI } from '../utils/api';

function SalesReport() {
    const [salesData, setSalesData] = useState(null);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [viewMode, setViewMode] = useState('daily'); // daily, all

    useEffect(() => {
        if (viewMode === 'daily') {
            fetchDailySales();
        } else {
            fetchAllOrders();
        }
    }, [selectedDate, viewMode]);

    const fetchDailySales = async () => {
        try {
            setLoading(true);
            const response = await salesAPI.getDaily(selectedDate);
            setSalesData(response.data);
            setOrders(response.data.orders || []);
        } catch (error) {
            console.error('Error fetching sales:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchAllOrders = async () => {
        try {
            setLoading(true);
            const response = await orderAPI.getAll({ limit: 50 });
            setOrders(response.data);

            // Calculate summary
            const totalSales = response.data.reduce((sum, order) => sum + order.total, 0);
            const totalOrders = response.data.length;
            const averageOrder = totalOrders > 0 ? totalSales / totalOrders : 0;

            setSalesData({
                totalSales,
                totalOrders,
                averageOrder
            });
        } catch (error) {
            console.error('Error fetching orders:', error);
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
            <h1 className="mb-xl">📊 Sales Report</h1>

            <div className="card mb-lg">
                <div className="card-body">
                    <div className="flex gap-md" style={{ alignItems: 'flex-end', flexWrap: 'wrap' }}>
                        <div className="form-group" style={{ flex: 1, minWidth: '200px', marginBottom: 0 }}>
                            <label className="form-label">View Mode</label>
                            <select
                                className="form-select"
                                value={viewMode}
                                onChange={(e) => setViewMode(e.target.value)}
                            >
                                <option value="daily">Daily Sales</option>
                                <option value="all">All Orders</option>
                            </select>
                        </div>

                        {viewMode === 'daily' && (
                            <div className="form-group" style={{ flex: 1, minWidth: '200px', marginBottom: 0 }}>
                                <label className="form-label">Select Date</label>
                                <input
                                    type="date"
                                    className="form-input"
                                    value={selectedDate}
                                    onChange={(e) => setSelectedDate(e.target.value)}
                                />
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-3 mb-xl">
                <div className="card">
                    <div className="card-body">
                        <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>💰</div>
                        <h3 style={{ fontSize: '2rem', margin: '0.5rem 0' }}>
                            ${salesData?.totalSales?.toFixed(2) || '0.00'}
                        </h3>
                        <p style={{ color: 'var(--neutral-600)' }}>Total Sales</p>
                    </div>
                </div>

                <div className="card">
                    <div className="card-body">
                        <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>📦</div>
                        <h3 style={{ fontSize: '2rem', margin: '0.5rem 0' }}>
                            {salesData?.totalOrders || 0}
                        </h3>
                        <p style={{ color: 'var(--neutral-600)' }}>Total Orders</p>
                    </div>
                </div>

                <div className="card">
                    <div className="card-body">
                        <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>📈</div>
                        <h3 style={{ fontSize: '2rem', margin: '0.5rem 0' }}>
                            ${salesData?.averageOrder?.toFixed(2) || '0.00'}
                        </h3>
                        <p style={{ color: 'var(--neutral-600)' }}>Average Order</p>
                    </div>
                </div>
            </div>

            {/* Orders Table */}
            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">
                        {viewMode === 'daily' ? `Orders for ${selectedDate}` : 'Recent Orders'}
                    </h3>
                </div>
                {orders.length === 0 ? (
                    <div className="card-body text-center">
                        <p style={{ color: 'var(--neutral-600)', padding: 'var(--spacing-xl)' }}>
                            No orders found
                        </p>
                    </div>
                ) : (
                    <div className="table-container">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Receipt #</th>
                                    <th>Date & Time</th>
                                    <th>Items</th>
                                    <th>Total</th>
                                    <th>Payment</th>
                                    <th>Status</th>
                                    <th>Cashier</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.map((order) => (
                                    <tr key={order._id}>
                                        <td>
                                            <strong style={{ color: 'var(--primary-600)' }}>
                                                {order.receiptNumber}
                                            </strong>
                                        </td>
                                        <td>
                                            {new Date(order.createdAt).toLocaleString()}
                                        </td>
                                        <td>{order.items.length} item(s)</td>
                                        <td>
                                            <strong>${order.total.toFixed(2)}</strong>
                                        </td>
                                        <td>{order.paymentMethod}</td>
                                        <td>
                                            <span className={`badge ${getStatusBadgeClass(order.status)}`}>
                                                {order.status}
                                            </span>
                                        </td>
                                        <td>{order.cashier?.name || 'N/A'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

export default SalesReport;
