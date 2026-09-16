import { AppState } from '../state.js';

export function createBookCard(book, index) {
  const isLong = book.pages > 400;
  const animationDelay = (index * 0.05).toFixed(2);

  return `
  <div class="book-card" style="animation-delay: ${animationDelay}s">
    <div>
      <div class="book-card-header">
        <span class="book-order">#${book.id}</span>
        ${book.rating ? `<span class="rating-badge">★ ${book.rating.toFixed(2)}</span>` : ''}
      </div>
      <h4 class="book-title">${book.title}</h4>
      <div class="book-author">by ${book.author}</div>
      <div class="book-tags">
        <span class="tag tag-genre">${book.genre}</span>
        <span class="tag ${isLong ? 'tag-warn' : 'tag-pages'}">${book.pages} pages</span>
        ${book.suggester ? `<span class="tag tag-suggester">Suggested: ${book.suggester}</span>` : ''}
      </div>
    </div>
    <div class="book-footer">
      <span style="color: var(--text-muted); font-weight: 500;">
        ${AppState.currentTab === 'read' ? 'Completed' : (isLong ? '⚠️ > 400 pages' : '✅ ≤ 400 guideline')}
      </span>
      ${book.rating ? `<span style="font-weight: 600; color: #facc15; display: flex; align-items: center; gap: 4px;">Rating: ${book.rating}/5</span>` : '<span style="color: var(--text-muted);">-</span>'}
    </div>
  </div>
`;
}