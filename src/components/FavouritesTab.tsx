import React from 'react';
import type { Book, Favourite } from '../types';
import { MAX_FAVOURITES } from '../lib/useFavourites';

interface Props {
    readBooks: Book[];
    favourites: Favourite[];
    myFavouriteIds: number[];
    busyBookId: number | null;
    onToggle: (bookId: number) => void;
}

const medals = ['🥇', '🥈', '🥉'];

const FavouritesTab: React.FC<Props> = ({ readBooks, favourites, myFavouriteIds, busyBookId, onToggle }) => {
    const bookById = new Map(readBooks.map(b => [b.id, b]));

    // Leaderboard: books with at least one heart, most-loved first (rating as tie-breaker)
    const leaderboard = readBooks
        .map(book => ({ book, fans: favourites.filter(f => f.book_id === book.id).map(f => f.profiles).filter(Boolean) }))
        .filter(entry => entry.fans.length > 0)
        .sort((a, b) => b.fans.length - a.fans.length || Number(b.book.rating ?? 0) - Number(a.book.rating ?? 0));

    const totalMembers = new Set(favourites.map(f => f.user_id)).size;

    return (
        <div className="fav-section">
            {/* My picks */}
            <div className="fav-my-picks">
                <div className="fav-heading">
                    <h3>💖 Your Top {MAX_FAVOURITES}</h3>
                    <p>Pick your all-time favourites from the books we've read together. Tap ♡ on any book below or in “Already Read”.</p>
                </div>
                <div className="fav-slots">
                    {Array.from({ length: MAX_FAVOURITES }).map((_, i) => {
                        const book = bookById.get(myFavouriteIds[i]);
                        return book ? (
                            <button key={i} className="fav-slot filled" onClick={() => onToggle(book.id)} title="Tap to remove">
                                <span className="fav-slot-num">{i + 1}</span>
                                <span className="fav-slot-title">{book.title}</span>
                                <span className="fav-slot-remove">✕</span>
                            </button>
                        ) : (
                            <div key={i} className="fav-slot empty">
                                <span className="fav-slot-num">{i + 1}</span>
                                <span className="fav-slot-title">Empty spot</span>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Leaderboard */}
            <div className="fav-heading" style={{ marginTop: '2rem' }}>
                <h3>🏆 Club Favourites</h3>
                <p>{totalMembers} {totalMembers === 1 ? 'member has' : 'members have'} shared their favourites so far</p>
            </div>

            {leaderboard.length === 0 ? (
                <div className="fav-empty">No favourites yet — be the first to pick one! ✨</div>
            ) : (
                <ol className="fav-leaderboard">
                    {leaderboard.map(({ book, fans }, i) => {
                        const mine = myFavouriteIds.includes(book.id);
                        return (
                            <li key={book.id} className={`fav-row ${i < 3 ? 'podium' : ''}`} style={{ animationDelay: `${i * 0.05}s` }}>
                                <span className="fav-rank">{medals[i] ?? `#${i + 1}`}</span>
                                <div className="fav-book">
                                    <div className="fav-book-title">{book.title}</div>
                                    <div className="fav-book-author">by {book.author}{book.rating ? ` · ★ ${Number(book.rating).toFixed(2)}` : ''}</div>
                                </div>
                                <div className="fav-fans" title={fans.map(p => p!.display_name || 'Member').join(', ')}>
                                    {fans.slice(0, 6).map((p, idx) => (
                                        <span key={p!.id} className="fav-avatar" style={{ marginLeft: idx ? -8 : 0 }}>
                                            {p!.avatar_url ? <img src={p!.avatar_url} alt={p!.display_name || ''} /> : (p!.display_name?.charAt(0).toUpperCase() || '?')}
                                        </span>
                                    ))}
                                    {fans.length > 6 && <span className="fav-avatar more">+{fans.length - 6}</span>}
                                </div>
                                <span className="fav-count">❤️ {fans.length}</span>
                                <button
                                    className={`heart-btn ${mine ? 'active' : ''}`}
                                    onClick={() => onToggle(book.id)}
                                    disabled={busyBookId === book.id}
                                    aria-label={mine ? 'Remove from favourites' : 'Add to favourites'}
                                >
                                    {mine ? '♥' : '♡'}
                                </button>
                            </li>
                        );
                    })}
                </ol>
            )}

            {/* All read books to pick from */}
            <div className="fav-heading" style={{ marginTop: '2rem' }}>
                <h3>📚 Pick from our shelf</h3>
            </div>
            <div className="fav-shelf">
                {[...readBooks].sort((a, b) => a.title.localeCompare(b.title)).map(book => {
                    const mine = myFavouriteIds.includes(book.id);
                    return (
                        <button
                            key={book.id}
                            className={`fav-chip ${mine ? 'active' : ''}`}
                            onClick={() => onToggle(book.id)}
                            disabled={busyBookId === book.id}
                        >
                            <span>{mine ? '♥' : '♡'}</span> {book.title}
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default FavouritesTab;
