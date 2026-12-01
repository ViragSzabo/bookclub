import React, { Suspense, lazy, useState, useEffect, useMemo } from 'react';
import BookList from './components/books/BookList';
import InteractivePoll from './components/InteractivePoll';
import TravelingBookTracker from './components/books/TravelingBookTracker';
import Auth from './components/Auth';
import ResetPasswordModal from './components/ResetPasswordModal';
import BookOfTheMonth from './components/books/BookOfTheMonth';
import LastBookRecap from './components/LastBookRecap';
import FavouritesTab from './components/FavouritesTab';

import SessionBanner from './components/dashboard/SessionBanner';
import HeaderBar from './components/dashboard/HeaderBar';
import StatsOverview from './components/dashboard/StatsOverview';
import MembersStrip from './components/dashboard/MembersStrip';
import BooksToolbar, { type FilterState } from './components/dashboard/BooksToolbar';
import ChristmasEffects from './components/dashboard/ChristmasEffects';
import AppModals from './components/dashboard/AppModals';

import { useBookClubData } from './hooks/useBookClubData';
import { useFavourites } from './lib/useFavourites';

import './styles/highlights.css';
import './styles/favourites.css';
import './styles/advent.css';
import NavigationTabs, { type Tab } from './components/dashboard/NavigationTabs';

const initialFilters: FilterState = { searchQuery: '', genreFilter: 'ALL', pageFilter: 'ALL', sortBy: 'DEFAULT' };
const AdventCalendar = lazy(() => import('./components/dashboard/AdventCalendar'));
const AdventClubBoard = lazy(() => import('./components/dashboard/AdventClubBoard'));

const App: React.FC = () => {
    const [currentTab, setCurrentTab] = useState<Tab>('read');
    const [activeModal, setActiveModal] = useState<'profile' | 'submit' | 'genreCloud' | 'advent' | null>(null);
    const [readFilters, setReadFilters] = useState<FilterState>(initialFilters);
    const [backlogFilters, setBacklogFilters] = useState<FilterState>(initialFilters);

    // Custom Data, Auth, and Profiles Hook
    const {
        session, userProfile, setUserProfile, allProfiles, authLoading,
        isResettingPassword, setIsResettingPassword,
        readBooks, backlogBooks, setBacklogBooks,
        loading, fetchError, deleteBook
    } = useBookClubData();

    // Favourites
    const { favourites, myFavouriteIds, toggleFavourite, busyBookId } = useFavourites(session?.user?.id);
    const [favToast, setFavToast] = useState<string | null>(null);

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

    // Keep the previous setting as a fallback so existing users retain their theme preference.
    const [christmasMode, setChristmasMode] = useState<boolean>(() => {
        const saved = localStorage.getItem('christmas_mode') ?? localStorage.getItem('thankful_mode');
        return saved !== null ? saved === 'true' : true;
    });

    useEffect(() => {
        document.body.classList.remove('spooky-theme');
        document.body.classList.remove('thankful-theme');
        document.body.classList.toggle('christmas-theme', christmasMode);
        localStorage.setItem('christmas_mode', String(christmasMode));
    }, [christmasMode]);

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
    const today = new Date();
    const adventPreviewMode = import.meta.env.DEV || new URLSearchParams(window.location.search).get('adventPreview') === '1';
    const showAdventBoard = today.getMonth() === 11 || adventPreviewMode;
    const adventDay = today.getMonth() === 11 ? Math.min(today.getDate(), 24) : 0;
    const hasUnreadAdventDoor = adventDay > 0 &&
        localStorage.getItem(`advent_seen_${today.getFullYear()}_${adventDay}`) !== 'true';
    const handleOpenAdvent = () => {
        const previewMode = import.meta.env.DEV || new URLSearchParams(window.location.search).get('adventPreview') === '1';
        if (!previewMode && adventDay > 0) {
            localStorage.setItem(`advent_seen_${today.getFullYear()}_${adventDay}`, 'true');
        }
        setActiveModal('advent');
    };

    if (isResettingPassword) {
        return <ResetPasswordModal onClose={() => { setIsResettingPassword(false); window.location.hash = ''; }} />;
    }
    if (authLoading) {
        return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><h2>Loading secure dashboard... ⏳</h2></div>;
    }
    if (!session) return <Auth />;

    return (
        <>
            <SessionBanner christmasMode={christmasMode} />

            <div className="container">
                <header>
                    <HeaderBar
                        session={session}
                        userProfile={userProfile}
                        christmasMode={christmasMode}
                        onToggleChristmas={() => setChristmasMode(prev => !prev)}
                        onOpenGenreCloud={() => setActiveModal('genreCloud')}
                        onOpenAdvent={handleOpenAdvent}
                        hasUnreadAdventDoor={hasUnreadAdventDoor}
                        onOpenProfile={() => setActiveModal('profile')}
                    />

                    <BookOfTheMonth backlogBooks={backlogBooks} />
                    <StatsOverview readBooks={readBooks} backlogBooks={backlogBooks} />
                    <MembersStrip profiles={allProfiles} />
                    {showAdventBoard && (
                        <Suspense fallback={null}>
                            <AdventClubBoard year={today.getFullYear()} previewMode={adventPreviewMode} />
                        </Suspense>
                    )}

                    <NavigationTabs
                        currentTab={currentTab}
                        christmasMode={christmasMode}
                        readCount={readBooks.length}
                        backlogCount={backlogBooks.length}
                        favouriteCount={myFavouriteIds.length}
                        onSelectTab={setCurrentTab}
                    />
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

                <AppModals
                    activeModal={activeModal}
                    userProfile={userProfile}
                    onClose={() => setActiveModal(null)}
                    onSelectGenre={(genre) => {
                        updateActiveFilter('genreFilter', genre);
                        document.getElementById('toolbar')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    onProfileUpdated={setUserProfile}
                    onBookSubmitted={(newBook) => {
                        setBacklogBooks(prev => [...prev, newBook].sort((a, b) => a.id - b.id));
                    }}
                />

                {activeModal === 'advent' && (
                    <Suspense fallback={null}>
                        <AdventCalendar
                            readBooks={readBooks}
                            userProfile={userProfile}
                            onProfileUpdated={setUserProfile}
                            onClose={() => setActiveModal(null)}
                        />
                    </Suspense>
                )}

                {christmasMode && <ChristmasEffects />}
                {favToast && <div className="fav-toast" role="status">{favToast}</div>}
            </div>
        </>
    );
};

export default App;