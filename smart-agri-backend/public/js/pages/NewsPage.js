
import { fetchNews } from '../services/newsService.js';
import { on, qs } from '../utils/dom.js';
import { t } from '../utils/i18n.js';

export async function render() {
  const newsList = await fetchNews();

  const todayStr = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });

  const cardsHtml = newsList.map((art) => `
    <a
      class="news-article-card"
      href="${art.url || '#'}"
      target="_blank"
      rel="noopener noreferrer"
      style="text-decoration: none; color: inherit;"
      data-cat="${(art.category || '').toLowerCase()}"
      data-title="${(art.title || '').toLowerCase()}"
    >
      <div class="news-article-img-wrap">
        <img src="${art.image}" alt="${art.title}" class="news-article-img" loading="lazy" onerror="this.src='assets/news-pm-kisan.jpg'">
        <span class="news-cat-badge">${art.category}</span>
      </div>
      <div class="news-article-body">
        <div class="news-article-meta">
          <span class="news-article-date">
            <i data-lucide="calendar"></i>
            ${art.date}
          </span>
          <span class="news-article-time">${art.readTime || '3 min read'}</span>
        </div>
        <h3 class="news-article-title">${art.title}</h3>
        <p class="news-article-desc">${art.description}</p>

        <div style="display: flex; align-items: center; justify-content: space-between; margin-top: auto; padding-top: var(--space-2);">
          <span style="font-size: 11px; color: var(--color-brand); font-weight: 600; display: inline-flex; align-items: center; gap: 4px;">
            <i data-lucide="external-link" style="width: 12px; height: 12px;"></i>
            ${art.officialPortal || 'Official Govt Portal'}
          </span>
          <span class="card-link news-article-link" style="font-size: 12px; margin-top: 0;">
            Apply / Details
            <i data-lucide="arrow-right"></i>
          </span>
        </div>
      </div>
    </a>
  `).join('');

  return `
    <div class="news-page" id="news-page">

      <!-- Header -->
      <div class="card news-header-card">
        <div class="news-header-content">
          <div style="display: flex; align-items: center; gap: var(--space-2); flex-wrap: wrap;">
            <span class="news-badge">
              <i data-lucide="newspaper"></i>
              ${t('newsBadge')}
            </span>
            <span style="font-size: 11px; font-weight: 600; background: rgba(34, 197, 94, 0.12); color: var(--color-success); padding: 3px 10px; border-radius: 999px; border: 1px solid rgba(34, 197, 94, 0.3);">
              🟢 Daily Live Feed • Updated Today (${todayStr})
            </span>
          </div>
          <h1 class="news-page-title">${t('newsTitle')}</h1>
          <p class="news-page-desc">${t('newsDesc')}</p>
        </div>
      </div>

      <!-- Categories & Search Toolbar -->
      <div class="news-filter-toolbar">
        <div class="news-categories" id="news-categories">
          <button type="button" class="news-cat-pill news-cat-pill--active" data-filter="all">All Bulletins</button>
          <button type="button" class="news-cat-pill" data-filter="government">Government Schemes</button>
          <button type="button" class="news-cat-pill" data-filter="subsid">Subsidies &amp; Grants</button>
          <button type="button" class="news-cat-pill" data-filter="market">Mandi Prices</button>
          <button type="button" class="news-cat-pill" data-filter="technol">Crop Tech</button>
        </div>

        <div class="news-search-box">
          <i data-lucide="search"></i>
          <input type="text" id="news-search-input" placeholder="Search schemes (e.g. PM-KISAN, Drip...)" class="news-search-input">
        </div>
      </div>

      <!-- Articles Grid -->
      <div class="news-grid" id="news-grid">
        ${cardsHtml}
      </div>

    </div>`;
}

export function init(container) {
  const catBtns = container.querySelectorAll('.news-cat-pill');
  const searchInput = qs('#news-search-input', container);
  const cards = container.querySelectorAll('.news-article-card');

  function filterArticles() {
    const activeBtn = container.querySelector('.news-cat-pill--active');
    const filterCat = activeBtn ? activeBtn.getAttribute('data-filter') : 'all';
    const query = searchInput ? searchInput.value.toLowerCase().trim() : '';

    cards.forEach((card) => {
      const cat = card.getAttribute('data-cat') || '';
      const title = card.getAttribute('data-title') || '';

      const matchCat = filterCat === 'all' || cat.includes(filterCat);
      const matchQuery = !query || title.includes(query);

      card.style.display = (matchCat && matchQuery) ? '' : 'none';
    });
  }

  catBtns.forEach((btn) => {
    on(btn, 'click', () => {
      catBtns.forEach((b) => b.classList.remove('news-cat-pill--active'));
      btn.classList.add('news-cat-pill--active');
      filterArticles();
    });
  });

  if (searchInput) {
    on(searchInput, 'input', filterArticles);
  }
}
