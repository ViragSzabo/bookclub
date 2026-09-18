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
                                padding: '0.75rem',
                                borderRadius: '8px',
                                border: '1px solid var(--border-color)',
                                background: 'var(--bg-color)',
                                color: 'var(--text-primary)',
                                fontSize: '1rem'
                            }}
                        >
                            <option value="">Select a Genre...</option>
                            <option value="Classics">Classics</option>
                            <option value="Contemporary Fiction">Contemporary Fiction</option>
                            <option value="Fantasy & Magic">Fantasy & Magic</option>
                            <option value="Historical">Historical Fiction</option>
                            <option value="Literary Fiction">Literary Fiction</option>
                            <option value="Mystery & Thriller">Mystery & Thriller</option>
                            <option value="Non-Fiction & Memoir">Non-Fiction & Memoir</option>
                            <option value="Romance">Romance</option>
                            <option value="Sci-Fi & Dystopian">Sci-Fi & Dystopian</option>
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
