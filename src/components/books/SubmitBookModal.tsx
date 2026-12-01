import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import type { UserProfile, Book } from '../../types';

interface SubmitBookModalProps {
    userProfile: UserProfile;
    onClose: () => void;
    onBookSubmitted: (newBook: Book) => void;
}

const SubmitBookModal: React.FC<SubmitBookModalProps> = ({ userProfile, onClose, onBookSubmitted }) => {
    const [loading, setLoading] = useState(false);
    const [fetchingMeta, setFetchingMeta] = useState(false);
    const [title, setTitle] = useState('');
    const [author, setAuthor] = useState('');
    const [pages, setPages] = useState('');
    const [genre, setGenre] = useState('');
    const [description, setDescription] = useState('');
    const [message, setMessage] = useState<{ text: string; type: 'error' | 'success' } | null>(null);

    // Fetch book metadata from Open Library API
    const handleAutoFill = async () => {
        if (!title.trim()) {
            setMessage({ text: 'Please enter a book title first to auto-fill details.', type: 'error' });
            return;
        }

        setFetchingMeta(true);
        setMessage(null);

        try {
            const query = encodeURIComponent(`${title} ${author}`.trim());
            const res = await fetch(`https://openlibrary.org/search.json?q=${query}&limit=1`);
            const data = await res.json();

            if (data.docs && data.docs.length > 0) {
                const firstDoc = data.docs[0];

                if (firstDoc.author_name && !author) {
                    setAuthor(firstDoc.author_name[0]);
                }
                if (firstDoc.number_of_pages_median && !pages) {
                    setPages(String(firstDoc.number_of_pages_median));
                }

                // Fetch full description/synopsis from work endpoint
                if (firstDoc.key) {
                    const workRes = await fetch(`https://openlibrary.org${firstDoc.key}.json`);
                    const workData = await workRes.json();

                    let synopsis = '';
                    if (typeof workData.description === 'string') {
                        synopsis = workData.description;
                    } else if (workData.description?.value) {
                        synopsis = workData.description.value;
                    }

                    if (synopsis) {
                        setDescription(synopsis);
                    }
                }
                setMessage({ text: 'Details populated from Open Library!', type: 'success' });
            } else {
                setMessage({ text: 'No book found on Open Library. You can enter details manually.', type: 'error' });
            }
        } catch (err) {
            console.warn('Could not auto-fill metadata:', err);
            setMessage({ text: 'Failed to fetch book data. Enter details manually.', type: 'error' });
        } finally {
            setFetchingMeta(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);

        try {
            const newBook = {
                title: title.trim(),
                author: author.trim(),
                pages: parseInt(pages, 10) || 0,
                genre,
                description: description.trim() || null,
                suggester: userProfile.display_name || 'Anonymous Member',
                status: 'BACKLOG',
                rating: null
            };

            const { data, error } = await supabase
                .from('books')
                .insert([newBook])
                .select()
                .single();

            if (error) throw error;

            setMessage({ text: 'Book successfully added to your wishlist!', type: 'success' });
            onBookSubmitted(data as Book);
            setTimeout(onClose, 1200);
        } catch (error: any) {
            setMessage({ text: error.message || 'Error submitting book', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '520px', maxHeight: '90vh', overflowY: 'auto' }}>
                <div className="modal-header">
                    <h2>Submit Recommendation 💡</h2>
                    <button className="close-btn" onClick={onClose}>×</button>
                </div>

                <form onSubmit={handleSubmit} className="profile-form">
                    {message && (
                        <div className={`auth-message ${message.type}`}>
                            {message.text}
                        </div>
                    )}

                    <div className="form-group" style={{ marginBottom: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                            <label style={{ margin: 0, fontWeight: 600 }}>Book Title</label>
                            <button
                                type="button"
                                onClick={handleAutoFill}
                                disabled={fetchingMeta || !title.trim()}
                                style={{
                                    background: 'rgba(217, 119, 6, 0.15)',
                                    color: '#f59e0b',
                                    border: '1px solid rgba(217, 119, 6, 0.35)',
                                    borderRadius: '12px',
                                    padding: '2px 8px',
                                    fontSize: '0.75rem',
                                    fontWeight: 600,
                                    cursor: fetchingMeta || !title.trim() ? 'not-allowed' : 'pointer'
                                }}
                            >
                                {fetchingMeta ? 'Fetching... ⏳' : '✨ Auto-Fill Info'}
                            </button>
                        </div>
                        <input
                            type="text"
                            placeholder="e.g. The Invisible Life of Addie LaRue"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group" style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.35rem', fontWeight: 600 }}>Author</label>
                        <input
                            type="text"
                            placeholder="e.g. V.E. Schwab"
                            value={author}
                            onChange={(e) => setAuthor(e.target.value)}
                            required
                        />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1rem' }}>
                        <div className="form-group">
                            <label style={{ display: 'block', marginBottom: '0.35rem', fontWeight: 600 }}>Page Count</label>
                            <input
                                type="number"
                                placeholder="320"
                                min="1"
                                value={pages}
                                onChange={(e) => setPages(e.target.value)}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label style={{ display: 'block', marginBottom: '0.35rem', fontWeight: 600 }}>Genre / Vibe</label>
                            <select
                                value={genre}
                                onChange={(e) => setGenre(e.target.value)}
                                required
                                style={{
                                    width: '100%',
                                    padding: '0.875rem 1rem',
                                    borderRadius: '8px',
                                    border: '1px solid var(--border-color)',
                                    background: '#1f2937',
                                    color: '#f3f4f6',
                                    fontSize: '0.9rem',
                                    outline: 'none',
                                    cursor: 'pointer'
                                }}
                            >
                                <option value="" style={{ background: '#111827', color: '#9ca3af' }}>Select Genre...</option>
                                <option value="Classics" style={{ background: '#111827', color: '#f3f4f6' }}>Classics</option>
                                <option value="Contemporary Fiction" style={{ background: '#111827', color: '#f3f4f6' }}>Contemporary Fiction</option>
                                <option value="Fantasy & Magic" style={{ background: '#111827', color: '#f3f4f6' }}>Fantasy & Magic</option>
                                <option value="Historical Fiction" style={{ background: '#111827', color: '#f3f4f6' }}>Historical Fiction</option>
                                <option value="Literary Fiction" style={{ background: '#111827', color: '#f3f4f6' }}>Literary Fiction</option>
                                <option value="Mystery & Thriller" style={{ background: '#111827', color: '#f3f4f6' }}>Mystery & Thriller</option>
                                <option value="Non-Fiction & Memoir" style={{ background: '#111827', color: '#f3f4f6' }}>Non-Fiction & Memoir</option>
                                <option value="Romance" style={{ background: '#111827', color: '#f3f4f6' }}>Romance</option>
                                <option value="Sci-Fi & Dystopian" style={{ background: '#111827', color: '#f3f4f6' }}>Sci-Fi & Dystopian</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-group" style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.35rem', fontWeight: 600 }}>
                            Synopsis & Description <span style={{ fontWeight: 400, color: 'var(--text-secondary)', fontSize: '0.8rem' }}>(Optional)</span>
                        </label>
                        <textarea
                            rows={4}
                            placeholder="Brief summary or why you are recommending this..."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '0.75rem 1rem',
                                borderRadius: '8px',
                                border: '1px solid var(--border-color)',
                                background: 'var(--card-bg, #1f2937)',
                                color: 'var(--text-primary, #f3f4f6)',
                                fontSize: '0.88rem',
                                lineHeight: '1.4',
                                resize: 'vertical',
                                outline: 'none'
                            }}
                        />
                    </div>

                    <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                        <button type="button" onClick={onClose} className="cancel-btn">
                            Cancel
                        </button>
                        <button type="submit" className="save-btn" disabled={loading || fetchingMeta}>
                            {loading ? 'Submitting...' : 'Add to Wishlist'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default SubmitBookModal;