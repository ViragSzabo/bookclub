import type { TravelingBook } from '../types';

export const TRAVELING_BOOK: TravelingBook = {
    title: "The Apple Pie Ice Cream Parlor",
    author: "Laurie Gilmore",
    rules: "This is our club's physical traveling book! If you have it, read it and pass it to the next reader! 🥧🍦",
    history: [
        { name: "Virág", date: "Started Journey", current: false },
        { name: "Sjoukje", date: "Participated in reading", current: false },
        { name: "Ioana", date: "Currently Reading", current: true },
        { name: "TBA", date: "TBA", current: false }
    ]
};