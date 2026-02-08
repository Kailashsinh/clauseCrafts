import { Answer } from '@/types/questions';
import { GeneratedClause } from '@/types/document';
import { getLegalBasis } from './legalBasis';
import type { CompanyDetails } from './companyDetails';

export type SectionKey =
  | 'introduction'
  | 'definitions'
  | 'data_collection'
  | 'use_of_data'
  | 'third_party'
  | 'cookies'
  | 'user_rights'
  | 'contact';

const SECTION_TITLES: Record<SectionKey, string> = {
  introduction: 'Introduction',
  definitions: 'Definitions',
  data_collection: 'Data Collection',
  use_of_data: 'Use of Data',
  third_party: 'Third-Party Services',
  cookies: 'Cookies',
  user_rights: 'User Rights',
  contact: 'Contact Information',
};

function clauseIdToSection(clauseId: string): SectionKey {
  const m: Record<string, SectionKey> = {
    'collect-email': 'data_collection',
    'collect-names': 'data_collection',
    'collect-phone': 'data_collection',
    'collect-ip-usage': 'data_collection',
    'user-accounts': 'data_collection',
    'collect-payment': 'data_collection',
    'use-cookies': 'cookies',
    'use-analytics': 'use_of_data',
    'show-ads': 'third_party',
    'third-party-sharing': 'third_party',
    'data-retention': 'use_of_data',
    'user-deletion': 'user_rights',
    'children-data': 'user_rights',
    'contact-email': 'contact',
  };
  return m[clauseId] || 'data_collection';
}

function buildParagraphContent(answer: Answer, documentId: string): { content: string; explanation_user: string; explanation_regulator: string } | null {
  const { answer: value, clauseId, questionText } = answer;
  const legalBasis = getLegalBasis(clauseId) || '';

  if (documentId === 'privacy-policy') {
    if (clauseId === 'collect-email' && value === true) {
      return {
        content: 'We collect email addresses from our users for communication, account management, and to deliver the services you request. Your email is stored securely and used only in accordance with this policy.',
        explanation_user: 'This paragraph explains that we collect your email and why.',
        explanation_regulator: legalBasis ? `This clause reflects our lawful basis under ${legalBasis} for processing contact data necessary to perform our contract and communicate with you.` : 'Processing is necessary for the performance of a contract and legitimate interests.',
      };
    }
    if (clauseId === 'collect-names' && value === true) {
      return {
        content: 'We collect names and other identifiers to personalize your experience, manage your account, and provide our services. This information is processed in line with applicable data protection laws.',
        explanation_user: 'We use your name to personalize the service and identify your account.',
        explanation_regulator: legalBasis ? `Lawful basis: ${legalBasis}. Processing is necessary for contract performance and service delivery.` : 'Processing necessary for contract and legitimate interests.',
      };
    }
    if (clauseId === 'collect-phone' && value === true) {
      return {
        content: 'We collect phone numbers where necessary for verification, account security, or direct communication regarding your use of our services. Such data is retained only as long as required for these purposes.',
        explanation_user: 'We may use your phone number for security or to contact you about your account.',
        explanation_regulator: legalBasis ? `Lawful basis: ${legalBasis}. Limited to verification and service-related communication.` : 'Processing for contract and security.',
      };
    }
    if (clauseId === 'collect-ip-usage' && value === true) {
      return {
        content: 'We collect IP addresses and usage data to improve our services, ensure security, and understand how our platform is used. This information is aggregated where possible and used in accordance with our legitimate interests.',
        explanation_user: 'We use technical data like IP and usage to run and improve the service safely.',
        explanation_regulator: legalBasis ? `Lawful basis: ${legalBasis}. Legitimate interests in security, analytics, and service improvement.` : 'Legitimate interests under GDPR.',
      };
    }
    if (clauseId === 'user-accounts' && value === true) {
      return {
        content: 'Users are required to create an account to access our services. Account information, including credentials and profile data, is stored securely and processed to provide and maintain your account.',
        explanation_user: 'Creating an account is required; we keep your account data secure.',
        explanation_regulator: legalBasis ? `Lawful basis: ${legalBasis}. Necessary for contract performance.` : 'Necessary for performance of contract.',
      };
    }
    if (clauseId === 'collect-payment' && value === true) {
      return {
        content: 'We collect and process payment information to complete transactions. Payment data is handled by secure, compliant payment processors and is retained only as necessary for billing, refunds, and legal obligations.',
        explanation_user: 'We use your payment details only to process payments securely.',
        explanation_regulator: legalBasis ? `Lawful basis and standards: ${legalBasis}. Payment data processed for contract performance and compliance.` : 'Contract performance; PCI DSS where applicable.',
      };
    }
    if (clauseId === 'use-cookies' && value === true) {
      return {
        content: 'We use cookies and similar technologies to enhance your experience, remember your preferences, and analyze how our platform is used. You can manage cookie settings through your browser.',
        explanation_user: 'We use cookies to make the site work better and understand usage; you can control them in your browser.',
        explanation_regulator: legalBasis ? `Relevant framework: ${legalBasis}. Consent or legitimate interest as appropriate for cookie type.` : 'ePrivacy/GDPR compliance for cookies.',
      };
    }
    if (clauseId === 'use-analytics' && value === true) {
      return {
        content: 'We use analytics tools to understand how visitors interact with our platform. This helps us improve our services, fix issues, and tailor content. Analytics data is typically aggregated and anonymized where possible.',
        explanation_user: 'We use analytics to improve the product; data is usually aggregated and not tied to you personally.',
        explanation_regulator: legalBasis ? `Lawful basis: ${legalBasis}. Legitimate interest in improving services.` : 'Legitimate interests for analytics.',
      };
    }
    if (clauseId === 'show-ads' && value === true) {
      return {
        content: 'We may display advertisements on our platform. Ad partners may use cookies and similar technologies to deliver relevant ads and measure effectiveness. You can manage ad preferences through your account or device settings.',
        explanation_user: 'We show ads; ad partners may use data to personalize them. You can adjust ad settings.',
        explanation_regulator: legalBasis ? `Lawful basis: ${legalBasis}. Consent or legitimate interest for advertising.` : 'Consent/legitimate interest for ads.',
      };
    }
    if (clauseId === 'third-party-sharing' && value === true) {
      return {
        content: 'We may share data with third-party service providers who assist in operating our platform, such as hosting, analytics, and customer support. These providers are bound by contractual obligations to protect your data and use it only for the purposes we specify.',
        explanation_user: 'We share data only with trusted partners who help us run the service, under strict rules.',
        explanation_regulator: legalBasis ? `Lawful basis: ${legalBasis}. Processors under Art. 28 GDPR.` : 'Processors under data processing agreements.',
      };
    }
    if (clauseId === 'data-retention' && typeof value === 'string' && value.trim()) {
      return {
        content: `We retain your personal data for as long as necessary to provide our services and fulfil the purposes described in this policy. Specifically, we retain user data for: ${value}. After this period, data is deleted or anonymized unless we are required to retain it by law.`,
        explanation_user: `We keep your data for ${value}, then delete or anonymize it unless the law requires us to keep it.`,
        explanation_regulator: legalBasis ? `Retention in line with ${legalBasis} and Art. 5(1)(e) GDPR (storage limitation).` : 'Storage limitation principle.',
      };
    }
    if (clauseId === 'user-deletion' && value === true) {
      return {
        content: 'You have the right to request deletion of your personal data at any time. We will process such requests in accordance with applicable law and will delete or anonymize your data unless we are required or permitted to retain it for legal reasons.',
        explanation_user: 'You can ask us to delete your data; we will do so where the law allows.',
        explanation_regulator: legalBasis ? `Right under ${legalBasis}. Implemented in line with Art. 17 GDPR.` : 'Right to erasure under GDPR.',
      };
    }
    if (clauseId === 'children-data' && value === true) {
      return {
        content: 'We may collect data from children under 13 only with verifiable parental consent and in compliance with applicable laws, including the Children\'s Online Privacy Protection Act (COPPA). Parents may review or request deletion of their child\'s data.',
        explanation_user: 'If we collect data from under-13s, we do so only with parental consent and under special rules.',
        explanation_regulator: legalBasis ? `Compliance with ${legalBasis}. Parental consent and COPPA requirements.` : 'COPPA and parental consent.',
      };
    }
    if (clauseId === 'contact-email' && typeof value === 'string' && value.trim()) {
      return {
        content: `For privacy-related inquiries, to exercise your rights, or to contact our data protection contact, please write to us at: ${value}. We will respond within the timeframes required by applicable law.`,
        explanation_user: 'Use this email for any privacy questions or to exercise your rights.',
        explanation_regulator: legalBasis ? `Required under ${legalBasis}. Art. 13(1)(a) GDPR contact information.` : 'Contact point for data subject rights.',
      };
    }
  }

  // Fallback: generic paragraph from existing clause content
  if (typeof value === 'boolean' && value) {
    const short: Record<string, string> = {
      'collect-email': 'We collect email addresses for communication and account management.',
      'collect-names': 'We collect names to personalize your experience.',
      'collect-phone': 'We collect phone numbers for verification and communication.',
      'collect-payment': 'We collect payment information to process transactions securely.',
      'user-accounts': 'Users are required to create accounts to access our services.',
      'use-cookies': 'We use cookies to enhance your experience and analyze usage.',
      'use-analytics': 'We use analytics to understand how our platform is used.',
      'show-ads': 'We display advertisements on our platform.',
      'third-party-sharing': 'We may share data with third parties for service provision.',
      'user-deletion': 'Users may request deletion of their personal data at any time.',
      'children-data': 'We may collect data from children under 13 with appropriate consent.',
    };
    const content = short[clauseId];
    if (content)
      return {
        content,
        explanation_user: `This reflects your answer to: "${questionText}".`,
        explanation_regulator: getLegalBasis(clauseId) ? `Legal basis: ${getLegalBasis(clauseId)}. Triggered by questionnaire.` : 'Triggered by your answers.',
      };
  }
  if (typeof value === 'string' && value.trim()) {
    return {
      content: value,
      explanation_user: `Your answer has been included: "${value}".`,
      explanation_regulator: 'Included from questionnaire response.',
    };
  }
  return null;
}

/**
 * Build paragraph-style clauses with sections, explanations, and legal basis.
 */
export function buildParagraphClauses(
  answersData: Answer[],
  documentId: string,
  _companyDetails: CompanyDetails
): GeneratedClause[] {
  const clauses: GeneratedClause[] = [];
  const seenSections = new Set<SectionKey>();

  answersData.forEach((answer) => {
    const built = buildParagraphContent(answer, documentId);
    if (!built) return;

    const section = clauseIdToSection(answer.clauseId);
    const legalBasis = getLegalBasis(answer.clauseId);

    const clause: GeneratedClause = {
      id: crypto.randomUUID(),
      clauseId: answer.clauseId,
      title: SECTION_TITLES[section],
      content: built.content,
      questionId: answer.questionId,
      questionText: answer.questionText,
      answer: answer.answer,
      explanation_user: built.explanation_user,
      explanation_regulator: built.explanation_regulator,
      legal_basis: legalBasis,
      trigger_fields: [answer.questionId],
      section: SECTION_TITLES[section],
    };
    clauses.push(clause);
    seenSections.add(section);
  });

  return clauses;
}

export { SECTION_TITLES };
