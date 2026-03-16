import { useState, useEffect } from 'react';
import { menuAPI, categoryAPI } from '../utils/api';

function MenuManager() {
    const [menuItems, setMenuItems] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [selectedCategory, setSelectedCategory] = useState('');
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        category: '',
        image: '',
        basePrice: 0,
        variants: [],
        addOns: [],
        isAvailable: true,
        isVegetarian: false,
        isCombo: false
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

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
            const [menuRes, categoriesRes] = await Promise.all([
                menuAPI.getAll(),
                categoryAPI.getAll()
            ]);
            setMenuItems(menuRes.data);
            setCategories(categoriesRes.data);
        } catch (error) {
            setError('Failed to fetch data');
        } finally {
            setLoading(false);
        }
    };

    const fetchMenu = async () => {
        try {
            const response = await menuAPI.getAll();
            setMenuItems(response.data);
        } catch (error) {
            console.error('Error fetching menu:', error);
        }
    };

    const fetchMenuByCategory = async (categoryId) => {
        try {
            const response = await menuAPI.getAll(categoryId);
            setMenuItems(response.data);
        } catch (error) {
            console.error('Error fetching menu:', error);
        }
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const addVariant = () => {
        setFormData(prev => ({
            ...prev,
            variants: [...prev.variants, { name: '', price: 0 }]
        }));
    };

    const updateVariant = (index, field, value) => {
        setFormData(prev => ({
            ...prev,
            variants: prev.variants.map((v, i) =>
                i === index ? { ...v, [field]: field === 'price' ? parseFloat(value) || 0 : value } : v
            )
        }));
    };

    const removeVariant = (index) => {
        setFormData(prev => ({
            ...prev,
            variants: prev.variants.filter((_, i) => i !== index)
        }));
    };

    const addAddOn = () => {
        setFormData(prev => ({
            ...prev,
            addOns: [...prev.addOns, { name: '', price: 0 }]
        }));
    };

    const updateAddOn = (index, field, value) => {
        setFormData(prev => ({
            ...prev,
            addOns: prev.addOns.map((a, i) =>
                i === index ? { ...a, [field]: field === 'price' ? parseFloat(value) || 0 : value } : a
            )
        }));
    };

    const removeAddOn = (index) => {
        setFormData(prev => ({
            ...prev,
            addOns: prev.addOns.filter((_, i) => i !== index)
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        const submitData = {
            ...formData,
            basePrice: parseFloat(formData.basePrice) || 0,
            variants: formData.variants.filter(v => v.name && v.price > 0),
            addOns: formData.addOns.filter(a => a.name && a.price >= 0)
        };

        try {
            if (editingItem) {
                await menuAPI.update(editingItem._id, submitData);
                setSuccess('Menu item updated successfully!');
            } else {
                await menuAPI.create(submitData);
                setSuccess('Menu item created successfully!');
            }

            fetchMenu();
            handleCloseModal();
            setTimeout(() => setSuccess(''), 3000);
        } catch (error) {
            setError(error.response?.data?.error || 'Failed to save menu item');
        }
    };

    const handleEdit = (item) => {
        setEditingItem(item);
        setFormData({
            name: item.name,
            description: item.description,
            category: item.category._id,
            image: item.image || '',
            basePrice: item.basePrice || 0,
            variants: item.variants || [],
            addOns: item.addOns || [],
            isAvailable: item.isAvailable,
            isVegetarian: item.isVegetarian,
            isCombo: item.isCombo || false
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this menu item?')) {
            return;
        }

        try {
            await menuAPI.delete(id);
            setSuccess('Menu item deleted successfully!');
            fetchMenu();
            setTimeout(() => setSuccess(''), 3000);
        } catch (error) {
            setError(error.response?.data?.error || 'Failed to delete menu item');
        }
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingItem(null);
        setFormData({
            name: '',
            description: '',
            category: '',
            image: '',
            basePrice: 0,
            variants: [],
            addOns: [],
            isAvailable: true,
            isVegetarian: false,
            isCombo: false
        });
        setError('');
    };

    const handleAddNew = () => {
        setEditingItem(null);
        setFormData({
            name: '',
            description: '',
            category: categories.length > 0 ? categories[0]._id : '',
            image: '',
            basePrice: 0,
            variants: [],
            addOns: [],
            isAvailable: true,
            isVegetarian: false,
            isCombo: false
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
                <h1>Menu Management</h1>
                <button onClick={handleAddNew} className="btn btn-primary btn-lg" disabled={categories.length === 0}>
                    ➕ Add Menu Item
                </button>
            </div>

            {categories.length === 0 && (
                <div className="alert alert-info">
                    <span>ℹ️</span>
                    <span>Please create at least one category before adding menu items.</span>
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

            {menuItems.length === 0 ? (
                <div className="card text-center">
                    <div className="card-body">
                        <div style={{ fontSize: '4rem', marginBottom: 'var(--spacing-lg)' }}>🍔</div>
                        <h3>No Menu Items Yet</h3>
                        <p style={{ color: 'var(--neutral-600)', marginBottom: 'var(--spacing-lg)' }}>
                            {selectedCategory ? 'No items in this category' : 'Get started by creating your first menu item'}
                        </p>
                        {!selectedCategory && categories.length > 0 && (
                            <button onClick={handleAddNew} className="btn btn-primary">
                                Create Menu Item
                            </button>
                        )}
                    </div>
                </div>
            ) : (
                <div className="grid grid-3">
                    {menuItems.map((item) => (
                        <div key={item._id} className="card">
                            {item.image && (
                                <div style={{
                                    width: '100%',
                                    height: '150px',
                                    background: `url(${item.image}) center/cover`,
                                    borderRadius: 'var(--radius-lg)',
                                    marginBottom: 'var(--spacing-md)'
                                }}></div>
                            )}
                            <div className="card-header">
                                <h3 className="card-title">{item.name}</h3>
                                <div className="flex gap-sm">
                                    {item.isVegetarian && <span className="badge badge-success">🌱</span>}
                                    {item.isCombo && <span className="badge badge-info">Combo</span>}
                                    <span className={`badge ${item.isAvailable ? 'badge-success' : 'badge-error'}`}>
                                        {item.isAvailable ? 'Available' : 'Unavailable'}
                                    </span>
                                </div>
                            </div>
                            <div className="card-body">
                                <p style={{ color: 'var(--neutral-600)', marginBottom: 'var(--spacing-sm)', fontSize: '0.9rem' }}>
                                    {item.description}
                                </p>
                                <p style={{ fontSize: '0.85rem', color: 'var(--neutral-500)', marginBottom: 'var(--spacing-sm)' }}>
                                    <strong>Category:</strong> {item.category?.name}
                                </p>

                                {item.variants && item.variants.length > 0 ? (
                                    <div style={{ marginBottom: 'var(--spacing-sm)' }}>
                                        <strong style={{ fontSize: '0.9rem' }}>Variants:</strong>
                                        {item.variants.map((v, idx) => (
                                            <div key={idx} className="flex-between" style={{ fontSize: '0.85rem' }}>
                                                <span>{v.name}</span>
                                                <span style={{ color: 'var(--primary-600)' }}>${v.price.toFixed(2)}</span>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div style={{ marginBottom: 'var(--spacing-sm)' }}>
                                        <strong style={{ color: 'var(--primary-600)', fontSize: '1.1rem' }}>
                                            ${item.basePrice.toFixed(2)}
                                        </strong>
                                    </div>
                                )}

                                {item.addOns && item.addOns.length > 0 && (
                                    <div>
                                        <strong style={{ fontSize: '0.85rem' }}>Add-ons:</strong>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--neutral-600)' }}>
                                            {item.addOns.map(a => `${a.name} (+$${a.price.toFixed(2)})`).join(', ')}
                                        </div>
                                    </div>
                                )}
                            </div>
                            <div className="card-footer">
                                <button onClick={() => handleEdit(item)} className="btn btn-primary btn-sm">
                                    ✏️ Edit
                                </button>
                                <button onClick={() => handleDelete(item._id)} className="btn btn-danger btn-sm">
                                    🗑️ Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {showModal && (
                <div className="modal-overlay" onClick={handleCloseModal}>
                    <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '700px', maxHeight: '90vh', overflowY: 'auto' }}>
                        <div className="modal-header">
                            <h2 className="modal-title">
                                {editingItem ? 'Edit Menu Item' : 'Add New Menu Item'}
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
                                    <label htmlFor="name" className="form-label">Item Name *</label>
                                    <input
                                        type="text"
                                        id="name"
                                        name="name"
                                        className="form-input"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        required
                                        placeholder="e.g., Classic Burger"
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
                                        placeholder="Brief description"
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
                                        placeholder="https://example.com/image.jpg"
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="basePrice" className="form-label">Base Price</label>
                                    <input
                                        type="number"
                                        id="basePrice"
                                        name="basePrice"
                                        className="form-input"
                                        value={formData.basePrice}
                                        onChange={handleInputChange}
                                        min="0"
                                        step="0.01"
                                        placeholder="0.00"
                                    />
                                    <small style={{ color: 'var(--neutral-600)' }}>
                                        Use base price for items without variants, or leave at 0 if using variants
                                    </small>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Variants (Sizes)</label>
                                    {formData.variants.map((variant, index) => (
                                        <div key={index} className="flex gap-sm" style={{ marginBottom: 'var(--spacing-sm)' }}>
                                            <input
                                                type="text"
                                                className="form-input"
                                                value={variant.name}
                                                onChange={(e) => updateVariant(index, 'name', e.target.value)}
                                                placeholder="Size name"
                                                style={{ flex: 1 }}
                                            />
                                            <input
                                                type="number"
                                                className="form-input"
                                                value={variant.price}
                                                onChange={(e) => updateVariant(index, 'price', e.target.value)}
                                                placeholder="Price"
                                                min="0"
                                                step="0.01"
                                                style={{ flex: 1 }}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => removeVariant(index)}
                                                className="btn btn-danger btn-sm"
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    ))}
                                    <button type="button" onClick={addVariant} className="btn btn-outline btn-sm">
                                        ➕ Add Variant
                                    </button>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Add-ons</label>
                                    {formData.addOns.map((addon, index) => (
                                        <div key={index} className="flex gap-sm" style={{ marginBottom: 'var(--spacing-sm)' }}>
                                            <input
                                                type="text"
                                                className="form-input"
                                                value={addon.name}
                                                onChange={(e) => updateAddOn(index, 'name', e.target.value)}
                                                placeholder="Add-on name"
                                                style={{ flex: 1 }}
                                            />
                                            <input
                                                type="number"
                                                className="form-input"
                                                value={addon.price}
                                                onChange={(e) => updateAddOn(index, 'price', e.target.value)}
                                                placeholder="Price"
                                                min="0"
                                                step="0.01"
                                                style={{ flex: 1 }}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => removeAddOn(index)}
                                                className="btn btn-danger btn-sm"
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    ))}
                                    <button type="button" onClick={addAddOn} className="btn btn-outline btn-sm">
                                        ➕ Add Add-on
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

                                    <div className="form-group">
                                        <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)', cursor: 'pointer' }}>
                                            <input
                                                type="checkbox"
                                                name="isCombo"
                                                checked={formData.isCombo}
                                                onChange={handleInputChange}
                                                style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                                            />
                                            <span className="form-label" style={{ marginBottom: 0 }}>Combo</span>
                                        </label>
                                    </div>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" onClick={handleCloseModal} className="btn btn-outline">
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary">
                                    {editingItem ? 'Update' : 'Create'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default MenuManager;
