import { useState, useEffect } from 'react';
import { categoryAPI } from '../utils/api';

function CategoryManager() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        image: '',
        isActive: true
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            setLoading(true);
            const response = await categoryAPI.getAll();
            setCategories(response.data);
        } catch (error) {
            setError('Failed to fetch categories');
            console.error('Error fetching categories:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        try {
            if (editingCategory) {
                await categoryAPI.update(editingCategory._id, formData);
                setSuccess('Category updated successfully!');
            } else {
                await categoryAPI.create(formData);
                setSuccess('Category created successfully!');
            }

            fetchCategories();
            handleCloseModal();

            setTimeout(() => setSuccess(''), 3000);
        } catch (error) {
            setError(error.response?.data?.error || 'Failed to save category');
        }
    };

    const handleEdit = (category) => {
        setEditingCategory(category);
        setFormData({
            name: category.name,
            description: category.description || '',
            image: category.image || '',
            isActive: category.isActive
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this category?')) {
            return;
        }

        try {
            await categoryAPI.delete(id);
            setSuccess('Category deleted successfully!');
            fetchCategories();
            setTimeout(() => setSuccess(''), 3000);
        } catch (error) {
            setError(error.response?.data?.error || 'Failed to delete category');
        }
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingCategory(null);
        setFormData({
            name: '',
            description: '',
            image: '',
            isActive: true
        });
        setError('');
    };

    const handleAddNew = () => {
        setEditingCategory(null);
        setFormData({
            name: '',
            description: '',
            image: '',
            isActive: true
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
                <h1>Category Management</h1>
                <button onClick={handleAddNew} className="btn btn-primary btn-lg">
                    ➕ Add Category
                </button>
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

            {categories.length === 0 ? (
                <div className="card text-center">
                    <div className="card-body">
                        <div style={{ fontSize: '4rem', marginBottom: 'var(--spacing-lg)' }}>📁</div>
                        <h3>No Categories Yet</h3>
                        <p style={{ color: 'var(--neutral-600)', marginBottom: 'var(--spacing-lg)' }}>
                            Get started by creating your first category
                        </p>
                        <button onClick={handleAddNew} className="btn btn-primary">
                            Create Category
                        </button>
                    </div>
                </div>
            ) : (
                <div className="grid grid-3">
                    {categories.map((category) => (
                        <div key={category._id} className="card">
                            {category.image && (
                                <div style={{
                                    width: '100%',
                                    height: '150px',
                                    background: `url(${category.image}) center/cover`,
                                    borderRadius: 'var(--radius-lg)',
                                    marginBottom: 'var(--spacing-md)'
                                }}></div>
                            )}
                            <div className="card-header">
                                <h3 className="card-title">{category.name}</h3>
                                <span className={`badge ${category.isActive ? 'badge-success' : 'badge-error'}`}>
                                    {category.isActive ? 'Active' : 'Inactive'}
                                </span>
                            </div>
                            <div className="card-body">
                                <p style={{ color: 'var(--neutral-600)' }}>
                                    {category.description || 'No description provided'}
                                </p>
                            </div>
                            <div className="card-footer">
                                <button onClick={() => handleEdit(category)} className="btn btn-primary btn-sm">
                                    ✏️ Edit
                                </button>
                                <button onClick={() => handleDelete(category._id)} className="btn btn-danger btn-sm">
                                    🗑️ Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {showModal && (
                <div className="modal-overlay" onClick={handleCloseModal}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2 className="modal-title">
                                {editingCategory ? 'Edit Category' : 'Add New Category'}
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
                                    <label htmlFor="name" className="form-label">Category Name *</label>
                                    <input
                                        type="text"
                                        id="name"
                                        name="name"
                                        className="form-input"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        required
                                        placeholder="e.g., Vegetarian, Non-Vegetarian"
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="description" className="form-label">Description</label>
                                    <textarea
                                        id="description"
                                        name="description"
                                        className="form-textarea"
                                        value={formData.description}
                                        onChange={handleInputChange}
                                        placeholder="Brief description of this category"
                                    ></textarea>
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
                                    <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)', cursor: 'pointer' }}>
                                        <input
                                            type="checkbox"
                                            name="isActive"
                                            checked={formData.isActive}
                                            onChange={handleInputChange}
                                            style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                                        />
                                        <span className="form-label" style={{ marginBottom: 0 }}>Active</span>
                                    </label>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" onClick={handleCloseModal} className="btn btn-outline">
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary">
                                    {editingCategory ? 'Update' : 'Create'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default CategoryManager;
