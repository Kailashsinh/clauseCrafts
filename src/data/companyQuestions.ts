import { Question } from '@/types/questions';

/** Company Information questions shown before policy-specific questions on all policy types */
export const COMPANY_INFO_QUESTIONS: Question[] = [
  {
    id: 'company-name',
    clauseId: 'company-name',
    text: 'Company Name',
    type: 'text',
    placeholder: 'e.g., Acme Inc.',
    required: false,
  },
  {
    id: 'product-name',
    clauseId: 'product-name',
    text: 'Product Name (Website / App / API / Platform)',
    type: 'text',
    placeholder: 'e.g., MyApp, example.com',
    required: false,
  },
  {
    id: 'support-email',
    clauseId: 'support-email',
    text: 'Support / Enquiry Email',
    type: 'text',
    placeholder: 'support@example.com',
    required: false,
  },
  {
    id: 'customer-care-phone',
    clauseId: 'customer-care-phone',
    text: 'Customer Care / Enquiry Phone Number',
    type: 'text',
    placeholder: '+1-000-000-0000',
    required: false,
  },
  {
    id: 'company-address',
    clauseId: 'company-address',
    text: 'Company Address',
    type: 'text',
    placeholder: '123 Main St, City, Country',
    required: false,
  },
  {
    id: 'governing-law',
    clauseId: 'governing-law',
    text: 'Country / Governing Law',
    type: 'text',
    placeholder: 'e.g., England and Wales, State of California, USA',
    required: false,
  },
];
