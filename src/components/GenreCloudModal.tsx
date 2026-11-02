import React, { useEffect, useState, useMemo } from 'react';
import { supabase } from '../lib/supabase';

interface GenreCloudModalProps {
    onClose: () => void;
    onSelectGenre?: (genre: string) => void;
}

interface MemberGenreData {
    favourite_genres: string[] | null;
}

export const GenreCloudModal: React.FC<GenreCloudModalProps> = ({ onClose, onSelectGenre }) => {
    const [profiles, setProfiles] = useState<MemberGenreData[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAllGenres = async () => {
            if (!supabase) {
                setLoading(false);
                return;
            }
            const { data, error } = await supabase
                .from('profiles')
                .select('favourite_genres');

            if (!error && data) {
                setProfiles(data as MemberGenreData[]);
            }
            setLoading(false);
        };

        fetchAllGenres();
    }, []);

    // Tally genre frequencies
    const { genreCounts, totalVotes, maxCount } = useMemo(() => {
        const counts = new Map<string, number>();
        let votes = 0;

        profiles.forEach(p => {
            (p.favourite_genres || []).forEach(genre => {
                counts.set(genre, (counts.get(genre) ?? 0) + 1);
                votes += 1;
            });
        });

        const sorted = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
        const highest = sorted.length > 0 ? sorted[0][1] : 1;

        return {
            genreCounts: sorted,
            totalVotes: votes,
            maxCount: highest
        };
    }, [profiles]);

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div
                className="modal-content"
                onClick={(e) => e.stopPropagation()}
                style={{ maxWidth: '540px', textAlign: 'center' }}
            >
                <div className="modal-header">
                    <div>
                        <h2 style={{ margin: 0 }}>🍂 Club Taste Cloud</h2>
                        <p style={{ margin: '0.25rem 0 0', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                            Based on favourite genres chosen by all members
                        </p>
                    </div>
                    <button className="close-btn" onClick={onClose} aria-label="Close modal">×</button>
                </div>

                {loading ? (
                    <div style={{ padding: '3rem 1rem', color: 'var(--text-secondary)' }}>
                        Gathering club taste... ⏳
                    </div>
                ) : genreCounts.length === 0 ? (
                    <div style={{ padding: '2.5rem 1rem', color: 'var(--text-secondary)' }}>
                        <p style={{ fontSize: '1.1rem' }}>No favourite genres recorded yet!</p>
                        <p style={{ fontSize: '0.85rem' }}>Members can set their favourites in their profile settings.</p>
                    </div>
                ) : (
                    <>
                        <div
                            style={{
                                display: 'flex',
                                flexWrap: 'wrap',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '0.75rem 1rem',
                                padding: '1.75rem 0.5rem',
                                minHeight: '180px'
                            }}
                        >
                            {genreCounts.map(([genre, count]) => {
                                // Scale font size dynamically between 0.85rem and 1.75rem
                                const weight = count / maxCount;
                                const fontSize = `${(0.85 + weight * 0.9).toFixed(2)}rem`;
                                const opacity = (0.7 + weight * 0.3).toFixed(2);

                                return (
                                    <button
                                        key={genre}
                                        type="button"
                                        onClick={() => {
                                            if (onSelectGenre) onSelectGenre(genre);
                                            onClose();
                                        }}
                                        title={`${count} member${count > 1 ? 's' : ''} love ${genre} — Click to filter wishlist`}
                                        style={{
                                            background: 'transparent',
                                            border: 'none',
                                            cursor: 'pointer',
                                            fontSize,
                                            fontWeight: weight > 0.5 ? 700 : 500,
                                            color: weight > 0.6 ? 'var(--accent, #d97706)' : 'var(--text-primary)',
                                            opacity,
                                            padding: '0.2rem 0.5rem',
                                            transition: 'transform 0.15s ease, color 0.15s ease',
                                            display: 'inline-flex',
                                            alignItems: 'baseline',
                                            gap: '4px'
                                        }}
                                        onMouseOver={(e) => {
                                            e.currentTarget.style.transform = 'scale(1.15)';
                                            e.currentTarget.style.color = 'var(--accent, #d97706)';
                                        }}
                                        onMouseOut={(e) => {
                                            e.currentTarget.style.transform = 'scale(1)';
                                            e.currentTarget.style.color = weight > 0.6 ? 'var(--accent, #d97706)' : 'var(--text-primary)';
                                        }}
                                    >
                                        <span>{genre}</span>
                                    </button>
                                );
                            })}
                        </div>

                        <div
                            style={{
                                borderTop: '1px solid var(--border-color)',
                                paddingTop: '1rem',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                fontSize: '0.8rem',
                                color: 'var(--text-muted)'
                            }}
                        >
                            <span>Total member tags: {totalVotes}</span>
                            <span style={{ fontStyle: 'italic' }}>Tip: click a genre to filter books</span>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default GenreCloudModal;