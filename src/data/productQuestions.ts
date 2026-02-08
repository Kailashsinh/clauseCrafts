import { Question } from '@/types/questions';
import type { ProductTypeId } from './productTypes';

// Base questions for Website (used for all website categories)
export const WEBSITE_BASE_QUESTIONS: Question[] = [
  { id: 'w-b1', clauseId: 'website-name', text: 'Website name', type: 'text', placeholder: 'My Website', required: true },
  { id: 'w-b2', clauseId: 'website-url', text: 'Website URL', type: 'text', placeholder: 'https://example.com', required: true },
  { id: 'w-b3', clauseId: 'country', text: 'Country of operation', type: 'text', placeholder: 'United States', required: true },
  { id: 'w-b4', clauseId: 'contact-email', text: 'Contact email', type: 'text', placeholder: 'privacy@example.com', required: true },
  { id: 'w-b5', clauseId: 'business-type', text: 'Business or individual?', type: 'dropdown', options: [{ value: 'business', label: 'Business' }, { value: 'individual', label: 'Individual' }], required: true },
  { id: 'w-b6', clauseId: 'user-accounts', text: 'Do users create accounts?', type: 'yesno', required: true },
  { id: 'w-b7', clauseId: 'account-deletion', text: 'Can users delete their accounts?', type: 'yesno', conditionalOn: { questionId: 'w-b6', answer: true }, required: true },
  { id: 'w-b8', clauseId: 'name-collected', text: 'Is name collected?', type: 'yesno', required: true },
  { id: 'w-b9', clauseId: 'email-collected', text: 'Is email collected?', type: 'yesno', required: true },
  { id: 'w-b10', clauseId: 'phone-collected', text: 'Is phone collected?', type: 'yesno', required: true },
  { id: 'w-b11', clauseId: 'address-collected', text: 'Is address collected?', type: 'yesno', required: true },
  { id: 'w-b12', clauseId: 'payment-collected', text: 'Is payment data collected?', type: 'yesno', required: true },
  { id: 'w-b13', clauseId: 'analytics-used', text: 'Is analytics used?', type: 'yesno', required: true },
  { id: 'w-b14', clauseId: 'ads-used', text: 'Are ads used?', type: 'yesno', required: true },
  { id: 'w-b15', clauseId: 'payment-gateways', text: 'Are payment gateways used?', type: 'yesno', required: true },
  { id: 'w-b16', clauseId: 'email-services', text: 'Are email services used?', type: 'yesno', required: true },
  { id: 'w-b17', clauseId: 'use-cookies', text: 'Do you use cookies?', type: 'yesno', required: true },
  { id: 'w-b18', clauseId: 'cookie-types', text: 'Cookie types used', type: 'multiselect', options: [{ value: 'Session', label: 'Session' }, { value: 'Analytics', label: 'Analytics' }, { value: 'Advertising', label: 'Advertising' }, { value: 'Preference', label: 'Preference' }], conditionalOn: { questionId: 'w-b17', answer: true } },
  { id: 'w-b19', clauseId: 'eu-users', text: 'Do you have EU users?', type: 'yesno', required: true },
  { id: 'w-b20', clauseId: 'california-users', text: 'Do you have California users?', type: 'yesno', required: true },
  { id: 'w-b21', clauseId: 'children-under-13', text: 'Do you collect data from children under 13?', type: 'yesno', required: true },
];

// Website category-specific questions
export const WEBSITE_CATEGORY_QUESTIONS: Record<string, Question[]> = {
  blog: [
    { id: 'blog-1', clauseId: 'comments-enabled', text: 'Are comments enabled?', type: 'yesno', required: true },
    { id: 'blog-2', clauseId: 'newsletter', text: 'Do you have a newsletter?', type: 'yesno', required: true },
    { id: 'blog-3', clauseId: 'ads-displayed', text: 'Are ads displayed?', type: 'yesno', required: true },
  ],
  portfolio: [
    { id: 'port-1', clauseId: 'contact-form', text: 'Do you have a contact form?', type: 'yesno', required: true },
    { id: 'port-2', clauseId: 'store-submissions', text: 'Do you store form submissions?', type: 'yesno', required: true },
  ],
  saas: [
    { id: 'saas-1', clauseId: 'store-user-files', text: 'Do you store user files?', type: 'yesno', required: true },
    { id: 'saas-2', clauseId: 'subscription-required', text: 'Is subscription required?', type: 'yesno', required: true },
    { id: 'saas-3', clauseId: 'account-suspension', text: 'Can accounts be suspended?', type: 'yesno', required: true },
  ],
  ecommerce: [
    { id: 'ecom-1', clauseId: 'shipping-address', text: 'Is shipping address collected?', type: 'yesno', required: true },
    { id: 'ecom-2', clauseId: 'order-history', text: 'Is order history stored?', type: 'yesno', required: true },
    { id: 'ecom-3', clauseId: 'refund-period', text: 'What is your refund period?', type: 'dropdown', options: [{ value: '7 days', label: '7 days' }, { value: '14 days', label: '14 days' }, { value: '30 days', label: '30 days' }, { value: 'No refunds', label: 'No refunds' }], required: true },
    { id: 'ecom-4', clauseId: 'international-shipping', text: 'Do you offer international shipping?', type: 'yesno', required: true },
  ],
  marketplace: [
    { id: 'mkt-1', clauseId: 'sellers-allowed', text: 'Are sellers allowed?', type: 'yesno', required: true },
    { id: 'mkt-2', clauseId: 'seller-responsibility', text: 'Who is responsible for seller disputes?', type: 'dropdown', options: [{ value: 'platform', label: 'Platform' }, { value: 'seller', label: 'Seller' }, { value: 'shared', label: 'Shared' }], required: true },
    { id: 'mkt-3', clauseId: 'dispute-handling', text: 'How are disputes handled?', type: 'text', placeholder: 'Describe dispute process', required: true },
  ],
  fintech: [
    { id: 'fin-1', clauseId: 'identity-docs', text: 'Are identity documents collected?', type: 'yesno', required: true },
    { id: 'fin-2', clauseId: 'transaction-history', text: 'Is transaction history stored?', type: 'yesno', required: true },
    { id: 'fin-3', clauseId: 'encryption-used', text: 'Is encryption used?', type: 'yesno', required: true },
  ],
  community: [
    { id: 'comm-1', clauseId: 'public-posts', text: 'Are public posts allowed?', type: 'yesno', required: true },
    { id: 'comm-2', clauseId: 'messaging-allowed', text: 'Is messaging allowed?', type: 'yesno', required: true },
    { id: 'comm-3', clauseId: 'content-moderation', text: 'Is content moderation performed?', type: 'yesno', required: true },
  ],
};

// Mobile app base questions
export const MOBILE_APP_BASE_QUESTIONS: Question[] = [
  { id: 'm-b1', clauseId: 'app-name', text: 'App name', type: 'text', placeholder: 'My App', required: true },
  { id: 'm-b2', clauseId: 'platform', text: 'Platform', type: 'dropdown', options: [{ value: 'android', label: 'Android' }, { value: 'ios', label: 'iOS' }, { value: 'both', label: 'Both' }], required: true },
  { id: 'm-b3', clauseId: 'country', text: 'Country of operation', type: 'text', placeholder: 'United States', required: true },
  { id: 'm-b4', clauseId: 'contact-email', text: 'Contact email', type: 'text', placeholder: 'support@example.com', required: true },
  { id: 'm-b5', clauseId: 'location-permission', text: 'Does the app use location?', type: 'yesno', required: true },
  { id: 'm-b6', clauseId: 'camera-permission', text: 'Does the app use camera?', type: 'yesno', required: true },
  { id: 'm-b7', clauseId: 'contacts-permission', text: 'Does the app access contacts?', type: 'yesno', required: true },
  { id: 'm-b8', clauseId: 'storage-permission', text: 'Does the app use storage?', type: 'yesno', required: true },
  { id: 'm-b9', clauseId: 'notifications-permission', text: 'Does the app use notifications?', type: 'yesno', required: true },
  { id: 'm-b10', clauseId: 'collect-user-data', text: 'Does the app collect user data?', type: 'yesno', required: true },
  { id: 'm-b11', clauseId: 'analytics-sdk', text: 'Does the app use analytics SDK?', type: 'yesno', required: true },
  { id: 'm-b12', clauseId: 'ads-sdk', text: 'Does the app use ads SDK?', type: 'yesno', required: true },
  { id: 'm-b13', clauseId: 'user-accounts', text: 'Are user accounts required?', type: 'yesno', required: true },
  { id: 'm-b14', clauseId: 'in-app-purchases', text: 'Does the app have in-app purchases?', type: 'yesno', required: true },
];

// Desktop app base questions
export const DESKTOP_APP_BASE_QUESTIONS: Question[] = [
  { id: 'd-b1', clauseId: 'software-name', text: 'Software name', type: 'text', placeholder: 'My Software', required: true },
  { id: 'd-b2', clauseId: 'platform', text: 'Platform', type: 'dropdown', options: [{ value: 'windows', label: 'Windows' }, { value: 'mac', label: 'macOS' }, { value: 'linux', label: 'Linux' }, { value: 'cross', label: 'Cross-platform' }], required: true },
  { id: 'd-b3', clauseId: 'country', text: 'Country of operation', type: 'text', placeholder: 'United States', required: true },
  { id: 'd-b4', clauseId: 'contact-email', text: 'Contact email', type: 'text', placeholder: 'support@example.com', required: true },
  { id: 'd-b5', clauseId: 'collect-usage-data', text: 'Do you collect usage data?', type: 'yesno', required: true },
  { id: 'd-b6', clauseId: 'require-internet', text: 'Does the software require internet?', type: 'yesno', required: true },
  { id: 'd-b7', clauseId: 'licensed-software', text: 'Is this licensed software?', type: 'yesno', required: true },
  { id: 'd-b8', clauseId: 'redistribution-allowed', text: 'Is redistribution allowed?', type: 'yesno', required: true },
];

// API platform base questions
export const API_PLATFORM_BASE_QUESTIONS: Question[] = [
  { id: 'a-b1', clauseId: 'api-name', text: 'API name', type: 'text', placeholder: 'My API', required: true },
  { id: 'a-b2', clauseId: 'base-url', text: 'Base URL', type: 'text', placeholder: 'https://api.example.com', required: true },
  { id: 'a-b3', clauseId: 'country', text: 'Country of operation', type: 'text', placeholder: 'United States', required: true },
  { id: 'a-b4', clauseId: 'contact-email', text: 'Contact email', type: 'text', placeholder: 'api@example.com', required: true },
  { id: 'a-b5', clauseId: 'log-requests', text: 'Do you log requests?', type: 'yesno', required: true },
  { id: 'a-b6', clauseId: 'store-ip', text: 'Do you store IP addresses?', type: 'yesno', required: true },
  { id: 'a-b7', clauseId: 'api-keys', text: 'Do you use API keys?', type: 'yesno', required: true },
  { id: 'a-b8', clauseId: 'oauth', text: 'Do you support OAuth?', type: 'yesno', required: true },
  { id: 'a-b9', clauseId: 'rate-limiting', text: 'Is rate limiting enforced?', type: 'yesno', required: true },
  { id: 'a-b10', clauseId: 'key-revocation', text: 'Can API keys be revoked?', type: 'yesno', required: true },
  { id: 'a-b11', clauseId: 'uptime-guarantee', text: 'Do you offer an uptime guarantee?', type: 'yesno', required: true },
];

// Browser extension base (reuse website-like questions, simplified)
export const BROWSER_EXTENSION_BASE_QUESTIONS: Question[] = [
  { id: 'e-b1', clauseId: 'extension-name', text: 'Extension name', type: 'text', placeholder: 'My Extension', required: true },
  { id: 'e-b2', clauseId: 'country', text: 'Country of operation', type: 'text', placeholder: 'United States', required: true },
  { id: 'e-b3', clauseId: 'contact-email', text: 'Contact email', type: 'text', placeholder: 'support@example.com', required: true },
  { id: 'e-b4', clauseId: 'data-collected', text: 'Do you collect user data?', type: 'yesno', required: true },
  { id: 'e-b5', clauseId: 'permissions', text: 'What permissions does the extension require?', type: 'text', placeholder: 'e.g., storage, tabs', required: true },
];

export const PRODUCT_BASE_QUESTIONS: Record<ProductTypeId, Question[]> = {
  website: WEBSITE_BASE_QUESTIONS,
  'mobile-app': MOBILE_APP_BASE_QUESTIONS,
  'desktop-app': DESKTOP_APP_BASE_QUESTIONS,
  'browser-extension': BROWSER_EXTENSION_BASE_QUESTIONS,
  'api-platform': API_PLATFORM_BASE_QUESTIONS,
};

// Category questions for non-website product types (keyed by category id)
export const MOBILE_CATEGORY_QUESTIONS: Record<string, Question[]> = {
  game: [
    { id: 'mg-1', clauseId: 'ads-in-game', text: 'Are ads displayed in the game?', type: 'yesno', required: true },
    { id: 'mg-2', clauseId: 'in-app-purchases', text: 'Are in-app purchases available?', type: 'yesno', required: true },
  ],
  'finance-app': [
    { id: 'mf-1', clauseId: 'encryption', text: 'Is data encrypted?', type: 'yesno', required: true },
    { id: 'mf-2', clauseId: 'compliance', text: 'Do you follow financial compliance standards?', type: 'yesno', required: true },
  ],
  'social-app': [
    { id: 'ms-1', clauseId: 'user-content', text: 'Do users create/share content?', type: 'yesno', required: true },
    { id: 'ms-2', clauseId: 'content-moderation', text: 'Is content moderation performed?', type: 'yesno', required: true },
  ],
  'ecommerce-app': [
    { id: 'me-1', clauseId: 'shipping', text: 'Do you ship physical products?', type: 'yesno', required: true },
    { id: 'me-2', clauseId: 'refunds', text: 'Do you offer refunds?', type: 'yesno', required: true },
  ],
};

export const DESKTOP_CATEGORY_QUESTIONS: Record<string, Question[]> = {};
export const BROWSER_EXTENSION_CATEGORY_QUESTIONS: Record<string, Question[]> = {};
export const API_CATEGORY_QUESTIONS: Record<string, Question[]> = {};

export function getQuestionsForProduct(
  productType: ProductTypeId,
  category?: string | null
): Question[] {
  const base = PRODUCT_BASE_QUESTIONS[productType] ?? [];
  let categoryQuestions: Question[] = [];

  if (productType === 'website' && category && WEBSITE_CATEGORY_QUESTIONS[category]) {
    categoryQuestions = WEBSITE_CATEGORY_QUESTIONS[category];
  } else if (productType === 'mobile-app' && category && MOBILE_CATEGORY_QUESTIONS[category]) {
    categoryQuestions = MOBILE_CATEGORY_QUESTIONS[category];
  } else if (productType === 'desktop-app' && category && DESKTOP_CATEGORY_QUESTIONS[category]) {
    categoryQuestions = DESKTOP_CATEGORY_QUESTIONS[category];
  } else if (productType === 'browser-extension' && category && BROWSER_EXTENSION_CATEGORY_QUESTIONS[category]) {
    categoryQuestions = BROWSER_EXTENSION_CATEGORY_QUESTIONS[category];
  } else if (productType === 'api-platform' && category && API_CATEGORY_QUESTIONS[category]) {
    categoryQuestions = API_CATEGORY_QUESTIONS[category];
  }

  return [...base, ...categoryQuestions];
}
