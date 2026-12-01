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

type AdventExtras = {
    song?: {
        title: string;
        artist: string;
        youtubeUrl: string;
    };
    audiobook?: {
        label: string;
        youtubeUrl: string;
        duration?: string;
    };
};

type AdventEntry = AdventExtras & (
    | { kind: 'prompt'; title: string; message: string }
    | { kind: 'recommendation'; title: string; message: string }
    | { kind: 'game'; title: string; message: string }
    | { kind: 'choice'; title: string; message: string; options: string[] }
    | { kind: 'response'; title: string; message: string; placeholder: string }
    | { kind: 'badge'; title: string; message: string }
);

const ADVENT_ENTRIES: AdventEntry[] = [
    {
        kind: 'recommendation',
        title: 'A Christmas classic',
        message: 'Brew a steaming mug of cinnamon or black tea and start the season with A Christmas Carol by Charles Dickens—a timeless tale of generosity, second chances, and the warmth of winter.',
        song: {
            title: 'The Christmas Song (Merry Christmas to You)',
            artist: 'Nat King Cole',
            youtubeUrl: 'https://www.youtube.com/results?search_query=Nat+King+Cole+The+Christmas+Song'
        },
        audiobook: {
            label: 'Listen to the audiobook on YouTube',
            duration: '~3 hrs · great 1 stave at a time',
            youtubeUrl: 'https://www.youtube.com/results?search_query=A+Christmas+Carol+Charles+Dickens+full+audiobook'
        }
    },
    {
        kind: 'prompt',
        title: 'A little reading ritual',
        message: 'Make your favorite warm drink—a foamy cappuccino, hot chocolate, or fresh lemon-ginger tea—put on today’s peaceful track, and enjoy ten unhurried minutes with your book.',
        song: {
            title: 'Have Yourself a Merry Little Christmas',
            artist: 'Frank Sinatra',
            youtubeUrl: 'https://www.youtube.com/results?search_query=Frank+Sinatra+Have+Yourself+a+Merry+Little+Christmas'
        }
    },
    {
        kind: 'prompt',
        title: 'A bookish gift',
        message: 'Think of a book that brought you joy or comfort this year. If you could wrap a copy and gift it to a fellow club member, which book would it be and why?',
        song: {
            title: 'It’s Beginning to Look a Lot Like Christmas',
            artist: 'Michael Bublé',
            youtubeUrl: 'https://www.youtube.com/results?search_query=Michael+Buble+Its+Beginning+to+Look+a+Lot+Like+Christmas'
        }
    },
    {
        kind: 'recommendation',
        title: 'A cozy Christmas Eve tale',
        message: 'Settle in with a pot of herbal tea and enjoy The Tailor of Gloucester by Beatrix Potter—a heartwarming winter story set in a snowy workshop where tiny helpful mice work through the night to finish a magical coat.',
        song: {
            title: 'O Tannenbaum',
            artist: 'Vince Guaraldi Trio',
            youtubeUrl: 'https://www.youtube.com/results?search_query=Vince+Guaraldi+Trio+O+Tannenbaum'
        },
        audiobook: {
            label: 'Listen to the audiobook on YouTube',
            duration: '~25 min',
            youtubeUrl: 'https://www.youtube.com/results?search_query=The+Tailor+of+Gloucester+Beatrix+Potter+audiobook'
        }
    },
    {
        kind: 'game',
        title: 'Three-clue book quiz',
        message: 'Put the kettle on for a lighthearted club guessing game—can you guess which book from our Already Read shelf these three clues describe?',
        song: {
            title: 'Let It Snow! Let It Snow! Let It Snow!',
            artist: 'Dean Martin',
            youtubeUrl: 'https://www.youtube.com/results?search_query=Dean+Martin+Let+It+Snow'
        }
    },
    {
        kind: 'choice',
        title: 'Yes, no, or maybe?',
        message: 'Would you be up for joining a cozy book-club reading night (with tea, blankets, and zero pressure) during the holidays?',
        options: ['Yes!', 'No, thank you', 'Maybe'],
        song: {
            title: 'Winter Wonderland',
            artist: 'Tony Bennett',
            youtubeUrl: 'https://www.youtube.com/results?search_query=Tony+Bennett+Winter+Wonderland'
        }
    },
    {
        kind: 'prompt',
        title: 'A peaceful winter setting',
        message: 'Find a scene or passage in your current book that feels calm, cozy, or full of winter magic. What small details bring that peaceful atmosphere to life?',
        song: {
            title: 'Snowfall',
            artist: 'Ingrid Michaelson',
            youtubeUrl: 'https://www.youtube.com/results?search_query=Ingrid+Michaelson+Snowfall'
        }
    },
    {
        kind: 'prompt',
        title: 'Read by twinkle light',
        message: 'Dim the bright overhead lights, switch on a string of fairy lights or light a favorite candle, and read a few peaceful pages in your coziest corner.',
        song: {
            title: 'Silent Night',
            artist: 'Norah Jones',
            youtubeUrl: 'https://www.youtube.com/results?search_query=Norah+Jones+Silent+Night'
        }
    },
    {
        kind: 'recommendation',
        title: 'A warm countryside Christmas',
        message: 'Warm your hands around a mug of spiced tea and enjoy Old Christmas by Washington Irving—a joyful, nostalgic journey into crackling hearths, carolers, and timeless holiday hospitality.',
        song: {
            title: 'Sleigh Ride',
            artist: 'Ella Fitzgerald',
            youtubeUrl: 'https://www.youtube.com/results?search_query=Ella+Fitzgerald+Sleigh+Ride'
        },
        audiobook: {
            label: 'Listen to the audiobook on YouTube',
            duration: '~15 min per chapter',
            youtubeUrl: 'https://www.youtube.com/results?search_query=Old+Christmas+Washington+Irving+audiobook'
        }
    },
    {
        kind: 'recommendation',
        title: 'A magical winter tale',
        message: 'Curl up with a warm drink and enjoy The Nutcracker and the Mouse King by E. T. A. Hoffmann—the enchanting Christmas Eve classic of sparkling snow kingdoms and toy-box wonder that inspired the ballet.',
        song: {
            title: 'Dance of the Sugar Plum Fairy',
            artist: 'Pyotr Ilyich Tchaikovsky',
            youtubeUrl: 'https://www.youtube.com/results?search_query=Tchaikovsky+Dance+of+the+Sugar+Plum+Fairy'
        },
        audiobook: {
            label: 'Listen to the audiobook on YouTube',
            duration: '~2 hrs · cozy in chapters',
            youtubeUrl: 'https://www.youtube.com/results?search_query=The+Nutcracker+and+the+Mouse+King+Hoffmann+audiobook'
        }
    },
    {
        kind: 'prompt',
        title: 'Reading soundtrack',
        message: 'If your current read had a peaceful winter soundtrack, what would be playing? Soft piano, gentle acoustic guitar, or warm strings? Cue up a matching track and read a chapter to it.',
        song: {
            title: 'Christmas Time Is Here (Instrumental)',
            artist: 'Vince Guaraldi Trio',
            youtubeUrl: 'https://www.youtube.com/results?search_query=Vince+Guaraldi+Trio+Christmas+Time+Is+Here+Instrumental'
        }
    },
    {
        kind: 'game',
        title: 'Three-clue book quiz',
        message: 'Round two of our cozy shelf mystery! Pour a fresh cup of tea and see if you can name the book before opening the third clue.',
        song: {
            title: 'White Christmas',
            artist: 'Bing Crosby',
            youtubeUrl: 'https://www.youtube.com/results?search_query=Bing+Crosby+White+Christmas'
        }
    },
    {
        kind: 'recommendation',
        title: 'A little act of kindness',
        message: 'Pour a cup of Earl Grey or spiced chai and enjoy The Gift of the Magi by O. Henry—a short, tender Christmas story about love, gratitude, and giving from the heart.',
        song: {
            title: 'It Came Upon the Midnight Clear',
            artist: 'Josh Groban',
            youtubeUrl: 'https://www.youtube.com/results?search_query=Josh+Groban+It+Came+Upon+the+Midnight+Clear'
        },
        audiobook: {
            label: 'Listen to the audiobook on YouTube',
            duration: '~15 min',
            youtubeUrl: 'https://www.youtube.com/results?search_query=The+Gift+of+the+Magi+O+Henry+audiobook'
        }
    },
    {
        kind: 'response',
        title: 'Your dream reading corner',
        message: 'Describe your ultimate cozy winter reading setup! What warm drink is in your mug, what blanket or lighting is around you, and what kind of story are you opening?',
        placeholder: 'Describe your dream cozy reading spot...',
        song: {
            title: 'Walking in the Air',
            artist: 'Celtic Woman',
            youtubeUrl: 'https://www.youtube.com/results?search_query=Celtic+Woman+Walking+in+the+Air'
        }
    },
    {
        kind: 'response',
        title: 'Cover detective',
        message: 'What warm feeling or promise did the cover of your current book give you before page one—and has the story matched that mood so far?',
        placeholder: 'Share your thoughts with the book club...',
        song: {
            title: 'Winter Song',
            artist: 'Sara Bareilles & Ingrid Michaelson',
            youtubeUrl: 'https://www.youtube.com/results?search_query=Sara+Bareilles+Ingrid+Michaelson+Winter+Song'
        }
    },
    {
        kind: 'recommendation',
        title: 'A cozy fireside fairy tale',
        message: 'Steep a pot of chamomile or peppermint tea and revisit The Elves and the Shoemaker by the Brothers Grimm—a heartwarming midnight winter tale about quiet kindness and joyful surprises.',
        song: {
            title: 'Deck the Halls',
            artist: 'Nat King Cole',
            youtubeUrl: 'https://www.youtube.com/results?search_query=Nat+King+Cole+Deck+the+Halls'
        },
        audiobook: {
            label: 'Listen to the audiobook on YouTube',
            duration: '~10 min',
            youtubeUrl: 'https://www.youtube.com/results?search_query=The+Elves+and+the+Shoemaker+audiobook'
        }
    },
    {
        kind: 'prompt',
        title: 'A tiny reading goal',
        message: 'Pick an easy, gentle goal today—just ten pages or one calm chapter with a hot drink. No rushing, just peaceful enjoyment.',
        song: {
            title: 'Cozy Little Christmas',
            artist: 'Katy Perry',
            youtubeUrl: 'https://www.youtube.com/results?search_query=Katy+Perry+Cozy+Little+Christmas'
        }
    },
    {
        kind: 'recommendation',
        title: 'Christmas every day',
        message: 'Make a mug of hot chocolate and enjoy Christmas Every Day by William Dean Howells—a lighthearted, cheerful story about a little girl who wishes for the joy of Christmas 365 days a year.',
        song: {
            title: 'Rockin’ Around the Christmas Tree',
            artist: 'Brenda Lee',
            youtubeUrl: 'https://www.youtube.com/results?search_query=Brenda+Lee+Rockin+Around+the+Christmas+Tree'
        },
        audiobook: {
            label: 'Listen to the audiobook on YouTube',
            duration: '~20 min',
            youtubeUrl: 'https://www.youtube.com/results?search_query=Christmas+Every+Day+William+Dean+Howells+audiobook'
        }
    },
    {
        kind: 'response',
        title: 'A word worth sharing',
        message: 'What is a lovely word, comforting phrase, or uplifting sentence you came across in a book recently? Share a little literary sunshine with the club.',
        placeholder: 'Write a word or short line and tell us why it made you smile...',
        song: {
            title: 'Silver Bells',
            artist: 'Stevie Wonder',
            youtubeUrl: 'https://www.youtube.com/results?search_query=Stevie+Wonder+Silver+Bells'
        }
    },
    {
        kind: 'response',
        title: 'The Wish Tunnel',
        message: 'Start up today’s song, take a deep breath, and send a positive wish into the tunnel for our book club. We’ll gather everyone’s wishes to inspire a wonderful year of reading ahead!',
        placeholder: 'My wish for our book club next year is...',
        song: {
            title: 'Auld Lang Syne',
            artist: 'James Taylor',
            youtubeUrl: 'https://www.youtube.com/results?search_query=James+Taylor+Auld+Lang+Syne'
        }
    },
    {
        kind: 'recommendation',
        title: 'A Christmas Sherlock mystery',
        message: 'Pour a warm cup of English Breakfast tea and enjoy The Adventure of the Blue Carbuncle by Arthur Conan Doyle—a clever holiday puzzle set on snowy London streets that ends with an act of Christmas goodwill.',
        song: {
            title: 'God Rest Ye Merry Gentlemen',
            artist: 'Pentatonix',
            youtubeUrl: 'https://www.youtube.com/results?search_query=Pentatonix+God+Rest+Ye+Merry+Gentlemen'
        },
        audiobook: {
            label: 'Listen to the audiobook on YouTube',
            duration: '~45 min',
            youtubeUrl: 'https://www.youtube.com/results?search_query=The+Adventure+of+the+Blue+Carbuncle+Sherlock+Holmes+audiobook'
        }
    },
    {
        kind: 'recommendation',
        title: 'Letters from the North Pole',
        message: 'In the mood for pure Christmas wonder? Pick up Letters from Father Christmas by J. R. R. Tolkien—a delightful collection of illustrated letters he wrote to his children each December, full of gentle humor and snowy magic.',
        song: {
            title: 'Carol of the Bells',
            artist: 'Lindsey Stirling',
            youtubeUrl: 'https://www.youtube.com/results?search_query=Lindsey+Stirling+Carol+of+the+Bells'
        },
        audiobook: {
            label: 'Listen to the audiobook on YouTube',
            youtubeUrl: 'https://www.youtube.com/results?search_query=Letters+from+Father+Christmas+JRR+Tolkien+audiobook'
        }
    },
    {
        kind: 'response',
        title: 'A note for the book club',
        message: 'Leave a warm, cheerful holiday message for your fellow readers. Tomorrow everyone’s notes will shine together on the Club Board!',
        placeholder: 'Write a warm Christmas message for the club...',
        song: {
            title: 'All I Want for Christmas Is You',
            artist: 'Mariah Carey',
            youtubeUrl: 'https://www.youtube.com/results?search_query=Mariah+Carey+All+I+Want+for+Christmas+Is+You'
        }
    },
    {
        kind: 'badge',
        title: 'Your Christmas reading mood',
        message: 'Happy Christmas Eve! Pour one last festive mug and choose the peaceful reading mood you want to carry into the holidays. Your badge will appear on your profile!',
        song: {
            title: 'Driving Home for Christmas',
            artist: 'Chris Rea',
            youtubeUrl: 'https://www.youtube.com/results?search_query=Chris+Rea+Driving+Home+for+Christmas'
        }
    }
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
    const [moodOverride, setMoodOverride] = useState<ReadingMood | null | undefined>(undefined);
    const readingMood = moodOverride !== undefined ? moodOverride : (userProfile?.christmas_reading_mood ?? null);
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
    const gameBooks = readBooks.length > 1 ? [...readBooks].sort((a, b) => a.id - b.id) : [];
    const quizMultiplier = selectedDay === 12 ? 11 : 7;
    const answerBook = gameBooks.length ? gameBooks[(selectedDay * quizMultiplier) % gameBooks.length] : undefined;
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
        setResponseError(null);
        setResponseMessage(null);
    };

    const selectMood = async (mood: ReadingMood | null) => {
        if (mood && !userProfile?.christmas_reading_mood &&
            (now.getMonth() !== 11 || now.getDate() < 24 || selectedDay !== 24)) {
            setBadgeError('Your Christmas reading mood badge unlocks on December 24.');
            return;
        }
        setMoodOverride(mood);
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
            setMoodOverride(undefined);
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
                                <p>{entry.message}</p>

                                {(entry.song || entry.audiobook) && (
                                    <div className="advent-media-links">
                                        {entry.song && (
                                            <a
                                                href={entry.song.youtubeUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="advent-media-link"
                                            >
                                                <span aria-hidden="true">🎵</span>
                                                <span>
                                                    Listen to today&apos;s song on YouTube: <strong>{entry.song.title}</strong> — {entry.song.artist}
                                                </span>
                                            </a>
                                        )}
                                        {entry.audiobook && (
                                            <a
                                                href={entry.audiobook.youtubeUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="advent-media-link secondary"
                                            >
                                                <span aria-hidden="true">🎧</span>
                                                <span>
                                                    {entry.audiobook.label}{entry.audiobook.duration ? ` (${entry.audiobook.duration})` : ''}
                                                </span>
                                            </a>
                                        )}
                                    </div>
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
                                                <p>{answerBook.pages ? `It has ${answerBook.pages} pages.` : 'Check our Already Read shelf for its page count!'}</p>
                                            </details>
                                            <details className="advent-clue">
                                                <summary>Reveal clue 3</summary>
                                                <p>{answerBook.genre ? `Its genre is ${answerBook.genre}.` : 'Check our Already Read shelf for its genre!'}</p>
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