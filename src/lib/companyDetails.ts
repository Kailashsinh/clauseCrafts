import type { Answer } from '@/types/questions';

/**
 * Company details inserted into generated policies.
 * User values override defaults when provided; defaults apply only when fields are empty.
 */
export interface CompanyDetails {
  companyName: string;
  productOrWebsiteName: string;
  contactEmail: string;
  customerSupportNumber: string;
  headOfficeAddress: string;
  governingLaw: string;
  effectiveDate: string;
  lastUpdatedDate: string;
}

export const DEFAULT_COMPANY_DETAILS: CompanyDetails = {
  companyName: 'ClauseCraft Technologies',
  productOrWebsiteName: 'Our Product',
  contactEmail: 'support@clausecraft.app',
  customerSupportNumber: '+1-000-000-0000',
  headOfficeAddress: '221B Baker Street, London, UK',
  governingLaw: 'England and Wales',
  effectiveDate: '',
  lastUpdatedDate: '',
};

export function withEffectiveDates(details: CompanyDetails, effectiveDate: string, lastUpdatedDate: string): CompanyDetails {
  return {
    ...details,
    effectiveDate: details.effectiveDate || effectiveDate,
    lastUpdatedDate: details.lastUpdatedDate || lastUpdatedDate,
  };
}

/** Map clause IDs from company questions to CompanyDetails fields */
const ANSWER_TO_FIELD: Record<string, keyof CompanyDetails> = {
  'company-name': 'companyName',
  'product-name': 'productOrWebsiteName',
  'support-email': 'contactEmail',
  'customer-care-phone': 'customerSupportNumber',
  'company-address': 'headOfficeAddress',
  'governing-law': 'governingLaw',
};

/**
 * Merge company details from questionnaire answers.
 * User values override defaults when non-empty; defaults apply when fields are empty.
 */
export function mergeCompanyDetailsFromAnswers(answers: Answer[], effectiveDate: string, lastUpdatedDate: string): CompanyDetails {
  const result = { ...DEFAULT_COMPANY_DETAILS, effectiveDate, lastUpdatedDate };

  answers.forEach((a) => {
    const field = ANSWER_TO_FIELD[a.clauseId];
    if (!field) return;
    const val = typeof a.answer === 'string' ? (a.answer as string).trim() : '';
    if (val) (result as Record<string, string>)[field] = val;
  });

  return result;
}
