import React, { useState, useEffect } from 'react';
import type { Book } from '../types';

interface PollOption {
    title: string;
    subtitle: string;
}

// Helper to generate simulated percentages that add up to 100
function generateSimulatedVotes(optionsCount: number, selectedIndex: number): number[] {
    let remaining = 100;
    const percentages = new Array(optionsCount).fill(0);
    
    const selectedShare = Math.floor(Math.random() * 20) + 35;
    percentages[selectedIndex] = selectedShare;
    remaining -= selectedShare;
    
    for (let i = 0; i < optionsCount; i++) {
        if (i === selectedIndex) continue;
        if (i === optionsCount - 1) {
            percentages[i] = remaining;
        } else {
            const share = Math.floor(Math.random() * (remaining / 2));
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
    const [options, setOptions] = useState<PollOption[]>([]);
    const [votedIndex, setVotedIndex] = useState<number | null>(null);
    const [results, setResults] = useState<number[]>([]);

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
            
        setOptions(topGenres);
    }, [backlogBooks]);

    const handleVote = (index: number) => {
        if (votedIndex !== null) return;
        
        setVotedIndex(index);
        const percentages = generateSimulatedVotes(options.length, index);
        
        // Use a tiny timeout to allow the class transition before animating width
        setTimeout(() => {
            setResults(percentages);
        }, 50);
    };

    return (
        <div className="poll-section">
            <h3>Genre Vote</h3>
            <p>Vote for the genre/vibe you'd like to read for our upcoming session:</p>
            <div className={`interactive-poll-container ${votedIndex !== null ? 'has-voted' : ''}`}>
                {options.map((opt, index) => (
                    <button 
                        key={opt.title}
                        className={`poll-option ${votedIndex === index ? 'selected' : ''}`}
                        onClick={() => handleVote(index)}
                    >
                        <div 
                            className="poll-result-bar" 
                            style={{ width: results[index] !== undefined ? `${results[index]}%` : '0%' }}
                        ></div>
                        <div className="poll-option-content">
                            <span className="poll-option-title">{opt.title}</span>
                            <span className="poll-option-sub">{opt.subtitle}</span>
                        </div>
                        <div className="poll-percentage" style={{ opacity: votedIndex !== null ? 1 : 0, transform: votedIndex !== null ? 'translateX(0)' : 'translateX(10px)' }}>
                            {results[index] !== undefined ? `${results[index]}%` : '0%'}
                        </div>
                    </button>
                ))}
            </div>
        </div>
    );
};

export default InteractivePoll;
