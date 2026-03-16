import { useState, useEffect } from 'react';
import { pizzaAPI, categoryAPI } from '../utils/api';

const PIZZA_SIZES = ['Small', 'Medium', 'Large', 'Extra Large'];

function PizzaManager() {
    const [pizzas, setPizzas] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingPizza, setEditingPizza] = useState(null);
    const [selectedCategory, setSelectedCategory] = useState('');
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        category: '',
        image: '',
        sizes: [
            { name: 'Small', price: 0 },
            { name: 'Medium', price: 0 },
            { name: 'Large', price: 0 }
        ],
        isAvailable: true,
        isVegetarian: false
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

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
            const [pizzasRes, categoriesRes] = await Promise.all([
                pizzaAPI.getAll(),
                categoryAPI.getAll()
            ]);
            setPizzas(pizzasRes.data);
            setCategories(categoriesRes.data);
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
            setPizzas(response.data);
        } catch (error) {
            console.error('Error fetching pizzas:', error);
        }
    };

    const fetchPizzasByCategory = async (categoryId) => {
        try {
            const response = await pizzaAPI.getAll(categoryId);
            setPizzas(response.data);
        } catch (error) {
            console.error('Error fetching pizzas:', error);
        }
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSizeChange = (index, field, value) => {
        setFormData(prev => ({
            ...prev,
            sizes: prev.sizes.map((size, i) =>
                i === index ? { ...size, [field]: field === 'price' ? parseFloat(value) || 0 : value } : size
            )
        }));
    };

    const addSize = () => {
        setFormData(prev => ({
            ...prev,
            sizes: [...prev.sizes, { name: 'Extra Large', price: 0 }]
        }));
    };

    const removeSize = (index) => {
        setFormData(prev => ({
            ...prev,
            sizes: prev.sizes.filter((_, i) => i !== index)
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        // Filter out sizes with 0 price
        const validSizes = formData.sizes.filter(size => size.price > 0);

        if (validSizes.length === 0) {
            setError('Please add at least one size with a price greater than 0');
            return;
        }

        const submitData = {
            ...formData,
            sizes: validSizes
        };

        try {
            if (editingPizza) {
                await pizzaAPI.update(editingPizza._id, submitData);
                setSuccess('Pizza updated successfully!');
            } else {
                await pizzaAPI.create(submitData);
                setSuccess('Pizza created successfully!');
            }

            fetchPizzas();
            handleCloseModal();

            setTimeout(() => setSuccess(''), 3000);
        } catch (error) {
            setError(error.response?.data?.error || 'Failed to save pizza');
        }
    };

    const handleEdit = (pizza) => {
        setEditingPizza(pizza);
        setFormData({
            name: pizza.name,
            description: pizza.description,
            category: pizza.category._id,
            image: pizza.image || '',
            sizes: pizza.sizes.length > 0 ? pizza.sizes : [{ name: 'Small', price: 0 }],
            isAvailable: pizza.isAvailable,
            isVegetarian: pizza.isVegetarian
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this pizza?')) {
            return;
        }

        try {
            await pizzaAPI.delete(id);
            setSuccess('Pizza deleted successfully!');
            fetchPizzas();
            setTimeout(() => setSuccess(''), 3000);
        } catch (error) {
            setError(error.response?.data?.error || 'Failed to delete pizza');
        }
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingPizza(null);
        setFormData({
            name: '',
            description: '',
            category: '',
            image: '',
            sizes: [
                { name: 'Small', price: 0 },
                { name: 'Medium', price: 0 },
                { name: 'Large', price: 0 }
            ],
            isAvailable: true,
            isVegetarian: false
        });
        setError('');
    };

    const handleAddNew = () => {
        setEditingPizza(null);
        setFormData({
            name: '',
            description: '',
            category: categories.length > 0 ? categories[0]._id : '',
            image: '',
            sizes: [
                { name: 'Small', price: 0 },
                { name: 'Medium', price: 0 },
                { name: 'Large', price: 0 }
            ],
            isAvailable: true,
            isVegetarian: false
        });
        setShowModal(true);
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
                <h1>Pizza Management</h1>
                <button onClick={handleAddNew} className="btn btn-primary btn-lg" disabled={categories.length === 0}>
                    ➕ Add Pizza
                </button>
            </div>

            {categories.length === 0 && (
                <div className="alert alert-info">
                    <span>ℹ️</span>
                    <span>Please create at least one category before adding pizzas.</span>
                </div>
            )}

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
                        <h3>No Pizzas Yet</h3>
                        <p style={{ color: 'var(--neutral-600)', marginBottom: 'var(--spacing-lg)' }}>
                            {selectedCategory ? 'No pizzas in this category' : 'Get started by creating your first pizza'}
                        </p>
                        {!selectedCategory && categories.length > 0 && (
                            <button onClick={handleAddNew} className="btn btn-primary">
                                Create Pizza
                            </button>
                        )}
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
                                <div className="flex gap-sm">
                                    {pizza.isVegetarian && <span className="badge badge-success">🌱 Veg</span>}
                                    <span className={`badge ${pizza.isAvailable ? 'badge-success' : 'badge-error'}`}>
                                        {pizza.isAvailable ? 'Available' : 'Unavailable'}
                                    </span>
                                </div>
                            </div>
                            <div className="card-body">
                                <p style={{ color: 'var(--neutral-600)', marginBottom: 'var(--spacing-md)' }}>
                                    {pizza.description}
                                </p>
                                <p style={{ fontSize: '0.9rem', color: 'var(--neutral-500)', marginBottom: 'var(--spacing-sm)' }}>
                                    <strong>Category:</strong> {pizza.category?.name}
                                </p>
                                <div>
                                    <strong style={{ display: 'block', marginBottom: 'var(--spacing-sm)' }}>Sizes:</strong>
                                    {pizza.sizes.map((size, idx) => (
                                        <div key={idx} className="flex-between" style={{ marginBottom: 'var(--spacing-xs)' }}>
                                            <span>{size.name}</span>
                                            <span style={{ color: 'var(--primary-600)', fontWeight: '600' }}>
                                                ${size.price.toFixed(2)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="card-footer">
                                <button onClick={() => handleEdit(pizza)} className="btn btn-primary btn-sm">
                                    ✏️ Edit
                                </button>
                                <button onClick={() => handleDelete(pizza._id)} className="btn btn-danger btn-sm">
                                    🗑️ Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {showModal && (
                <div className="modal-overlay" onClick={handleCloseModal}>
                    <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '700px' }}>
                        <div className="modal-header">
                            <h2 className="modal-title">
                                {editingPizza ? 'Edit Pizza' : 'Add New Pizza'}
                            </h2>
                            <button onClick={handleCloseModal} className="modal-close">
                                ✕
                            </button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="modal-body">
                                {error && (
                                    <div className="alert alert-error">
                                        <span>❌</span>
                                        <span>{error}</span>
                                    </div>
                                )}

                                <div className="form-group">
                                    <label htmlFor="name" className="form-label">Pizza Name *</label>
                                    <input
                                        type="text"
                                        id="name"
                                        name="name"
                                        className="form-input"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        required
                                        placeholder="e.g., Margherita, Pepperoni"
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="description" className="form-label">Description *</label>
                                    <textarea
                                        id="description"
                                        name="description"
                                        className="form-textarea"
                                        value={formData.description}
                                        onChange={handleInputChange}
                                        required
                                        placeholder="Brief description of the pizza"
                                    ></textarea>
                                </div>

                                <div className="form-group">
                                    <label htmlFor="category" className="form-label">Category *</label>
                                    <select
                                        id="category"
                                        name="category"
                                        className="form-select"
                                        value={formData.category}
                                        onChange={handleInputChange}
                                        required
                                    >
                                        <option value="">Select a category</option>
                                        {categories.map((cat) => (
                                            <option key={cat._id} value={cat._id}>{cat.name}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label htmlFor="image" className="form-label">Image URL</label>
                                    <input
                                        type="url"
                                        id="image"
                                        name="image"
                                        className="form-input"
                                        value={formData.image}
                                        onChange={handleInputChange}
                                        placeholder="https://example.com/pizza.jpg"
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Sizes & Prices *</label>
                                    {formData.sizes.map((size, index) => (
                                        <div key={index} className="flex gap-sm" style={{ marginBottom: 'var(--spacing-sm)' }}>
                                            <select
                                                className="form-select"
                                                value={size.name}
                                                onChange={(e) => handleSizeChange(index, 'name', e.target.value)}
                                                style={{ flex: 1 }}
                                            >
                                                {PIZZA_SIZES.map((s) => (
                                                    <option key={s} value={s}>{s}</option>
                                                ))}
                                            </select>
                                            <input
                                                type="number"
                                                className="form-input"
                                                value={size.price}
                                                onChange={(e) => handleSizeChange(index, 'price', e.target.value)}
                                                placeholder="Price"
                                                min="0"
                                                step="0.01"
                                                style={{ flex: 1 }}
                                            />
                                            {formData.sizes.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => removeSize(index)}
                                                    className="btn btn-danger btn-sm"
                                                >
                                                    ✕
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                    <button type="button" onClick={addSize} className="btn btn-outline btn-sm">
                                        ➕ Add Size
                                    </button>
                                </div>

                                <div className="flex gap-lg">
                                    <div className="form-group">
                                        <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)', cursor: 'pointer' }}>
                                            <input
                                                type="checkbox"
                                                name="isAvailable"
                                                checked={formData.isAvailable}
                                                onChange={handleInputChange}
                                                style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                                            />
                                            <span className="form-label" style={{ marginBottom: 0 }}>Available</span>
                                        </label>
                                    </div>

                                    <div className="form-group">
                                        <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)', cursor: 'pointer' }}>
                                            <input
                                                type="checkbox"
                                                name="isVegetarian"
                                                checked={formData.isVegetarian}
                                                onChange={handleInputChange}
                                                style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                                            />
                                            <span className="form-label" style={{ marginBottom: 0 }}>🌱 Vegetarian</span>
                                        </label>
                                    </div>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" onClick={handleCloseModal} className="btn btn-outline">
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary">
                                    {editingPizza ? 'Update' : 'Create'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default PizzaManager;
