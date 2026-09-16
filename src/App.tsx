import React, { useState, useMemo } from 'react';
import BookList from './components/BookList';
import InteractivePoll from './components/InteractivePoll';
import TravelingBookTracker from './components/TravelingBookTracker';
import { READ_BOOKS } from './data/read_books';
import { BACKLOG_BOOKS } from './data/backlog_books';

const App: React.FC = () => {
    const [currentTab, setCurrentTab] = useState<'read' | 'backlog' | 'polls' | 'traveling'>('read');
    const [searchQuery, setSearchQuery] = useState('');
    const [genreFilter, setGenreFilter] = useState('ALL');
    const [pageFilter, setPageFilter] = useState('ALL');

    const activeList = currentTab === 'read' ? READ_BOOKS : BACKLOG_BOOKS;

    const availableGenres = useMemo(() => {
        return Array.from(new Set(activeList.map(b => b.genre))).sort();
    }, [activeList]);

    // Handle changing tabs and resetting filters if the genre isn't available
    const handleTabSwitch = (tab: 'read' | 'backlog' | 'polls' | 'traveling') => {
        setCurrentTab(tab);
        const newList = tab === 'read' ? READ_BOOKS : BACKLOG_BOOKS;
        const newGenres = Array.from(new Set(newList.map(b => b.genre)));
        if (!newGenres.includes(genreFilter) && genreFilter !== 'ALL') {
            setGenreFilter('ALL');
        }
    };

    // Calculate dynamic statistics
    const ratedBooks = READ_BOOKS.filter(b => b.rating !== null && b.rating !== undefined);
    
    const averageRating = ratedBooks.length > 0 
        ? (ratedBooks.reduce((sum, b) => sum + (b.rating as number), 0) / ratedBooks.length).toFixed(2)
        : "0.00";
        
    const highestRatingValue = ratedBooks.length > 0 
        ? Math.max(...ratedBooks.map(b => b.rating as number))
        : 0;
        
    const topRatedBooks = ratedBooks
        .filter(b => b.rating === highestRatingValue)
        .map(b => b.title)
        .join(" & ");

    const lastReadBook = READ_BOOKS.length > 0 
        ? READ_BOOKS[READ_BOOKS.length - 1].title 
        : "None yet";

    return (
        <div className="container">
            <header>
                <div className="brand-row">
                    <div className="title-group">
                        <h1>Book Club Hub 📖</h1>
                        <p>Read archive, active recommendations, and monthly voting dashboard</p>
                    </div>
                    <div className="badge-pill">📍 Next Session: Oct. 13 at 18:30 | Stadkamer Centrum, Zwolle</div>
                </div>

                <div className="stats-grid">
                    <div className="stat-card" style={{ '--stat-color': '#6366f1' } as React.CSSProperties}>
                        <div className="stat-label">Total Books Read</div>
                        <div className="stat-value">{READ_BOOKS.length}</div>
                        <div className="stat-sub">Including the last book: {lastReadBook}</div>
                    </div>
                    <div className="stat-card" style={{ '--stat-color': '#f59e0b' } as React.CSSProperties}>
                        <div className="stat-label">Club Average Rating</div>
                        <div className="stat-value">{averageRating} ⭐</div>
                        <div className="stat-sub">Across rated discussions</div>
                    </div>
                    <div className="stat-card" style={{ '--stat-color': '#10b981' } as React.CSSProperties}>
                        <div className="stat-label">Candidate Backlog</div>
                        <div className="stat-value">{BACKLOG_BOOKS.length}</div>
                        <div className="stat-sub">{BACKLOG_BOOKS.filter(b => b.pages <= 400).length} books under 400 pages</div>
                    </div>
                    <div className="stat-card" style={{ '--stat-color': '#06b6d4' } as React.CSSProperties}>
                        <div className="stat-label">Top Rated Pick</div>
                        <div className="stat-value">{highestRatingValue.toFixed(2)} ⭐</div>
                        <div className="stat-sub">{topRatedBooks || "None yet"}</div>
                    </div>
                </div>

                <nav className="tab-nav">
                    <button 
                        className={`tab-btn ${currentTab === 'read' ? 'active' : ''}`}
                        onClick={() => handleTabSwitch('read')}
                    >
                        <span>📚 Read Archive</span>
                        <span className="tab-count">{READ_BOOKS.length}</span>
                    </button>
                    <button 
                        className={`tab-btn ${currentTab === 'backlog' ? 'active' : ''}`}
                        onClick={() => handleTabSwitch('backlog')}
                    >
                        <span>💡 Active Backlog</span>
                        <span className="tab-count">{BACKLOG_BOOKS.length}</span>
                    </button>
                    <button 
                        className={`tab-btn ${currentTab === 'polls' ? 'active' : ''}`}
                        onClick={() => handleTabSwitch('polls')}
                    >
                        <span>🗳️ Interactive Polls</span>
                    </button>
                    <button 
                        className={`tab-btn ${currentTab === 'traveling' ? 'active' : ''}`}
                        onClick={() => handleTabSwitch('traveling')}
                    >
                        <span>🎒 Traveling Book</span>
                    </button>
                </nav>
            </header>

            <main>
                {(currentTab === 'read' || currentTab === 'backlog') && (
                    <>
                        <div className="toolbar" id="toolbar">
                            <div className="search-input-wrap">
                                <span className="search-icon">🔍</span>
                                <input 
                                    type="text" 
                                    className="search-input"
                                    placeholder="Search by title, author, or suggester..." 
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                                <select 
                                    className="filter-select"
                                    value={genreFilter}
                                    onChange={(e) => setGenreFilter(e.target.value)}
                                >
                                    <option value="ALL">All Genres</option>
                                    {availableGenres.map(g => (
                                        <option key={g} value={g}>{g}</option>
                                    ))}
                                </select>
                                <select 
                                    className="filter-select"
                                    value={pageFilter}
                                    onChange={(e) => setPageFilter(e.target.value)}
                                >
                                    <option value="ALL">All Page Lengths</option>
                                    <option value="SHORT">&lt; 200 pages</option>
                                    <option value="SWEET">200 – 400 pages (Guideline)</option>
                                    <option value="LONG">&gt; 400 pages (Long)</option>
                                </select>
                            </div>
                        </div>
                        <BookList 
                            books={activeList}
                            searchQuery={searchQuery}
                            genreFilter={genreFilter}
                            pageFilter={pageFilter}
                            currentTab={currentTab}
                        />
                    </>
                )}

                {currentTab === 'polls' && (
                    <InteractivePoll />
                )}

                {currentTab === 'traveling' && (
                    <TravelingBookTracker />
                )}
            </main>
        </div>
    );
};

export default App;
