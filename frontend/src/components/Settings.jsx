import { useState, useEffect } from 'react';
import { settingsAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';

function Settings() {
    const { user, changePassword } = useAuth();
    const [settings, setSettings] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');
    const [passwordForm, setPasswordForm] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            setLoading(true);
            const response = await settingsAPI.get();
            setSettings(response.data);
        } catch (error) {
            setError('Failed to load settings');
        } finally {
            setLoading(false);
        }
    };

    const handleSettingsChange = (e) => {
        const { name, value } = e.target;
        setSettings(prev => ({ ...prev, [name]: value }));
    };

    const handleSaveSettings = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setSaving(true);

        try {
            await settingsAPI.update(settings);
            setSuccess('Settings saved successfully!');
            setTimeout(() => setSuccess(''), 3000);
        } catch (error) {
            setError(error.response?.data?.error || 'Failed to save settings');
        } finally {
            setSaving(false);
        }
    };

    const handlePasswordChange = (e) => {
        setPasswordForm({
            ...passwordForm,
            [e.target.name]: e.target.value
        });
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            setError('New passwords do not match');
            return;
        }

        if (passwordForm.newPassword.length < 6) {
            setError('New password must be at least 6 characters');
            return;
        }

        const result = await changePassword(passwordForm.currentPassword, passwordForm.newPassword);

        if (result.success) {
            setSuccess('Password changed successfully!');
            setPasswordForm({
                currentPassword: '',
                newPassword: '',
                confirmPassword: ''
            });
            setTimeout(() => setSuccess(''), 3000);
        } else {
            setError(result.error);
        }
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
            <h1 className="mb-xl">⚙️ Settings</h1>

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

            <div className="grid grid-2">
                {/* Shop Settings */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">Shop Information</h3>
                    </div>
                    <form onSubmit={handleSaveSettings}>
                        <div className="card-body">
                            <div className="form-group">
                                <label htmlFor="shopName" className="form-label">Shop Name *</label>
                                <input
                                    type="text"
                                    id="shopName"
                                    name="shopName"
                                    className="form-input"
                                    value={settings?.shopName || ''}
                                    onChange={handleSettingsChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="address" className="form-label">Address</label>
                                <textarea
                                    id="address"
                                    name="address"
                                    className="form-textarea"
                                    value={settings?.address || ''}
                                    onChange={handleSettingsChange}
                                ></textarea>
                            </div>

                            <div className="form-group">
                                <label htmlFor="phone" className="form-label">Phone</label>
                                <input
                                    type="tel"
                                    id="phone"
                                    name="phone"
                                    className="form-input"
                                    value={settings?.phone || ''}
                                    onChange={handleSettingsChange}
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="email" className="form-label">Email</label>
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    className="form-input"
                                    value={settings?.email || ''}
                                    onChange={handleSettingsChange}
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="taxRate" className="form-label">Tax Rate (%)</label>
                                <input
                                    type="number"
                                    id="taxRate"
                                    name="taxRate"
                                    className="form-input"
                                    value={settings?.taxRate || 0}
                                    onChange={handleSettingsChange}
                                    min="0"
                                    max="100"
                                    step="0.01"
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="currency" className="form-label">Currency Symbol</label>
                                <input
                                    type="text"
                                    id="currency"
                                    name="currency"
                                    className="form-input"
                                    value={settings?.currency || '$'}
                                    onChange={handleSettingsChange}
                                    maxLength="3"
                                />
                            </div>
                        </div>
                        <div className="card-footer">
                            <button type="submit" className="btn btn-primary" disabled={saving}>
                                {saving ? 'Saving...' : '💾 Save Settings'}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Receipt Settings & Password */}
                <div>
                    {/* Receipt Settings */}
                    <div className="card mb-lg">
                        <div className="card-header">
                            <h3 className="card-title">Receipt Settings</h3>
                        </div>
                        <form onSubmit={handleSaveSettings}>
                            <div className="card-body">
                                <div className="form-group">
                                    <label htmlFor="receiptHeader" className="form-label">Receipt Header</label>
                                    <textarea
                                        id="receiptHeader"
                                        name="receiptHeader"
                                        className="form-textarea"
                                        value={settings?.receiptHeader || ''}
                                        onChange={handleSettingsChange}
                                        placeholder="Welcome message"
                                    ></textarea>
                                </div>

                                <div className="form-group">
                                    <label htmlFor="receiptFooter" className="form-label">Receipt Footer</label>
                                    <textarea
                                        id="receiptFooter"
                                        name="receiptFooter"
                                        className="form-textarea"
                                        value={settings?.receiptFooter || ''}
                                        onChange={handleSettingsChange}
                                        placeholder="Thank you message"
                                    ></textarea>
                                </div>
                            </div>
                            <div className="card-footer">
                                <button type="submit" className="btn btn-primary" disabled={saving}>
                                    {saving ? 'Saving...' : '💾 Save Receipt Settings'}
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Change Password */}
                    <div className="card">
                        <div className="card-header">
                            <h3 className="card-title">Change Password</h3>
                        </div>
                        <form onSubmit={handleChangePassword}>
                            <div className="card-body">
                                <div className="form-group">
                                    <label htmlFor="currentPassword" className="form-label">Current Password</label>
                                    <input
                                        type="password"
                                        id="currentPassword"
                                        name="currentPassword"
                                        className="form-input"
                                        value={passwordForm.currentPassword}
                                        onChange={handlePasswordChange}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="newPassword" className="form-label">New Password</label>
                                    <input
                                        type="password"
                                        id="newPassword"
                                        name="newPassword"
                                        className="form-input"
                                        value={passwordForm.newPassword}
                                        onChange={handlePasswordChange}
                                        required
                                        minLength="6"
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="confirmPassword" className="form-label">Confirm New Password</label>
                                    <input
                                        type="password"
                                        id="confirmPassword"
                                        name="confirmPassword"
                                        className="form-input"
                                        value={passwordForm.confirmPassword}
                                        onChange={handlePasswordChange}
                                        required
                                        minLength="6"
                                    />
                                </div>
                            </div>
                            <div className="card-footer">
                                <button type="submit" className="btn btn-primary">
                                    🔒 Change Password
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Settings;
