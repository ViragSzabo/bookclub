export interface Book {
    id: number;
    title: string;
    author: string;
    pages: number;
    genre: string;
    suggester?: string;
    rating?: number | null;
    status: 'READ' | 'BACKLOG';
    discussion_notes?: string | null;
    read_at?: string | null;
    description?: string | null;
    submitted_by?: string | null;
}

export interface TravelingEntry {
    name: string;
    date: string;
    current: boolean;
}

export interface UserProfile {
    id: string;
    role: 'ADMIN' | 'USER';
    display_name: string | null;
    avatar_url: string | null;
    favourite_genres?: string[] | null;
    christmas_reading_mood?: 'Cozy' | 'Curious' | 'Magical' | 'Festive' | null;
}

export interface Favourite {
    id: number;
    user_id: string;
    book_id: number;
    profiles: UserProfile | null;
}

export interface Poll {
    id: number;
    stage: 1 | 2;
    status: 'OPEN' | 'CLOSED';
    winning_genre: string | null;
}

export interface Vote {
    id: number;
    poll_id: number;
    user_id: string;
    option_name: string;
}
