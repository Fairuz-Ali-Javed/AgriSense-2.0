/**
 * Mock recent activity feed.
 * Source: activityService (Phase 2) → replace with real API.
 *
 * @typedef {Object} ActivityItem
 * @property {number}  id
 * @property {string}  type        - Machine-readable event type
 * @property {string}  icon        - Lucide icon name
 * @property {string}  title       - Display label
 * @property {string}  timestamp   - Formatted datetime string
 */

/** @type {ActivityItem[]} */
export const activityData = [
  {
    id: 1,
    type: 'sensor-sync',
    icon: 'radio',
    title: 'Sensor SN-AX12B7 synced',
    timestamp: '14 Aug 2025, 10:30 AM',
  },
  {
    id: 2,
    type: 'crop-recommendation',
    icon: 'sprout',
    title: 'Crop recommendation generated',
    timestamp: '14 Aug 2025, 10:31 AM',
  },
  {
    id: 3,
    type: 'soil-report',
    icon: 'file-text',
    title: 'Soil report updated',
    timestamp: '14 Aug 2025, 10:32 AM',
  },
];
