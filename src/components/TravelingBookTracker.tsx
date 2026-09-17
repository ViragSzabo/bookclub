import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { TravelingEntry } from '../types';

const TravelingBookTracker: React.FC = () => {
    const [history, setHistory] = useState<TravelingEntry[]>([]);
    const [loading, setLoading] = useState(true);

    const bookTitle = "The Apple Pie Ice Cream Parlor";
    const bookAuthor = "Laurie Gilmore";
    const bookRules = "This is our club's physical traveling book! If you have it, read it and pass it to the next reader! 🥧🍦";

    useEffect(() => {
        const fetchHistory = async () => {
            if (!supabase) return;
            
            const { data, error } = await supabase
                .from('traveling_history')
                .select('*')
                .order('id', { ascending: true });
                
            if (error) {
                console.error("Error fetching traveling history:", error);
            } else if (data) {
                setHistory(data.map(d => ({
                    name: d.name,
                    date: d.date,
                    current: d.is_current
                })));
            }
            setLoading(false);
        };
        
        fetchHistory();
    }, []);

    if (loading) {
        return (
            <div className="traveling-card" style={{ textAlign: 'center', padding: '2rem' }}>
                Loading timeline...
            </div>
        );
    }

    return (
        <div className="traveling-card">
            <div className="traveling-header">
                <h2>🎒 The Traveling Book</h2>
                <div className="traveling-badge">In Transit</div>
            </div>
            
            <div className="traveling-book-info">
                <h3>{bookTitle}</h3>
                <p>by {bookAuthor}</p>
            </div>
            
            <div className="traveling-rules">
                <strong>The Golden Rule:</strong> {bookRules}
            </div>
            
            <div className="traveling-journey">
                <h3>The Journey So Far...</h3>
                <div className="traveling-timeline">
                    {history.map((entry, index) => {
                        const isLast = index === history.length - 1;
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
