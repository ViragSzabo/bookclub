import React, { useState, useEffect, useMemo } from 'react';
import BookList from './components/BookList';
import InteractivePoll from './components/InteractivePoll';
import TravelingBookTracker from './components/TravelingBookTracker';
import Auth from './components/Auth';
import ProfileSettings from './components/ProfileSettings';
import SubmitBookModal from './components/SubmitBookModal';
import ResetPasswordModal from './components/ResetPasswordModal';
import BookOfTheMonth from './components/BookOfTheMonth';
import LastBookRecap from './components/LastBookRecap';
import FavouritesTab from './components/FavouritesTab';
import GenreCloudModal from './components/GenreCloudModal';
import SessionBanner from './components/dashboard/SessionBanner';
import HeaderBar from './components/dashboard/HeaderBar';
import StatsOverview from './components/dashboard/StatsOverview';
import ThankfulEffects from './components/dashboard/ThankfulEffects';
import BooksToolbar, { type FilterState } from './components/dashboard/BooksToolbar';

import { useBookClubData } from './hooks/useBookClubData';
import { useFavourites } from './lib/useFavourites';

import './styles/highlights.css';
import './styles/favourites.css';
import './styles/thankful.css';
import MembersStrip from './components/dashboard/MembersStrip';
import { supabase } from './lib/supabase';
import type { UserProfile } from './types';

const initialFilters: FilterState = { searchQuery: '', genreFilter: 'ALL', pageFilter: 'ALL', sortBy: 'DEFAULT' };
type Tab = 'read' | 'backlog' | 'polls' | 'traveling' | 'favourites';

const App: React.FC = () => {
    const [currentTab, setCurrentTab] = useState<Tab>('read');
    const [activeModal, setActiveModal] = useState<'profile' | 'submit' | 'genreCloud' | null>(null);
    const [readFilters, setReadFilters] = useState<FilterState>(initialFilters);
    const [backlogFilters, setBacklogFilters] = useState<FilterState>(initialFilters);

    // Custom Data & Auth Hook
    const {
        session, userProfile, setUserProfile, authLoading,
        isResettingPassword, setIsResettingPassword,
        readBooks, backlogBooks, setBacklogBooks,
        loading, fetchError, deleteBook
    } = useBookClubData();

    // Favourites
    const { favourites, myFavouriteIds, toggleFavourite, busyBookId } = useFavourites(session?.user?.id);
    const [favToast, setFavToast] = useState<string | null>(null);
    const [allProfiles, setAllProfiles] = useState<UserProfile[]>([]);

    useEffect(() => {
        // If userProfile is available, fetch all profiles
        if (userProfile) {
            const fetchProfiles = async () => {
                const { data, error } = await supabase
                    .from('profiles')
                    .select('username,avatar_url')
                    .neq('id', userProfile.id); // Exclude current user

                if (data) {
                    setAllProfiles(data);
                } else {
                    console.error('Error fetching profiles:', error);
                }
            };
            fetchProfiles();
        }
    }, [userProfile]);

    const favouriteCounts = useMemo(() => {
        const m = new Map<number, number>();
        favourites.forEach(f => m.set(f.book_id, (m.get(f.book_id) ?? 0) + 1));
        return m;
    }, [favourites]);

    const handleToggleFav = async (id: number) => {
        const err = await toggleFavourite(id);
        if (err) {
            setFavToast(err);
            setTimeout(() => setFavToast(null), 3500);
        }
    };

    // Thankful Theme Persistence
    const [thankfulMode, setThankfulMode] = useState<boolean>(() => {
        const saved = localStorage.getItem('thankful_mode');
        return saved !== null ? saved === 'true' : true;
    });

    useEffect(() => {
        document.body.classList.remove('spooky-theme');
        document.body.classList.toggle('thankful-theme', thankfulMode);
        localStorage.setItem('thankful_mode', String(thankfulMode));
    }, [thankfulMode]);

    // Active filters & list
    const activeList = currentTab === 'read' ? readBooks : backlogBooks;
    const activeFilters = currentTab === 'read' ? readFilters : backlogFilters;
    const updateActiveFilter = (key: keyof FilterState, value: string) => {
        const setter = currentTab === 'read' ? setReadFilters : setBacklogFilters;
        setter(prev => ({ ...prev, [key]: value }));
    };

    const availableGenres = useMemo(() =>
        Array.from(new Set(activeList.map(b => b.genre))).sort(),
        [activeList]
    );

    if (isResettingPassword) {
        return <ResetPasswordModal onClose={() => { setIsResettingPassword(false); window.location.hash = ''; }} />;
    }
    if (authLoading) {
        return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><h2>Loading secure dashboard... ⏳</h2></div>;
    }
    if (!session) return <Auth />;

    return (
        <>
            <SessionBanner thankfulMode={thankfulMode} />

            <div className="container">
                <header>
                    <HeaderBar
                        session={session}
                        userProfile={userProfile}
                        thankfulMode={thankfulMode}
                        onToggleThankful={() => setThankfulMode(prev => !prev)}
                        onOpenGenreCloud={() => setActiveModal('genreCloud')}
                        onOpenProfile={() => setActiveModal('profile')}
                    />

                    <BookOfTheMonth backlogBooks={backlogBooks} />
                    <StatsOverview readBooks={readBooks} backlogBooks={backlogBooks} />
                    <MembersStrip profiles={allProfiles} />

                    <nav className="tab-nav">
                        {(['read', 'backlog', 'polls', 'traveling', 'favourites'] as Tab[]).map((tab) => (
                            <button
                                key={tab}
                                className={`tab-btn ${currentTab === tab ? 'active' : ''}`}
                                onClick={() => setCurrentTab(tab)}
                            >
                                <span>
                                    {tab === 'read' && (thankfulMode ? '📖 Already Read' : '📚 Already Read')}
                                    {tab === 'backlog' && (thankfulMode ? '🌰 Book Wishlist' : '💡 Book Wishlist')}
                                    {tab === 'polls' && (thankfulMode ? '🥧 Interactive Polls' : '🗳️ Interactive Polls')}
                                    {tab === 'traveling' && (thankfulMode ? '🍁 Traveling Book' : '🎒 Traveling Book')}
                                    {tab === 'favourites' && (thankfulMode ? '🧡 Favourites' : '💖 Favourites')}
                                </span>
                                {tab === 'read' && <span className="tab-count">{readBooks.length}</span>}
                                {tab === 'backlog' && <span className="tab-count">{backlogBooks.length}</span>}
                                {tab === 'favourites' && <span className="tab-count">{myFavouriteIds.length}/3</span>}
                            </button>
                        ))}
                    </nav>
                </header>

                <main>
                    {fetchError ? (
                        <div style={{ textAlign: 'center', padding: '2rem', color: '#ef4444' }}>
                            <h2>Connection Failed</h2>
                            <p>{fetchError}</p>
                        </div>
                    ) : loading ? (
                        <div style={{ textAlign: 'center', padding: '4rem' }}><h2>Loading live database... ⏳</h2></div>
                    ) : (
                        <>
                            {(currentTab === 'read' || currentTab === 'backlog') && (
                                <>
                                    <BooksToolbar
                                        filters={activeFilters}
                                        availableGenres={availableGenres}
                                        currentTab={currentTab}
                                        onFilterChange={updateActiveFilter}
                                        onAddBookClick={() => setActiveModal('submit')}
                                    />
                                    <BookList
                                        books={activeList}
                                        searchQuery={activeFilters.searchQuery}
                                        genreFilter={activeFilters.genreFilter}
                                        pageFilter={activeFilters.pageFilter}
                                        sortBy={activeFilters.sortBy}
                                        currentTab={currentTab}
                                        userProfile={userProfile}
                                        onDeleteBook={deleteBook}
                                        favouriteIds={myFavouriteIds}
                                        favouriteCounts={favouriteCounts}
                                        onToggleFavourite={handleToggleFav}
                                    />
                                </>
                            )}
                            {currentTab === 'polls' && <InteractivePoll backlogBooks={backlogBooks} userProfile={userProfile} />}
                            {currentTab === 'traveling' && <TravelingBookTracker />}
                            {currentTab === 'favourites' && (
                                <FavouritesTab
                                    readBooks={readBooks}
                                    favourites={favourites}
                                    myFavouriteIds={myFavouriteIds}
                                    busyBookId={busyBookId}
                                    onToggle={handleToggleFav}
                                />
                            )}
                        </>
                    )}
                </main>

                <LastBookRecap book={[...readBooks].reverse().find(b => b.discussion_notes)} />

                {/* Modals */}
                {activeModal === 'genreCloud' && (
                    <GenreCloudModal
                        onClose={() => setActiveModal(null)}
                        onSelectGenre={(genre) => {
                            updateActiveFilter('genreFilter', genre);
                            document.getElementById('toolbar')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                    />
                )}
                {activeModal === 'profile' && userProfile && (
                    <ProfileSettings
                        profile={userProfile}
                        onClose={() => setActiveModal(null)}
                        onProfileUpdated={setUserProfile}
                    />
                )}
                {activeModal === 'submit' && userProfile && (
                    <SubmitBookModal
                        userProfile={userProfile}
                        onClose={() => setActiveModal(null)}
                        onBookSubmitted={(newBook) => {
                            setBacklogBooks(prev => [...prev, newBook].sort((a, b) => a.id - b.id));
                        }}
                    />
                )}

                {thankfulMode && <ThankfulEffects />}
                {favToast && <div className="fav-toast" role="status">{favToast}</div>}
            </div>
        </>
    );
};

export default App;