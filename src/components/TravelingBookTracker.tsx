import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { TravelingEntry } from '../types';

const TravelingBookTracker: React.FC = () => {
    const [history, setHistory] = useState<(TravelingEntry & { id: number })[]>([]);
    const [loading, setLoading] = useState(true);
    const [isPassing, setIsPassing] = useState(false);

    // Form state
    const [newName, setNewName] = useState('');
    const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]); // YYYY-MM-DD
    const [submitLoading, setSubmitLoading] = useState(false);

    const bookTitle = "The Apple Pie Ice Cream Parlor";
    const bookAuthor = "Laurie Gilmore";
    const bookRules = "This is our club's physical traveling book! If you have it, read it and pass it to the next reader! 🥧🍦";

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
                id: d.id,
                name: d.name,
                date: d.date,
                current: d.is_current
            })));
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchHistory();
    }, []);

    const handlePassBook = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitLoading(true);

        try {
            // Find current holder
            const currentHolder = history.find(h => h.current);

            if (currentHolder) {
                // Set old holder to false
                await supabase
                    .from('traveling_history')
                    .update({ is_current: false })
                    .eq('id', currentHolder.id);
            }

            // Insert new holder
            await supabase
                .from('traveling_history')
                .insert({
                    name: newName,
                    date: newDate,
                    is_current: true
                });

            setIsPassing(false);
            setNewName('');
            await fetchHistory(); // Refresh the timeline

        } catch (error) {
            console.error("Error passing book:", error);
            alert("Failed to pass the book. Are you logged in?");
        } finally {
            setSubmitLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="traveling-card" style={{ textAlign: 'center', padding: '2rem' }}>
                Loading timeline...
            </div>
        );
    }

    const currentHolder = history.find(h => h.current)?.name || "Unknown";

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
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h3>The Journey So Far...</h3>
                    {!isPassing && (
                        <button
                            onClick={() => setIsPassing(true)}
                            style={{
                                background: 'var(--accent)', color: 'white', border: 'none',
                                padding: '0.5rem 1rem', borderRadius: '8px', fontWeight: 600, cursor: 'pointer'
                            }}
                        >
                            Pass the Book 🎒
                        </button>
                    )}
                </div>

                {isPassing && (
                    <form onSubmit={handlePassBook} style={{ background: 'var(--bg-main)', padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--border-color)', marginBottom: '2rem' }}>
                        <h4 style={{ marginBottom: '1rem' }}>Log a Handoff</h4>
                        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                            <div className="form-group" style={{ flex: 2 }}>
                                <label>Who received the book?</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Sarah"
                                    value={newName}
                                    onChange={(e) => setNewName(e.target.value)}
                                    required
                                    style={{ width: '100%' }}
                                />
                            </div>
                            <div className="form-group" style={{ flex: 1 }}>
                                <label>Date of Handoff</label>
                                <input
                                    type="date"
                                    value={newDate}
                                    onChange={(e) => setNewDate(e.target.value)}
                                    required
                                    style={{ width: '100%' }}
                                />
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem', justifyContent: 'flex-end' }}>
                            <button type="button" onClick={() => setIsPassing(false)} className="cancel-btn" style={{ border: 'none' }}>
                                Cancel
                            </button>
                            <button type="submit" className="save-btn" disabled={submitLoading}>
                                {submitLoading ? 'Saving...' : 'Confirm Handoff'}
                            </button>
                        </div>
                    </form>
                )}

                <div className="traveling-timeline">
                    {history.map((entry, index) => {
                        const isLast = index === history.length - 1;
                        return (
                            <div key={entry.id} className={`traveling-timeline-item ${entry.current ? 'current-holder' : ''}`}>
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
