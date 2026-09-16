import React from 'react';
import { TRAVELING_BOOK } from '../data/traveling_book';

const TravelingBookTracker: React.FC = () => {
    return (
        <div className="traveling-card">
            <div className="traveling-header">
                <h2>🎒 The Traveling Book</h2>
                <div className="traveling-badge">In Transit</div>
            </div>
            
            <div className="traveling-book-info">
                <h3>{TRAVELING_BOOK.title}</h3>
                <p>by {TRAVELING_BOOK.author}</p>
            </div>
            
            <div className="traveling-rules">
                <strong>The Golden Rule:</strong> {TRAVELING_BOOK.rules}
            </div>
            
            <div className="traveling-journey">
                <h3>The Journey So Far...</h3>
                <div className="traveling-timeline">
                    {TRAVELING_BOOK.history.map((entry, index) => {
                        const isLast = index === TRAVELING_BOOK.history.length - 1;
                        return (
                            <div key={index} className={`traveling-timeline-item ${entry.current ? 'current-holder' : ''}`}>
                                <div className="timeline-dot"></div>
                                {!isLast && <div className="timeline-line"></div>}
                                <div className="timeline-content">
                                    <span className="timeline-name">{entry.name}</span>
                                    <span className="timeline-date">{entry.date}</span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default TravelingBookTracker;
