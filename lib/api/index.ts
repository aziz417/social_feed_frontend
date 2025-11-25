// Export all API functions
export { default as apiClient } from './client';
export * from './auth';
export * from './posts';
export * from './comments';

// Server-side API functions (for SSR/SSG)
export * from './server';
