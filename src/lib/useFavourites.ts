import { useCallback, useEffect, useState } from 'react';
import { supabase } from './supabase';
import type { Favourite } from '../types';

export const MAX_FAVOURITES = 3;

// Loads all members' favourites (with profile info) and keeps them live via Realtime.
export function useFavourites(userId: string | undefined) {
    const [favourites, setFavourites] = useState<Favourite[]>([]);
    const [busyBookId, setBusyBookId] = useState<number | null>(null);

    const fetchAll = useCallback(async () => {
        const { data, error } = await supabase
            .from('favourites')
            .select('id, user_id, book_id, profiles(id, display_name, avatar_url, role)');
        if (!error && data) setFavourites(data as unknown as Favourite[]);
    }, []);

    useEffect(() => {
        if (!userId) return;
        fetchAll();
        const channel = supabase.channel('realtime_favourites')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'favourites' }, fetchAll)
            .subscribe();
        return () => { supabase.removeChannel(channel); };
    }, [userId, fetchAll]);

    const myFavouriteIds = favourites.filter(f => f.user_id === userId).map(f => f.book_id);

    // Returns an error message, or null on success
    const toggleFavourite = async (bookId: number): Promise<string | null> => {
        if (!userId || busyBookId !== null) return null;
        const existing = favourites.find(f => f.user_id === userId && f.book_id === bookId);

        if (!existing && myFavouriteIds.length >= MAX_FAVOURITES) {
            return `You can pick up to ${MAX_FAVOURITES} favourites. Remove one first 💔`;
        }

        setBusyBookId(bookId);
        try {
            if (existing) {
                const { error } = await supabase.from('favourites').delete().eq('id', existing.id);
                if (error) return error.message;
                setFavourites(prev => prev.filter(f => f.id !== existing.id));
            } else {
                const { data, error } = await supabase
                    .from('favourites')
                    .insert({ user_id: userId, book_id: bookId })
                    .select('id, user_id, book_id, profiles(id, display_name, avatar_url, role)')
                    .single();
                if (error) return error.message;
                if (data) setFavourites(prev => prev.some(f => f.id === data.id) ? prev : [...prev, data as unknown as Favourite]);
            }
            return null;
        } finally {
            setBusyBookId(null);
        }
    };

    return { favourites, myFavouriteIds, toggleFavourite, busyBookId };
}
