import { Question } from '@/types/questions';

export const PRODUCT_TYPES = [
  { id: 'website', name: 'Website', icon: 'Globe', hasCategory: true },
  { id: 'mobile-app', name: 'Mobile Application', icon: 'Smartphone', hasCategory: true },
  { id: 'desktop-app', name: 'Desktop Application', icon: 'Monitor', hasCategory: true },
  { id: 'browser-extension', name: 'Browser Extension', icon: 'Puzzle', hasCategory: true },
  { id: 'api-platform', name: 'API Platform', icon: 'Code', hasCategory: true },
] as const;

export type ProductTypeId = (typeof PRODUCT_TYPES)[number]['id'];

// Website categories
export const WEBSITE_CATEGORIES = [
  { id: 'blog', name: 'Blog' },
  { id: 'portfolio', name: 'Portfolio' },
  { id: 'saas', name: 'SaaS' },
  { id: 'ecommerce', name: 'E-commerce' },
  { id: 'marketplace', name: 'Marketplace' },
  { id: 'fintech', name: 'Fintech' },
  { id: 'community', name: 'Community' },
] as const;

// Mobile app categories
export const MOBILE_APP_CATEGORIES = [
  { id: 'utility', name: 'Utility App' },
  { id: 'game', name: 'Game' },
  { id: 'ecommerce-app', name: 'E-commerce App' },
  { id: 'saas-app', name: 'SaaS App' },
  { id: 'social-app', name: 'Social App' },
  { id: 'finance-app', name: 'Finance App' },
  { id: 'educational', name: 'Educational App' },
  { id: 'health-fitness', name: 'Health & Fitness App' },
] as const;

// Desktop app categories
export const DESKTOP_APP_CATEGORIES = [
  { id: 'productivity', name: 'Productivity Software' },
  { id: 'developer-tool', name: 'Developer Tool' },
  { id: 'enterprise', name: 'Enterprise Software' },
  { id: 'design', name: 'Design Software' },
  { id: 'game-desktop', name: 'Game' },
] as const;

// Browser extension categories
export const BROWSER_EXTENSION_CATEGORIES = [
  { id: 'productivity-ext', name: 'Productivity Extension' },
  { id: 'analytics-ext', name: 'Analytics Extension' },
  { id: 'security-ext', name: 'Security Extension' },
  { id: 'shopping-ext', name: 'Shopping Extension' },
] as const;

// API categories
export const API_CATEGORIES = [
  { id: 'data-api', name: 'Data API' },
  { id: 'payment-api', name: 'Payment API' },
  { id: 'ai-api', name: 'AI API' },
  { id: 'developer-api', name: 'Developer Platform API' },
] as const;

export const CATEGORIES_BY_PRODUCT: Record<ProductTypeId, readonly { id: string; name: string }[]> = {
  website: WEBSITE_CATEGORIES,
  'mobile-app': MOBILE_APP_CATEGORIES,
  'desktop-app': DESKTOP_APP_CATEGORIES,
  'browser-extension': BROWSER_EXTENSION_CATEGORIES,
  'api-platform': API_CATEGORIES,
};

// Policy types per product type
export const POLICIES_BY_PRODUCT: Record<ProductTypeId, string[]> = {
  website: ['privacy-policy', 'terms-conditions', 'cookies-policy', 'disclaimer', 'return-refund'],
  'mobile-app': ['privacy-policy', 'terms-conditions', 'eula', 'disclaimer'],
  'desktop-app': ['privacy-policy', 'terms-conditions', 'eula'],
  'browser-extension': ['privacy-policy', 'terms-conditions', 'disclaimer'],
  'api-platform': ['privacy-policy', 'terms-conditions', 'disclaimer'],
};
