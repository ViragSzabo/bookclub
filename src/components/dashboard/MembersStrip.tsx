import React from 'react';
import type { UserProfile } from '../../types';

interface MembersStripProps {
    profiles: UserProfile[];
    onMemberClick?: (profile: UserProfile) => void;
}

export const MembersStrip: React.FC<MembersStripProps> = ({ profiles }) => {
    if (!profiles.length) return null;

    return (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'var(--card-bg, rgba(255, 255, 255, 0.05))',
            border: '1px solid var(--border-color, rgba(255, 255, 255, 0.1))',
            borderRadius: '14px',
            padding: '0.65rem 1.25rem',
            margin: '1.25rem 0',
            flexWrap: 'wrap',
            gap: '0.75rem'
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '1.1rem' }}>👥</span>
                <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                    Book Club Members ({profiles.length})
                </span>
            </div>

            {/* Overlapping Avatar Stack */}
            <div style={{ display: 'flex', alignItems: 'center' }}>
                {profiles.map((p, idx) => (
                    <div
                        key={p.id || idx}
                        title={`${p.display_name || 'Member'}${p.favourite_genres?.length ? ` · Loves: ${p.favourite_genres.slice(0, 2).join(', ')}` : ''}${p.christmas_reading_mood ? ` · ${p.christmas_reading_mood} Christmas Reader` : ''}`}
                        style={{
                            width: 32,
                            height: 32,
                            position: 'relative',
                            borderRadius: '50%',
                            marginLeft: idx === 0 ? 0 : -8,
                            border: '2px solid var(--card-bg, #1e1e1e)',
                            overflow: 'hidden',
                            background: 'var(--accent, #d97706)',
                            color: '#fff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            transition: 'transform 0.15s ease',
                            zIndex: profiles.length - idx
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.transform = 'translateY(-3px) scale(1.15)';
                            e.currentTarget.style.zIndex = '99';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.transform = 'translateY(0) scale(1)';
                            e.currentTarget.style.zIndex = String(profiles.length - idx);
                        }}
                    >
                        {p.avatar_url ? (
                            <img src={p.avatar_url} alt={p.display_name || 'Member'} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                            (p.display_name?.charAt(0) || '?').toUpperCase()
                        )}
                        {p.christmas_reading_mood && (
                            <span className="member-mood-indicator" aria-hidden="true">
                                {p.christmas_reading_mood === 'Cozy' ? '☕' : p.christmas_reading_mood === 'Curious' ? '🔎' : p.christmas_reading_mood === 'Magical' ? '✨' : '🎄'}
                            </span>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default MembersStrip;