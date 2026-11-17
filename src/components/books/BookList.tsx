import React from 'react';
import type { Book, UserProfile } from '../../types';
import BookCard from './BookCard';

interface BookListProps {
    books: Book[];
    searchQuery: string;
    genreFilter: string;
    pageFilter: string;
    sortBy?: string;
    currentTab: string;
    userProfile?: UserProfile | null;
    onDeleteBook?: (bookId: number) => void;
    favouriteIds?: number[];
    favouriteCounts?: Map<number, number>;
    onToggleFavourite?: (bookId: number) => void;
}

const BookList: React.FC<BookListProps> = ({
    books,
    searchQuery,
    genreFilter,
    pageFilter,
    sortBy = 'DEFAULT',
    currentTab,
    userProfile,
    onDeleteBook,
    favouriteIds,
    favouriteCounts,
    onToggleFavourite,
}) => {
    // 1. Filter the books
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

    // 2. Sort the filtered books
    const sorted = [...filtered].sort((a, b) => {
        switch (sortBy) {
            case 'TITLE_AZ':
                return a.title.localeCompare(b.title);
            case 'AUTHOR_AZ':
                return a.author.localeCompare(b.author);
            case 'RATING_HIGH':
                return (b.rating || 0) - (a.rating || 0);
            case 'PAGES_SHORT':
                return a.pages - b.pages;
            case 'PAGES_LONG':
                return b.pages - a.pages;
            case 'DEFAULT':
            default:
                return 0;
        }
    });

    if (sorted.length === 0) {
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
            {sorted.map((book, index) => (
                <BookCard
                    key={book.id}
                    book={book}
                    index={index}
                    currentTab={currentTab}
                    userProfile={userProfile}
                    onDeleteBook={onDeleteBook}
                    isFavourite={favouriteIds?.includes(book.id)}
                    favouriteCount={favouriteCounts?.get(book.id) ?? 0}
                    onToggleFavourite={onToggleFavourite}
                />
            ))}
        </div>
    );
};

export default BookList;
