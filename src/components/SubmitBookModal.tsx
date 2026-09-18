import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import type { UserProfile, Book } from '../types';

interface SubmitBookModalProps {
    userProfile: UserProfile;
    onClose: () => void;
    onBookSubmitted: (newBook: Book) => void;
}

const SubmitBookModal: React.FC<SubmitBookModalProps> = ({ userProfile, onClose, onBookSubmitted }) => {
    const [loading, setLoading] = useState(false);
    const [title, setTitle] = useState('');
    const [author, setAuthor] = useState('');
    const [pages, setPages] = useState('');
    const [genre, setGenre] = useState('');
    const [message, setMessage] = useState<{ text: string; type: 'error' | 'success' } | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);

        try {
            const newBook = {
                title,
                author,
                pages: parseInt(pages, 10),
                genre,
                suggester: userProfile.display_name || 'Anonymous Member',
                status: 'BACKLOG',
                rating: null
            };

            const { data, error } = await supabase
                .from('books')
                .insert(newBook)
                .select()
                .single();

            if (error) throw error;

            setMessage({ text: 'Book successfully added to your wishlist!', type: 'success' });
            onBookSubmitted(data as Book);
            setTimeout(onClose, 1500);
        } catch (error: any) {
            setMessage({ text: error.message || 'Error submitting book', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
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
                        <label>Book Title</label>
                        <input
                            type="text"
                            placeholder="e.g. The Hobbit"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group" style={{ marginBottom: '1rem' }}>
                        <label>Author</label>
                        <input
                            type="text"
                            placeholder="e.g. J.R.R. Tolkien"
                            value={author}
                            onChange={(e) => setAuthor(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group" style={{ marginBottom: '1rem' }}>
                        <label>Page Count</label>
                        <input
                            type="number"
                            placeholder="310"
                            min="1"
                            value={pages}
                            onChange={(e) => setPages(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group" style={{ marginBottom: '1rem' }}>
                        <label>Genre / Vibe</label>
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
                                fontSize: '1rem',
                                outline: 'none',
                                cursor: 'pointer'
                            }}
                        >
                            <option value="" style={{ background: '#111827', color: '#9ca3af' }}>Select a Genre...</option>
                            <option value="Classics" style={{ background: '#111827', color: '#f3f4f6' }}>Classics</option>
                            <option value="Contemporary Fiction" style={{ background: '#111827', color: '#f3f4f6' }}>Contemporary Fiction</option>
                            <option value="Fantasy & Magic" style={{ background: '#111827', color: '#f3f4f6' }}>Fantasy & Magic</option>
                            <option value="Historical" style={{ background: '#111827', color: '#f3f4f6' }}>Historical Fiction</option>
                            <option value="Literary Fiction" style={{ background: '#111827', color: '#f3f4f6' }}>Literary Fiction</option>
                            <option value="Mystery & Thriller" style={{ background: '#111827', color: '#f3f4f6' }}>Mystery & Thriller</option>
                            <option value="Non-Fiction & Memoir" style={{ background: '#111827', color: '#f3f4f6' }}>Non-Fiction & Memoir</option>
                            <option value="Romance" style={{ background: '#111827', color: '#f3f4f6' }}>Romance</option>
                            <option value="Sci-Fi & Dystopian" style={{ background: '#111827', color: '#f3f4f6' }}>Sci-Fi & Dystopian</option>
                        </select>
                    </div>

                    <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                        <button type="button" onClick={onClose} className="cancel-btn">
                            Cancel
                        </button>
                        <button type="submit" className="save-btn" disabled={loading}>
                            {loading ? 'Submitting...' : 'Add to Wishlist'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default SubmitBookModal;
