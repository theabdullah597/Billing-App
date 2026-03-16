import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Login() {
    const [formData, setFormData] = useState({
        username: '',
        password: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        const result = await login(formData.username, formData.password);

        if (result.success) {
            navigate('/pos');
        } else {
            setError(result.error);
        }

        setLoading(false);
    };

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(135deg, hsl(25, 85%, 55%) 0%, hsl(15, 80%, 50%) 50%, hsl(5, 75%, 45%) 100%)',
            padding: 'var(--spacing-lg)'
        }}>
            <div className="card" style={{ maxWidth: '450px', width: '100%' }}>
                <div style={{ textAlign: 'center', marginBottom: 'var(--spacing-xl)' }}>
                    <div style={{ fontSize: '4rem', marginBottom: 'var(--spacing-md)' }}>🍔</div>
                    <h1 style={{ marginBottom: 'var(--spacing-sm)' }}>Fast Food POS</h1>
                    <p style={{ color: 'var(--neutral-600)' }}>Point of Sale System</p>
                </div>

                {error && (
                    <div className="alert alert-error">
                        <span>❌</span>
                        <span>{error}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="username" className="form-label">Username</label>
                        <input
                            type="text"
                            id="username"
                            name="username"
                            className="form-input"
                            value={formData.username}
                            onChange={handleChange}
                            required
                            autoFocus
                            placeholder="Enter your username"
                            style={{ fontSize: '1.1rem', padding: 'var(--spacing-md)' }}
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password" className="form-label">Password</label>
                        <input
                            type="password"
                            id="password"
                            name="password"
                            className="form-input"
                            value={formData.password}
                            onChange={handleChange}
                            required
                            placeholder="Enter your password"
                            style={{ fontSize: '1.1rem', padding: 'var(--spacing-md)' }}
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary btn-lg"
                        disabled={loading}
                        style={{ width: '100%', fontSize: '1.2rem', padding: 'var(--spacing-lg)' }}
                    >
                        {loading ? (
                            <>
                                <span className="loading"></span>
                                <span>Logging in...</span>
                            </>
                        ) : (
                            <>
                                <span>🔐</span>
                                <span>Login</span>
                            </>
                        )}
                    </button>
                </form>

                <div style={{
                    marginTop: 'var(--spacing-xl)',
                    padding: 'var(--spacing-md)',
                    background: 'var(--neutral-100)',
                    borderRadius: 'var(--radius-md)',
                    fontSize: '0.9rem',
                    color: 'var(--neutral-600)'
                }}>
                    <p style={{ margin: 0, marginBottom: 'var(--spacing-xs)' }}>
                        <strong>Default Credentials:</strong>
                    </p>
                    <p style={{ margin: 0 }}>Username: <code style={{ background: 'white', padding: '2px 6px', borderRadius: '4px' }}>admin</code></p>
                    <p style={{ margin: 0 }}>Password: <code style={{ background: 'white', padding: '2px 6px', borderRadius: '4px' }}>admin123</code></p>
                </div>
            </div>
        </div>
    );
}

export default Login;
