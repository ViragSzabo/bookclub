import React from 'react';
import { supabase } from '../../lib/supabase';
import type { Session } from '@supabase/supabase-js';
import type { UserProfile } from '../../types';
import { CozyPlaylist } from '../music/CozyPlaylist';

interface HeaderBarProps {
    session: Session;
    userProfile: UserProfile | null;
    christmasMode: boolean;
    onToggleChristmas: () => void;
    onOpenGenreCloud: () => void;
    onOpenAdvent: () => void;
    hasUnreadAdventDoor: boolean;
    onOpenProfile: () => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
    session,
    userProfile,
    christmasMode,
    onToggleChristmas,
    onOpenGenreCloud,
    onOpenAdvent,
    hasUnreadAdventDoor,
    onOpenProfile
}) => {
    return (
        <div className="brand-row" style={{ alignItems: 'flex-start' }}>
            <div className="title-group">
                <h1>{christmasMode ? 'Christmas Book Club 🎄' : 'Book Club Hub 📖'}</h1>
                <p>
                    {christmasMode
                        ? 'Cozy reads, festive wishlist, and a little December cheer'
                        : 'Already read collection, voting wishlist, and monthly voting dashboard'}
                </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                    <CozyPlaylist />

                    <button
                        type="button"
                        className="christmas-toggle-btn"
                        onClick={onOpenGenreCloud}
                        title="View the Club's Taste Cloud"
                        style={{
                            background: 'var(--card-bg)',
                            color: 'var(--text-primary)',
                            borderColor: 'var(--border-color)'
                        }}
                    >
                        <span>📊 Taste Cloud</span>
                    </button>

                    <button
                        type="button"
                        className="christmas-toggle-btn advent-entry-btn"
                        onClick={onOpenAdvent}
                        title="Open the Book Club Advent Calendar"
                    >
                        <span>🎁 Advent</span>
                        {hasUnreadAdventDoor && <span className="advent-new-label">Today's door</span>}
                    </button>

                    <button
                        type="button"
                        className={`christmas-toggle-btn ${christmasMode ? 'active' : ''}`}
                        onClick={onToggleChristmas}
                        title="Toggle Christmas theme"
                    >
                        <span>{christmasMode ? '🎄 Christmas: ON' : '❄️ Christmas: OFF'}</span>
                    </button>

                    <button
                        onClick={onOpenProfile}
                        style={{
                            display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--card-bg)',
                            padding: '0.5rem 1rem', borderRadius: '20px', border: '1px solid var(--border-color)',
                            cursor: 'pointer', transition: 'border-color 0.2s'
                        }}
                        onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--accent-color)'}
                        onMouseOut={(e) => e.currentTarget.style.borderColor = 'var(--border-color)'}
                    >
                        {userProfile?.avatar_url ? (
                            <img src={userProfile.avatar_url} alt="Avatar" style={{ width: 24, height: 24, borderRadius: '50%', objectFit: 'cover' }} />
                        ) : (
                            <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'var(--accent-color)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>
                                {userProfile?.display_name?.charAt(0).toUpperCase() || '?'}
                            </div>
                        )}
                        <span style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                            {userProfile?.display_name || session.user.email}
                        </span>
                        {userProfile?.christmas_reading_mood && (
                            <span className="profile-mood-chip" title={`${userProfile.christmas_reading_mood} Christmas Reader`}>
                                {userProfile.christmas_reading_mood === 'Cozy' ? '☕' : userProfile.christmas_reading_mood === 'Curious' ? '🔎' : userProfile.christmas_reading_mood === 'Magical' ? '✨' : '🎄'}
                                {' '}{userProfile.christmas_reading_mood}
                            </span>
                        )}
                        {userProfile?.role === 'ADMIN' && (
                            <span style={{ background: '#fef08a', color: '#854d0e', padding: '2px 6px', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 'bold' }}>ADMIN</span>
                        )}
                    </button>
                </div>

                <button
                    onClick={() => supabase.auth.signOut()}
                    style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '0.875rem' }}
                >
                    Sign Out
                </button>
            </div>
        </div>
    );
};

export default HeaderBar;