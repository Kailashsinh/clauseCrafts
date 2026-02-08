 export interface DetectedService {
   domain: string;
   category: ScanCategory;
   name: string;
   description: string;
 }
 
 export type ScanCategory = 
   | 'analytics'
   | 'advertising'
   | 'payments'
   | 'authentication'
   | 'marketing'
   | 'support'
   | 'cdn'
   | 'media'
   | 'error-monitoring'
   | 'other';
 
 export interface FeatureSnapshot {
   analytics_used: boolean;
   ads_used: boolean;
   payments_used: boolean;
   third_party_cookies_used: boolean;
   authentication_used: boolean;
   marketing_used: boolean;
   cdn_used: boolean;
   media_used: boolean;
   error_monitoring_used: boolean;
   other_services_used: boolean;
 }
 
 export interface ComparisonResult {
   feature: string;
   featureKey: keyof FeatureSnapshot;
   detected: boolean;
   clausePresent: boolean;
   status: 'match' | 'mismatch' | 'over-declared';
   relatedClause?: string;
   detectedServices?: DetectedService[];
 }
 
 export interface ScanResult {
   url: string;
   scannedAt: Date;
   services: DetectedService[];
   snapshot: FeatureSnapshot;
   comparisons: ComparisonResult[];
 }