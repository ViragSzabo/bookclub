export interface Book {
    id: number;
    title: string;
    author: string;
    pages: number;
    genre: string;
    suggester?: string;
    rating?: number | null;
    amazonLink?: string;
}

export interface TravelingEntry {
    name: string;
    date: string;
    current: boolean;
}

export interface TravelingBook {
    title: string;
    author: string;
    rules: string;
    history: TravelingEntry[];
}
