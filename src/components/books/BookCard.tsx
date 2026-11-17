import React, { useState } from 'react';
import type { Book, UserProfile } from '../../types';
import BookDetailModal from './BookDetailModal';

interface BookCardProps {
    book: Book;
    index: number;
    currentTab: string;
    userProfile?: UserProfile | null;
    onDeleteBook?: (bookId: number) => void;
    isFavourite?: boolean;
    favouriteCount?: number;
    onToggleFavourite?: (bookId: number) => void;
}

const BookCard: React.FC<BookCardProps> = ({
    book,
    index,
    currentTab,
    userProfile,
    onDeleteBook,
    isFavourite,
    favouriteCount = 0,
    onToggleFavourite
}) => {
    const [isDeleting, setIsDeleting] = useState(false);
    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const isLong = book.pages > 400;
    const animationDelay = `${(index * 0.05).toFixed(2)}s`;

    const isAdmin = userProfile?.role === 'ADMIN';
    const isOwner = Boolean(userProfile?.display_name) &&
        book.suggester?.trim().toLowerCase() === userProfile?.display_name?.trim().toLowerCase();

    const canDelete = isAdmin || (currentTab === 'backlog' && isOwner);

    const handleDelete = async (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!onDeleteBook) return;

        const confirmMessage = isOwner
            ? `Are you sure you want to remove your recommendation "${book.title}"?`
            : `Admin action: Are you sure you want to delete "${book.title}"?`;

        if (window.confirm(confirmMessage)) {
            setIsDeleting(true);
            try {
                await onDeleteBook(book.id);
            } catch (error) {
                window.alert(error instanceof Error ? error.message : 'Could not remove book.');
            } finally {
                setIsDeleting(false);
            }
        }
    };

    const isCozyGenre = ['cozy', 'cosy', 'literary', 'historical', 'romance', 'memoir', 'family', 'contemporary', 'classic'].some(g =>
        book.genre.toLowerCase().includes(g)
    );

    return (
        <>
            <div
                className="book-card"
                style={{
                    animationDelay,
                    opacity: isDeleting ? 0.4 : undefined,
                    cursor: 'pointer',
                    transition: 'transform 0.15s ease, box-shadow 0.15s ease'
                }}
                onClick={() => setIsDetailOpen(true)}
                title="Click to view full synopsis and details"
            >
                <div>
                    <div className="book-card-header">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span className="book-order">#{book.id}</span>
                            {canDelete && (
                                <button
                                    type="button"
                                    className="delete-book-btn"
                                    onClick={handleDelete}
                                    disabled={isDeleting}
                                    title={isOwner ? "Remove your recommendation" : "Delete book (Admin)"}
                                >
                                    {isDeleting ? '...' : '🗑️ Remove'}
                                </button>
                            )}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            {currentTab === 'read' && onToggleFavourite && (
                                <button
                                    type="button"
                                    className={`heart-btn small ${isFavourite ? 'active' : ''}`}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onToggleFavourite(book.id);
                                    }}
                                    title={isFavourite ? 'Remove from your favourites' : 'Add to your Top 3 favourites'}
                                    aria-label={isFavourite ? 'Remove from favourites' : 'Add to favourites'}
                                >
                                    {isFavourite ? '♥' : '♡'}{favouriteCount > 0 && <span className="heart-count">{favouriteCount}</span>}
                                </button>
                            )}
                            {book.rating && (
                                <span className="rating-badge">★ {book.rating.toFixed(2)}</span>
                            )}
                        </div>
                    </div>
                    <h4 className="book-title">{book.title}</h4>
                    <div className="book-author">by {book.author}</div>
                    <div className="book-tags">
                        <span className="tag tag-genre">{book.genre}</span>
                        {isCozyGenre && (
                            <span className="tag tag-cozy">🍂 Cozy Read</span>
                        )}
                        <span className={`tag ${isLong ? 'tag-warn' : 'tag-pages'}`}>
                            {book.pages} pages
                        </span>
                        {book.suggester && (
                            <span className="tag tag-suggester">Suggested: {book.suggester}</span>
                        )}
                    </div>
                </div>
                <div className="book-footer">
                    <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>
                        {currentTab === 'read'
                            ? 'Completed'
                            : isLong
                                ? '⚠️ > 400 pages'
                                : '✅ ≤ 400 guideline'}
                    </span>
                    {book.rating ? (
                        <span style={{ fontWeight: 600, color: '#facc15', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            Rating: {book.rating}/5
                        </span>
                    ) : (
                        <span style={{ color: 'var(--accent, #d97706)', fontSize: '0.78rem', fontWeight: 600 }}>
                            View Details →
                        </span>
                    )}
                </div>
            </div>

            {isDetailOpen && (
                <BookDetailModal
                    book={book}
                    currentTab={currentTab}
                    isFavourite={isFavourite}
                    favouriteCount={favouriteCount}
                    onClose={() => setIsDetailOpen(false)}
                    onToggleFavourite={onToggleFavourite}
                />
            )}
        </>
    );
};

export default BookCard;