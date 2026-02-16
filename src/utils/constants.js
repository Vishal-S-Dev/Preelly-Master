// API Configuration
export const API_URL = 'http://117.254.196.100:5002/api'; // Update with your server IP for mobile
export const SOCKET_URL = API_URL.replace(/\/api\/?$/, '') || 'http://117.254.196.100:5002';

// Product Conditions
export const PRODUCT_CONDITIONS = [
  'New',
  'Like New',
  'Good',
  'Fair',
  'Poor',
];

// File Upload Limits
export const MAX_VIDEO_SIZE = 50 * 1024 * 1024; // 50MB
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
export const MAX_IMAGES = 8;

// Pagination
export const DEFAULT_PAGE_SIZE = 10;

// Video Player Settings
export const VIDEO_AUTOPLAY = true;
export const VIDEO_LOOP = true;
export const VIDEO_MUTED = true;

// Colors
export const COLORS = {
  primary: {
    50: '#f0f9ff',
    100: '#e0f2fe',
    200: '#bae6fd',
    300: '#7dd3fc',
    400: '#38bdf8',
    500: '#0ea5e9',
    600: '#0284c7',
    700: '#0369a1',
    800: '#075985',
    900: '#0c4a6e',
  },
  gray: {
    50: '#f9fafb',
    100: '#f3f4f6',
    200: '#e5e7eb',
    300: '#d1d5db',
    400: '#9ca3af',
    500: '#6b7280',
    600: '#4b5563',
    700: '#374151',
    800: '#1f2937',
    900: '#111827',
  },
};

