import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import type { Book } from '../../types';

interface Props {
    backlogBooks: Book[];
}

const BookOfTheMonth: React.FC<Props> = ({ backlogBooks }) => {
    const [winnerTitle, setWinnerTitle] = useState<string | null>(null);

    useEffect(() => {
        const fetchWinner = async () => {
            const { data } = await supabase
                .from('polls')
                .select('winning_genre')
                .eq('stage', 2)
                .eq('status', 'CLOSED')
                .order('created_at', { ascending: false })
                .limit(1)
                .maybeSingle();
            setWinnerTitle(data?.winning_genre ?? null);
        };
        fetchWinner();

        const channel = supabase.channel('book_of_the_month')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'polls' }, fetchWinner)
            .subscribe();
        return () => { supabase.removeChannel(channel); };
    }, []);

    const book = winnerTitle ? backlogBooks.find(b => b.title === winnerTitle) : undefined;
    if (!book) return null;

    return (
        <section className="botm-card" aria-label="Book of the month">
            <div className="botm-glow" aria-hidden="true" />
            <div className="botm-cover" aria-hidden="true">
                <span>📖</span>
            </div>
            <div className="botm-body">
                <span className="botm-label">✨ Book of the Month</span>
                <h2 className="botm-title">{book.title}</h2>
                <div className="botm-author">by {book.author}</div>
                <div className="botm-tags">
                    <span className="tag tag-genre">{book.genre}</span>
                    <span className="tag tag-pages">{book.pages} pages</span>
                    {book.suggester && <span className="tag tag-suggester">Suggested: {book.suggester}</span>}
                </div>
            </div>
        </section>
    );
};

export default BookOfTheMonth;