import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Session } from '@supabase/supabase-js';
import type { Book, UserProfile } from '../types';

export function useBookClubData() {
    const [session, setSession] = useState<Session | null>(null);
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [authLoading, setAuthLoading] = useState(true);
    const [readBooks, setReadBooks] = useState<Book[]>([]);
    const [backlogBooks, setBacklogBooks] = useState<Book[]>([]);
    const [loading, setLoading] = useState(true);
    const [fetchError, setFetchError] = useState<string | null>(null);
    const [isResettingPassword, setIsResettingPassword] = useState(() =>
        window.location.hash.includes('type=recovery')
    );

    const [allProfiles, setAllProfiles] = useState<UserProfile[]>([]);

    useEffect(() => {
        if (!userProfile?.id) return;

        const fetchProfiles = async () => {
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .neq('id', userProfile.id);

            if (error) {
                console.error('Error fetching profiles:', error);
                return;
            }

            if (data) {
                setAllProfiles(data as UserProfile[]);
            }
        };

        fetchProfiles();
    }, [userProfile?.id]);

    // Auth state listener
    useEffect(() => {
        if (!supabase) return;
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            if (!session) setAuthLoading(false);
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
            if (event === 'PASSWORD_RECOVERY') setIsResettingPassword(true);
            setSession(session);
            if (!session) setAuthLoading(false);
        });

        return () => subscription.unsubscribe();
    }, []);

    // Fetch user profile
    useEffect(() => {
        const fetchProfile = async () => {
            if (!session?.user) return;
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', session.user.id)
                .single();

            if (!error && data) setUserProfile(data as UserProfile);
            setAuthLoading(false);
        };
        fetchProfile();
    }, [session]);

    // Fetch books
    useEffect(() => {
        const fetchBooks = async () => {
            if (!supabase) {
                setLoading(false);
                return;
            }
            try {
                const { data, error } = await supabase.from('books').select('*');
                if (error) {
                    setFetchError(`Supabase Error: ${error.message}`);
                } else if (data) {
                    const byReadOrder = (a: Book, b: Book) =>
                        (a.read_at ?? '').localeCompare(b.read_at ?? '') || a.id - b.id;
                    setReadBooks(data.filter(b => b.status === 'READ').sort(byReadOrder));
                    setBacklogBooks(data.filter(b => b.status === 'BACKLOG').sort((a, b) => a.id - b.id));
                }
            } catch (err: any) {
                setFetchError(`Exception: ${err.message}`);
            } finally {
                setLoading(false);
            }
        };

        if (session) fetchBooks();
    }, [session]);

    const deleteBook = async (bookId: number) => {
        const { data, error } = await supabase
            .from('books')
            .delete()
            .eq('id', bookId)
            .select('id')
            .maybeSingle();

        if (error) {
            throw new Error(`Could not remove book: ${error.message}`);
        }

        if (!data) {
            throw new Error('Book was not removed. You may not have permission to remove it.');
        }

        setReadBooks(prev => prev.filter(b => b.id !== bookId));
        setBacklogBooks(prev => prev.filter(b => b.id !== bookId));
    };

    return {
        session,
        userProfile,
        setUserProfile,
        authLoading,
        isResettingPassword,
        setIsResettingPassword,
        readBooks,
        backlogBooks,
        setBacklogBooks,
        loading,
        fetchError,
        deleteBook,
        allProfiles
    };
}