import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import type { UserProfile } from '../types';

interface ProfileSettingsProps {
    profile: UserProfile;
    onClose: () => void;
    onProfileUpdated: (newProfile: UserProfile) => void;
}

const ProfileSettings: React.FC<ProfileSettingsProps> = ({ profile, onClose, onProfileUpdated }) => {
    const [loading, setLoading] = useState(false);
    const [displayName, setDisplayName] = useState(profile.display_name || '');
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(profile.avatar_url);
    const [message, setMessage] = useState<{ text: string; type: 'error' | 'success' } | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;
        
        const file = e.target.files[0];
        if (file.size > 2 * 1024 * 1024) {
            setMessage({ text: 'Image must be less than 2MB', type: 'error' });
            return;
        }

        setAvatarFile(file);
        setPreviewUrl(URL.createObjectURL(file));
        setMessage(null);
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);

        try {
            let finalAvatarUrl = profile.avatar_url;

            // 1. Upload Avatar if changed
            if (avatarFile) {
                const fileExt = avatarFile.name.split('.').pop();
                const fileName = `${profile.id}-${Math.random()}.${fileExt}`;

                const { error: uploadError } = await supabase.storage
                    .from('avatars')
                    .upload(fileName, avatarFile, { upsert: true });

                if (uploadError) throw uploadError;

                // Get public URL
                const { data } = supabase.storage
                    .from('avatars')
                    .getPublicUrl(fileName);
                    
                finalAvatarUrl = data.publicUrl;
            }

            // 2. Update Profile Table
            const { error: updateError } = await supabase
                .from('profiles')
                .update({ 
                    display_name: displayName,
                    avatar_url: finalAvatarUrl
                })
                .eq('id', profile.id);

            if (updateError) throw updateError;

            // Update local state
            onProfileUpdated({
                ...profile,
                display_name: displayName,
                avatar_url: finalAvatarUrl
            });

            setMessage({ text: 'Profile saved successfully!', type: 'success' });
            setTimeout(onClose, 1500); // Close after 1.5s
        } catch (error: any) {
            setMessage({ text: error.message || 'Error updating profile', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Edit Profile</h2>
                    <button className="close-btn" onClick={onClose}>×</button>
                </div>

                <form onSubmit={handleSave} className="profile-form">
                    {message && (
                        <div className={`auth-message ${message.type}`}>
                            {message.text}
                        </div>
                    )}

                    <div className="avatar-upload-section">
                        <div className="avatar-preview">
                            {previewUrl ? (
                                <img src={previewUrl} alt="Avatar preview" />
                            ) : (
                                <div className="avatar-placeholder">
                                    {displayName.charAt(0).toUpperCase() || '?'}
                                </div>
                            )}
                        </div>
                        <div className="upload-btn-wrapper">
                            <button type="button" className="upload-btn">Choose Image</button>
                            <input 
                                type="file" 
                                accept="image/png, image/jpeg, image/webp" 
                                onChange={handleFileChange}
                            />
                        </div>
                    </div>

                    <div className="form-group" style={{ marginTop: '1.5rem' }}>
                        <label>Display Name</label>
                        <input
                            type="text"
                            placeholder="How should we call you?"
                            value={displayName}
                            onChange={(e) => setDisplayName(e.target.value)}
                            required
                        />
                    </div>

                    <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                        <button type="button" onClick={onClose} className="cancel-btn">
                            Cancel
                        </button>
                        <button type="submit" className="save-btn" disabled={loading}>
                            {loading ? 'Saving...' : 'Save Profile'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ProfileSettings;
