
const TYPE_VARIANT = {
  'sensor-sync':          'sensor',
  'crop-recommendation':  'crop',
  'soil-report':          'report',
};

function renderItem(item) {
  const variant = TYPE_VARIANT[item.type] || 'crop';
  return `
    <div class="recent-activity-item">
      <div class="recent-activity-icon recent-activity-icon--${variant}">
        <i data-lucide="${item.icon}"></i>
      </div>
      <div class="recent-activity-text">
        <span class="recent-activity-label">${item.title}</span>
        <span class="recent-activity-time">${item.timestamp}</span>
      </div>
    </div>`;
}

export function render(data) {
  return `
    <div class="card recent-activity" id="recent-activity">
      <div class="recent-activity-header">
        <h2 class="recent-activity-title">
          <i data-lucide="clock"></i>
          Recent Activity
        </h2>
      </div>
      <div class="recent-activity-list">
        ${data.map(renderItem).join('')}
      </div>
    </div>`;
}

export function init(_container) {

}
