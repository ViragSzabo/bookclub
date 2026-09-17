import React, { useState, useEffect } from 'react';
import type { Book } from '../types';

interface PollOption {
    title: string;
    subtitle: string;
}

// Helper to generate simulated percentages that add up to 100
// It guarantees the selectedIndex gets the highest share for a satisfying UX
function generateSimulatedVotes(optionsCount: number, selectedIndex: number): number[] {
    let remaining = 100;
    const percentages = new Array(optionsCount).fill(0);
    
    const selectedShare = Math.floor(Math.random() * 15) + 40; // 40-55%
    percentages[selectedIndex] = selectedShare;
    remaining -= selectedShare;
    
    for (let i = 0; i < optionsCount; i++) {
        if (i === selectedIndex) continue;
        if (i === optionsCount - 1) {
            percentages[i] = remaining;
        } else {
            // Distribute remaining evenly but randomly
            const maxShare = Math.min(remaining, selectedShare - 5);
            const share = Math.floor(Math.random() * maxShare);
            percentages[i] = share;
            remaining -= share;
        }
    }
    
    return percentages;
}

interface InteractivePollProps {
    backlogBooks: Book[];
}

const InteractivePoll: React.FC<InteractivePollProps> = ({ backlogBooks }) => {
    const [stage, setStage] = useState<1 | 2>(1);
    const [winningGenre, setWinningGenre] = useState<string | null>(null);

    // --- Stage 1 State (Genre) ---
    const [genreOptions, setGenreOptions] = useState<PollOption[]>([]);
    const [genreVotedIndex, setGenreVotedIndex] = useState<number | null>(null);
    const [genreResults, setGenreResults] = useState<number[]>([]);

    // --- Stage 2 State (Books) ---
    const [bookOptions, setBookOptions] = useState<PollOption[]>([]);
    const [bookVotedIndex, setBookVotedIndex] = useState<number | null>(null);
    const [bookResults, setBookResults] = useState<number[]>([]);

    // Initialize Stage 1 Options
    useEffect(() => {
        const genreCounts: Record<string, number> = {};
        backlogBooks.forEach(b => {
            genreCounts[b.genre] = (genreCounts[b.genre] || 0) + 1;
        });

        const topGenres = Object.entries(genreCounts)
            .sort((a, b) => b[1] - a[1])
            .map(([genre, count]) => ({
                title: genre,
                subtitle: `${count} books available`
            }));
            
        setGenreOptions(topGenres);
    }, [backlogBooks]);

    const handleGenreVote = (index: number) => {
        if (genreVotedIndex !== null) return;
        
        setGenreVotedIndex(index);
        const percentages = generateSimulatedVotes(genreOptions.length, index);
        
        setTimeout(() => {
            setGenreResults(percentages);
            
            // Determine the winner based on highest percentage
            const highestPercent = Math.max(...percentages);
            const winnerIdx = percentages.indexOf(highestPercent);
            setWinningGenre(genreOptions[winnerIdx].title);
        }, 50);
    };

    const proceedToStage2 = () => {
        if (!winningGenre) return;
        
        // Find all books belonging to the winning genre
        const genreBooks = backlogBooks
            .filter(b => b.genre === winningGenre)
            .map(b => ({
                title: b.title,
                subtitle: `by ${b.author} (${b.pages} pages)`
            }));
            
        setBookOptions(genreBooks);
        setStage(2);
    };

    const handleBookVote = (index: number) => {
        if (bookVotedIndex !== null) return;
        
        setBookVotedIndex(index);
        const percentages = generateSimulatedVotes(bookOptions.length, index);
        
        setTimeout(() => {
            setBookResults(percentages);
        }, 50);
    };

    const resetPoll = () => {
        setStage(1);
        setGenreVotedIndex(null);
        setGenreResults([]);
        setWinningGenre(null);
        setBookVotedIndex(null);
        setBookResults([]);
    };

    if (stage === 1) {
        return (
            <div className="poll-section">
                <h3>Stage 1: Genre Vote</h3>
                <p>Vote for the genre/vibe you'd like to read for our upcoming session:</p>
                
                <div className={`interactive-poll-container ${genreVotedIndex !== null ? 'has-voted' : ''}`}>
                    {genreOptions.map((opt, index) => (
                        <button 
                            key={opt.title}
                            className={`poll-option ${genreVotedIndex === index ? 'selected' : ''}`}
                            onClick={() => handleGenreVote(index)}
                        >
                            <div 
                                className="poll-result-bar" 
                                style={{ width: genreResults[index] !== undefined ? `${genreResults[index]}%` : '0%' }}
                            ></div>
                            <div className="poll-option-content">
                                <span className="poll-option-title">{opt.title}</span>
                                <span className="poll-option-sub">{opt.subtitle}</span>
                            </div>
                            <div className="poll-percentage" style={{ opacity: genreVotedIndex !== null ? 1 : 0, transform: genreVotedIndex !== null ? 'translateX(0)' : 'translateX(10px)' }}>
                                {genreResults[index] !== undefined ? `${genreResults[index]}%` : '0%'}
                            </div>
                        </button>
                    ))}
                </div>

                {winningGenre && (
                    <div style={{ marginTop: '2rem', textAlign: 'center', animation: 'fadeIn 0.5s ease-out' }}>
                        <h3 style={{ color: 'var(--accent-color)', marginBottom: '1rem' }}>🏆 {winningGenre} won the vote!</h3>
                        <button 
                            onClick={proceedToStage2}
                            style={{
                                padding: '0.75rem 1.5rem',
                                background: 'var(--accent-color)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '8px',
                                fontSize: '1rem',
                                fontWeight: 600,
                                cursor: 'pointer',
                                boxShadow: '0 4px 12px rgba(99, 102, 241, 0.3)',
                                transition: 'transform 0.2s, box-shadow 0.2s'
                            }}
                            onMouseOver={(e) => (e.currentTarget.style.transform = 'translateY(-2px)')}
                            onMouseOut={(e) => (e.currentTarget.style.transform = 'translateY(0)')}
                        >
                            Proceed to Stage 2: Book Voting ➡️
                        </button>
                    </div>
                )}
            </div>
        );
    }

    // STAGE 2
    return (
        <div className="poll-section">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3>Stage 2: {winningGenre} Book Selection</h3>
                <button 
                    onClick={resetPoll}
                    style={{ background: 'none', border: '1px solid var(--border-color)', padding: '0.5rem 1rem', borderRadius: '6px', color: 'var(--text-secondary)', cursor: 'pointer' }}
                >
                    ↩️ Back to Genres
                </button>
            </div>
            
            <p>The tribe has spoken! Now, vote for which specific book we should read for the next session:</p>
            
            <div className={`interactive-poll-container ${bookVotedIndex !== null ? 'has-voted' : ''}`}>
                {bookOptions.map((opt, index) => (
                    <button 
                        key={opt.title}
                        className={`poll-option ${bookVotedIndex === index ? 'selected' : ''}`}
                        onClick={() => handleBookVote(index)}
                    >
                        <div 
                            className="poll-result-bar" 
                            style={{ width: bookResults[index] !== undefined ? `${bookResults[index]}%` : '0%', background: 'linear-gradient(90deg, var(--accent-secondary), rgba(245, 158, 11, 0.4))' }}
                        ></div>
                        <div className="poll-option-content">
                            <span className="poll-option-title">{opt.title}</span>
                            <span className="poll-option-sub">{opt.subtitle}</span>
                        </div>
                        <div className="poll-percentage" style={{ opacity: bookVotedIndex !== null ? 1 : 0, transform: bookVotedIndex !== null ? 'translateX(0)' : 'translateX(10px)' }}>
                            {bookResults[index] !== undefined ? `${bookResults[index]}%` : '0%'}
                        </div>
                    </button>
                ))}
            </div>

            {bookVotedIndex !== null && (
                <div style={{ marginTop: '2rem', textAlign: 'center', animation: 'fadeIn 0.5s ease-out', padding: '2rem', background: 'var(--card-bg)', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                    <h3>🎉 Voting Complete!</h3>
                    <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>We have a winner for the next session!</p>
                </div>
            )}
        </div>
    );
};

export default InteractivePoll;
