import React from 'react';
import type { Book } from '../types';
import BookCard from './BookCard';

interface BookListProps {
    books: Book[];
    searchQuery: string;
    genreFilter: string;
    pageFilter: string;
    currentTab: string;
}

const BookList: React.FC<BookListProps> = ({
    books,
    searchQuery,
    genreFilter,
    pageFilter,
    currentTab,
}) => {
    const filtered = books.filter((book) => {
        const query = searchQuery.toLowerCase();
        const matchesQuery =
            book.title.toLowerCase().includes(query) ||
            book.author.toLowerCase().includes(query) ||
            (book.suggester && book.suggester.toLowerCase().includes(query));

        const matchesGenre = genreFilter === 'ALL' || book.genre === genreFilter;

        let matchesPage = true;
        if (pageFilter === 'SHORT') matchesPage = book.pages < 200;
        else if (pageFilter === 'SWEET') matchesPage = book.pages >= 200 && book.pages <= 400;
        else if (pageFilter === 'LONG') matchesPage = book.pages > 400;

        return matchesQuery && matchesGenre && matchesPage;
    });

    if (filtered.length === 0) {
        return (
            <div className="empty-state">
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📭</div>
                <h3 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                    No books found
                </h3>
                <p>Try adjusting your filters or search query.</p>
            </div>
        );
    }

    return (
        <div className="books-grid">
            {filtered.map((book, index) => (
                <BookCard
                    key={book.id}
                    book={book}
                    index={index}
                    currentTab={currentTab}
                />
            ))}
        </div>
    );
};

export default BookList;
