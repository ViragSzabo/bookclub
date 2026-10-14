import React, { useEffect, useState } from 'react';
import type { Book } from '../types';

interface Props {
    book: Book | undefined;
}

const storageKey = (id: number) => `recap_seen_${id}`;

// One-time pop-up recapping the last discussed book. Shown once per book per browser.
const LastBookRecap: React.FC<Props> = ({ book }) => {
    const [open, setOpen] = useState(false);

    useEffect(() => {
        if (book?.discussion_notes && !localStorage.getItem(storageKey(book.id))) {
            const t = setTimeout(() => setOpen(true), 600);
            return () => clearTimeout(t);
        }
    }, [book]);

    if (!open || !book) return null;

    const close = () => {
        localStorage.setItem(storageKey(book.id), '1');
        setOpen(false);
    };

    const rating = Number(book.rating ?? 0);
    const fullStars = Math.round(rating);

    return (
        <div className="recap-overlay" onClick={close} role="dialog" aria-modal="true" aria-labelledby="recap-title">
            <div className="recap-modal" onClick={e => e.stopPropagation()}>
                <button className="recap-close" onClick={close} aria-label="Close recap">✕</button>
                <span className="recap-label">📚 Last time at Book Club</span>
                <h2 id="recap-title" className="recap-title">{book.title}</h2>
                <div className="recap-author">by {book.author}</div>

                <div className="recap-rating">
                    <span className="recap-stars" aria-hidden="true">
                        {'★'.repeat(fullStars)}<span className="recap-stars-empty">{'★'.repeat(5 - fullStars)}</span>
                    </span>
                    <span className="recap-score">{rating.toFixed(2)} / 5</span>
                </div>

                <div className="recap-notes">
                    {book.discussion_notes!.split('\n').filter(Boolean).map((p, i) => <p key={i}>{p}</p>)}
                </div>

                <button className="recap-cta" onClick={close}>Got it, see you next session! 👋</button>
            </div>
        </div>
    );
};

export default LastBookRecap;
