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

const MAX_VOTES_PER_USER = 3;

const InteractivePoll: React.FC<InteractivePollProps> = ({ backlogBooks, userProfile }) => {
    const [activePoll, setActivePoll] = useState<Poll | null>(null);
    const [votes, setVotes] = useState<(Vote & { profiles: UserProfile })[]>([]);
    const [loading, setLoading] = useState(true);
    const [submittingOption, setSubmittingOption] = useState<string | null>(null);
    const [notice, setNotice] = useState<{ message: string; type: 'info' | 'warning' | 'success' } | null>(null);

    const isAdmin = userProfile?.role === 'ADMIN';

    const showNotice = (message: string, type: 'info' | 'warning' | 'success' = 'info') => {
        setNotice({ message, type });
    };

    // Auto-dismiss notice after 4.5 seconds
    useEffect(() => {
        if (!notice) return;
        const timer = setTimeout(() => {
            setNotice(null);
        }, 4500);
        return () => clearTimeout(timer);
    }, [notice]);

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

        // Subscribe to real-time vote updates (both INSERT and DELETE)
        const channel = supabase.channel('realtime_votes')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'votes' }, () => {
                fetchPollData(); // Re-fetch when any vote changes
            })
            .on('postgres_changes', { event: '*', schema: 'public', table: 'polls' }, () => {
                fetchPollData(); // Re-fetch when admin changes poll state
            })
            .subscribe();

        // Re-sync when the user comes back to the tab (mobile sockets often drop in background)
        const onVisible = () => { if (document.visibilityState === 'visible') fetchPollData(); };
        document.addEventListener('visibilitychange', onVisible);

        return () => {
            document.removeEventListener('visibilitychange', onVisible);
            supabase.removeChannel(channel);
        };
    }, []);

    // --- CALCULATE OPTIONS ---
    let options: PollOption[] = [];

    // Unique voters count
    const uniqueVoterIds = new Set(votes.map(v => v.user_id));
    const totalVoters = uniqueVoterIds.size;

    if (activePoll) {
        if (activePoll.stage === 1) {
            const genreCounts: Record<string, number> = {};
            backlogBooks.forEach(b => {
                genreCounts[b.genre] = (genreCounts[b.genre] || 0) + 1;
            });

            options = Object.entries(genreCounts)
                .sort((a, b) => b[1] - a[1])
                .map(([genre, count]) => {
                    const optionVotes = votes.filter(v => v.option_name === genre);
                    const voteCount = optionVotes.length;
                    // Percentage of participating voters who picked this option
                    const percentage = totalVoters === 0 ? 0 : Math.round((voteCount / totalVoters) * 100);

                    return {
                        title: genre,
                        subtitle: `${count} books available`,
                        voteCount,
                        percentage,
                        voterProfiles: optionVotes.map(v => v.profiles).filter(Boolean)
                    };
                });
        } else {
            // STAGE 2
            const genreBooks = backlogBooks.filter(b => b.genre === activePoll.winning_genre);

            options = genreBooks.map(b => {
                const optionVotes = votes.filter(v => v.option_name === b.title);
                const voteCount = optionVotes.length;
                // Percentage of participating voters who picked this book
                const percentage = totalVoters === 0 ? 0 : Math.round((voteCount / totalVoters) * 100);

                return {
                    title: b.title,
                    subtitle: `by ${b.author} (${b.pages} pages)`,
                    voteCount,
                    percentage,
                    voterProfiles: optionVotes.map(v => v.profiles).filter(Boolean)
                };
            });
        }
    }

    // Sort options by vote count (highest first)
    options.sort((a, b) => b.voteCount - a.voteCount);

    const userVotes = votes.filter(v => v.user_id === userProfile?.id);
    const userVoteCount = userVotes.length;
    const effectiveMaxVotes = Math.min(MAX_VOTES_PER_USER, options.length || MAX_VOTES_PER_USER);
    const remainingVotes = Math.max(0, effectiveMaxVotes - userVoteCount);
    const userHasVoted = userVoteCount > 0;
    const isClosed = activePoll?.status === 'CLOSED';
    const winningOption = options.length > 0 ? options[0].title : '';

    const handleVoteToggle = async (optionName: string) => {
        if (!activePoll || !userProfile || activePoll.status === 'CLOSED') return;
        if (submittingOption) return; // Prevent double-clicking while request in-flight

        const existingVote = userVotes.find(v => v.option_name === optionName);

        if (existingVote) {
            // UN-VOTE: User wants to remove this vote
            setSubmittingOption(optionName);
            try {
                const { error } = await supabase
                    .from('votes')
                    .delete()
                    .eq('id', existingVote.id);

                if (error) throw error;

                // Optimistically update local state
                setVotes(prev => prev.filter(v => v.id !== existingVote.id));
                showNotice(`Removed vote for "${optionName}".`, 'info');
            } catch (error: any) {
                console.error("Error removing vote:", error);
                showNotice("Could not remove vote. Please try again.", 'warning');
            } finally {
                setSubmittingOption(null);
            }
        } else {
            // VOTE: User wants to add a vote
            if (userVoteCount >= effectiveMaxVotes) {
                showNotice(
                    `You've reached your limit of ${effectiveMaxVotes} votes. Tap a selected option to remove it first.`,
                    'warning'
                );
                return;
            }

            setSubmittingOption(optionName);
            try {
                const { data, error } = await supabase
                    .from('votes')
                    .insert({
                        poll_id: activePoll.id,
                        user_id: userProfile.id,
                        option_name: optionName
                    })
                    .select('*, profiles(id, display_name, avatar_url, role)')
                    .single();

                if (error) throw error;

                if (data) {
                    setVotes(prev => [...prev, data as any]);
                }

                const newRemaining = effectiveMaxVotes - (userVoteCount + 1);
                if (newRemaining > 0) {
                    showNotice(`Voted for "${optionName}"! (${newRemaining} vote${newRemaining > 1 ? 's' : ''} left)`, 'success');
                } else {
                    showNotice(`Voted for "${optionName}"! All ${effectiveMaxVotes} votes cast.`, 'success');
                }
            } catch (error: any) {
                console.error("Error casting vote:", error);
                showNotice("Could not cast vote. Please try again.", 'warning');
            } finally {
                setSubmittingOption(null);
            }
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

    return (
        <div className="poll-section">
            {/* Header and Admin Controls */}
            <div className="poll-header-wrap">
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                        <h3>{activePoll.stage === 1 ? 'Stage 1: Genre Vote' : `Stage 2: ${activePoll.winning_genre} Books`}</h3>
                        <span className={`poll-badge ${isClosed ? 'badge-closed' : 'badge-open'}`}>
                            {isClosed ? 'Voting Closed' : 'Live Multiplayer Voting'}
                        </span>
                    </div>
                    <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                        {isClosed
                            ? 'Final results are in! Voting is now closed.'
                            : `Select up to ${effectiveMaxVotes} ${activePoll.stage === 1 ? 'genres' : 'books'}. Tap to vote, tap again to remove.`}
                    </p>
                </div>

                {isAdmin && (
                    <div className="admin-controls-box">
                        <span className="admin-label">ADMIN CONTROLS</span>
                        {!isClosed ? (
                            <button
                                onClick={() => adminClosePoll(winningOption)}
                                className="admin-btn admin-btn-close"
                            >
                                Close Voting
                            </button>
                        ) : activePoll.stage === 1 ? (
                            <button
                                onClick={() => adminProceedToStage2(activePoll.winning_genre || winningOption)}
                                className="admin-btn admin-btn-proceed"
                            >
                                Proceed to Stage 2
                            </button>
                        ) : (
                            <button
                                onClick={adminResetPoll}
                                className="admin-btn admin-btn-reset"
                            >
                                Start New Poll
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* Voting Budget & Status Bar */}
            {!isClosed && (
                <div className="poll-status-bar">
                    <div className="vote-budget-indicator">
                        <span className="budget-title">Your Votes:</span>
                        <div className="budget-slots">
                            {Array.from({ length: effectiveMaxVotes }).map((_, idx) => (
                                <span
                                    key={idx}
                                    className={`budget-slot ${idx < userVoteCount ? 'filled' : 'empty'}`}
                                    title={idx < userVoteCount ? 'Vote used' : 'Vote available'}
                                >
                                    {idx < userVoteCount ? '✓' : idx + 1}
                                </span>
                            ))}
                        </div>
                        <span className="budget-summary">
                            <strong>{userVoteCount}</strong> of <strong>{effectiveMaxVotes}</strong> used
                            {remainingVotes > 0 ? ` (${remainingVotes} left)` : ' (limit reached)'}
                        </span>
                    </div>

                    <div className="poll-participants-count">
                        <span>👥 {totalVoters} {totalVoters === 1 ? 'member voted' : 'members voted'}</span>
                        <span style={{ opacity: 0.6 }}>•</span>
                        <span>{votes.length} total votes cast</span>
                    </div>
                </div>
            )}

            {/* Closed Poll Winner Card */}
            {isClosed && winningOption && (
                <div className="winning-banner">
                    <span className="winning-trophy">🏆</span>
                    <div>
                        <div className="winning-label">
                            {activePoll.stage === 1 ? 'Winning Genre' : 'Selected Book'}
                        </div>
                        <div className="winning-title">{winningOption}</div>
                    </div>
                    <div className="winning-stats">
                        {options[0]?.voteCount} votes ({options[0]?.percentage}% of voters)
                    </div>
                </div>
            )}

            {/* Floating / Inline Notice */}
            {notice && (
                <div className={`poll-notice-banner ${notice.type}`}>
                    <span>{notice.message}</span>
                    <button
                        onClick={() => setNotice(null)}
                        className="poll-notice-close"
                        aria-label="Dismiss message"
                    >
                        ✕
                    </button>
                </div>
            )}

            {/* Poll Options List */}
            <div className={`interactive-poll-container ${isClosed ? 'poll-is-closed' : ''} ${userHasVoted ? 'has-voted' : ''}`}>
                {options.map((opt) => {
                    const iVotedForThis = userVotes.some(v => v.option_name === opt.title);
                    const isLimitReachedAndNotSelected = !iVotedForThis && userVoteCount >= effectiveMaxVotes && !isClosed;
                    const isOptionSubmitting = submittingOption === opt.title;

                    return (
                        <button
                            key={opt.title}
                            type="button"
                            className={`poll-option ${iVotedForThis ? 'selected' : ''} ${isLimitReachedAndNotSelected ? 'limit-reached' : ''}`}
                            onClick={() => handleVoteToggle(opt.title)}
                            disabled={isClosed || isOptionSubmitting}
                            title={
                                isClosed
                                    ? 'Voting is closed'
                                    : iVotedForThis
                                        ? 'Click to remove this vote'
                                        : userVoteCount >= effectiveMaxVotes
                                            ? `Vote limit reached (${effectiveMaxVotes} max). Click a selected option to remove it first.`
                                            : 'Click to vote for this'
                            }
                        >
                            {/* Animated Result Progress Bar */}
                            <div
                                className="poll-result-bar"
                                style={{
                                    width: (userHasVoted || isClosed) ? `${opt.percentage}%` : '0%',
                                    background: activePoll.stage === 2
                                        ? 'linear-gradient(90deg, rgba(245, 158, 11, 0.35), rgba(217, 119, 6, 0.2))'
                                        : undefined
                                }}
                            />

                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', zIndex: 2, flex: 1, minWidth: 0 }}>
                                {/* Checkbox / Selector Icon */}
                                {!isClosed && (
                                    <div className={`poll-checkbox ${iVotedForThis ? 'checked' : ''} ${isLimitReachedAndNotSelected ? 'faded' : ''}`}>
                                        {iVotedForThis ? '✓' : ''}
                                    </div>
                                )}

                                {/* Title & Subtitle */}
                                <div className="poll-option-content">
                                    <div className="poll-option-title-row">
                                        <span className="poll-option-title">{opt.title}</span>
                                        {iVotedForThis && (
                                            <span className="poll-my-vote-tag">
                                                Your Vote <span className="unvote-hint">(tap to remove)</span>
                                            </span>
                                        )}
                                    </div>
                                    <span className="poll-option-sub">{opt.subtitle}</span>
                                </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', zIndex: 2, marginLeft: '1rem', flexShrink: 0 }}>
                                {/* ADMIN VIEW: Show avatars of voters */}
                                {isAdmin && opt.voterProfiles.length > 0 && (
                                    <div style={{ display: 'flex' }} title={opt.voterProfiles.map(p => p.display_name || 'Member').join(', ')}>
                                        {opt.voterProfiles.map((p, idx) => (
                                            <div
                                                key={idx}
                                                style={{
                                                    width: 26,
                                                    height: 26,
                                                    borderRadius: '50%',
                                                    border: '2px solid var(--bg-main)',
                                                    background: 'var(--accent)',
                                                    color: 'white',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    fontSize: '10px',
                                                    fontWeight: 'bold',
                                                    marginLeft: idx > 0 ? '-8px' : '0',
                                                    overflow: 'hidden'
                                                }}
                                            >
                                                {p.avatar_url ? (
                                                    <img src={p.avatar_url} alt={p.display_name || 'Voter'} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                ) : (
                                                    p.display_name?.charAt(0).toUpperCase() || '?'
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* Percentage and Vote Count (shown once member votes or poll closes) */}
                                <div
                                    className="poll-results-column"
                                    style={{
                                        opacity: (userHasVoted || isClosed) ? 1 : 0,
                                        transform: (userHasVoted || isClosed) ? 'translateX(0)' : 'translateX(10px)',
                                        pointerEvents: (userHasVoted || isClosed) ? 'auto' : 'none'
                                    }}
                                >
                                    <span className="poll-vote-count">
                                        {opt.voteCount} {opt.voteCount === 1 ? 'vote' : 'votes'}
                                    </span>
                                    <span className="poll-percentage">
                                        {opt.percentage}%
                                    </span>
                                </div>
                            </div>
                        </button>
                    );
                })}
            </div>

            {isClosed && activePoll.stage === 1 && !isAdmin && (
                <div style={{ marginTop: '2rem', textAlign: 'center', animation: 'fadeIn 0.5s ease-out' }}>
                    <p style={{ color: 'var(--text-secondary)' }}>Voting is closed. Waiting for admin to proceed to Stage 2...</p>
                </div>
            )}
        </div>
    );
};

export default InteractivePoll;
