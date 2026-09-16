import { TRAVELING_BOOK } from '../../data/traveling_book.js';

export function renderTravelingBook() {
    const container = document.getElementById('traveling-container');
    if (!container) return;
    
    let historyHtml = TRAVELING_BOOK.history.map((entry, index) => {
        const isLast = index === TRAVELING_BOOK.history.length - 1;
        return `
            <div class="traveling-timeline-item ${entry.current ? 'current-holder' : ''}">
                <div class="timeline-dot"></div>
                ${!isLast ? '<div class="timeline-line"></div>' : ''}
                <div class="timeline-content">
                    <span class="timeline-name">${entry.name}</span>
                    <span class="timeline-date">${entry.date}</span>
                </div>
            </div>
        `;
    }).join('');

    container.innerHTML = `
        <div class="traveling-card">
            <div class="traveling-header">
                <h2>🎒 The Traveling Book</h2>
                <div class="traveling-badge">In Transit</div>
            </div>
            
            <div class="traveling-book-info">
                <h3>${TRAVELING_BOOK.title}</h3>
                <p>by ${TRAVELING_BOOK.author}</p>
            </div>
            
            <div class="traveling-rules">
                <strong>The Golden Rule:</strong> ${TRAVELING_BOOK.rules}
            </div>
            
            <div class="traveling-journey">
                <h3>The Journey So Far...</h3>
                <div class="traveling-timeline">
                    ${historyHtml}
                </div>
            </div>
        </div>
    `;
}
