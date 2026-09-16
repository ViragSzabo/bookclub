import { BACKLOG_BOOKS } from '../../data/backlog_books.js';

export function renderPollTemplates() {
    const genreCounts = {};
    BACKLOG_BOOKS.forEach(b => {
        genreCounts[b.genre] = (genreCounts[b.genre] || 0) + 1;
    });

    const topGenres = Object.entries(genreCounts).sort((a, b) => b[1] - a[1]).slice(0, 8);

    let genreText = `📚 *BOOK CLUB POLL - STAGE 1: GENRE VOTE* 📚\n\nHey everyone! Vote for the genre/vibe you'd like to read for our upcoming session:\n\n`;
    topGenres.forEach(([genre, count], idx) => {
        genreText += `${idx + 1}. ${genre} (${count} books)\n`;
    });
    genreText += `\nVote in the poll below! The winning genre will move to the shortlist vote 🚀`;

    const genrePollText = document.getElementById('genre-poll-text');
    if (genrePollText) genrePollText.innerText = genreText;

    const shortlist = BACKLOG_BOOKS.filter(b => b.pages <= 400).slice(0, 8);
    let bookText = `📖 *BOOK CLUB POLL - STAGE 2: CANDIDATE SHORTLIST* 📖\n\nHere are our candidate options (≤ 400 pages guideline):\n\n`;
    shortlist.forEach((b, idx) => {
        bookText += `${idx + 1}. *${b.title}* by ${b.author} (${b.pages} pages - ${b.genre})\n`;
    });
    bookText += `\nVote for your pick below!`;

    const bookPollText = document.getElementById('book-poll-text');
    if (bookPollText) bookPollText.innerText = bookText;
}

export function initPollCopyButtons() {
    document.querySelectorAll('.copy-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const textId = e.currentTarget.getAttribute('data-target');
            if (!textId) return;

            const text = document.getElementById(textId).innerText;
            navigator.clipboard.writeText(text).then(() => {
                const originalText = btn.innerText;
                btn.innerText = 'Copied! ✅';
                btn.style.background = '#10b981';
                setTimeout(() => {
                    btn.innerText = originalText;
                    btn.style.background = 'var(--accent)';
                }, 2000);
            });
        });
    });
}