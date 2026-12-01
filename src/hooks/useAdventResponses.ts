import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export interface AdventResponse {
    id: string;
    user_id: string;
    year: number;
    day: number;
    response: string;
    created_at: string;
    display_name: string;
}

const RESPONSE_DAYS = [6, 15, 19, 20, 23];

async function fetchAdventResponses(year: number): Promise<{ responses?: AdventResponse[]; error?: string }> {
    const { data, error: responseError } = await supabase
        .from('advent_responses')
        .select('id,user_id,year,day,response,created_at')
        .eq('year', year)
        .in('day', RESPONSE_DAYS)
        .order('created_at', { ascending: false });

    if (responseError) {
        return { error: `Could not load club responses. Please apply the Advent migration in Supabase. (${responseError.message})` };
    }

    const rows = data ?? [];
    const userIds = [...new Set(rows.map(row => row.user_id))];
    const { data: profiles, error: profilesError } = userIds.length
        ? await supabase.from('profiles').select('id,display_name').in('id', userIds)
        : { data: [], error: null };

    if (profilesError) {
        return { error: `Could not load member names for Advent responses. (${profilesError.message})` };
    }

    const names = new Map((profiles ?? []).map(profile => [profile.id, profile.display_name || 'Book Club Member']));
    return {
        responses: rows.map(row => ({
            ...row,
            display_name: names.get(row.user_id) ?? 'Book Club Member'
        }))
    };
}

export function useAdventResponses(year: number, enabled = true) {
    const [responses, setResponses] = useState<AdventResponse[]>([]);
    const [loading, setLoading] = useState(enabled);
    const [error, setError] = useState<string | null>(null);

    const refresh = useCallback(async () => {
        if (!enabled) return;
        setLoading(true);
        setError(null);
        const result = await fetchAdventResponses(year);
        if (result.error) {
            setError(result.error);
        } else {
            setResponses(result.responses ?? []);
        }
        setLoading(false);
    }, [enabled, year]);

    useEffect(() => {
        if (!enabled) return;
        let cancelled = false;
        const load = async () => {
            const result = await fetchAdventResponses(year);
            if (cancelled) return;
            if (result.error) {
                setError(result.error);
            } else {
                setResponses(result.responses ?? []);
            }
            setLoading(false);
        };
        void load();
        return () => { cancelled = true; };
    }, [enabled, year]);

    return { responses, setResponses, loading, error, refresh };
}
