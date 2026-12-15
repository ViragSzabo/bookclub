import React, { useEffect, useState } from 'react';
import { useAdventResponses } from '../../hooks/useAdventResponses';

const DAY_TITLES: Record<number, string> = {
    6: 'Yes, no, or maybe?',
    15: 'Cover detective',
    19: 'A word worth sharing',
    20: 'The Wish Tunnel',
    23: 'A note for the book club'
};

interface AdventClubBoardProps {
    year: number;
    previewMode: boolean;
}

const AdventClubBoard: React.FC<AdventClubBoardProps> = ({ year, previewMode }) => {
    const { responses, loading, error, refresh } = useAdventResponses(year, !previewMode);
    const [today, setToday] = useState(() => new Date());
    const unlockedDay = today.getMonth() === 11 ? Math.min(today.getDate(), 24) : 0;
    const visibleResponses = responses.filter(response =>
        previewMode || response.day < unlockedDay
    );

    useEffect(() => {
        const updateForCurrentDate = () => {
            const currentDate = new Date();
            if (currentDate.toDateString() !== today.toDateString()) {
                setToday(currentDate);
                void refresh();
            }
        };
        const nextMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
        const timer = window.setTimeout(
            updateForCurrentDate,
            nextMidnight.getTime() - Date.now() + 1000
        );
        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible') updateForCurrentDate();
        };
        document.addEventListener('visibilitychange', handleVisibilityChange);

        return () => {
            window.clearTimeout(timer);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, [refresh, today]);

    return (
        <section className="dashboard-advent-board" aria-labelledby="dashboard-advent-title">
            <div className="dashboard-advent-heading">
                <div>
                    <p className="advent-eyebrow">From all of us</p>
                    <h2 id="dashboard-advent-title">Advent Club Board 🎁</h2>
                    <p>Shared wishes and bookish thoughts from the calendar.</p>
                </div>
                <button type="button" className="advent-action secondary" onClick={() => void refresh()} disabled={loading}>
                    {loading ? 'Refreshing...' : '↻ Refresh'}
                </button>
            </div>

            {error ? (
                <p className="advent-form-error" role="alert">{error}</p>
            ) : loading ? (
                <p className="dashboard-advent-empty">Gathering the club’s notes...</p>
            ) : visibleResponses.length ? (
                <div className="dashboard-advent-list">
                    {visibleResponses.map(response => (
                        <article className="dashboard-advent-card" key={response.id}>
                            <span>December {response.day} · {DAY_TITLES[response.day]}</span>
                            <p>{response.response}</p>
                            <strong>{response.display_name}</strong>
                        </article>
                    ))}
                </div>
            ) : (
                <p className="dashboard-advent-empty">
                    {previewMode
                        ? 'Preview a response door to try adding a note to this board. Preview answers are not saved.'
                        : 'Shared answers, wishes, and Christmas notes will appear here after their Advent day.'}
                </p>
            )}
        </section>
    );
};

export default AdventClubBoard;
