 import { GeneratedClause } from '@/types/document';
 import { FeatureSnapshot, ComparisonResult, DetectedService, ScanCategory } from '@/types/scan';
 
 // Maps feature keys to clause IDs that indicate the feature is declared
 const FEATURE_TO_CLAUSE_MAP: Record<keyof FeatureSnapshot, string[]> = {
   analytics_used: ['use-analytics', 'collect-ip-usage'],
   ads_used: ['show-ads'],
   payments_used: ['collect-payment'],
   third_party_cookies_used: ['use-cookies', 'third-party-cookies', 'cookie-types'],
   authentication_used: ['user-accounts'],
   marketing_used: ['third-party-sharing'],
   cdn_used: [], // CDN usage typically doesn't require disclosure
   media_used: [], // Embedded media typically doesn't require disclosure
   error_monitoring_used: ['collect-ip-usage'],
   other_services_used: ['third-party-sharing'],
 };
 
 const FEATURE_LABELS: Record<keyof FeatureSnapshot, string> = {
   analytics_used: 'Analytics',
   ads_used: 'Advertising',
   payments_used: 'Payment Processing',
   third_party_cookies_used: 'Third-Party Cookies',
   authentication_used: 'User Authentication',
   marketing_used: 'Marketing Tools',
   cdn_used: 'Content Delivery Network',
   media_used: 'Embedded Media',
   error_monitoring_used: 'Error Monitoring',
   other_services_used: 'Other Third-Party Services',
 };
 
 const CATEGORY_TO_FEATURE: Record<ScanCategory, keyof FeatureSnapshot> = {
   analytics: 'analytics_used',
   advertising: 'ads_used',
   payments: 'payments_used',
   authentication: 'authentication_used',
   marketing: 'marketing_used',
   support: 'other_services_used',
   cdn: 'cdn_used',
   media: 'media_used',
   'error-monitoring': 'error_monitoring_used',
   other: 'other_services_used',
 };
 
 export function compareSnapshotWithClauses(
   snapshot: FeatureSnapshot,
   clauses: GeneratedClause[],
   services: DetectedService[]
 ): ComparisonResult[] {
   const results: ComparisonResult[] = [];
   const clauseIds = new Set(clauses.map((c) => c.clauseId));
 
   // Check each feature
   for (const [featureKey, clauseMatches] of Object.entries(FEATURE_TO_CLAUSE_MAP)) {
     const key = featureKey as keyof FeatureSnapshot;
     const detected = snapshot[key];
     const clausePresent = clauseMatches.some((clauseId) => clauseIds.has(clauseId));
     
     // Skip CDN and Media as they typically don't require disclosure
     if (key === 'cdn_used' || key === 'media_used') continue;
 
     let status: ComparisonResult['status'];
     if (detected && clausePresent) {
       status = 'match';
     } else if (detected && !clausePresent) {
       status = 'mismatch';
     } else if (!detected && clausePresent) {
       status = 'over-declared';
     } else {
       // Neither detected nor declared - skip
       continue;
     }
 
     const relatedClause = clauses.find((c) => clauseMatches.includes(c.clauseId))?.title;
     const relatedServices = services.filter((s) => CATEGORY_TO_FEATURE[s.category] === key);
 
     results.push({
       feature: FEATURE_LABELS[key],
       featureKey: key,
       detected,
       clausePresent,
       status,
       relatedClause,
       detectedServices: relatedServices.length > 0 ? relatedServices : undefined,
     });
   }
 
   // Sort: mismatches first, then over-declared, then matches
   const statusOrder = { mismatch: 0, 'over-declared': 1, match: 2 };
   results.sort((a, b) => statusOrder[a.status] - statusOrder[b.status]);
 
   return results;
 }
 
 export function getScanSummary(comparisons: ComparisonResult[]) {
   return {
     matches: comparisons.filter((c) => c.status === 'match').length,
     mismatches: comparisons.filter((c) => c.status === 'mismatch').length,
     overDeclared: comparisons.filter((c) => c.status === 'over-declared').length,
     total: comparisons.length,
   };
 }