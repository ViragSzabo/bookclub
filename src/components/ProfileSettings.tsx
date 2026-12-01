import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import type { UserProfile } from '../types';

interface ProfileSettingsProps {
    profile: UserProfile;
    onClose: () => void;
    onProfileUpdated: (newProfile: UserProfile) => void;
}

const AVAILABLE_GENRES = [
    'Fantasy',
    'Historical Fiction',
    'Romance',
    'Mystery & Thriller',
    'Sci-Fi',
    'Contemporary',
    'Literary Fiction',
    'Non-Fiction & Memoir',
    'Classics',
    'Graphic Novels & Manga'
];

type ChristmasReadingMood = NonNullable<UserProfile['christmas_reading_mood']>;
const CHRISTMAS_READING_MOODS: ChristmasReadingMood[] = ['Cozy', 'Curious', 'Magical', 'Festive'];

const ProfileSettings: React.FC<ProfileSettingsProps> = ({ profile, onClose, onProfileUpdated }) => {
    const [loading, setLoading] = useState(false);
    const [displayName, setDisplayName] = useState(profile.display_name || '');
    const [selectedGenres, setSelectedGenres] = useState<string[]>(profile.favourite_genres || []);
    const [readingMood, setReadingMood] = useState<ChristmasReadingMood | ''>(profile.christmas_reading_mood || '');
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(profile.avatar_url);
    const [message, setMessage] = useState<{ text: string; type: 'error' | 'success' } | null>(null);

    const toggleGenre = (genre: string) => {
        setSelectedGenres(prev =>
            prev.includes(genre)
                ? prev.filter(g => g !== genre)
                : [...prev, genre]
        );
    };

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
                const fileName = `${profile.id}-${Date.now()}.${fileExt}`;

                const { error: uploadError } = await supabase.storage
                    .from('avatars')
                    .upload(fileName, avatarFile, { upsert: true });

                if (uploadError) throw uploadError;

                const { data } = supabase.storage
                    .from('avatars')
                    .getPublicUrl(fileName);

                finalAvatarUrl = data.publicUrl;
            }

            // 2. Update Profile Table with display_name, avatar_url, and favourite_genres
            const { error: updateError } = await supabase
                .from('profiles')
                .update({
                    display_name: displayName,
                    avatar_url: finalAvatarUrl,
                    favourite_genres: selectedGenres,
                    christmas_reading_mood: readingMood || null
                })
                .eq('id', profile.id);

            if (updateError) throw updateError;

            // 3. Update local state
            onProfileUpdated({
                ...profile,
                display_name: displayName,
                avatar_url: finalAvatarUrl,
                favourite_genres: selectedGenres,
                christmas_reading_mood: readingMood || null
            });

            setMessage({ text: 'Profile saved successfully!', type: 'success' });
            setTimeout(onClose, 1200);
        } catch (error: any) {
            setMessage({ text: error.message || 'Error updating profile', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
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

                    <div className="form-group" style={{ marginTop: '1.25rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 600 }}>Display Name</label>
                        <input
                            type="text"
                            placeholder="How should we call you?"
                            value={displayName}
                            onChange={(e) => setDisplayName(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group" style={{ marginTop: '1.25rem' }}>
                        {profile.christmas_reading_mood ? (
                            <>
                                <label htmlFor="christmas-reading-mood" style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 600 }}>
                                    Christmas Reading Mood Badge
                                </label>
                                <select
                                    id="christmas-reading-mood"
                                    value={readingMood}
                                    onChange={event => {
                                        const value = event.target.value;
                                        setReadingMood(CHRISTMAS_READING_MOODS.find(mood => mood === value) ?? '');
                                    }}
                                >
                                    <option value="">Remove Advent badge</option>
                                    <option value="Cozy">☕ Cozy Christmas Reader</option>
                                    <option value="Curious">🔎 Curious Christmas Reader</option>
                                    <option value="Magical">✨ Magical Christmas Reader</option>
                                    <option value="Festive">🎄 Festive Christmas Reader</option>
                                </select>
                            </>
                        ) : (
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                                🎁 Open the Advent calendar on December 24 to earn your Christmas Reading Mood badge.
                            </p>
                        )}
                    </div>

                    <div className="form-group" style={{ marginTop: '1.25rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 600 }}>
                            Favourite Genres <span style={{ fontWeight: 400, color: 'var(--text-secondary)', fontSize: '0.85rem' }}>(Select all that apply)</span>
                        </label>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.4rem' }}>
                            {AVAILABLE_GENRES.map(genre => {
                                const isSelected = selectedGenres.includes(genre);
                                return (
                                    <button
                                        type="button"
                                        key={genre}
                                        onClick={() => toggleGenre(genre)}
                                        style={{
                                            padding: '0.35rem 0.75rem',
                                            borderRadius: '16px',
                                            border: `1px solid ${isSelected ? 'var(--accent, #d97706)' : 'var(--border-color, #444)'}`,
                                            background: isSelected ? 'var(--accent, #d97706)' : 'rgba(255, 255, 255, 0.06)',
                                            color: isSelected ? '#ffffff' : 'inherit',
                                            fontSize: '0.82rem',
                                            cursor: 'pointer',
                                            transition: 'all 0.15s ease',
                                            fontWeight: isSelected ? 600 : 400
                                        }}
                                    >
                                        {isSelected ? '✓ ' : '+ '}{genre}
                                    </button>
                                );
                            })}
                        </div>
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