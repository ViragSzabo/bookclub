import { initTabs } from './components/Tabs.js';
import { initFilters, populateGenreFilter } from './components/Filters.js';
import { renderBooks } from './components/BookList.js';
import { renderPollTemplates, initPollCopyButtons } from './components/Polls.js';

function initApp() {
    populateGenreFilter();
    renderBooks();
    renderPollTemplates();
    initTabs();
    initFilters();
    initPollCopyButtons();
}

document.addEventListener('DOMContentLoaded', initApp);