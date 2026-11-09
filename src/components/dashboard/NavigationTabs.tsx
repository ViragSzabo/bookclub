import React from 'react';

export type Tab = 'read' | 'backlog' | 'polls' | 'traveling' | 'favourites';

interface NavigationTabsProps {
    currentTab: Tab;
    christmasMode: boolean;
    readCount: number;
    backlogCount: number;
    favouriteCount: number;
    onSelectTab: (tab: Tab) => void;
}

export const NavigationTabs: React.FC<NavigationTabsProps> = ({
    currentTab,
    christmasMode,
    readCount,
    backlogCount,
    favouriteCount,
    onSelectTab
}) => {
    const tabs: { id: Tab; label: string; count?: string | number }[] = [
        { id: 'read', label: christmasMode ? '📖 Already Read' : '📚 Already Read', count: readCount },
        { id: 'backlog', label: christmasMode ? '🎁 Book Wishlist' : '💡 Book Wishlist', count: backlogCount },
        { id: 'polls', label: christmasMode ? '🎄 Interactive Polls' : '🗳️ Interactive Polls' },
        { id: 'traveling', label: christmasMode ? '🚂 Traveling Book' : '🎒 Traveling Book' },
        { id: 'favourites', label: christmasMode ? '❤️ Favourites' : '💖 Favourites', count: `${favouriteCount}/3` }
    ];

    return (
        <nav className="tab-nav">
            {tabs.map(({ id, label, count }) => (
                <button
                    key={id}
                    type="button"
                    className={`tab-btn ${currentTab === id ? 'active' : ''}`}
                    onClick={() => onSelectTab(id)}
                >
                    <span>{label}</span>
                    {count !== undefined && <span className="tab-count">{count}</span>}
                </button>
            ))}
        </nav>
    );
};

export default NavigationTabs;