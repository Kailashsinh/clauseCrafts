import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { QuestionEngine } from '@/components/QuestionEngine';
import { documentTypes } from '@/data/documentTypes';
import { Answer } from '@/types/questions';
import { GeneratedClause } from '@/types/document';
import { useDocumentStore } from '@/store/documentStore';
import { useQuestionStore } from '@/store/questionStore';
import { useScanStore, detectServicesFromDomains, createFeatureSnapshot } from '@/store/scanStore';
import { useWebsiteStore, ScanSnapshot } from '@/store/websiteStore';
import { generatePolicyHtml } from '@/lib/documentExport';
import { buildEssayClauses } from '@/lib/policyEssayBuilder';
import { mergeCompanyDetailsFromAnswers, withEffectiveDates } from '@/lib/companyDetails';
import { COMPANY_INFO_QUESTIONS } from '@/data/companyQuestions';
import { compareSnapshotWithClauses } from '@/lib/scanComparison';
import { ScanResult } from '@/types/scan';
import { ArrowLeft, Feather, RefreshCw, Copy, Check, Scan, History, FileText, Loader2, FilePlus, Menu } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';

// Components
import { DocumentSidebar } from '@/components/document/DocumentSidebar';
import { ClauseCard } from '@/components/document/ClauseCard';
import { ExplainClauseModal } from '@/components/document/ExplainClauseModal';
import { DownloadMenu } from '@/components/document/DownloadMenu';
import { HtmlCodeView } from '@/components/document/HtmlCodeView';
import { VersionHistory } from '@/components/document/VersionHistory';
import { StepProgress } from '@/components/document/StepProgress';
import { LegalDisclaimer } from '@/components/document/LegalDisclaimer';
import { IntegrationSnippets } from '@/components/document/IntegrationSnippets';
import { VoiceReader } from '@/components/document/VoiceReader';
import { WebsiteSelector } from '@/components/document/WebsiteSelector';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TechnicalScanForm } from '@/components/scan/TechnicalScanForm';
import { ScanResults } from '@/components/scan/ScanResults';
import { DetectedServicesCard } from '@/components/scan/DetectedServicesCard';
import { SuggestionCards } from '@/components/scan/SuggestionCards';
import { ScanTimeline } from '@/components/scan/ScanTimeline';

// Clause generators (imported logic)
const generateClauseContent = (answer: Answer, documentId: string): { title: string; content: string } | null => {
  const { answer: value, clauseId } = answer;
  
  // Privacy Policy
  if (documentId === 'privacy-policy') {
    if (typeof value === 'boolean') {
      if (!value) return null;
      const clauseMap: Record<string, { title: string; content: string }> = {
        'collect-email': { title: 'Email Collection', content: 'We collect email addresses from our users for communication and account management purposes.' },
        'collect-names': { title: 'Name Collection', content: 'We collect names from our users to personalize their experience and for identification purposes.' },
        'collect-phone': { title: 'Phone Collection', content: 'We collect phone numbers from our users for verification and direct communication purposes.' },
        'collect-ip-usage': { title: 'IP & Usage Data', content: 'We collect IP addresses and usage data to improve our services, ensure security, and analyze how our platform is used.' },
        'user-accounts': { title: 'User Accounts', content: 'Users are required to create accounts to access our services. Account information is stored securely.' },
        'collect-payment': { title: 'Payment Information', content: 'We collect payment information to process transactions securely.' },
        'use-cookies': { title: 'Cookie Usage', content: 'We use cookies to enhance user experience and analyze site traffic.' },
        'use-analytics': { title: 'Analytics', content: 'We use analytics tools to understand how users interact with our platform.' },
        'show-ads': { title: 'Advertisements', content: 'We display advertisements on our platform.' },
        'third-party-sharing': { title: 'Third Party Sharing', content: 'We may share user data with third parties for service provision.' },
        'user-deletion': { title: 'Data Deletion', content: 'Users may request deletion of their personal data at any time.' },
        'children-data': { title: 'Children\'s Data', content: 'We collect data from children under 13 with appropriate consent.' },
      };
      return clauseMap[clauseId] || null;
    }
    if (typeof value === 'string' && value.trim()) {
      if (clauseId === 'data-retention') return { title: 'Data Retention', content: `We retain user data for: ${value}.` };
      if (clauseId === 'contact-email') return { title: 'Contact Information', content: `For privacy inquiries, contact us at: ${value}` };
    }
    return null;
  }

  // Terms & Conditions
  if (documentId === 'terms-conditions') {
    if (typeof value === 'boolean') {
      const positiveMap: Record<string, { title: string; content: string }> = {
        'account-required': { title: 'Account Required', content: 'An account is required to access and use our service.' },
        'account-termination': { title: 'Account Termination', content: 'Users may terminate their accounts at any time.' },
        'admin-suspension': { title: 'Admin Suspension', content: 'We reserve the right to suspend user accounts for violations.' },
        'user-content': { title: 'User Content', content: 'Users may submit content to our platform.' },
        'service-modification': { title: 'Service Modification', content: 'We may modify the service without prior notice.' },
        'bot-usage': { title: 'Bot Usage', content: 'Automated or bot usage is permitted.' },
        'liability-limitation': { title: 'Liability Limitation', content: 'Our liability is limited to the maximum extent permitted by law.' },
        'as-is-service': { title: 'As-Is Service', content: 'This service is provided "as-is" without warranties.' },
      };
      const negativeMap: Record<string, { title: string; content: string }> = {
        'account-required': { title: 'Account Required', content: 'No account is required to use our service.' },
        'account-termination': { title: 'Account Termination', content: 'Users cannot self-terminate accounts.' },
        'admin-suspension': { title: 'Admin Suspension', content: 'Administrators cannot suspend user accounts.' },
        'user-content': { title: 'User Content', content: 'User-generated content is not permitted.' },
        'service-modification': { title: 'Service Modification', content: 'We will notify before modifying the service.' },
        'bot-usage': { title: 'Bot Usage', content: 'Automated or bot usage is prohibited.' },
        'liability-limitation': { title: 'Liability Limitation', content: 'We accept liability within legal bounds.' },
        'as-is-service': { title: 'As-Is Service', content: 'We provide warranties for our service.' },
      };
      return value ? positiveMap[clauseId] : negativeMap[clauseId] || null;
    }
    if (typeof value === 'string' && value.trim()) {
      if (clauseId === 'minimum-age') return { title: 'Age Requirement', content: value === 'No minimum age' ? 'No minimum age requirement.' : `Minimum age: ${value}.` };
      if (clauseId === 'content-ownership') return { title: 'Content Ownership', content: value };
      if (clauseId === 'governing-law') return { title: 'Governing Law', content: `Governed by laws of ${value}.` };
    }
    return null;
  }

  // Cookies Policy
  if (documentId === 'cookies-policy') {
    if (clauseId === 'uses-cookies' && typeof value === 'boolean') {
      return value 
        ? { title: 'Cookie Usage', content: 'Our website uses cookies to enhance your browsing experience.' }
        : { title: 'Cookie Usage', content: 'Our website does not use cookies.' };
    }
    if (typeof value === 'boolean' && value) {
      const map: Record<string, { title: string; content: string }> = {
        'third-party-cookies': { title: 'Third-Party Cookies', content: 'We use third-party cookies from trusted partners.' },
        'cookie-disable': { title: 'Disabling Cookies', content: 'You can disable cookies through browser settings.' },
      };
      return map[clauseId] || null;
    }
    if (Array.isArray(value) && value.length > 0 && clauseId === 'cookie-types') {
      return { title: 'Cookie Types', content: `We use: ${value.join(', ')}.` };
    }
    if (typeof value === 'string' && value.trim() && clauseId === 'cookie-retention') {
      return { title: 'Cookie Retention', content: `Cookies retained for: ${value}.` };
    }
    return null;
  }

  // EULA
  if (documentId === 'eula') {
    if (typeof value === 'string' && value.trim()) {
      if (clauseId === 'software-pricing') return { title: 'Software Pricing', content: `This software is: ${value}.` };
      if (clauseId === 'license-scope') return { title: 'License Scope', content: `License grants: ${value}.` };
    }
    if (typeof value === 'boolean') {
      const positiveMap: Record<string, { title: string; content: string }> = {
        'redistribution': { title: 'Redistribution', content: 'Redistribution IS ALLOWED.' },
        'modification': { title: 'Modification', content: 'Modification IS ALLOWED.' },
        'reverse-engineering': { title: 'Reverse Engineering', content: 'Reverse engineering IS ALLOWED.' },
        'license-revocable': { title: 'License Revocability', content: 'This license IS REVOCABLE.' },
        'software-as-is': { title: 'As-Is Software', content: 'Software provided "AS-IS" without warranties.' },
        'updates-provided': { title: 'Updates', content: 'Updates WILL BE PROVIDED.' },
      };
      const negativeMap: Record<string, { title: string; content: string }> = {
        'redistribution': { title: 'Redistribution', content: 'Redistribution is STRICTLY PROHIBITED.' },
        'modification': { title: 'Modification', content: 'Modification is STRICTLY PROHIBITED.' },
        'reverse-engineering': { title: 'Reverse Engineering', content: 'Reverse engineering is STRICTLY PROHIBITED.' },
        'license-revocable': { title: 'License Revocability', content: 'This license is NON-REVOCABLE.' },
        'software-as-is': { title: 'As-Is Software', content: 'We provide warranties for this software.' },
        'updates-provided': { title: 'Updates', content: 'Updates are NOT GUARANTEED.' },
      };
      return value ? positiveMap[clauseId] : negativeMap[clauseId] || null;
    }
    return null;
  }

  // Disclaimer
  if (documentId === 'disclaimer') {
    if (typeof value === 'boolean') {
      const positiveMap: Record<string, { title: string; content: string }> = {
        'informational-only': { title: 'Informational Content', content: 'Content is for informational purposes only.' },
        'professional-advice': { title: 'Professional Advice', content: 'We provide professional advice.' },
        'accuracy-guaranteed': { title: 'Accuracy', content: 'We guarantee accuracy of information.' },
        'external-links': { title: 'External Links', content: 'Site contains external links; we are not responsible for them.' },
        'earnings-guaranteed': { title: 'Earnings', content: 'We guarantee specific earnings or results.' },
        'user-liability': { title: 'User Liability', content: 'We accept liability for user actions.' },
      };
      const negativeMap: Record<string, { title: string; content: string }> = {
        'informational-only': { title: 'Informational Content', content: 'Content may include actionable recommendations.' },
        'professional-advice': { title: 'Professional Advice', content: 'We do NOT provide professional advice.' },
        'accuracy-guaranteed': { title: 'Accuracy', content: 'We do NOT guarantee accuracy.' },
        'external-links': { title: 'External Links', content: 'Site does not contain external links.' },
        'earnings-guaranteed': { title: 'Earnings', content: 'We do NOT guarantee earnings or results.' },
        'user-liability': { title: 'User Liability', content: 'We are NOT liable for user actions.' },
      };
      return value ? positiveMap[clauseId] : negativeMap[clauseId] || null;
    }
    return null;
  }

  // Return & Refund
  if (documentId === 'return-refund') {
    if (clauseId === 'refunds-offered' && typeof value === 'boolean') {
      return value
        ? { title: 'Refund Policy', content: 'We offer refunds as detailed in this policy.' }
        : { title: 'Refund Policy', content: 'No refunds are provided. All sales are final.' };
    }
    if (typeof value === 'string' && value.trim()) {
      const map: Record<string, string> = {
        'refund-period': 'Refund Period',
        'refund-type': 'Refund Type',
        'product-type': 'Product Type',
        'return-shipping': 'Return Shipping',
        'refund-method': 'Refund Method',
        'refund-request': 'Refund Request',
      };
      if (map[clauseId]) return { title: map[clauseId], content: value };
    }
    return null;
  }

  // Acceptable Use
  if (documentId === 'acceptable-use') {
    if (typeof value === 'string' && value.trim() && clauseId === 'violation-consequences') {
      return { title: 'Violation Consequences', content: `Violations result in: ${value}.` };
    }
    if (typeof value === 'boolean' && value) {
      const map: Record<string, { title: string; content: string }> = {
        'illegal-prohibited': { title: 'Illegal Use', content: 'Illegal use is STRICTLY PROHIBITED.' },
        'spam-prohibited': { title: 'Spam', content: 'Spam and unsolicited messages are STRICTLY PROHIBITED.' },
        'harassment-prohibited': { title: 'Harassment', content: 'Harassment is STRICTLY PROHIBITED.' },
        'hacking-prohibited': { title: 'Hacking', content: 'Hacking and unauthorized access are STRICTLY PROHIBITED.' },
        'abuse-prohibited': { title: 'Service Abuse', content: 'Abuse of service is STRICTLY PROHIBITED.' },
      };
      return map[clauseId] || null;
    }
    return null;
  }

  return null;
};

// Suggested clause content for auto-suggestions
const SUGGESTED_CLAUSES: Record<string, { title: string; content: string; clauseId: string }> = {
  analytics_used: {
    title: 'Analytics Disclosure',
    content: 'We use analytics tools to understand how visitors interact with our website and to improve our services.',
    clauseId: 'auto-analytics',
  },
  ads_used: {
    title: 'Advertising Disclosure',
    content: 'We display third-party advertisements and use advertising tracking technologies to serve relevant ads.',
    clauseId: 'auto-ads',
  },
  payments_used: {
    title: 'Payment Processing',
    content: 'We collect and process payment information through secure third-party payment processors.',
    clauseId: 'auto-payments',
  },
  third_party_cookies_used: {
    title: 'Third-Party Cookies',
    content: 'We use third-party cookies for analytics, advertising, and functionality purposes.',
    clauseId: 'auto-cookies',
  },
  authentication_used: {
    title: 'Authentication Services',
    content: 'We use third-party authentication services to verify user identity and provide secure login options.',
    clauseId: 'auto-auth',
  },
  marketing_used: {
    title: 'Marketing Tools',
    content: 'We use marketing tools to communicate with users and analyze user engagement.',
    clauseId: 'auto-marketing',
  },
  cdn_used: {
    title: 'CDN Services',
    content: 'We use content delivery networks to improve website performance and loading times.',
    clauseId: 'auto-cdn',
  },
  media_used: {
    title: 'Embedded Media',
    content: 'We embed media content from third-party platforms like YouTube and Vimeo.',
    clauseId: 'auto-media',
  },
  error_monitoring_used: {
    title: 'Error Monitoring',
    content: 'We use error monitoring services to identify and fix issues with our website.',
    clauseId: 'auto-errors',
  },
  other_services_used: {
    title: 'Other Third-Party Services',
    content: 'We use various third-party services to enhance our website functionality.',
    clauseId: 'auto-other',
  },
};

const GenerateDocument = () => {
  const { documentId } = useParams<{ documentId: string }>();
  const [searchParams] = useSearchParams();
  const domainId = searchParams.get('domain');
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'preview' | 'html' | 'history' | 'scan' | 'timeline'>('preview');
  const [highlightedClause] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showScanOption, setShowScanOption] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [explainClause, setExplainClause] = useState<GeneratedClause | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const {
    documentId: storeDocumentId,
    clauses,
    setClauses,
    markdown,
    setMarkdown,
    answers,
    setAnswers,
    versions,
    currentVersionId,
    saveVersion,
    restoreVersion,
    updateAnswer,
    setDocument,
    clearDocument,
  } = useDocumentStore();

  const {
    isScanning,
    scanResult,
    setScanning,
    setScanResult,
    setScanUrl,
    scanUrl,
  } = useScanStore();

  const {
    saveProject,
    addScanSnapshot,
    getScanHistory,
    getRecentWebsites,
    getProject,
    setCurrentDomain,
  } = useWebsiteStore();

  const { clearAnswers } = useQuestionStore();

  const document = documentTypes.find((d) => d.id === documentId);

  // Reset state when policy type or domain changes - never show stale content
  useEffect(() => {
    if (!documentId) return;

    const storeMatchesCurrent = storeDocumentId === documentId;
    if (!storeMatchesCurrent) {
      clearDocument();
      clearAnswers();
      setScanResult(null);
    }
  }, [documentId, storeDocumentId, clearDocument, clearAnswers, setScanResult]);

  // Reset when domain changes (e.g. user switches domain in URL)
  const prevDomainRef = useRef<string | null>(null);
  useEffect(() => {
    if (!documentId) return;
    if (prevDomainRef.current !== null && prevDomainRef.current !== domainId) {
      clearDocument();
      clearAnswers();
      setScanResult(null);
    }
    prevDomainRef.current = domainId;
  }, [domainId, documentId, clearDocument, clearAnswers, setScanResult]);

  const steps = [
    { id: 'select', label: 'Select' },
    { id: 'questions', label: 'Questions' },
    { id: 'review', label: 'Review' },
    { id: 'scan', label: 'Scan' },
  ];

  const currentStep = scanResult ? 4 : clauses.length > 0 ? 3 : 1;

  // Get scan history for current URL
  const scanHistory = useMemo(() => {
    if (!scanUrl) return [];
    return getScanHistory(scanUrl);
  }, [scanUrl, getScanHistory]);

  // Get mismatches for suggestion cards
  const mismatches = useMemo(() => {
    if (!scanResult) return [];
    return scanResult.comparisons.filter((c) => c.status === 'mismatch');
  }, [scanResult]);

  // Show scan option after document is generated
  useEffect(() => {
    if (clauses.length > 0) {
      const timer = setTimeout(() => setShowScanOption(true), 500);
      return () => clearTimeout(timer);
    }
  }, [clauses.length]);

  const dateFormatted = useMemo(
    () =>
      new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
    []
  );

  const companyDetails = useMemo(
    () =>
      answers.length > 0
        ? mergeCompanyDetailsFromAnswers(answers, dateFormatted, dateFormatted)
        : mergeCompanyDetailsFromAnswers([], dateFormatted, dateFormatted),
    [answers, dateFormatted]
  );

  const html = useMemo(() => {
    if (!document || clauses.length === 0) return '';
    return generatePolicyHtml(document.name, clauses, dateFormatted, companyDetails);
  }, [document, clauses, dateFormatted, companyDetails]);

  const generateDocument = useCallback((answersData: Answer[]) => {
    if (!document || !documentId) return;

    const date = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    const company = mergeCompanyDetailsFromAnswers(answersData, date, date);

    if (!company.companyName.trim() || !company.productOrWebsiteName.trim()) {
      toast({
        title: 'Using default company details',
        description: 'Company name or product name was empty. Defaults have been applied. You can edit and regenerate.',
        variant: 'default',
      });
    }

    setIsGenerating(true);

    const generatedClauses = buildEssayClauses(answersData, documentId, company);

    let md = `# ${document.name}\n\n*Generated on ${date} using ClauseCraft*\n\n`;
    md += `**${company.companyName}**${company.productOrWebsiteName ? ` – ${company.productOrWebsiteName}` : ''}\n\n`;
    md += `Effective: ${company.effectiveDate}  |  Last updated: ${company.lastUpdatedDate}\n\n---\n\n`;
    const bySection = new Map<string, GeneratedClause[]>();
    generatedClauses.forEach((c) => {
      const sec = c.section || c.title;
      if (!bySection.has(sec)) bySection.set(sec, []);
      bySection.get(sec)!.push(c);
    });
    bySection.forEach((clist, sectionTitle) => {
      md += `## ${sectionTitle}\n\n`;
      clist.forEach((c) => { md += `${c.content}\n\n`; });
    });
    md += `## Contact Information\n\n`;
    md += `${company.companyName}, ${company.headOfficeAddress}. Email: ${company.contactEmail}. Customer support: ${company.customerSupportNumber}\n\n`;
    md += `---\n\n## Disclaimer\n\n**This tool does not provide legal advice.** This document was generated using ClauseCraft based on your inputs. Please consult a qualified legal professional before using this document.\n`;

    const htmlContent = generatePolicyHtml(document.name, generatedClauses, date, company);

    setDocument(documentId, document.name);
    setAnswers(answersData);
    setClauses(generatedClauses);
    setMarkdown(md);
    saveVersion();

    if (user && domainId && documentId) {
      (supabase
        .from('policies') as any)
        .insert({
          domain_id: domainId,
          policy_type: documentId,
          content_html: htmlContent,
          content_markdown: md,
          clauses_json: JSON.parse(JSON.stringify(generatedClauses)),
          answers_json: JSON.parse(JSON.stringify(answersData)),
        })
        .then(({ error }: any) => {
          if (error) {
            console.error('Error saving policy:', error);
          }
        });
    }

    setIsGenerating(false);

    toast({
      title: 'Document Generated!',
      description: `Your ${document.name} is ready for review.`,
    });
  }, [document, documentId, domainId, user, setDocument, setAnswers, setClauses, setMarkdown, saveVersion]);

  const handleRegenerate = useCallback(() => {
    if (answers.length > 0) {
      generateDocument(answers);
      toast({
        title: 'Document Regenerated',
        description: 'Your document has been updated with new content.',
      });
    }
  }, [answers, generateDocument]);

  // Add clause from suggestion
  const handleAddClause = useCallback((feature: string, featureKey: string) => {
    const suggestion = SUGGESTED_CLAUSES[featureKey];
    if (!suggestion) return;

    const newClause: GeneratedClause = {
      id: crypto.randomUUID(),
      clauseId: suggestion.clauseId,
      title: suggestion.title,
      content: suggestion.content,
      questionId: `auto-${featureKey}`,
      questionText: `Auto-detected: ${feature}`,
      answer: true,
    };

    const updatedClauses = [...clauses, newClause];
    setClauses(updatedClauses);

    // Update markdown
    const date = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    
    let md = `# ${document?.name || 'Document'}\n\n*Generated on ${date} using ClauseCraft*\n\n---\n\n`;
    updatedClauses.forEach((clause, index) => {
      md += `### ${index + 1}. ${clause.title}\n\n${clause.content}\n\n*Generated from question: "${clause.questionText}"*\n\n---\n\n`;
    });
    md += `## Disclaimer\n\n**This tool does not provide legal advice.** This document was generated using ClauseCraft based on your inputs.\n`;
    
    setMarkdown(md);
    saveVersion();
  }, [clauses, setClauses, setMarkdown, saveVersion, document]);

  // Technical scan handler
  const handleScan = useCallback(async (url: string) => {
    setScanning(true);
    setScanUrl(url);
    
    try {
      // Simulate scanning - in production, this would call a backend API
      await new Promise((resolve) => setTimeout(resolve, 2000));
      
      // Parse the URL to get the base domain
      const urlObj = new URL(url);
      const baseDomain = urlObj.hostname.replace(/^www\./, '');
      
      // Simulated detected domains (in production, this would come from actual scanning)
      const simulatedDomains = [
        'google-analytics.com',
        'googletagmanager.com',
         baseDomain,
      ];
      
      // Add more services based on random chance (simulating real detection)
      if (Math.random() > 0.5) simulatedDomains.push('stripe.com');
      if (Math.random() > 0.5) simulatedDomains.push('facebook.net');
      if (Math.random() > 0.3) simulatedDomains.push('cloudflare.com');
      if (Math.random() > 0.7) simulatedDomains.push('hotjar.com');
      if (Math.random() > 0.6) simulatedDomains.push('intercom.io');
      
      const services = detectServicesFromDomains(simulatedDomains, baseDomain);
      const snapshot = createFeatureSnapshot(services);
      const comparisons = compareSnapshotWithClauses(snapshot, clauses, services);
      
      const result: ScanResult = {
        url,
        scannedAt: new Date(),
        services,
        snapshot,
        comparisons,
      };
      
      setScanResult(result);
      setActiveTab('scan');

      // Save scan snapshot to website store
      const scanSnapshot: ScanSnapshot = {
        id: crypto.randomUUID(),
        scanDate: new Date(),
        url,
        detectedFeatures: snapshot,
        thirdPartyDomains: services.map(s => s.domain),
        services,
      };
      addScanSnapshot(url, scanSnapshot);

      // Save project data (localStorage for guest)
      saveProject(url, url, {
        policyType: documentId,
        answers,
        clauses,
        markdown,
      });

      // Save scan to database if logged in with domain
      if (user && domainId) {
        const mismatchCount = comparisons.filter(c => c.status === 'mismatch').length;
        (supabase
          .from('scans') as any)
          .insert({
            domain_id: domainId,
            snapshot_json: {
              services: services.map(s => ({ domain: s.domain, category: s.category, name: s.name })),
              features: snapshot,
              comparisons: comparisons.map(c => ({ feature: c.feature, status: c.status })),
              mismatches: mismatchCount,
              url,
            },
          })
          .then(({ error }: any) => {
            if (error) console.error('Error saving scan:', error);
          });
      }
      
      toast({
        title: 'Scan Complete',
        description: `Found ${services.length} third-party services on your website.`,
      });
    } catch (_error) {
      toast({
         title: 'Scan Failed',
         description: 'Unable to scan the website. Please check the URL and try again.',
         variant: 'destructive',
      });
    } finally {
      setScanning(false);
    }
  }, [clauses, answers, markdown, setScanning, setScanUrl, setScanResult, addScanSnapshot, saveProject]);

  const handleAnswerUpdate = useCallback((questionId: string, newAnswer: string | boolean | string[]) => {
    updateAnswer(questionId, newAnswer);
    toast({
      title: 'Answer Updated',
      description: 'Click "Regenerate" to update the document.',
    });
  }, [updateAnswer]);

  const handleCopyMarkdown = useCallback(async () => {
    await navigator.clipboard.writeText(markdown);
    setCopied(true);
    toast({ title: 'Copied!', description: 'Markdown copied to clipboard' });
    setTimeout(() => setCopied(false), 2000);
  }, [markdown]);

  const handleRestoreVersion = useCallback((versionId: string) => {
    restoreVersion(versionId);
    toast({
      title: 'Version Restored',
      description: 'Document restored to selected version.',
    });
  }, [restoreVersion]);

  // Handle website selection from recent projects - only load if policy type matches
  const handleWebsiteSelect = useCallback((domain: string) => {
    const project = getProject(domain);
    if (project) {
      setCurrentDomain(domain);
      const policyMatches = !project.policyType || project.policyType === documentId;
      if (policyMatches && project.answers.length > 0) {
        setAnswers(project.answers);
      }
      if (policyMatches && project.clauses.length > 0) {
        setClauses(project.clauses);
      }
      if (policyMatches && project.markdown) {
        setMarkdown(project.markdown);
      }
      if (policyMatches && project.clauses.length > 0) {
        setDocument(documentId!, document?.name ?? '');
      }
      toast({
        title: policyMatches ? 'Project Loaded' : 'New Project',
        description: policyMatches ? `Loaded data for ${domain}` : `Starting fresh for ${domain}`,
      });
    }
  }, [getProject, setCurrentDomain, setAnswers, setClauses, setMarkdown, setDocument, documentId, document?.name]);

  const handleNewProject = useCallback(() => {
    setCurrentDomain(null);
    clearDocument();
    clearAnswers();
  }, [setCurrentDomain, clearDocument, clearAnswers]);

  const handleStartNewPolicy = useCallback(() => {
    clearDocument();
    clearAnswers();
    navigate('/select');
  }, [clearDocument, clearAnswers, navigate]);

  if (!document) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Document not found</p>
      </div>
    );
  }

  // Only show document when it matches current policy type - prevents stale content
  const hasDocument = clauses.length > 0 && storeDocumentId === documentId;
  const recentWebsites = getRecentWebsites();

  return (
    <div className="min-h-screen gradient-bg-hero overflow-x-hidden">
      {/* Sidebar */}
      {hasDocument && (
        <DocumentSidebar
          documentName={document.name}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          hasDocument={hasDocument}
          mobileOpen={sidebarOpen}
          onMobileOpenChange={setSidebarOpen}
        />
      )}

      {/* Main Content */}
      <main className={hasDocument ? 'lg:ml-64 transition-all duration-300' : ''}>
        {/* Navigation */}
        <nav className="fixed top-0 left-0 right-0 z-30 bg-background/80 backdrop-blur-lg border-b border-border/50">
          <div className={`container mx-auto px-4 sm:px-6 lg:px-8 ${hasDocument ? 'lg:ml-64' : ''}`}>
            <div className="flex items-center justify-between h-16 gap-2">
              <div className="flex items-center gap-2 sm:gap-4 min-w-0">
                {hasDocument && (
                  <Button variant="ghost" size="icon" className="lg:hidden shrink-0" onClick={() => setSidebarOpen(true)}>
                    <Menu className="w-5 h-5" />
                  </Button>
                )}
                {!hasDocument && (
                  <Button variant="ghost" size="icon" onClick={() => navigate('/select')}>
                    <ArrowLeft className="w-5 h-5" />
                  </Button>
                )}
                {!hasDocument && (
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 rounded-xl gradient-bg-primary flex items-center justify-center">
                      <Feather className="w-5 h-5 text-primary-foreground" />
                    </div>
                    <span className="font-display font-bold text-xl">ClauseCraft</span>
                  </div>
                )}
              </div>

              {hasDocument && (
                <div className="flex flex-wrap items-center gap-2 sm:gap-3 justify-end min-w-0">
                  <span className="hidden sm:inline-flex">
                    <VoiceReader text={markdown} documentName={document.name} />
                  </span>
                  {scanHistory.length > 0 && (
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setActiveTab('timeline')}
                      className="gap-1 hidden md:flex"
                    >
                      <History className="w-4 h-4" />
                      History
                    </Button>
                  )}
                  {!scanResult && (
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setActiveTab('scan')}
                      className="gap-1 hidden md:flex"
                      title="Available after document is generated"
                    >
                      <Scan className="w-4 h-4" />
                      Technical Scan
                    </Button>
                  )}
                  <Button variant="outline" size="sm" onClick={handleStartNewPolicy}>
                    <FilePlus className="w-4 h-4 mr-1" />
                    Start New Policy
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleRegenerate}>
                    <RefreshCw className="w-4 h-4 mr-1" />
                    Regenerate
                  </Button>
                  <Button variant="ghost" size="sm" onClick={handleCopyMarkdown}>
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </Button>
                  <DownloadMenu markdown={markdown} html={html} documentName={document.name} />
                </div>
              )}
            </div>
          </div>
        </nav>

        {/* Content Area */}
        <div className="pt-24 pb-20 px-4 sm:px-6 lg:px-8">
          <div className={`container mx-auto ${hasDocument ? 'max-w-5xl' : 'max-w-3xl'}`}>
            {/* Step Progress */}
            {!hasDocument && (
              <div className="mb-8">
                <StepProgress steps={steps} currentStep={currentStep} />
              </div>
            )}

            {!hasDocument ? (
              <>
                {/* Header */}
                <div className="text-center mb-12 opacity-0 animate-fade-in stagger-1">
                  <div
                    className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${document.color} flex items-center justify-center mx-auto mb-6 shadow-lg`}
                  >
                    <Feather className="w-10 h-10 text-white" />
                  </div>
                  <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground mb-4">
                    {document.name}
                  </h1>
                  <p className="text-muted-foreground text-lg">{document.description}</p>
                </div>

                {/* Disclaimer */}
                <div className="mb-8">
                  <LegalDisclaimer variant="inline" />
                </div>

                {/* Question Engine */}
                <div className="space-y-6">
                  <div className="rounded-2xl border-2 border-dashed border-border/50 p-6 bg-muted/20">
                    <h3 className="font-display text-lg font-semibold text-foreground mb-4">Questionnaire</h3>
                    <p className="text-sm text-muted-foreground mb-6">
                      First provide your company details (optional—defaults will be used if left blank). Then answer the policy-specific questions.
                    </p>
                    <QuestionEngine
                      questions={[...COMPANY_INFO_QUESTIONS, ...document.questions]}
                      onComplete={generateDocument}
                      isGenerating={isGenerating}
                    />
                  </div>
                  <div className="rounded-2xl border-2 border-dashed border-border/50 p-8 bg-muted/20 min-h-[200px]">
                    <h3 className="font-display text-lg font-semibold text-foreground mb-4">Preview</h3>
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                      <FileText className="w-12 h-12 text-muted-foreground/50 mb-4" />
                      <p className="text-muted-foreground max-w-md">
                        No document generated yet. Please answer the questions and click Generate.
                      </p>
                    </div>
                  </div>

                  {/* Saved Policies */}
                  {recentWebsites.length > 0 && (
                    <div className="rounded-2xl border-2 border-dashed border-border/50 p-6 bg-muted/20">
                      <h3 className="font-display text-lg font-semibold text-foreground mb-4">Saved Policies</h3>
                      <WebsiteSelector 
                        onSelect={handleWebsiteSelect}
                        onNewProject={handleNewProject}
                      />
                    </div>
                  )}
                </div>
              </>
            ) : (
              /* Document View */
              <div className="opacity-0 animate-fade-in">
                <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)}>
                  <TabsList className="mb-6 hidden">
                    <TabsTrigger value="preview">Preview</TabsTrigger>
                    <TabsTrigger value="html">HTML Code</TabsTrigger>
                    <TabsTrigger value="history">History</TabsTrigger>
                    <TabsTrigger value="timeline">Scan Timeline</TabsTrigger>
                  </TabsList>

                  <TabsContent value="preview" className="space-y-4">
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h1 className="font-display text-2xl font-bold text-foreground">
                          {document.name}
                        </h1>
                        <p className="text-sm text-muted-foreground">
                          {clauses.length} clauses · Click any paragraph to see explanation
                        </p>
                      </div>
                    </div>

                    {/* Paragraph-style policy view: sections with clickable paragraphs */}
                    <div className="policy-preview w-full max-w-3xl mx-auto space-y-8 overflow-x-hidden">
                      {(() => {
                        const bySection = new Map<string, GeneratedClause[]>();
                        clauses.forEach((c) => {
                          const sec = c.section || c.title || 'General';
                          if (!bySection.has(sec)) bySection.set(sec, []);
                          bySection.get(sec)!.push(c);
                        });
                        return Array.from(bySection.entries()).map(([sectionTitle, sectionClauses]) => (
                          <section key={sectionTitle} className="policy-section-preview">
                            <h2 className="text-lg font-semibold text-foreground mb-3 border-b border-border pb-2">
                              {sectionTitle}
                            </h2>
                            <div className="space-y-3">
                              {sectionClauses.map((clause) => (
                                <p
                                  key={clause.id}
                                  id={`clause-${clause.id}`}
                                  className="policy-paragraph-preview text-foreground text-sm sm:text-[15px] leading-relaxed cursor-pointer rounded-md px-3 py-2 -mx-3 hover:bg-muted/60 transition-colors break-words"
                                  onClick={() => setExplainClause(clause)}
                                >
                                  {clause.content}
                                </p>
                              ))}
                            </div>
                          </section>
                        ));
                      })()}
                    </div>

                    {/* Legacy clause cards (collapsible or secondary): keep for answer update links */}
                    <details className="mt-8 text-sm text-muted-foreground">
                      <summary className="cursor-pointer font-medium">Edit by clause (legacy view)</summary>
                      <div className="space-y-4 mt-4">
                        {clauses.map((clause, index) => (
                          <ClauseCard
                            key={clause.id}
                            clause={clause}
                            index={index}
                            isHighlighted={highlightedClause === clause.id}
                            onAnswerUpdate={handleAnswerUpdate}
                          />
                        ))}
                      </div>
                    </details>

                    {/* Integration Snippets */}
                    <div className="mt-8">
                      <IntegrationSnippets 
                        documentName={document.name}
                        documentPath={`/${documentId}`}
                      />
                    </div>

                    <div className="mt-8">
                      <LegalDisclaimer variant="inline" />
                    </div>
                  </TabsContent>

                  <TabsContent value="html">
                    <HtmlCodeView html={html} documentName={document.name} />
                  </TabsContent>

                  <TabsContent value="history">
                    <div className="glass-card rounded-2xl p-6">
                      <h2 className="font-display text-lg font-semibold mb-4">Version History</h2>
                      <VersionHistory
                        versions={versions}
                        currentVersionId={currentVersionId}
                        onRestore={handleRestoreVersion}
                      />
                    </div>
                  </TabsContent>

                  <TabsContent value="timeline">
                    <div className="space-y-6">
                      <div className="mb-6">
                        <h2 className="font-display text-xl font-bold text-foreground mb-2">
                          Scan Timeline
                        </h2>
                        <p className="text-muted-foreground">
                          Track changes in detected services over time.
                        </p>
                      </div>
                      <ScanTimeline 
                        snapshots={scanHistory}
                        currentSnapshot={scanHistory[0]}
                      />
                    </div>
                  </TabsContent>

                  <TabsContent value="scan" className="space-y-6">
                    {!scanResult ? (
                      <>
                        <div className="mb-6">
                          <h2 className="font-display text-xl font-bold text-foreground mb-2">
                            Technical Website Scan
                          </h2>
                          <p className="text-muted-foreground">
                            Compare your generated policy against your website's actual behavior.
                          </p>
                        </div>
                        <TechnicalScanForm onScan={handleScan} isScanning={isScanning} />
                      </>
                    ) : (
                      <>
                        <ScanResults result={scanResult} />
                        
                        {/* Auto-suggestion Cards */}
                        {mismatches.length > 0 && (
                          <SuggestionCards 
                            mismatches={mismatches}
                            onAddClause={handleAddClause}
                          />
                        )}

                        <DetectedServicesCard services={scanResult.services} />
                        
                        {/* Scan Timeline */}
                        {scanHistory.length > 1 && (
                          <ScanTimeline 
                            snapshots={scanHistory}
                            currentSnapshot={scanHistory[0]}
                          />
                        )}
                        
                        <div className="flex justify-center pt-4">
                          <DownloadMenu markdown={markdown} html={html} documentName={document.name} />
                        </div>
                      </>
                    )}
                  </TabsContent>
                </Tabs>

                {/* Show scan prompt after document generation */}
                {activeTab === 'preview' && showScanOption && !scanResult && (
                  <div className="mt-8 opacity-0 animate-fade-in stagger-2">
                    <TechnicalScanForm onScan={handleScan} isScanning={isScanning} />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Legal Disclaimer Banner */}
      <LegalDisclaimer variant="banner" />

      <ExplainClauseModal
        clause={explainClause}
        open={!!explainClause}
        onOpenChange={(open) => !open && setExplainClause(null)}
      />
    </div>
  );
};

export default GenerateDocument;
