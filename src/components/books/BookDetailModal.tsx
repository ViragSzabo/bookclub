import React from 'react';
import type { Book } from '../../types';

interface BookDetailModalProps {
    book: Book;
    currentTab: string;
    isFavourite?: boolean;
    favouriteCount?: number;
    onClose: () => void;
    onToggleFavourite?: (bookId: number) => void;
}

export const BookDetailModal: React.FC<BookDetailModalProps> = ({
    book,
    currentTab,
    isFavourite,
    favouriteCount = 0,
    onClose,
    onToggleFavourite
}) => {
    const isLong = book.pages > 400;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div
                className="modal-content"
                onClick={(e) => e.stopPropagation()}
                style={{ maxWidth: '580px', maxHeight: '85vh', overflowY: 'auto' }}
            >
                <div className="modal-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <span className="book-order">#{book.id}</span>
                        {currentTab === 'read' && onToggleFavourite && (
                            <button
                                type="button"
                                className={`heart-btn small ${isFavourite ? 'active' : ''}`}
                                onClick={() => onToggleFavourite(book.id)}
                                title={isFavourite ? 'Remove from favourites' : 'Add to favourites'}
                            >
                                {isFavourite ? '♥' : '♡'}
                                {favouriteCount > 0 && <span className="heart-count">{favouriteCount}</span>}
                            </button>
                        )}
                        {book.rating && (
                            <span className="rating-badge">★ {book.rating.toFixed(2)} / 5</span>
                        )}
                    </div>
                    <button className="close-btn" onClick={onClose} aria-label="Close">×</button>
                </div>

                <div style={{ marginTop: '0.75rem' }}>
                    <h2 style={{ fontSize: '1.4rem', margin: 0, color: 'var(--text-primary)' }}>
                        {book.title}
                    </h2>
                    <p style={{ margin: '0.25rem 0 1rem', color: 'var(--text-secondary)', fontSize: '1rem', fontStyle: 'italic' }}>
                        by {book.author}
                    </p>

                    <div className="book-tags" style={{ marginBottom: '1.25rem' }}>
                        <span className="tag tag-genre">{book.genre}</span>
                        <span className={`tag ${isLong ? 'tag-warn' : 'tag-pages'}`}>
                            {book.pages} pages
                        </span>
                        {book.suggester && (
                            <span className="tag tag-suggester">Suggested by: {book.suggester}</span>
                        )}
                        {book.read_at && (
                            <span className="tag" style={{ background: 'rgba(99, 102, 241, 0.15)', color: '#818cf8', border: '1px solid rgba(99, 102, 241, 0.3)' }}>
                                Read on: {new Date(book.read_at).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}
                            </span>
                        )}
                    </div>

                    <div style={{
                        background: 'var(--card-bg, rgba(255, 255, 255, 0.04))',
                        border: '1px solid var(--border-color, rgba(255, 255, 255, 0.1))',
                        borderRadius: '10px',
                        padding: '1rem',
                        lineHeight: '1.6',
                        fontSize: '0.92rem',
                        color: 'var(--text-primary)',
                        whiteSpace: 'pre-line'
                    }}>
                        <h4 style={{ margin: '0 0 0.5rem', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>
                            Synopsis & About
                        </h4>
                        {book.description ? (
                            <p style={{ margin: 0 }}>{book.description}</p>
                        ) : (
                            <p style={{ margin: 0, color: 'var(--text-muted)', fontStyle: 'italic' }}>
                                No description added for this book yet.
                            </p>
                        )}
                    </div>

                    {book.discussion_notes && (
                        <div style={{
                            marginTop: '1rem',
                            background: 'rgba(217, 119, 6, 0.08)',
                            border: '1px solid rgba(217, 119, 6, 0.3)',
                            borderRadius: '10px',
                            padding: '1rem',
                            fontSize: '0.9rem'
                        }}>
                            <h4 style={{ margin: '0 0 0.4rem', color: '#f59e0b', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                ☕ Club Discussion Notes
                            </h4>
                            <p style={{ margin: 0, color: 'var(--text-primary)', lineHeight: 1.5 }}>
                                {book.discussion_notes}
                            </p>
                        </div>
                    )}
                </div>

                <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
                    <button type="button" onClick={onClose} className="cancel-btn">
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export default BookDetailModal;