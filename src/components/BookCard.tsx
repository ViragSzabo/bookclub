import React from 'react';
import type { Book } from '../types';

interface BookCardProps {
    book: Book;
    index: number;
    currentTab: string;
}

const BookCard: React.FC<BookCardProps> = ({ book, index, currentTab }) => {
    const isLong = book.pages > 400;
    const animationDelay = `${(index * 0.05).toFixed(2)}s`;

    return (
        <div className="book-card" style={{ animationDelay }}>
            <div>
                <div className="book-card-header">
                    <span className="book-order">#{book.id}</span>
                    {book.rating && (
                        <span className="rating-badge">★ {book.rating.toFixed(2)}</span>
                    )}
                </div>
                <h4 className="book-title">{book.title}</h4>
                <div className="book-author">by {book.author}</div>
                <div className="book-tags">
                    <span className="tag tag-genre">{book.genre}</span>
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
                    <span style={{ color: 'var(--text-muted)' }}>-</span>
                )}
            </div>
        </div>
    );
};

export default BookCard;
