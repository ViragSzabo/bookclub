import { initTabs } from './components/Tabs.js';
import { initFilters, populateGenreFilter } from './components/Filters.js';
import { renderBooks } from './components/BookList.js';
import { renderPollTemplates, initPollCopyButtons } from './components/Polls.js';
<<<<<<< HEAD
import { renderTravelingBook } from './components/TravelingBook.js';
=======
>>>>>>> 2d68e13485b802379ec5ac5bc4339d17e6541107

function initApp() {
    populateGenreFilter();
    renderBooks();
    renderPollTemplates();
<<<<<<< HEAD
    renderTravelingBook();
=======
>>>>>>> 2d68e13485b802379ec5ac5bc4339d17e6541107
    initTabs();
    initFilters();
    initPollCopyButtons();
}

document.addEventListener('DOMContentLoaded', initApp);