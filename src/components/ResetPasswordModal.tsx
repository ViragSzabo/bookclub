import React, { useState } from 'react';
import { supabase } from '../lib/supabase';

interface ResetPasswordModalProps { onClose: () => void; }

const ResetPasswordModal: React.FC<ResetPasswordModalProps> = ({ onClose }) => {
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<{ text: string; type: 'error' | 'success' } | null>(null);

    const handleUpdatePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);

        try {
            if (!supabase) throw new Error("Database not connected");

            const { error } = await supabase.auth.updateUser({ password });

            if (error) throw error;

            setMessage({ text: 'Password successfully updated!', type: 'success' });
            setTimeout(onClose, 2000);
        } catch (error: any) {
            setMessage({ text: error.message || 'Failed to update password', type: 'error' });
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content" style={{ maxWidth: '400px' }}>
                <div className="modal-header">
                    <h2>Set New Password 🔐</h2>
                </div>

                <form onSubmit={handleUpdatePassword} className="profile-form">
                    {message && (
                        <div className={`auth-message ${message.type}`}>
                            {message.text}
                        </div>
                    )}

                    <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                        <label>New Password</label>
                        <input
                            type="password"
                            placeholder="Enter your new password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                        <button type="submit" className="save-btn" disabled={loading} style={{ width: '100%' }}>
                            {loading ? 'Updating...' : 'Update Password'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ResetPasswordModal;
