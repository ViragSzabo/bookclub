import React from 'react';

export interface FilterState {
    searchQuery: string;
    genreFilter: string;
    pageFilter: string;
    sortBy: string;
}

interface BooksToolbarProps {
    filters: FilterState;
    availableGenres: string[];
    currentTab: 'read' | 'backlog';
    onFilterChange: (key: keyof FilterState, value: string) => void;
    onAddBookClick: () => void;
}

export const BooksToolbar: React.FC<BooksToolbarProps> = ({
    filters,
    availableGenres,
    currentTab,
    onFilterChange,
    onAddBookClick
}) => {
    return (
        <div className="toolbar" id="toolbar" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <div className="search-input-wrap" style={{ flex: '1 1 250px', margin: 0 }}>
                    <span className="search-icon">🔍</span>
                    <input
                        type="text"
                        className="search-input"
                        placeholder="Search by title, author, or suggester..."
                        value={filters.searchQuery}
                        onChange={(e) => onFilterChange('searchQuery', e.target.value)}
                    />
                </div>

                <button
                    onClick={onAddBookClick}
                    style={{
                        background: 'var(--accent)', color: 'white', border: 'none',
                        padding: '0.875rem 1.5rem', borderRadius: '8px', fontWeight: 600,
                        cursor: 'pointer', fontSize: '0.9rem', textAlign: 'center',
                        boxShadow: '0 4px 12px rgba(170, 59, 255, 0.2)',
                        transition: 'transform 0.2s', whiteSpace: 'nowrap'
                    }}
                >
                    + Add Book
                </button>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <select
                    className="filter-select"
                    value={filters.genreFilter}
                    onChange={(e) => onFilterChange('genreFilter', e.target.value)}
                >
                    <option value="ALL">All Genres</option>
                    {availableGenres.map(g => (
                        <option key={g} value={g}>{g}</option>
                    ))}
                </select>

                <select
                    className="filter-select"
                    value={filters.pageFilter}
                    onChange={(e) => onFilterChange('pageFilter', e.target.value)}
                >
                    <option value="ALL">All Page Lengths</option>
                    <option value="SHORT">&lt; 200 pages</option>
                    <option value="SWEET">200 – 400 pages (Guideline)</option>
                    <option value="LONG">&gt; 400 pages (Long)</option>
                </select>

                <select
                    className="filter-select sort-select"
                    value={filters.sortBy}
                    onChange={(e) => onFilterChange('sortBy', e.target.value)}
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
    );
};

export default BooksToolbar;