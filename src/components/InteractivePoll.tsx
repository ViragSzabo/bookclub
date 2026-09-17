import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Book, UserProfile, Poll, Vote } from '../types';

interface PollOption {
    title: string;
    subtitle: string;
    voteCount: number;
    percentage: number;
    voterProfiles: UserProfile[];
}

interface InteractivePollProps {
    backlogBooks: Book[];
    userProfile: UserProfile | null;
}

const InteractivePoll: React.FC<InteractivePollProps> = ({ backlogBooks, userProfile }) => {
    const [activePoll, setActivePoll] = useState<Poll | null>(null);
    const [votes, setVotes] = useState<(Vote & { profiles: UserProfile })[]>([]);
    const [loading, setLoading] = useState(true);

    const isAdmin = userProfile?.role === 'ADMIN';

    // Fetch the current active poll and its votes
    const fetchPollData = async () => {
        try {
            // Get the latest poll
            const { data: pollData, error: pollError } = await supabase
                .from('polls')
                .select('*')
                .order('created_at', { ascending: false })
                .limit(1)
                .single();

            if (pollError && pollError.code !== 'PGRST116') throw pollError;
            
            if (pollData) {
                setActivePoll(pollData as Poll);
                
                // Fetch votes for this poll
                const { data: votesData, error: votesError } = await supabase
                    .from('votes')
                    .select('*, profiles(id, display_name, avatar_url, role)')
                    .eq('poll_id', pollData.id);

                if (votesError) throw votesError;
                setVotes(votesData as any || []);
            }
        } catch (error) {
            console.error("Error fetching poll data:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPollData();

        // Subscribe to real-time vote updates!
        const channel = supabase.channel('realtime_votes')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'votes' }, () => {
                fetchPollData(); // Re-fetch when a vote happens
            })
            .on('postgres_changes', { event: '*', schema: 'public', table: 'polls' }, () => {
                fetchPollData(); // Re-fetch when admin changes poll state
            })
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, []);

    const handleVote = async (optionName: string) => {
        if (!activePoll || !userProfile || activePoll.status === 'CLOSED') return;

        // Check if user already voted
        if (votes.some(v => v.user_id === userProfile.id)) return;

        try {
            await supabase.from('votes').insert({
                poll_id: activePoll.id,
                user_id: userProfile.id,
                option_name: optionName
            });
            // Real-time subscription will update the UI
        } catch (error) {
            console.error("Error casting vote:", error);
        }
    };

    const adminClosePoll = async (winner: string) => {
        if (!activePoll || !isAdmin) return;
        try {
            await supabase.from('polls').update({
                status: 'CLOSED',
                winning_genre: winner
            }).eq('id', activePoll.id);
        } catch (error) {
            console.error("Error closing poll:", error);
        }
    };

    const adminProceedToStage2 = async (winner: string) => {
        if (!activePoll || !isAdmin) return;
        try {
            // Create the stage 2 poll
            await supabase.from('polls').insert({
                stage: 2,
                status: 'OPEN',
                winning_genre: winner
            });
        } catch (error) {
            console.error("Error proceeding to stage 2:", error);
        }
    };

    const adminResetPoll = async () => {
        if (!isAdmin) return;
        try {
            await supabase.from('polls').insert({
                stage: 1,
                status: 'OPEN'
            });
        } catch (error) {
            console.error("Error resetting poll:", error);
        }
    };

    if (loading) {
        return <div className="poll-section"><p>Loading live poll data...</p></div>;
    }

    if (!activePoll) {
        return (
            <div className="poll-section">
                <p>No active poll found.</p>
                {isAdmin && (
                    <button onClick={adminResetPoll} className="upload-btn" style={{ marginTop: '1rem' }}>
                        Create New Genre Poll
                    </button>
                )}
            </div>
        );
    }

    // --- CALCULATE OPTIONS ---
    let options: PollOption[] = [];
    
    if (activePoll.stage === 1) {
        const genreCounts: Record<string, number> = {};
        backlogBooks.forEach(b => {
            genreCounts[b.genre] = (genreCounts[b.genre] || 0) + 1;
        });
        
        const totalVotes = votes.length;
        
        options = Object.entries(genreCounts)
            .sort((a, b) => b[1] - a[1])
            .map(([genre, count]) => {
                const optionVotes = votes.filter(v => v.option_name === genre);
                const voteCount = optionVotes.length;
                const percentage = totalVotes === 0 ? 0 : Math.round((voteCount / totalVotes) * 100);
                
                return {
                    title: genre,
                    subtitle: `${count} books available`,
                    voteCount,
                    percentage,
                    voterProfiles: optionVotes.map(v => v.profiles)
                };
            });
    } else {
        // STAGE 2
        const genreBooks = backlogBooks.filter(b => b.genre === activePoll.winning_genre);
        const totalVotes = votes.length;
        
        options = genreBooks.map(b => {
            const optionVotes = votes.filter(v => v.option_name === b.title);
            const voteCount = optionVotes.length;
            const percentage = totalVotes === 0 ? 0 : Math.round((voteCount / totalVotes) * 100);
            
            return {
                title: b.title,
                subtitle: `by ${b.author} (${b.pages} pages)`,
                voteCount,
                percentage,
                voterProfiles: optionVotes.map(v => v.profiles)
            };
        });
    }

    // Sort options by vote count
    options.sort((a, b) => b.voteCount - a.voteCount);

    const userHasVoted = votes.some(v => v.user_id === userProfile?.id);
    const isClosed = activePoll.status === 'CLOSED';
    const winningOption = options.length > 0 ? options[0].title : '';

    return (
        <div className="poll-section">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <div>
                    <h3>{activePoll.stage === 1 ? 'Stage 1: Genre Vote' : `Stage 2: ${activePoll.winning_genre} Books`}</h3>
                    <p style={{ color: 'var(--text-secondary)' }}>
                        {isClosed ? 'Voting is closed.' : 'Live Multiplayer Voting! Tap to cast your vote.'}
                    </p>
                </div>
                
                {isAdmin && (
                    <div style={{ display: 'flex', gap: '0.5rem', background: 'rgba(234, 179, 8, 0.1)', padding: '0.5rem', borderRadius: '8px', border: '1px solid rgba(234, 179, 8, 0.3)' }}>
                        <span style={{ fontSize: '0.75rem', color: '#eab308', alignSelf: 'center', fontWeight: 'bold' }}>ADMIN CONTROLS</span>
                        {!isClosed ? (
                            <button onClick={() => adminClosePoll(winningOption)} style={{ background: '#ef4444', color: 'white', border: 'none', padding: '0.25rem 0.75rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.75rem' }}>
                                Close Voting
                            </button>
                        ) : activePoll.stage === 1 ? (
                            <button onClick={() => adminProceedToStage2(activePoll.winning_genre || winningOption)} style={{ background: '#10b981', color: 'white', border: 'none', padding: '0.25rem 0.75rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.75rem' }}>
                                Proceed to Stage 2
                            </button>
                        ) : (
                            <button onClick={adminResetPoll} style={{ background: '#3b82f6', color: 'white', border: 'none', padding: '0.25rem 0.75rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.75rem' }}>
                                Start New Poll
                            </button>
                        )}
                    </div>
                )}
            </div>
            
            <div className={`interactive-poll-container ${(userHasVoted || isClosed) ? 'has-voted' : ''}`}>
                {options.map((opt) => {
                    const iVotedForThis = votes.some(v => v.user_id === userProfile?.id && v.option_name === opt.title);
                    
                    return (
                        <button 
                            key={opt.title}
                            className={`poll-option ${iVotedForThis ? 'selected' : ''}`}
                            onClick={() => handleVote(opt.title)}
                            disabled={userHasVoted || isClosed}
                        >
                            <div 
                                className="poll-result-bar" 
                                style={{ 
                                    width: `${opt.percentage}%`,
                                    background: activePoll.stage === 2 ? 'linear-gradient(90deg, var(--accent-hover), rgba(245, 158, 11, 0.4))' : undefined
                                }}
                            ></div>
                            <div className="poll-option-content" style={{ zIndex: 2 }}>
                                <span className="poll-option-title">
                                    {opt.title} {iVotedForThis && <span style={{ fontSize: '0.875rem', color: 'var(--accent)' }}>(Your Vote)</span>}
                                </span>
                                <span className="poll-option-sub">{opt.subtitle}</span>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', zIndex: 2 }}>
                                {/* ADMIN VIEW: Show avatars of voters */}
                                {isAdmin && opt.voterProfiles.length > 0 && (
                                    <div style={{ display: 'flex', gap: '-8px' }}>
                                        {opt.voterProfiles.map((p, idx) => (
                                            <div key={idx} style={{ 
                                                width: 24, height: 24, borderRadius: '50%', border: '2px solid var(--card-bg)',
                                                background: 'var(--accent)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                fontSize: '10px', marginLeft: idx > 0 ? '-8px' : '0', overflow: 'hidden'
                                            }}>
                                                {p.avatar_url ? (
                                                    <img src={p.avatar_url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                ) : (
                                                    p.display_name?.charAt(0).toUpperCase() || '?'
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <div className="poll-percentage" style={{ opacity: (userHasVoted || isClosed) ? 1 : 0, transform: (userHasVoted || isClosed) ? 'translateX(0)' : 'translateX(10px)' }}>
                                    {opt.percentage}%
                                </div>
                            </div>
                        </button>
                    )
                })}
            </div>

            {isClosed && activePoll.stage === 1 && !isAdmin && (
                <div style={{ marginTop: '2rem', textAlign: 'center', animation: 'fadeIn 0.5s ease-out' }}>
                    <p style={{ color: 'var(--text-secondary)' }}>Voting is closed. Waiting for admin to proceed...</p>
                </div>
            )}
        </div>
    );
};

export default InteractivePoll;
