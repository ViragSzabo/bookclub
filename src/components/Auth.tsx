import React, { useState } from 'react';
import { supabase } from '../lib/supabase';

const Auth: React.FC = () => {
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [mode, setMode] = useState<'login' | 'signup' | 'reset'>('login');
    const [message, setMessage] = useState<{ text: string; type: 'error' | 'success' } | null>(null);

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);

        try {
            if (!supabase) throw new Error("Database connection not initialized.");

            if (mode === 'signup') {
                const { error } = await supabase.auth.signUp({
                    email,
                    password,
                });
                if (error) throw error;
                setMessage({ text: 'Account created! You are now logged in.', type: 'success' });
            } else if (mode === 'login') {
                const { error } = await supabase.auth.signInWithPassword({
                    email,
                    password,
                });
                if (error) throw error;
            } else if (mode === 'reset') {
                const { error } = await supabase.auth.resetPasswordForEmail(email, {
                    redirectTo: window.location.origin,
                });
                if (error) throw error;
                setMessage({ text: 'Password reset link sent to your email!', type: 'success' });
                // Do NOT redirect or change mode automatically, let them read the success message
            }
        } catch (error: any) {
            let errorMsg = error.message || 'An error occurred';
            if (errorMsg.includes('Error sending confirmation email')) {
                errorMsg = 'Email confirmation failed to send. In Supabase Dashboard → Authentication → Providers → Email, turn OFF "Confirm email" to allow instant sign-ups!';
            }
            setMessage({ text: errorMsg, type: 'error' });
        } finally {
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
                
                <form onSubmit={handleAuth} className="auth-form">
                    {message && (
                        <div className={`auth-message ${message.type}`}>
                            {message.text}
                        </div>
                    )}
                    
                    <div className="form-group">
                        <label>Email</label>
                        <input
                            type="email"
                            placeholder="your@email.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    
                    {mode !== 'reset' && (
                        <div className="form-group">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <label style={{ marginBottom: 0 }}>Password</label>
                                {mode === 'login' && (
                                    <button 
                                        type="button" 
                                        onClick={() => { setMode('reset'); setMessage(null); }}
                                        style={{ background: 'none', border: 'none', color: 'var(--accent)', fontSize: '0.8rem', cursor: 'pointer', padding: 0 }}
                                    >
                                        Forgot Password?
                                    </button>
                                )}
                            </div>
                            <input
                                type="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                style={{ marginTop: '0.5rem' }}
                            />
                        </div>
                    )}
                    
                    <button type="submit" className="auth-submit-btn" disabled={loading}>
                        {loading 
                            ? 'Processing...' 
                            : mode === 'signup' 
                                ? 'Create Account' 
                                : mode === 'reset'
                                    ? 'Send Reset Link'
                                    : 'Sign In'
                        }
                    </button>
                </form>
                
                <div className="auth-toggle">
                    {mode === 'signup' ? "Already a member? " : mode === 'reset' ? "Remember your password? " : "Not a member yet? "}
                    <button 
                        type="button" 
                        onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setMessage(null); }}
                        className="auth-toggle-btn"
                    >
                        {mode === 'signup' ? 'Sign In' : mode === 'reset' ? 'Back to Sign In' : 'Create an Account'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Auth;
