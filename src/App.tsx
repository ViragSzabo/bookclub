import React, { useState, useEffect, useMemo } from 'react';
import BookList from './components/BookList';
import InteractivePoll from './components/InteractivePoll';
import TravelingBookTracker from './components/TravelingBookTracker';
import Auth from './components/Auth';
import ProfileSettings from './components/ProfileSettings';
import SubmitBookModal from './components/SubmitBookModal';
import ResetPasswordModal from './components/ResetPasswordModal';
import { supabase } from './lib/supabase';
import type { Session } from '@supabase/supabase-js';
import type { Book, UserProfile } from './types';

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

    const [session, setSession] = useState<Session | null>(null);
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [authLoading, setAuthLoading] = useState(true);
    const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
    const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
    // Detect password recovery from URL hash immediately on page load
    const [isResettingPassword, setIsResettingPassword] = useState(() => {
        return window.location.hash.includes('type=recovery');
    });

    const [readBooks, setReadBooks] = useState<Book[]>([]);
    const [backlogBooks, setBacklogBooks] = useState<Book[]>([]);
    const [loading, setLoading] = useState(true);
    const [fetchError, setFetchError] = useState<string | null>(null);

    useEffect(() => {
        if (!supabase) return;

        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            if (!session) setAuthLoading(false);
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
            if (event === 'PASSWORD_RECOVERY') {
                setIsResettingPassword(true);
            }
            setSession(session);
            if (!session) setAuthLoading(false);
        });

        return () => subscription.unsubscribe();
    }, []);

    useEffect(() => {
        const fetchProfile = async () => {
            if (!session?.user) return;
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', session.user.id)
                .single();

            if (!error && data) {
                setUserProfile(data as UserProfile);
            }
            setAuthLoading(false);
        };
        fetchProfile();
    }, [session]);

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

        if (session) {
            fetchBooks();
        }
    }, [session]);

    const handleDeleteBook = async (bookId: number) => {
        if (!supabase) return;

        try {
            const { error } = await supabase
                .from('books')
                .delete()
                .eq('id', bookId);

            if (error) {
                alert(`Could not delete book: ${error.message}`);
                return;
            }

            // Dynamically remove from state
            setReadBooks(prev => prev.filter(b => b.id !== bookId));
            setBacklogBooks(prev => prev.filter(b => b.id !== bookId));
        } catch (err: any) {
            alert(`An error occurred while deleting: ${err.message}`);
        }
    };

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

    // Show password reset modal immediately if coming from a recovery link
    if (isResettingPassword) {
        return <ResetPasswordModal onClose={() => {
            setIsResettingPassword(false);
            // Clear the hash from URL so refresh doesn't re-trigger reset mode
            window.location.hash = '';
        }} />;
    }

    if (authLoading) {
        return (
            <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-color)' }}>
                <h2>Loading secure dashboard... ⏳</h2>
            </div>
        );
    }

    if (!session) {
        return <Auth />;
    }

    return (
        <>
            <div style={{
                background: 'linear-gradient(90deg, var(--accent), var(--success))',
                padding: '0.75rem',
                textAlign: 'center',
                fontWeight: 600,
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
            }}>
                <span style={{ fontSize: '1.25rem' }}>📍</span>
                Next Session: Oct. 13 at 18:30 — Stadkamer Centrum, Zwolle
            </div>

            <div className="container">
                <header>
                    <div className="brand-row" style={{ alignItems: 'flex-start' }}>
                        <div className="title-group">
                            <h1>Book Club Hub 📖</h1>
                            <p>Already read collection, voting wishlist, and monthly voting dashboard</p>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
                            <button
                                onClick={() => setIsProfileModalOpen(true)}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--card-bg)',
                                    padding: '0.5rem 1rem', borderRadius: '20px', border: '1px solid var(--border-color)',
                                    cursor: 'pointer', transition: 'border-color 0.2s'
                                }}
                                onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--accent-color)'}
                                onMouseOut={(e) => e.currentTarget.style.borderColor = 'var(--border-color)'}
                            >
                                {userProfile?.avatar_url ? (
                                    <img src={userProfile.avatar_url} alt="Avatar" style={{ width: 24, height: 24, borderRadius: '50%', objectFit: 'cover' }} />
                                ) : (
                                    <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'var(--accent-color)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>
                                        {userProfile?.display_name?.charAt(0).toUpperCase() || '?'}
                                    </div>
                                )}
                                <span style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                                    {userProfile?.display_name || session.user.email}
                                </span>
                                {userProfile?.role === 'ADMIN' && (
                                    <span style={{ background: '#fef08a', color: '#854d0e', padding: '2px 6px', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 'bold' }}>ADMIN</span>
                                )}
                            </button>
                            <button
                                onClick={() => supabase.auth.signOut()}
                                style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '0.875rem' }}
                            >
                                Sign Out
                            </button>
                        </div>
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
                            <div className="stat-label">Wishlist Candidates</div>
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
                            <span>📚 Already Read</span>
                            <span className="tab-count">{readBooks.length}</span>
                        </button>
                        <button
                            className={`tab-btn ${currentTab === 'backlog' ? 'active' : ''}`}
                            onClick={() => handleTabSwitch('backlog')}
                        >
                            <span>💡 Book Wishlist</span>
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
                                    <div className="toolbar" id="toolbar" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                            <div className="search-input-wrap" style={{ flex: 1, margin: 0 }}>
                                                <span className="search-icon">🔍</span>
                                                <input
                                                    type="text"
                                                    className="search-input"
                                                    placeholder="Search by title, author, or suggester..."
                                                    value={activeFilters.searchQuery}
                                                    onChange={(e) => setActiveFilter('searchQuery', e.target.value)}
                                                />
                                            </div>
                                            {currentTab === 'backlog' && (
                                                <button
                                                    onClick={() => setIsSubmitModalOpen(true)}
                                                    style={{
                                                        background: 'var(--accent)', color: 'white', border: 'none',
                                                        padding: '0.875rem 1.5rem', borderRadius: '8px', fontWeight: 600,
                                                        cursor: 'pointer', fontSize: '0.9rem', whiteSpace: 'nowrap',
                                                        boxShadow: '0 4px 12px rgba(99, 102, 241, 0.2)',
                                                        transition: 'transform 0.2s'
                                                    }}
                                                    onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-1px)'}
                                                    onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                                                >
                                                    + Add Book
                                                </button>
                                            )}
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
                                        userProfile={userProfile}
                                        onDeleteBook={handleDeleteBook}
                                    />
                                </>
                            )}


                            {currentTab === 'polls' && (
                                <InteractivePoll backlogBooks={backlogBooks} userProfile={userProfile} />
                            )}

                            {currentTab === 'traveling' && (
                                <TravelingBookTracker />
                            )}
                        </>
                    )}
                </main>

                {isProfileModalOpen && userProfile && (
                    <ProfileSettings
                        profile={userProfile}
                        onClose={() => setIsProfileModalOpen(false)}
                        onProfileUpdated={(newProfile) => setUserProfile(newProfile)}
                    />
                )}

                {isSubmitModalOpen && userProfile && (
                    <SubmitBookModal
                        userProfile={userProfile}
                        onClose={() => setIsSubmitModalOpen(false)}
                        onBookSubmitted={(newBook) => {
                            setBacklogBooks(prev => [...prev, newBook].sort((a, b) => a.id - b.id));
                        }}
                    />
                )}
            </div>
        </>
    );
};

export default App;
