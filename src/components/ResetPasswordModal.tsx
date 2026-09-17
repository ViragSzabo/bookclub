import React, { useState } from 'react';
import { supabase } from '../lib/supabase';

interface ResetPasswordModalProps {
    onClose: () => void;
}

const ResetPasswordModal: React.FC<ResetPasswordModalProps> = ({ onClose }) => {
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const passwordStrength = (() => {
        if (password.length === 0) return null;
        if (password.length < 6) return { label: 'Too short', color: '#ef4444', width: '25%' };
        if (password.length < 10) return { label: 'Fair', color: '#f59e0b', width: '50%' };
        if (!/[A-Z]/.test(password) || !/[0-9]/.test(password)) return { label: 'Good', color: '#6366f1', width: '75%' };
        return { label: 'Strong', color: '#10b981', width: '100%' };
    })();

    const handleUpdatePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (password.length < 6) {
            setError('Password must be at least 6 characters.');
            return;
        }
        if (password !== confirmPassword) {
            setError('Passwords do not match. Please try again.');
            return;
        }

        setLoading(true);
        try {
            if (!supabase) throw new Error('Database not connected');
            const { error } = await supabase.auth.updateUser({ password });
            if (error) throw error;
            setSuccess(true);
            // After 2.5 seconds, close and clear the URL hash
            setTimeout(() => {
                window.location.hash = '';
                onClose();
            }, 2500);
        } catch (err: any) {
            setError(err.message || 'Failed to update password. Please try again.');
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <div className="auth-header">
                    <h1>Zwolle Expats Book Club 📖</h1>
                    <p>Exclusive Member Dashboard</p>
                </div>

                {success ? (
                    <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
                        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>✅</div>
                        <h3 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Password Updated!</h3>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                            Your password has been changed successfully. Redirecting you to the dashboard…
                        </p>
                    </div>
                ) : (
                    <>
                        <div style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
                            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🔐</div>
                            <h2 style={{ color: 'var(--text-primary)', marginBottom: '0.25rem', fontSize: '1.25rem' }}>Set a New Password</h2>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                                Choose a strong password for your account.
                            </p>
                        </div>

                        <form onSubmit={handleUpdatePassword} className="auth-form">
                            {error && (
                                <div className="auth-message error">
                                    {error}
                                </div>
                            )}

                            <div className="form-group">
                                <label>New Password</label>
                                <input
                                    type="password"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    autoFocus
                                />
                                {passwordStrength && (
                                    <div style={{ marginTop: '0.5rem' }}>
                                        <div style={{ height: '4px', background: 'var(--border-color)', borderRadius: '2px', overflow: 'hidden' }}>
                                            <div style={{
                                                height: '100%',
                                                width: passwordStrength.width,
                                                background: passwordStrength.color,
                                                borderRadius: '2px',
                                                transition: 'width 0.3s ease, background 0.3s ease'
                                            }} />
                                        </div>
                                        <span style={{ fontSize: '0.75rem', color: passwordStrength.color, marginTop: '0.25rem', display: 'block' }}>
                                            {passwordStrength.label}
                                        </span>
                                    </div>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Confirm New Password</label>
                                <input
                                    type="password"
                                    placeholder="••••••••"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    required
                                    style={{
                                        borderColor: confirmPassword && confirmPassword !== password ? '#ef4444' : undefined
                                    }}
                                />
                                {confirmPassword && confirmPassword !== password && (
                                    <span style={{ fontSize: '0.75rem', color: '#ef4444', marginTop: '0.25rem', display: 'block' }}>
                                        Passwords don't match yet
                                    </span>
                                )}
                                {confirmPassword && confirmPassword === password && (
                                    <span style={{ fontSize: '0.75rem', color: '#10b981', marginTop: '0.25rem', display: 'block' }}>
                                        ✓ Passwords match
                                    </span>
                                )}
                            </div>

                            <button type="submit" className="auth-submit-btn" disabled={loading}>
                                {loading ? 'Updating Password…' : 'Update Password'}
                            </button>
                        </form>

                        <div className="auth-toggle">
                            Remembered it after all?{' '}
                            <button
                                type="button"
                                onClick={() => { window.location.hash = ''; onClose(); }}
                                className="auth-toggle-btn"
                            >
                                Back to Sign In
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default ResetPasswordModal;
