import { AppState } from '../state.js';
import { renderBooks } from './BookList.js';
import { populateGenreFilter } from './Filters.js';

export function initTabs() {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const tab = e.currentTarget.getAttribute('data-tab');
            if (!tab) return;

            AppState.currentTab = tab;

            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            e.currentTarget.classList.add('active');

            const toolbar = document.getElementById('toolbar');
            const booksContainer = document.getElementById('books-container');
            const pollsContainer = document.getElementById('polls-container');
<<<<<<< HEAD
            const travelingContainer = document.getElementById('traveling-container');
=======
>>>>>>> 2d68e13485b802379ec5ac5bc4339d17e6541107

            if (tab === 'polls') {
                toolbar.classList.add('hidden');
                booksContainer.classList.add('hidden');
                pollsContainer.classList.remove('hidden');
<<<<<<< HEAD
                travelingContainer.classList.add('hidden');
            } else if (tab === 'traveling') {
                toolbar.classList.add('hidden');
                booksContainer.classList.add('hidden');
                pollsContainer.classList.add('hidden');
                travelingContainer.classList.remove('hidden');
=======
>>>>>>> 2d68e13485b802379ec5ac5bc4339d17e6541107
            } else {
                toolbar.classList.remove('hidden');
                booksContainer.classList.remove('hidden');
                pollsContainer.classList.add('hidden');
<<<<<<< HEAD
                travelingContainer.classList.add('hidden');
                
=======

>>>>>>> 2d68e13485b802379ec5ac5bc4339d17e6541107
                populateGenreFilter();
                renderBooks();
            }
        });
    });
}