import { initTabs } from './components/Tabs.js';
import { initFilters, populateGenreFilter } from './components/Filters.js';
import { renderBooks } from './components/BookList.js';
import { renderPollTemplates, initPollCopyButtons } from './components/Polls.js';
import { renderTravelingBook } from './components/TravelingBook.js';

function initApp() {
    populateGenreFilter();
    renderBooks();
    renderPollTemplates();
    renderTravelingBook();
    initTabs();
    initFilters();
    initPollCopyButtons();
}

document.addEventListener('DOMContentLoaded', initApp);