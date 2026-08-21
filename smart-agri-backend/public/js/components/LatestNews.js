
function renderNewsItem(item) {
  return `
    <a class="latest-news-item" href="${item.url || '#'}" target="_blank" rel="noopener">
      <img
        class="latest-news-thumb"
        src="${item.image}"
        alt="${item.title}"
        loading="lazy"
      />
      <div class="latest-news-body">
        <h3 class="latest-news-headline">${item.title}</h3>
        <p class="latest-news-excerpt">${item.excerpt || item.description || ''}</p>
        <span class="latest-news-date">${item.date}</span>
      </div>
    </a>`;
}

export function render(data) {
  return `
    <div class="card latest-news" id="latest-news">
      <div class="latest-news-header">
        <h2 class="latest-news-title">
          <i data-lucide="newspaper"></i>
          Latest News &amp; Schemes
        </h2>
        <a href="#news-schemes" class="latest-news-viewall">View All</a>
      </div>
      <div class="latest-news-list">
        ${data.map(renderNewsItem).join('')}
      </div>
    </div>`;
}

export function init(_container) {

}
