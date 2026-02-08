 import { create } from 'zustand';
 import { ScanResult, DetectedService, FeatureSnapshot, ComparisonResult } from '@/types/scan';
 
 interface ScanStore {
   isScanning: boolean;
   scanResult: ScanResult | null;
   scanUrl: string;
   
   // Actions
   setScanning: (isScanning: boolean) => void;
   setScanUrl: (url: string) => void;
   setScanResult: (result: ScanResult | null) => void;
   clearScan: () => void;
 }
 
 export const useScanStore = create<ScanStore>((set) => ({
   isScanning: false,
   scanResult: null,
   scanUrl: '',
 
   setScanning: (isScanning) => set({ isScanning }),
   setScanUrl: (url) => set({ scanUrl: url }),
   setScanResult: (result) => set({ scanResult: result }),
   clearScan: () => set({ isScanning: false, scanResult: null, scanUrl: '' }),
 }));
 
 // Service detection patterns
 const SERVICE_PATTERNS: Record<string, { category: string; name: string }> = {
   'google-analytics.com': { category: 'analytics', name: 'Google Analytics' },
   'googletagmanager.com': { category: 'analytics', name: 'Google Tag Manager' },
   'analytics.google.com': { category: 'analytics', name: 'Google Analytics' },
   'hotjar.com': { category: 'analytics', name: 'Hotjar' },
   'mixpanel.com': { category: 'analytics', name: 'Mixpanel' },
   'segment.com': { category: 'analytics', name: 'Segment' },
   'amplitude.com': { category: 'analytics', name: 'Amplitude' },
   'plausible.io': { category: 'analytics', name: 'Plausible' },
   'matomo': { category: 'analytics', name: 'Matomo' },
   
   'doubleclick.net': { category: 'advertising', name: 'Google Ads' },
   'googlesyndication.com': { category: 'advertising', name: 'Google AdSense' },
   'googleadservices.com': { category: 'advertising', name: 'Google Ads' },
   'facebook.net': { category: 'advertising', name: 'Meta Pixel' },
   'facebook.com/tr': { category: 'advertising', name: 'Meta Pixel' },
   'ads.linkedin.com': { category: 'advertising', name: 'LinkedIn Ads' },
   'ads.twitter.com': { category: 'advertising', name: 'Twitter Ads' },
   'tiktok.com': { category: 'advertising', name: 'TikTok Pixel' },
   'criteo.com': { category: 'advertising', name: 'Criteo' },
   
   'stripe.com': { category: 'payments', name: 'Stripe' },
   'js.stripe.com': { category: 'payments', name: 'Stripe' },
   'paypal.com': { category: 'payments', name: 'PayPal' },
   'braintree': { category: 'payments', name: 'Braintree' },
   'square.com': { category: 'payments', name: 'Square' },
   'razorpay.com': { category: 'payments', name: 'Razorpay' },
   
   'auth0.com': { category: 'authentication', name: 'Auth0' },
   'firebase': { category: 'authentication', name: 'Firebase Auth' },
   'accounts.google.com': { category: 'authentication', name: 'Google Sign-In' },
   'login.microsoftonline.com': { category: 'authentication', name: 'Microsoft Login' },
   'appleid.apple.com': { category: 'authentication', name: 'Apple Sign-In' },
   
   'mailchimp.com': { category: 'marketing', name: 'Mailchimp' },
   'klaviyo.com': { category: 'marketing', name: 'Klaviyo' },
   'hubspot.com': { category: 'marketing', name: 'HubSpot' },
   'intercom.io': { category: 'marketing', name: 'Intercom' },
   'drip.com': { category: 'marketing', name: 'Drip' },
   'convertkit.com': { category: 'marketing', name: 'ConvertKit' },
   
   'zendesk.com': { category: 'support', name: 'Zendesk' },
   'freshdesk.com': { category: 'support', name: 'Freshdesk' },
   'crisp.chat': { category: 'support', name: 'Crisp' },
   'tawk.to': { category: 'support', name: 'Tawk.to' },
   'drift.com': { category: 'support', name: 'Drift' },
   'livechat': { category: 'support', name: 'LiveChat' },
   
   'cloudflare.com': { category: 'cdn', name: 'Cloudflare' },
   'cdnjs.cloudflare.com': { category: 'cdn', name: 'Cloudflare CDN' },
   'akamai': { category: 'cdn', name: 'Akamai' },
   'fastly.net': { category: 'cdn', name: 'Fastly' },
   'jsdelivr.net': { category: 'cdn', name: 'jsDelivr' },
   'unpkg.com': { category: 'cdn', name: 'unpkg' },
   'bootstrapcdn.com': { category: 'cdn', name: 'Bootstrap CDN' },
   
   'youtube.com': { category: 'media', name: 'YouTube' },
   'vimeo.com': { category: 'media', name: 'Vimeo' },
   'wistia.com': { category: 'media', name: 'Wistia' },
   'soundcloud.com': { category: 'media', name: 'SoundCloud' },
   'spotify.com': { category: 'media', name: 'Spotify' },
   
   'sentry.io': { category: 'error-monitoring', name: 'Sentry' },
   'bugsnag.com': { category: 'error-monitoring', name: 'Bugsnag' },
   'rollbar.com': { category: 'error-monitoring', name: 'Rollbar' },
   'logrocket.com': { category: 'error-monitoring', name: 'LogRocket' },
   'trackjs.com': { category: 'error-monitoring', name: 'TrackJS' },
 };
 
 export function detectServicesFromDomains(domains: string[], baseDomain: string): DetectedService[] {
   const services: DetectedService[] = [];
   const seenServices = new Set<string>();
   
   domains.forEach((domain) => {
     // Skip if it's the same as the base domain
     if (domain.includes(baseDomain)) return;
     
     // Check against known patterns
     for (const [pattern, info] of Object.entries(SERVICE_PATTERNS)) {
       if (domain.includes(pattern) && !seenServices.has(info.name)) {
         seenServices.add(info.name);
         services.push({
           domain,
           category: info.category as DetectedService['category'],
           name: info.name,
           description: `Third-party service: ${info.name}`,
         });
       }
     }
     
     // If no pattern matched but it's external, classify as "other"
     if (!services.some((s) => s.domain === domain)) {
       const domainName = domain.replace(/^www\./, '').split('.')[0];
       if (!seenServices.has(domain)) {
         seenServices.add(domain);
         services.push({
           domain,
           category: 'other',
           name: domainName.charAt(0).toUpperCase() + domainName.slice(1),
           description: `External service from ${domain}`,
         });
       }
     }
   });
   
   return services;
 }
 
 export function createFeatureSnapshot(services: DetectedService[]): FeatureSnapshot {
   return {
     analytics_used: services.some((s) => s.category === 'analytics'),
     ads_used: services.some((s) => s.category === 'advertising'),
     payments_used: services.some((s) => s.category === 'payments'),
     third_party_cookies_used: services.some((s) => 
       s.category === 'analytics' || s.category === 'advertising' || s.category === 'marketing'
     ),
     authentication_used: services.some((s) => s.category === 'authentication'),
     marketing_used: services.some((s) => s.category === 'marketing'),
     cdn_used: services.some((s) => s.category === 'cdn'),
     media_used: services.some((s) => s.category === 'media'),
     error_monitoring_used: services.some((s) => s.category === 'error-monitoring'),
     other_services_used: services.some((s) => s.category === 'other'),
   };
 }