import React, { useMemo } from 'react';
import type { Book } from '../../types';

interface StatsOverviewProps {
    readBooks: Book[];
    backlogBooks: Book[];
}

export const StatsOverview: React.FC<StatsOverviewProps> = ({ readBooks, backlogBooks }) => {
    const ratedBooks = useMemo(
        () => readBooks.filter(b => b.rating !== null && b.rating !== undefined),
        [readBooks]
    );

    const averageRating = useMemo(() => {
        if (ratedBooks.length === 0) return '0.00';
        return (ratedBooks.reduce((sum, b) => sum + (b.rating as number), 0) / ratedBooks.length).toFixed(2);
    }, [ratedBooks]);

    const highestRatingValue = useMemo(() => {
        if (ratedBooks.length === 0) return 0;
        return Math.max(...ratedBooks.map(b => b.rating as number));
    }, [ratedBooks]);

    const topRatedBooks = useMemo(() => {
        return ratedBooks
            .filter(b => b.rating === highestRatingValue)
            .map(b => b.title)
            .join(' & ');
    }, [ratedBooks, highestRatingValue]);

    const lastReadBook = useMemo(() => {
        return readBooks.length > 0 ? readBooks[readBooks.length - 1].title : 'None yet';
    }, [readBooks]);

    const booksUnder400 = useMemo(() => {
        return backlogBooks.filter(b => b.pages <= 400).length;
    }, [backlogBooks]);

    return (
        <div className="stats-grid">
            <div className="stat-card" style={{ '--stat-color': '#6366f1' } as React.CSSProperties}>
                <div className="stat-label">Total Books Read</div>
                <div className="stat-value">{readBooks.length}</div>
                <div className="stat-sub">Including the last book: {lastReadBook}</div>
            </div>

            <div className="stat-card" style={{ '--stat-color': '#f59e0b' } as React.CSSProperties}>
                <div className="stat-label">Club Average Rating</div>
                <div className="stat-value">{averageRating} ⭐</div>
                <div className="stat-sub">Across rated discussions</div>
            </div>

            <div className="stat-card" style={{ '--stat-color': '#10b981' } as React.CSSProperties}>
                <div className="stat-label">Wishlist Candidates</div>
                <div className="stat-value">{backlogBooks.length}</div>
                <div className="stat-sub">{booksUnder400} books under 400 pages</div>
            </div>

            <div className="stat-card" style={{ '--stat-color': '#06b6d4' } as React.CSSProperties}>
                <div className="stat-label">Top Rated Pick</div>
                <div className="stat-value">{highestRatingValue.toFixed(2)} ⭐</div>
                <div className="stat-sub">{topRatedBooks || 'None yet'}</div>
            </div>
        </div>
    );
};

export default StatsOverview;