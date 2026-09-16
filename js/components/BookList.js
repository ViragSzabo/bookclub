import { AppState } from '../state.js';
import { createBookCard } from './BookCard.js';
import { READ_BOOKS } from '../../data/read_books.js';
import { BACKLOG_BOOKS } from '../../data/backlog_books.js';

export function renderBooks() {
    const sourceList = AppState.currentTab === 'read' ? READ_BOOKS : BACKLOG_BOOKS;

    const filtered = sourceList.filter(book => {
        const query = AppState.searchQuery;
        const matchesQuery =
            book.title.toLowerCase().includes(query) ||
            book.author.toLowerCase().includes(query) ||
            (book.suggester && book.suggester.toLowerCase().includes(query));

        const matchesGenre = (AppState.genreFilter === 'ALL') || (book.genre === AppState.genreFilter);

        let matchesPage = true;
        if (AppState.pageFilter === 'SHORT') matchesPage = book.pages < 200;
        else if (AppState.pageFilter === 'SWEET') matchesPage = book.pages >= 200 && book.pages <= 400;
        else if (AppState.pageFilter === 'LONG') matchesPage = book.pages > 400;

        return matchesQuery && matchesGenre && matchesPage;
    });

    const container = document.getElementById('books-container');
    if (!container) return;

    if (filtered.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div style="font-size: 3rem; margin-bottom: 1rem;">📭</div>
                <h3 style="color: var(--text-primary); margin-bottom: 0.5rem;">No books found</h3>
                <p>Try adjusting your filters or search query.</p>
            </div>`;
        return;
    }

    container.innerHTML = filtered.map((b, index) => createBookCard(b, index)).join('');
}