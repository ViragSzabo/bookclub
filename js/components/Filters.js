import { AppState } from '../state.js';
import { renderBooks } from './BookList.js';
import { READ_BOOKS } from '../../data/read_books.js';
import { BACKLOG_BOOKS } from '../../data/backlog_books.js';

export function populateGenreFilter() {
    const select = document.getElementById('genre-filter');
    if (!select) return;

    select.innerHTML = '<option value="ALL">All Genres</option>';
    const currentList = AppState.currentTab === 'read' ? READ_BOOKS : BACKLOG_BOOKS;
    const genres = Array.from(new Set(currentList.map(b => b.genre))).sort();

    genres.forEach(g => {
        const opt = document.createElement('option');
        opt.value = g;
        opt.textContent = g;
        if (AppState.genreFilter === g) opt.selected = true;
        select.appendChild(opt);
    });

    // Ensure state matches the current dropdown value
    if (select.value !== AppState.genreFilter) {
        AppState.genreFilter = select.value;
    }
}

export function initFilters() {
    const searchInput = document.getElementById('search-input');
    const genreFilter = document.getElementById('genre-filter');
    const pageFilter = document.getElementById('page-filter');

    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            AppState.searchQuery = e.target.value.toLowerCase();
            renderBooks();
        });
    }

    if (genreFilter) {
        genreFilter.addEventListener('change', (e) => {
            AppState.genreFilter = e.target.value;
            renderBooks();
        });
    }

    if (pageFilter) {
        pageFilter.addEventListener('change', (e) => {
            AppState.pageFilter = e.target.value;
            renderBooks();
        });
    }
}