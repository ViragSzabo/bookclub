import React, { useState } from 'react';
import type { Book, UserProfile } from '../../types';
import { supabase } from '../../lib/supabase';
import { useAdventResponses, type AdventResponse } from '../../hooks/useAdventResponses';

interface AdventCalendarProps {
    readBooks: Book[];
    userProfile: UserProfile | null;
    onProfileUpdated: (profile: UserProfile) => void;
    onClose: () => void;
}

type AdventEntry =
    | { kind: 'prompt'; title: string; message: string }
    | { kind: 'recommendation'; title: string; message: string }
    | { kind: 'memory'; title: string; message: string }
    | { kind: 'game'; title: string; message: string }
    | { kind: 'choice'; title: string; message: string; options: string[] }
    | { kind: 'response'; title: string; message: string; placeholder: string }
    | { kind: 'badge'; title: string; message: string };

const ADVENT_ENTRIES: AdventEntry[] = [
    { kind: 'recommendation', title: 'A Christmas classic', message: 'Start the season with A Christmas Carol by Charles Dickens: a timeless tale of generosity, second chances, and the true spirit of winter.' },
    { kind: 'prompt', title: 'A little reading ritual', message: 'Brew a warm drink—maybe a cappuccino or a fresh lemon-ginger tea—turn on the club’s ambient background track, and enjoy ten uninterrupted minutes with a book today.' },
    { kind: 'prompt', title: 'A bookish gift', message: 'Think of a book you absolutely loved this year. Who in the club would you recommend it to, and why?' },
    { kind: 'prompt', title: 'Read by twinkle light', message: 'Turn on a string of fairy lights or light a favorite candle, and read a few pages in your coziest corner.' },
    { kind: 'game', title: 'Three-clue book quiz', message: 'Can you guess which book from our Already Read shelf these three clues describe?' },
    { kind: 'choice', title: 'Yes, no, or maybe?', message: 'Would you be up for joining a cozy book-club reading night during the holidays?', options: ['Yes!', 'No, thank you', 'Maybe'] },
    { kind: 'memory', title: 'A club memory', message: 'A little reminder of a book we shared. Hit play on the club’s ambient player and revisit the thoughts and notes we left behind.' },
    { kind: 'prompt', title: 'A winter setting', message: 'Find a scene in your current read that feels vividly like winter. What details bring the chill and the magic to life?' },
    { kind: 'prompt', title: 'Pass it on', message: 'Share a quick, one-sentence recommendation with someone who might enjoy the book you are currently reading.' },
    { kind: 'recommendation', title: 'A magical winter tale', message: 'Try The Nutcracker and the Mouse King by E. T. A. Hoffmann, the fantastical, slightly dark story that inspired the beloved ballet.' },
    { kind: 'prompt', title: 'Reading soundtrack', message: 'If your current book had a soundtrack, what would be playing? A soft piano melody, pop-rock, or an epic score? Find the perfect song and read a chapter to it.' },
    { kind: 'game', title: 'Three-clue book quiz', message: 'Another mystery from our club shelf! Can you name the book before the last clue?' },
    { kind: 'recommendation', title: 'A little act of kindness', message: 'Read The Gift of the Magi by O. Henry, a beautifully short and tender Christmas story about giving what matters most.' },
    { kind: 'memory', title: 'The Housemaid: club notes', message: 'Our meetup at Douwe Egberts has officially concluded! Settle in, hit play on some background music, and read through the club’s official notes and thoughts on The Housemaid.' },
    { kind: 'response', title: 'Cover detective', message: 'What did the cover of your current book promise you? Has the story delivered on that aesthetic so far?', placeholder: 'Share your thoughts with the book club...' },
    { kind: 'prompt', title: 'A chapter together', message: 'Invite a friend, partner, or family member to read beside you today, even if you are entirely lost in different worlds.' },
    { kind: 'prompt', title: 'A tiny reading goal', message: 'Pick a page number or a specific chapter to reach today. Keep it small, low-pressure, and just enjoy the journey.' },
    { kind: 'prompt', title: 'A bookish word', message: 'Notice a beautiful word or clever phrase in today’s reading. Tuck it away and add it to your mental collection.' },
    { kind: 'response', title: 'A word worth sharing', message: 'What is a favorite word, phrase, or line you have come across in a book recently? Share the magic with the club.', placeholder: 'Write a word or short line and tell us why you love it...' },
    { kind: 'response', title: 'The Wish Tunnel', message: 'Start up the club’s ambient playlist, then send a wish into the tunnel for our book club. We’ll gather these wishes for next year!', placeholder: 'My wish for our book club next year is...' },
    { kind: 'recommendation', title: 'A Christmas short story', message: 'For a quick, festive mystery, try The Adventure of the Blue Carbuncle by Arthur Conan Doyle—Sherlock Holmes set at Christmas.' },
    { kind: 'recommendation', title: 'A Christmas mystery', message: 'Read Hercule Poirot’s Christmas by Agatha Christie, a festive locked-room mystery. See if you can solve the case before Poirot does!' },
    { kind: 'response', title: 'A note for the book club', message: 'Leave a festive message for your fellow readers. We’ll collect everyone’s notes right here on the club dashboard.', placeholder: 'Write a little Christmas message for the club...' },
    { kind: 'badge', title: 'Your Christmas reading mood', message: 'Choose the reading mood you want to carry into the holidays. Your festive badge will appear on your profile!' }
];

const getUnlockedDay = (date: Date) => date.getMonth() === 11 ? Math.min(date.getDate(), 24) : 0;
const MOODS = ['Cozy', 'Curious', 'Magical', 'Festive'] as const;
type ReadingMood = typeof MOODS[number];
const moodIcon = (mood: ReadingMood) => mood === 'Cozy' ? '☕' : mood === 'Curious' ? '🔎' : mood === 'Magical' ? '✨' : '🎄';

const AdventCalendar: React.FC<AdventCalendarProps> = ({
    readBooks,
    userProfile,
    onProfileUpdated,
    onClose
}) => {
    const now = new Date();
    const previewMode = import.meta.env.DEV || new URLSearchParams(window.location.search).get('adventPreview') === '1';
    const unlockedDay = previewMode ? 24 : getUnlockedDay(now);
    const year = now.getFullYear();
    const [selectedDay, setSelectedDay] = useState(previewMode ? 1 : Math.max(1, unlockedDay));
    const [selectedGuess, setSelectedGuess] = useState<number | null>(null);
    const [guessSubmitted, setGuessSubmitted] = useState(false);
    const [readingMood, setReadingMood] = useState<ReadingMood | null>(() =>
        userProfile?.christmas_reading_mood ?? null
    );
    const [drafts, setDrafts] = useState<Record<number, string>>({});
    const [responseSaving, setResponseSaving] = useState(false);
    const [responseError, setResponseError] = useState<string | null>(null);
    const [responseMessage, setResponseMessage] = useState<string | null>(null);
    const [badgeSaving, setBadgeSaving] = useState(false);
    const [badgeError, setBadgeError] = useState<string | null>(null);
    const { responses, setResponses, loading: responsesLoading, error: responsesError, refresh: refreshResponses } =
        useAdventResponses(year, !previewMode);

    const entry = ADVENT_ENTRIES[selectedDay - 1];
    const isUnlocked = selectedDay <= unlockedDay;
    const booksWithNotes = readBooks
        .filter(book => book.discussion_notes?.trim())
        .sort((a, b) => (b.read_at ?? '').localeCompare(a.read_at ?? ''));
    const memoryBook = booksWithNotes[(selectedDay + Math.floor(selectedDay / 7)) % (booksWithNotes.length || 1)];
    const gameBooks = readBooks.length > 1 ? [...readBooks].sort((a, b) => a.id - b.id) : [];
    const answerBook = gameBooks.length ? gameBooks[(selectedDay * 7) % gameBooks.length] : undefined;
    const currentResponse = responses.find(response =>
        response.year === year && response.day === selectedDay && response.user_id === userProfile?.id
    );
    const draft = drafts[selectedDay] ?? currentResponse?.response ?? '';
    const isResponseRevealed = (response: AdventResponse) => previewMode || response.day < unlockedDay;
    const dayResponses = responses.filter(response =>
        response.year === year && response.day === selectedDay && isResponseRevealed(response)
    );
    const boardResponses = responses.filter(isResponseRevealed);

    const selectDay = (day: number) => {
        if (day > unlockedDay) return;
        setSelectedDay(day);
        setSelectedGuess(null);
        setGuessSubmitted(false);
        setResponseMessage(null);
    };

    const selectMood = async (mood: ReadingMood | null) => {
        if (mood && !userProfile?.christmas_reading_mood &&
            (now.getMonth() !== 11 || now.getDate() !== 24 || selectedDay !== 24 || previewMode)) {
            setBadgeError('Your Christmas reading mood badge unlocks on December 24.');
            return;
        }
        setReadingMood(mood);
        setBadgeError(null);
        if (previewMode) return;
        if (!userProfile) {
            setBadgeError('Your profile is still loading. Please try again in a moment.');
            return;
        }
        setBadgeSaving(true);
        const { error } = await supabase
            .from('profiles')
            .update({ christmas_reading_mood: mood })
            .eq('id', userProfile.id);
        setBadgeSaving(false);
        if (error) {
            setBadgeError(`Could not save your profile badge. Please apply the Advent migration in Supabase. (${error.message})`);
            setReadingMood(userProfile.christmas_reading_mood ?? null);
            return;
        }
        onProfileUpdated({ ...userProfile, christmas_reading_mood: mood });
    };

    const submitResponse = async (value = draft) => {
        const responseText = value.trim();
        if (!responseText) {
            setResponseError('Please add an answer before sharing.');
            return;
        }
        if (responseText.length > 500) {
            setResponseError('Please keep your response under 500 characters.');
            return;
        }
        setResponseError(null);
        setResponseMessage(null);

        if (previewMode) {
            if (!userProfile) return;
            setResponses(current => {
                const next = current.filter(response => !(response.user_id === userProfile.id && response.year === year && response.day === selectedDay));
                return [{
                    id: `preview-${userProfile.id}-${year}-${selectedDay}`,
                    user_id: userProfile.id,
                    year,
                    day: selectedDay,
                    response: responseText,
                    created_at: new Date().toISOString(),
                    display_name: userProfile.display_name || 'You'
                }, ...next];
            });
            setDrafts(current => ({ ...current, [selectedDay]: responseText }));
            setResponseMessage('Preview answer added to the club board for this session. It was not saved to Supabase.');
            return;
        }
        if (!userProfile) {
            setResponseError('Your profile is still loading. Please try again in a moment.');
            return;
        }

        setResponseSaving(true);
        const { data, error } = await supabase
            .from('advent_responses')
            .upsert({
                user_id: userProfile.id,
                year,
                day: selectedDay,
                response: responseText
            }, { onConflict: 'user_id,year,day' })
            .select('id,user_id,year,day,response,created_at')
            .single();
        setResponseSaving(false);
        if (error) {
            setResponseError(`Could not save your answer. Please apply the Advent migration in Supabase. (${error.message})`);
            return;
        }
        const savedResponse: AdventResponse = {
            ...data,
            display_name: userProfile.display_name || 'Book Club Member'
        };
        setResponses(current => [
            savedResponse,
            ...current.filter(item => !(item.user_id === userProfile.id && item.year === year && item.day === selectedDay))
        ]);
        setDrafts(current => ({ ...current, [selectedDay]: responseText }));
        setResponseMessage('Your answer is saved. Everyone’s answers will appear on the club board tomorrow!');
    };

    const handleGuess = () => {
        if (selectedGuess !== null) setGuessSubmitted(true);
    };

    return (
        <div className="modal-overlay advent-overlay" onClick={onClose}>
            <section
                className="advent-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="advent-title"
                onClick={event => event.stopPropagation()}
            >
                <header className="advent-modal-header">
                    <div>
                        <p className="advent-eyebrow">A little surprise for every day</p>
                        <h2 id="advent-title">Book Club Advent 🎄</h2>
                        {previewMode && <span className="advent-preview-label">PREVIEW MODE · ALL DOORS OPEN</span>}
                        <p className="advent-intro">
                            {previewMode
                                ? 'Preview all 24 surprises. Preview answers stay in this session and badges are not saved.'
                                : unlockedDay === 0
                                    ? 'The first little surprise arrives on December 1. Come back then to open a door!'
                                    : 'Open today’s door, revisit earlier surprises, and share a little cheer with the club.'}
                        </p>
                    </div>
                    <button className="advent-close" type="button" onClick={onClose} aria-label="Close Advent calendar">×</button>
                </header>

                <div className="advent-layout">
                    <div className="advent-grid" aria-label="Advent calendar doors">
                        {ADVENT_ENTRIES.map((calendarEntry, index) => {
                            const day = index + 1;
                            const unlocked = day <= unlockedDay;
                            return (
                                <button
                                    key={day}
                                    type="button"
                                    className={`advent-door ${selectedDay === day ? 'selected' : ''} ${unlocked ? 'unlocked' : 'locked'}`}
                                    onClick={() => selectDay(day)}
                                    disabled={!unlocked}
                                    aria-label={unlocked ? `Open day ${day}: ${calendarEntry.title}` : `Day ${day}, locked until December ${day}`}
                                    aria-pressed={selectedDay === day}
                                >
                                    <span>{day}</span>
                                    {unlocked && <span className="advent-door-icon" aria-hidden="true">{day === 24 ? '⭐' : '✦'}</span>}
                                </button>
                            );
                        })}
                    </div>

                    <article className={`advent-surprise ${isUnlocked ? '' : 'locked-surprise'}`}>
                        <p className="advent-day-label">DECEMBER {selectedDay}</p>
                        {isUnlocked ? (
                            <>
                                <h3>{entry.title}</h3>
                                {entry.kind === 'memory' && selectedDay === 14 ? (
                                    <div className="advent-memory">
                                        <strong>The Housemaid · November 17 book-club read</strong>
                                        <p>{readBooks.find(book => book.title.toLowerCase().includes('housemaid'))?.discussion_notes?.trim() || entry.message}</p>
                                    </div>
                                ) : entry.kind === 'memory' ? (
                                    memoryBook ? (
                                        <div className="advent-memory">
                                            <strong>{memoryBook.title}</strong>
                                            <p>{memoryBook.discussion_notes}</p>
                                        </div>
                                    ) : (
                                        <p>Our club memories are waiting for a shared discussion note. Until then, tell us about a book you loved this year.</p>
                                    )
                                ) : (
                                    <p>{entry.message}</p>
                                )}

                                {entry.kind === 'game' && (
                                    gameBooks.length > 1 && answerBook ? (
                                        <div className="advent-quiz">
                                            <details className="advent-clue">
                                                <summary>Reveal clue 1</summary>
                                                <p>It is by {answerBook.author}.</p>
                                            </details>
                                            <details className="advent-clue">
                                                <summary>Reveal clue 2</summary>
                                                <p>It has {answerBook.pages} pages.</p>
                                            </details>
                                            <details className="advent-clue">
                                                <summary>Reveal clue 3</summary>
                                                <p>Its genre is {answerBook.genre}.</p>
                                            </details>
                                            <label className="advent-select-label" htmlFor={`book-guess-${selectedDay}`}>Your guess</label>
                                            <select
                                                id={`book-guess-${selectedDay}`}
                                                value={selectedGuess ?? ''}
                                                onChange={event => {
                                                    setSelectedGuess(event.target.value ? Number(event.target.value) : null);
                                                    setGuessSubmitted(false);
                                                }}
                                            >
                                                <option value="">Choose a book...</option>
                                                {gameBooks.map(book => <option key={book.id} value={book.id}>{book.title}</option>)}
                                            </select>
                                            <button className="advent-action" type="button" onClick={handleGuess} disabled={selectedGuess === null}>
                                                Check my guess
                                            </button>
                                            {guessSubmitted && (
                                                <p className={`advent-guess-result ${selectedGuess === answerBook.id ? 'correct' : 'incorrect'}`} role="status">
                                                    {selectedGuess === answerBook.id ? `You got it! It was ${answerBook.title}. 🎉` : `Not quite! The answer was ${answerBook.title}.`}
                                                </p>
                                            )}
                                        </div>
                                    ) : (
                                        <p className="advent-note">Add at least two books to the Already Read shelf to unlock this club quiz.</p>
                                    )
                                )}

                                {(entry.kind === 'choice' || entry.kind === 'response') && (
                                    <div className="advent-response-form">
                                        {entry.kind === 'choice' ? (
                                            <div className="advent-choice-options">
                                                {entry.options.map(option => (
                                                    <button
                                                        key={option}
                                                        type="button"
                                                        className={draft === option ? 'chosen' : ''}
                                                        onClick={() => setDrafts(current => ({ ...current, [selectedDay]: option }))}
                                                    >
                                                        {option}
                                                    </button>
                                                ))}
                                            </div>
                                        ) : (
                                            <textarea
                                                value={draft}
                                                maxLength={500}
                                                onChange={event => setDrafts(current => ({ ...current, [selectedDay]: event.target.value }))}
                                                placeholder={entry.placeholder}
                                                rows={3}
                                            />
                                        )}
                                        <div className="advent-response-submit">
                                            <span>{entry.kind === 'response' ? `${draft.length}/500` : 'Your answer is shared with the club.'}</span>
                                            <button
                                                className="advent-action"
                                                type="button"
                                                onClick={() => void submitResponse()}
                                                disabled={responseSaving || !draft.trim()}
                                            >
                                                {responseSaving ? 'Sharing...' : currentResponse ? 'Update answer' : 'Share answer'}
                                            </button>
                                        </div>
                                        {responseError && <p className="advent-form-error" role="alert">{responseError}</p>}
                                        {responseMessage && <p className="advent-form-success" role="status">{responseMessage}</p>}
                                        <div className="advent-shared-responses">
                                            <div className="advent-shared-responses-heading">
                                                <h4>Club answers <span>{dayResponses.length}</span></h4>
                                                <button type="button" onClick={() => void refreshResponses()} disabled={responsesLoading}>
                                                    {responsesLoading ? 'Loading...' : '↻ Refresh'}
                                                </button>
                                            </div>
                                            {responsesError && <p className="advent-form-error" role="alert">{responsesError}</p>}
                                            {responsesLoading ? <p>Loading everyone’s answers...</p> : dayResponses.length ? (
                                                dayResponses.map(response => (
                                                    <div className="advent-shared-response" key={response.id}>
                                                        <strong>{response.display_name}</strong>
                                                        <p>{response.response}</p>
                                                    </div>
                                                ))
                                            ) : currentResponse && !previewMode ? (
                                                <p>Your answer is saved. Everyone’s answers will be revealed tomorrow.</p>
                                            ) : (
                                                <p>Be the first to share an answer!</p>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {entry.kind === 'badge' && (
                                    <div className="advent-moods">
                                        <div className="advent-mood-options">
                                            {MOODS.map(mood => (
                                                <button
                                                    key={mood}
                                                    type="button"
                                                    className={readingMood === mood ? 'chosen' : ''}
                                                    onClick={() => void selectMood(mood)}
                                                    disabled={badgeSaving}
                                                >
                                                    {moodIcon(mood)} {mood}
                                                </button>
                                            ))}
                                            {readingMood && (
                                                <button
                                                    type="button"
                                                    className="advent-clear-mood"
                                                    onClick={() => void selectMood(null)}
                                                    disabled={badgeSaving}
                                                >
                                                    Remove badge
                                                </button>
                                            )}
                                        </div>
                                        {readingMood && (
                                            <div className="reading-mood-badge" role="status">
                                                <span>📚</span>
                                                <div>
                                                    <strong>{readingMood} Christmas Reader</strong>
                                                    <small>Book Club · {year}</small>
                                                </div>
                                                <span>⭐</span>
                                            </div>
                                        )}
                                        {badgeSaving && <p className="advent-form-success">Saving your profile badge...</p>}
                                        {badgeError && <p className="advent-form-error" role="alert">{badgeError}</p>}
                                        {previewMode && <p className="advent-note">Preview only: changes will not be saved to your profile.</p>}
                                    </div>
                                )}
                            </>
                        ) : (
                            <div className="advent-locked-message">
                                <span aria-hidden="true">🔒</span>
                                <h3>This surprise is still wrapped!</h3>
                                <p>Come back on December {selectedDay} to open this door.</p>
                            </div>
                        )}
                    </article>
                </div>

                <section className="advent-wish-board" aria-labelledby="advent-board-title">
                    <div className="advent-board-heading">
                        <div>
                            <p className="advent-eyebrow">From all of us</p>
                            <h3 id="advent-board-title">The Club Board</h3>
                        </div>
                        <span>🎁 Wishes · 💬 Messages · 📚 Reading thoughts</span>
                    </div>
                    {responsesError && <p className="advent-form-error" role="alert">{responsesError}</p>}
                    {responsesLoading ? <p>Gathering the club’s notes...</p> : boardResponses.length ? (
                        <div className="advent-board-list">
                            {boardResponses.map(response => (
                                <article className="advent-board-card" key={response.id}>
                                    <span>December {response.day} · {ADVENT_ENTRIES[response.day - 1].title}</span>
                                    <p>{response.response}</p>
                                    <strong>{response.display_name}</strong>
                                </article>
                            ))}
                        </div>
                    ) : (
                        <p className="advent-board-empty">
                            {previewMode
                                ? 'Preview a response door to try adding a note to this board. Preview answers are not saved.'
                                : unlockedDay > 0 && responses.some(response => response.day === unlockedDay)
                                    ? 'Today’s wishes and answers will appear here tomorrow.'
                                    : 'Shared answers, wishes, and Christmas notes will appear here.'}
                        </p>
                    )}
                </section>

                <footer className="advent-footer">
                    <span>Every door stays open once its day arrives.</span>
                    <button className="advent-action secondary" type="button" onClick={onClose}>Back to the book club</button>
                </footer>
            </section>
        </div>
    );
};

export default AdventCalendar;
