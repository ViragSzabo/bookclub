import { BACKLOG_BOOKS } from '../../data/backlog_books.js';

<<<<<<< HEAD
let state = {
    votedGenreId: null,
    votedBookId: null
};

// Helper to generate simulated percentages that add up to 100
function generateSimulatedVotes(optionsCount, selectedIndex) {
    let remaining = 100;
    const percentages = new Array(optionsCount).fill(0);

    // Give the selected one a healthy chunk (35-55%)
    const selectedShare = Math.floor(Math.random() * 20) + 35;
    percentages[selectedIndex] = selectedShare;
    remaining -= selectedShare;

    // Distribute the rest
    for (let i = 0; i < optionsCount; i++) {
        if (i === selectedIndex) continue;
        if (i === optionsCount - 1) {
            percentages[i] = remaining; // give the last one the exact remainder
        } else {
            // Random chunk of the remaining
            const share = Math.floor(Math.random() * (remaining / 2));
            percentages[i] = share;
            remaining -= share;
        }
    }

    return percentages;
}

function renderPollOptions(containerId, options, type) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = '';

    options.forEach((opt, index) => {
        const btn = document.createElement('button');
        btn.className = 'poll-option';

        // HTML Structure
        btn.innerHTML = `
            <div class="poll-result-bar" id="bar-${type}-${index}"></div>
            <div class="poll-option-content">
                <span class="poll-option-title">${opt.title}</span>
                <span class="poll-option-sub">${opt.subtitle}</span>
            </div>
            <div class="poll-percentage" id="pct-${type}-${index}">0%</div>
        `;

        btn.addEventListener('click', () => {
            // If already voted in this category, ignore
            if (type === 'genre' && state.votedGenreId !== null) {
                return;
            }

            // Mark as voted
            if (type === 'genre') state.votedGenreId = index;

            container.classList.add('has-voted');
            btn.classList.add('selected');

            // Simulate results
            const percentages = generateSimulatedVotes(options.length, index);

            // Animate
            options.forEach((_, i) => {
                // We use a short timeout to allow the browser to paint the DOM first
                setTimeout(() => {
                    const bar = document.getElementById(`bar-${type}-${i}`);
                    const pctText = document.getElementById(`pct-${type}-${i}`);
                    if (bar && pctText) {
                        bar.style.width = `${percentages[i]}%`;
                        pctText.innerText = `${percentages[i]}%`;
                    }
                }, 50);
            });
        });

        container.appendChild(btn);
    });
}

=======
>>>>>>> 2d68e13485b802379ec5ac5bc4339d17e6541107
export function renderPollTemplates() {
    const genreCounts = {};
    BACKLOG_BOOKS.forEach(b => {
        genreCounts[b.genre] = (genreCounts[b.genre] || 0) + 1;
    });

<<<<<<< HEAD
    const topGenres = Object.entries(genreCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5) // Limit to top 5 for better UI
        .map(([genre, count]) => ({
            title: genre,
            subtitle: `${count} books available`
        }));

    renderPollOptions('interactive-genre-poll', topGenres, 'genre');
}

export function initPollCopyButtons() { }
=======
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
>>>>>>> 2d68e13485b802379ec5ac5bc4339d17e6541107
