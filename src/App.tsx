import React, { useState, useEffect, useMemo } from 'react';
import BookList from './components/BookList';
import InteractivePoll from './components/InteractivePoll';
import TravelingBookTracker from './components/TravelingBookTracker';
import { supabase } from './lib/supabase';
import type { Book } from './types';

interface FilterState {
    searchQuery: string;
    genreFilter: string;
    pageFilter: string;
    sortBy: string;
}

const initialFilters: FilterState = {
    searchQuery: '',
    genreFilter: 'ALL',
    pageFilter: 'ALL',
    sortBy: 'DEFAULT'
};

const App: React.FC = () => {
    const [currentTab, setCurrentTab] = useState<'read' | 'backlog' | 'polls' | 'traveling'>('read');
    
    // Separate filter states
    const [readFilters, setReadFilters] = useState<FilterState>(initialFilters);
    const [backlogFilters, setBacklogFilters] = useState<FilterState>(initialFilters);

    const [readBooks, setReadBooks] = useState<Book[]>([]);
    const [backlogBooks, setBacklogBooks] = useState<Book[]>([]);
    const [loading, setLoading] = useState(true);
    const [fetchError, setFetchError] = useState<string | null>(null);

    useEffect(() => {
        const fetchBooks = async () => {
            if (!supabase) {
                console.warn("Supabase client is not initialized.");
                setLoading(false);
                return;
            }
            
            try {
                const { data, error } = await supabase.from('books').select('*');
                if (error) {
                    console.error("Error fetching books:", error);
                    setFetchError(`Supabase Error: ${error.message} (Hint: ${error.hint || 'None'}, Code: ${error.code})`);
                } else if (data) {
                    setReadBooks(data.filter(b => b.status === 'READ').sort((a, b) => a.id - b.id));
                    setBacklogBooks(data.filter(b => b.status === 'BACKLOG').sort((a, b) => a.id - b.id));
                }
            } catch (error: any) {
                console.error("Fetch error:", error);
                setFetchError(`Exception: ${error.message}`);
            } finally {
                setLoading(false);
            }
        };
        fetchBooks();
    }, []);

    const activeList = currentTab === 'read' ? readBooks : backlogBooks;
    const activeFilters = currentTab === 'read' ? readFilters : backlogFilters;

    const setActiveFilter = (key: keyof FilterState, value: string) => {
        if (currentTab === 'read') {
            setReadFilters(prev => ({ ...prev, [key]: value }));
        } else {
            setBacklogFilters(prev => ({ ...prev, [key]: value }));
        }
    };

    const availableGenres = useMemo(() => {
        return Array.from(new Set(activeList.map(b => b.genre))).sort();
    }, [activeList]);

    const handleTabSwitch = (tab: 'read' | 'backlog' | 'polls' | 'traveling') => {
        setCurrentTab(tab);
        // We no longer forcefully reset genre filters when switching tabs,
        // because each tab has its own isolated memory state!
    };

    // Calculate dynamic statistics
    const ratedBooks = readBooks.filter(b => b.rating !== null && b.rating !== undefined);
    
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

    const lastReadBook = readBooks.length > 0 
        ? readBooks[readBooks.length - 1].title 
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
                        <div className="stat-value">{readBooks.length}</div>
                        <div className="stat-sub">Including the last book: {lastReadBook}</div>
                    </div>
                    <div className="stat-card" style={{ '--stat-color': '#f59e0b' } as React.CSSProperties}>
                        <div className="stat-label">Club Average Rating</div>
                        <div className="stat-value">{averageRating} ⭐</div>
                        <div className="stat-sub">Across rated discussions</div>
                    </div>
                    <div className="stat-card" style={{ '--stat-color': '#10b981' } as React.CSSProperties}>
                        <div className="stat-label">Candidate Backlog</div>
                        <div className="stat-value">{backlogBooks.length}</div>
                        <div className="stat-sub">{backlogBooks.filter(b => b.pages <= 400).length} books under 400 pages</div>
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
                        <span className="tab-count">{readBooks.length}</span>
                    </button>
                    <button 
                        className={`tab-btn ${currentTab === 'backlog' ? 'active' : ''}`}
                        onClick={() => handleTabSwitch('backlog')}
                    >
                        <span>💡 Active Backlog</span>
                        <span className="tab-count">{backlogBooks.length}</span>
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
                {fetchError ? (
                    <div style={{ textAlign: 'center', padding: '4rem', color: '#ef4444', background: '#fee2e2', borderRadius: '12px', margin: '2rem' }}>
                        <h2>Database Connection Failed</h2>
                        <p style={{ marginTop: '1rem', fontFamily: 'monospace', padding: '1rem', background: '#f87171', color: 'white', borderRadius: '6px' }}>{fetchError}</p>
                    </div>
                ) : loading ? (
                    <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>
                        <h2>Loading live database... ⏳</h2>
                    </div>
                ) : (
                    <>
                        {(currentTab === 'read' || currentTab === 'backlog') && (
                            <>
                                <div className="toolbar" id="toolbar">
                                    <div className="search-input-wrap">
                                        <span className="search-icon">🔍</span>
                                        <input 
                                            type="text" 
                                            className="search-input"
                                            placeholder="Search by title, author, or suggester..." 
                                            value={activeFilters.searchQuery}
                                            onChange={(e) => setActiveFilter('searchQuery', e.target.value)}
                                        />
                                    </div>
                                    <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                                        <select 
                                            className="filter-select"
                                            value={activeFilters.genreFilter}
                                            onChange={(e) => setActiveFilter('genreFilter', e.target.value)}
                                        >
                                            <option value="ALL">All Genres</option>
                                            {availableGenres.map(g => (
                                                <option key={g} value={g}>{g}</option>
                                            ))}
                                        </select>
                                        <select 
                                            className="filter-select"
                                            value={activeFilters.pageFilter}
                                            onChange={(e) => setActiveFilter('pageFilter', e.target.value)}
                                        >
                                            <option value="ALL">All Page Lengths</option>
                                            <option value="SHORT">&lt; 200 pages</option>
                                            <option value="SWEET">200 – 400 pages (Guideline)</option>
                                            <option value="LONG">&gt; 400 pages (Long)</option>
                                        </select>
                                        <select 
                                            className="filter-select sort-select"
                                            value={activeFilters.sortBy}
                                            onChange={(e) => setActiveFilter('sortBy', e.target.value)}
                                            style={{ border: '1px solid var(--accent-color)' }}
                                        >
                                            <option value="DEFAULT">Default Order</option>
                                            <option value="TITLE_AZ">Title (A-Z)</option>
                                            <option value="AUTHOR_AZ">Author (A-Z)</option>
                                            {currentTab === 'read' && <option value="RATING_HIGH">Highest Rated</option>}
                                            <option value="PAGES_SHORT">Pages: Short to Long</option>
                                            <option value="PAGES_LONG">Pages: Long to Short</option>
                                        </select>
                                    </div>
                                </div>
                                <BookList 
                                    books={activeList}
                                    searchQuery={activeFilters.searchQuery}
                                    genreFilter={activeFilters.genreFilter}
                                    pageFilter={activeFilters.pageFilter}
                                    sortBy={activeFilters.sortBy}
                                    currentTab={currentTab}
                                />
                            </>
                        )}

                        {currentTab === 'polls' && (
                            <InteractivePoll backlogBooks={backlogBooks} />
                        )}

                        {currentTab === 'traveling' && (
                            <TravelingBookTracker />
                        )}
                    </>
                )}
            </main>
        </div>
    );
};

export default App;
