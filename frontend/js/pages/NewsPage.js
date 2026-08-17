/**
 * AgriSense — News & Schemes Full Page
 *
 * Comprehensive feed for government schemes, subsidies, and modern agronomy updates.
 */

import { fetchNews } from '../services/newsService.js';
import { on, qs } from '../utils/dom.js';

export async function render() {
  const news = await fetchNews();

  const extraArticles = [
    {
      id: 4,
      title: "Pradhan Mantri Fasal Bima Yojana (PMFBY) Enrollment",
      description: "Comprehensive risk coverage for crops against non-preventable natural risks from pre-sowing to post-harvest.",
      date: "11 Aug 2025",
      category: "Insurance & Safety",
      image: "assets/news-pm-kisan.jpg",
      readTime: "4 min read"
    },
    {
      id: 5,
      title: "Solar Pump Subsidy under PM-KUSUM Scheme",
      description: "Farmers can receive up to 60% direct subsidy for installing standalone solar agricultural pumps.",
      date: "09 Aug 2025",
      category: "Renewable Energy",
      image: "assets/news-drip-irrigation.jpg",
      readTime: "5 min read"
    },
    {
      id: 6,
      title: "Drone Spraying Guidelines for Kharif Season",
      description: "Standard operating protocols released for safe drone-based pesticide and nano-urea spraying.",
      date: "07 Aug 2025",
      category: "Modern Technology",
      image: "assets/farmer-premium.jpg",
      readTime: "3 min read"
    }
  ];

  const allArticles = [...news, ...extraArticles];

  const cardsHtml = allArticles.map((art) => `
    <article class="news-article-card" data-cat="${art.category.toLowerCase()}" data-title="${art.title.toLowerCase()}">
      <div class="news-article-img-wrap">
        <img src="${art.image}" alt="${art.title}" class="news-article-img" loading="lazy">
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
        <a href="#news-schemes" class="card-link news-article-link">
          Read Full Guidelines
          <i data-lucide="arrow-right"></i>
        </a>
      </div>
    </article>
  `).join('');

  return `
    <div class="news-page" id="news-page">

      <!-- Header -->
      <div class="card news-header-card">
        <div class="news-header-content">
          <span class="news-badge">
            <i data-lucide="newspaper"></i>
            Government Schemes & Agri Bulletin
          </span>
          <h1 class="news-page-title">Latest Agricultural News & Schemes</h1>
          <p class="news-page-desc">Stay informed about direct bank transfers, state subsidies, seed availability, and modern smart-farming policies.</p>
        </div>
      </div>

      <!-- Categories & Search Toolbar -->
      <div class="news-filter-toolbar">
        <div class="news-categories" id="news-categories">
          <button type="button" class="news-cat-pill news-cat-pill--active" data-filter="all">All Updates</button>
          <button type="button" class="news-cat-pill" data-filter="government">Government Schemes</button>
          <button type="button" class="news-cat-pill" data-filter="subsid">Subsidies</button>
          <button type="button" class="news-cat-pill" data-filter="technol">Technology</button>
        </div>

        <div class="news-search-box">
          <i data-lucide="search"></i>
          <input type="text" id="news-search-input" placeholder="Search schemes..." class="news-search-input">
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
