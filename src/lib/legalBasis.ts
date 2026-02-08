/**
 * Real legal references for clause explanations. Do not invent laws.
 */
export const LEGAL_BASIS_BY_CLAUSE: Record<string, string> = {
  'collect-email': 'GDPR Art. 6(1)(b)',
  'collect-names': 'GDPR Art. 6(1)(b)',
  'collect-phone': 'GDPR Art. 6(1)(b)',
  'collect-ip-usage': 'GDPR Art. 6(1)(f)',
  'user-accounts': 'GDPR Art. 6(1)(b)',
  'collect-payment': 'GDPR Art. 6(1)(b) + PCI DSS',
  'use-cookies': 'ePrivacy Directive / GDPR',
  'use-analytics': 'GDPR Art. 6(1)(f)',
  'show-ads': 'GDPR Art. 6(1)(f)',
  'third-party-sharing': 'GDPR Art. 6(1)(b) and (f)',
  'data-retention': 'GDPR Art. 5(1)(e)',
  'user-deletion': 'GDPR Art. 17',
  'children-data': 'COPPA',
  'contact-email': 'GDPR Art. 13(1)(a)',
  'analytics-used': 'GDPR Art. 6(1)(f)',
  'ads-used': 'GDPR Art. 6(1)(f)',
  'payment-gateways': 'GDPR Art. 6(1)(b) + PCI DSS',
  'email-services': 'GDPR Art. 6(1)(b)',
  'eu-users': 'GDPR',
  'california-users': 'CCPA',
};

export function getLegalBasis(clauseId: string): string | undefined {
  return LEGAL_BASIS_BY_CLAUSE[clauseId];
}
