/**
 * Mock news and schemes data.
 * Source: newsService (Phase 2) → replace with real API / CMS.
 *
 * @typedef {Object} NewsItem
 * @property {number}  id
 * @property {string}  title
 * @property {string}  excerpt
 * @property {string}  date       - Formatted date string
 * @property {string}  image      - Path to thumbnail image
 * @property {string}  [url]      - External link (optional)
 */

/** @type {NewsItem[]} */
export const newsData = [
  {
    id: 1,
    title: 'PM-KISAN 17th Installment Released',
    excerpt: 'Get the latest updates on PM-KISAN scheme.',
    date: '14 Aug 2025',
    image: 'assets/news-pm-kisan.jpg',
    url: '#',
  },
  {
    id: 2,
    title: 'New Subsidy on Drip Irrigation',
    excerpt: 'Up to 55% subsidy available for farmers.',
    date: '13 Aug 2025',
    image: 'assets/news-drip-irrigation.jpg',
    url: '#',
  },
  {
    id: 3,
    title: 'Soil Health Card Scheme Benefits',
    excerpt: 'Know how periodic soil testing can boost your yield and reduce chemical fertilizer expenses.',
    date: '12 Aug 2025',
    image: 'assets/news-soil-health.jpg',
    url: '#',
  },
];
