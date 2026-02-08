import { Answer } from '@/types/questions';
import { GeneratedClause } from '@/types/document';
import { getLegalBasis } from './legalBasis';
import type { CompanyDetails } from './companyDetails';

function getAnswer(answers: Answer[], clauseId: string): string | boolean | string[] | undefined {
  return answers.find((a) => a.clauseId === clauseId)?.answer;
}

function getStr(answers: Answer[], clauseId: string): string {
  const v = getAnswer(answers, clauseId);
  return typeof v === 'string' ? (v as string).trim() : '';
}

function getBool(answers: Answer[], clauseId: string): boolean | undefined {
  const v = getAnswer(answers, clauseId);
  return typeof v === 'boolean' ? v : undefined;
}

/**
 * Build essay-style clauses with long paragraphs for all policy types.
 * Each section contains 2–4 paragraphs; each paragraph has multiple sentences.
 * Dynamic expansion based on answers; company details injected throughout.
 */
export function buildEssayClauses(
  answersData: Answer[],
  documentId: string,
  company: CompanyDetails
): GeneratedClause[] {
  const clauses: GeneratedClause[] = [];
  const ans = answersData;

  const addClause = (section: string, content: string, clauseId: string, questionId?: string, questionText?: string, answer?: string | boolean | string[]) => {
    clauses.push({
      id: crypto.randomUUID(),
      clauseId,
      title: section,
      content,
      questionId: questionId || clauseId,
      questionText: questionText || section,
      answer: answer ?? '',
      section,
      explanation_user: `This paragraph explains aspects of ${section} in plain terms.`,
      explanation_regulator: getLegalBasis(clauseId) ? `Legal basis: ${getLegalBasis(clauseId)}.` : undefined,
      legal_basis: getLegalBasis(clauseId),
      trigger_fields: questionId ? [questionId] : [],
    });
  };

  const cn = company.companyName;
  const pn = company.productOrWebsiteName;
  const em = company.contactEmail;
  const ph = company.customerSupportNumber;
  const addr = company.headOfficeAddress;
  const gov = company.governingLaw;

  if (documentId === 'privacy-policy') {
    addClause('Introduction', `This Privacy Policy describes how ${cn} ("we," "us," or "our") collects, uses, discloses, and protects information when you access or use ${pn} (the "Service"). By using the Service, you agree to the collection and use of information in accordance with this policy. We are committed to protecting your privacy and handling your data in an open and transparent manner. This policy applies to all users of our Service, including visitors, registered users, and customers.`, 'introduction');

    addClause('Introduction', `We may update this Privacy Policy from time to time. We will notify you of any material changes by posting the updated policy on this page and updating the "Last Updated" date. Your continued use of the Service after such changes constitutes your acceptance of the revised policy. We encourage you to review this policy periodically to stay informed about how we protect your information.`, 'introduction-update');

    const infoCollect: string[] = [];
    if (getBool(ans, 'collect-email')) infoCollect.push('email addresses');
    if (getBool(ans, 'collect-names')) infoCollect.push('names and identifiers');
    if (getBool(ans, 'collect-phone')) infoCollect.push('phone numbers');
    if (getBool(ans, 'collect-ip-usage')) infoCollect.push('IP addresses and usage data');
    if (getBool(ans, 'user-accounts')) infoCollect.push('account credentials and profile information');
    if (getBool(ans, 'collect-payment')) infoCollect.push('payment and billing information');

    addClause('Information We Collect', infoCollect.length > 0
      ? `We may collect certain personal and technical information when you interact with our Service. This information may include identifiers such as ${infoCollect.join(', ')}, and other data that help us understand how the Service is used. Collecting this information enables us to operate the Service efficiently, improve functionality, maintain security, and comply with our legal obligations. We collect information that you provide directly to us, as well as information that we obtain automatically through your use of the Service.`
      : `We may collect certain personal and technical information when users interact with our Service. This information may include identifiers such as email addresses, device information, and usage data that help us understand how the platform is used. Collecting this information enables us to operate the Service efficiently, improve functionality, and maintain security. We collect information that you provide directly to us, as well as information that we obtain automatically.`, 'collect-email', 'pp-1', 'Do you collect email addresses?', getAnswer(ans, 'collect-email'));

    addClause('Information We Collect', `The purposes for which we use your personal data include providing and maintaining the Service, communicating with you, processing transactions where applicable, improving our offerings, ensuring the security and integrity of our systems, and complying with applicable laws and regulations. We will not use your personal data for purposes incompatible with those described in this policy without obtaining your consent where required by law. We take reasonable steps to ensure that your data is accurate, complete, and kept up to date.`, 'use-of-data');

    const retention = getStr(ans, 'data-retention') || 'as long as necessary for the purposes described';
    addClause('How We Use Information', `We retain your personal data for as long as necessary to provide the Service and fulfil the purposes described in this policy. Specifically, we retain user data for: ${retention}. After this period, we will delete or anonymize your data unless we are required or permitted to retain it for legal, regulatory, or legitimate business purposes. We implement appropriate technical and organizational measures to protect your personal data against unauthorized access, alteration, disclosure, or destruction.`, 'data-retention', 'pp-11', 'What is your data retention period?', getAnswer(ans, 'data-retention'));

    if (getBool(ans, 'third-party-sharing') || getBool(ans, 'use-analytics') || getBool(ans, 'show-ads')) {
      addClause('Third-Party Services', `We may share data with third-party service providers who assist in operating our Service, such as hosting providers, analytics services, payment processors, and customer support tools. These providers are contractually bound to protect your data and use it only for the purposes we specify. They may be located in jurisdictions outside your country of residence, and by using our Service you consent to such transfers where permitted by applicable law. We select service providers that meet our security and privacy standards.`, 'third-party-sharing', 'pp-10', 'Do you share data with third parties?', getAnswer(ans, 'third-party-sharing'));
    }

    if (getBool(ans, 'use-cookies')) {
      addClause('Cookies', `We use cookies and similar tracking technologies to enhance your experience, remember your preferences, and analyze how our Service is used. Cookies are small data files stored on your device. We use essential cookies that are necessary for the operation of the Service, as well as functional, analytics, and where applicable, advertising cookies. You can manage your cookie preferences through your browser settings or through any consent mechanism we provide. Disabling certain cookies may affect the functionality of the Service.`, 'use-cookies', 'pp-7', 'Do you use cookies?', getAnswer(ans, 'use-cookies'));
    }

    addClause('User Rights', getBool(ans, 'user-deletion')
      ? `You have the right to request access to, correction of, or deletion of your personal data at any time. We will process such requests in accordance with applicable law and within the timeframes required by regulation. You may also have the right to object to or restrict certain processing, and to data portability where applicable. To exercise these rights, please contact us at ${em}. We will respond to your request without undue delay. You may also have the right to lodge a complaint with a supervisory authority.`
      : `You may have certain rights regarding your personal data under applicable data protection laws, including the right to access, correct, or request restriction of processing. The extent of these rights depends on your jurisdiction. To exercise any applicable rights, please contact us at ${em}. We will respond to your request in accordance with applicable law.`, 'user-deletion', 'pp-12', 'Can users request deletion of their data?', getAnswer(ans, 'user-deletion'));

    if (getBool(ans, 'children-data')) {
      addClause('User Rights', `We may collect data from children under 13 only with verifiable parental consent and in compliance with applicable laws, including the Children's Online Privacy Protection Act (COPPA) where applicable. Parents may review, correct, or request deletion of their child's data. If you believe we have collected data from a child without appropriate consent, please contact us immediately at ${em}.`, 'children-data', 'pp-13', 'Do you collect data from children under 13?', getAnswer(ans, 'children-data'));
    }

    const contactEmail = getStr(ans, 'contact-email') || em;
    addClause('Contact Information', `For privacy-related inquiries, to exercise your rights, or to contact our data protection contact, please write to us at: ${contactEmail}. You may also reach us at ${addr} or by phone at ${ph}. We will respond within the timeframes required by applicable law. Our data protection team is available to assist you with any questions or concerns regarding this policy or your personal data.`, 'contact-email', 'pp-14', 'What is your contact email for privacy inquiries?', getAnswer(ans, 'contact-email'));
  }

  else if (documentId === 'terms-conditions') {
    addClause('Introduction', `These Terms and Conditions ("Terms") govern your access to and use of ${pn} (the "Service") operated by ${cn} ("we," "us," or "our"). By accessing or using the Service, you agree to be bound by these Terms. If you disagree with any part of these Terms, you may not access the Service. We reserve the right to modify these Terms at any time, and such modifications shall be effective immediately upon posting. Your continued use of the Service constitutes acceptance of the modified Terms.`, 'introduction');

    addClause('Introduction', `These Terms constitute the entire agreement between you and ${cn} regarding the Service and supersede any prior agreements. Our failure to enforce any right or provision of these Terms shall not constitute a waiver of such right or provision. If any provision of these Terms is held to be invalid or unenforceable, the remaining provisions shall continue in full force and effect.`, 'introduction-2');

    const minAge = getStr(ans, 'minimum-age');
    const minAgeContent = minAge
      ? `You must be at least ${minAge === 'No minimum age' ? 'the age of legal capacity in your jurisdiction' : minAge} to use the Service. By using the Service, you represent and warrant that you meet this requirement. You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You agree to provide accurate and complete information and to update such information as necessary.`
      : `You must be of legal age in your jurisdiction to use the Service. By using the Service, you represent and warrant that you meet this requirement. You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You agree to provide accurate and complete information and to update such information as necessary.`;
    addClause('User Responsibilities', minAgeContent, 'minimum-age', 'tc-1', 'What is the minimum age to use your service?', getAnswer(ans, 'minimum-age'));

    const acctReq = getBool(ans, 'account-required');
    if (acctReq !== undefined) {
      addClause('Account Usage', acctReq
        ? `An account is required to access and use our Service. You must create an account and provide accurate information to register. You are responsible for safeguarding your password and for any activities under your account. We reserve the right to suspend or terminate accounts that violate these Terms or for any other reason at our sole discretion.`
        : `No account is required to use our Service. You may access certain features without registration. Where you choose to create an account, you are responsible for safeguarding your credentials and for any activities under your account.`, 'account-required', 'tc-2', 'Is an account required to use your service?', getAnswer(ans, 'account-required'));
    }

    const userContent = getBool(ans, 'user-content');
    if (userContent !== undefined) {
      const ownership = getStr(ans, 'content-ownership');
      addClause('Account Usage', userContent
        ? `Users may submit content to our platform. ${ownership ? `Regarding ownership: ${ownership}.` : 'You retain ownership of content you submit, but you grant us a license to use, display, and distribute it in connection with the Service.'} You represent that you have the right to submit such content and that it does not violate any third-party rights or applicable laws. We may remove content that violates these Terms or our policies.`
        : `User-generated content is not permitted on our Service. You may not upload, post, or transmit any content except as expressly permitted by us. Any unauthorized content may be removed without notice.`, 'user-content', 'tc-5', 'Is user-generated content allowed?', getAnswer(ans, 'user-content'));
    }

    addClause('Service Availability', `We strive to maintain the availability of the Service but do not guarantee uninterrupted access. We may modify, suspend, or discontinue the Service or any part thereof at any time, with or without notice. ${getBool(ans, 'service-modification') ? 'We may make such changes without prior notice.' : 'We will endeavor to provide reasonable notice of material changes.'} We are not liable to you or any third party for any modification, suspension, or discontinuation of the Service.`, 'service-modification', 'tc-7', 'Can you modify the service without notice?', getAnswer(ans, 'service-modification'));

    addClause('Limitation of Liability', getBool(ans, 'liability-limitation')
      ? `To the maximum extent permitted by applicable law, ${cn} shall not be liable for any indirect, incidental, special, consequential, or punitive damages, or any loss of profits or revenues, whether incurred directly or indirectly, or any loss of data, use, goodwill, or other intangible losses resulting from your access to or use of or inability to access or use the Service. Our total liability shall not exceed the amount you paid us, if any, in the twelve months preceding the claim.`
      : `Our liability is governed by applicable law. We shall not be liable for any indirect or consequential losses. You use the Service at your own risk.`, 'liability-limitation', 'tc-10', 'Do you limit your liability?', getAnswer(ans, 'liability-limitation'));

    addClause('Limitation of Liability', getBool(ans, 'as-is-service')
      ? `The Service is provided "as is" and "as available" without warranties of any kind, either express or implied. We disclaim all warranties, including but not limited to implied warranties of merchantability, fitness for a particular purpose, and non-infringement. We do not warrant that the Service will be uninterrupted, error-free, or free of harmful components.`
      : `The Service is provided with the warranties expressly stated in these Terms. We warrant that we will provide the Service with reasonable skill and care.`, 'as-is-service', 'tc-11', 'Is the service provided "as-is" without warranties?', getAnswer(ans, 'as-is-service'));

    addClause('Termination', `${getBool(ans, 'account-termination') ? 'You may terminate your account at any time through your account settings or by contacting us.' : 'Account termination may be subject to our policies and procedures.'} ${getBool(ans, 'admin-suspension') ? 'We reserve the right to suspend or terminate your account at any time for violation of these Terms or for any other reason at our sole discretion.' : ''} Upon termination, your right to use the Service will cease immediately. Provisions that by their nature should survive termination shall survive.`, 'account-termination');

    addClause('Governing Law', `These Terms shall be governed by and construed in accordance with the laws of ${gov}, without regard to its conflict of law provisions. Any disputes arising out of or relating to these Terms or the Service shall be subject to the exclusive jurisdiction of the courts of ${gov}.`, 'governing-law', 'tc-9', 'What jurisdiction governs these terms?', getAnswer(ans, 'governing-law'));

    addClause('Contact Information', `For questions about these Terms, please contact us at ${em}, or write to us at ${addr}. You may also reach us by phone at ${ph}. We will respond to your inquiries as promptly as practicable.`, 'contact');
  }

  else if (documentId === 'cookies-policy') {
    const usesCookies = getBool(ans, 'uses-cookies');
    addClause('What Cookies Are', `Cookies are small text files that are placed on your device when you visit a website. They are widely used to make websites work more efficiently, to provide information to website owners, and to enhance user experience. Cookies can be "first-party" (set by the site you are visiting) or "third-party" (set by another domain). They may be session cookies (deleted when you close your browser) or persistent cookies (which remain for a set period). This Cookie Policy explains how ${cn} uses cookies in connection with ${pn}.`, 'what-cookies');

    addClause('What Cookies Are', usesCookies
      ? `We use cookies and similar technologies to enable certain functionality, remember your preferences, understand how our Service is used, and improve your experience. By continuing to use our Service, you consent to our use of cookies in accordance with this policy. You can change your cookie preferences at any time through your browser settings or through any consent mechanism we provide on our website.`
      : `Our website does not use cookies. We do not place any cookies on your device when you visit ${pn}. If we introduce cookies in the future, we will update this policy and obtain your consent where required.`, 'uses-cookies', 'cp-1', 'Does your website use cookies?', getAnswer(ans, 'uses-cookies'));

    if (usesCookies) {
      const types = getAnswer(ans, 'cookie-types') as string[] | undefined;
      const typeList = Array.isArray(types) && types.length > 0 ? types.join(', ') : 'essential, functional, analytics, and where applicable, advertising cookies';
      addClause('Types of Cookies Used', `We use the following types of cookies: ${typeList}. Essential cookies are necessary for the operation of the website and cannot be switched off. Functional cookies enable enhanced functionality and personalization. Analytics cookies help us understand how visitors interact with our site. Advertising cookies may be used to deliver relevant advertisements and to measure the effectiveness of advertising campaigns. ${getBool(ans, 'third-party-cookies') ? 'We also use third-party cookies from trusted partners who may set their own cookies when you use our Service.' : ''}`, 'cookie-types', 'cp-2', 'What types of cookies do you use?', getAnswer(ans, 'cookie-types'));

      const retention = getStr(ans, 'cookie-retention') || 'as specified in our cookie table';
      addClause('Purpose of Cookies', `We use cookies for the following purposes: to enable core functionality, to remember your preferences and settings, to analyze traffic and usage patterns, and to improve our Service. Cookie retention varies by type; we retain cookies for ${retention}. Some cookies are deleted when you close your browser, while others persist for a longer period. You can find more details about specific cookies in our cookie consent banner or cookie table.`, 'cookie-retention', 'cp-5', 'What is your cookie retention duration?', getAnswer(ans, 'cookie-retention'));

      addClause('Managing Cookies', getBool(ans, 'cookie-disable')
        ? `You can disable or delete cookies through your browser settings. Most browsers allow you to refuse cookies or to delete existing cookies. Please note that disabling certain cookies may affect the functionality of our website and your user experience. For more information on how to manage cookies in your browser, please visit your browser's help section or visit www.aboutcookies.org.`
        : `Cookie management is handled through our website's consent mechanism. You can adjust your preferences at any time. Please note that essential cookies cannot be disabled as they are necessary for the operation of the Service.`, 'cookie-disable', 'cp-4', 'Can users disable cookies?', getAnswer(ans, 'cookie-disable'));
    }
  }

  else if (documentId === 'return-refund') {
    const offersRefunds = getBool(ans, 'refunds-offered');
    addClause('Eligibility', offersRefunds
      ? `We offer refunds under the conditions set out in this policy. Eligibility for a refund depends on the type of product or service, the timing of your request, and compliance with our refund requirements. Please read this policy carefully to understand your rights and our procedures. Refunds are subject to the terms of sale and any applicable consumer protection laws in your jurisdiction.`
      : `We do not offer refunds. All sales are final. By completing a purchase, you acknowledge and agree that you will not be entitled to a refund except where required by applicable law. We encourage you to review our product descriptions and contact us with any questions before making a purchase.`, 'refunds-offered', 'rr-1', 'Do you offer refunds?', getAnswer(ans, 'refunds-offered'));

    if (offersRefunds) {
      const period = getStr(ans, 'refund-period');
      const refundType = getStr(ans, 'refund-type');
      const productType = getStr(ans, 'product-type');
      addClause('Processing Time', `Refund requests must be submitted within ${period || 'the applicable timeframe'} of your purchase. We process refunds as ${refundType || 'full or partial refunds as applicable'}. This policy applies to ${productType || 'our products and services'}. Once we receive your request and confirm eligibility, we will process your refund within a reasonable period, typically within 5–10 business days. Refunds will be credited to your original payment method unless otherwise specified.`, 'refund-period');

      const returnShipping = getStr(ans, 'return-shipping');
      const refundMethod = getStr(ans, 'refund-method');
      addClause('Exceptions', `Certain items may be excluded from refunds, including perishable goods, custom or personalized items, and digital products where access has been granted. Return shipping costs are handled as follows: ${returnShipping || 'as specified at the time of purchase'}. We reserve the right to refuse refunds where we suspect fraud or abuse. Refunds are processed via ${refundMethod || 'the original payment method'} unless we agree otherwise.`, 'return-shipping');

      const requestMethod = getStr(ans, 'refund-request');
      addClause('Payment Handling', `To request a refund, please ${requestMethod || `contact us at ${em} or through our contact form`}. Include your order number, the reason for your request, and any supporting documentation. We will review your request and respond within a reasonable timeframe. If your refund is approved, we will initiate the refund process. Please allow additional time for your bank or payment provider to process the refund. For questions about refunds, contact us at ${em} or ${ph}.`, 'refund-request');
    }
  }

  else if (documentId === 'eula') {
    const pricing = getStr(ans, 'software-pricing');
    const licenseScope = getStr(ans, 'license-scope');
    addClause('License Grant', `This End User License Agreement ("EULA") is a legal agreement between you and ${cn} for the use of ${pn} (the "Software"). By installing, copying, or otherwise using the Software, you agree to be bound by this EULA. ${cn} grants you a limited, non-exclusive, ${licenseScope ? licenseScope.toLowerCase() : 'non-transferable'} license to use the Software. This Software is ${pricing ? pricing.toLowerCase() : 'provided under the terms of your purchase or subscription'}. The license is subject to the restrictions set forth in this EULA.`, 'license-scope');

    const redist = getBool(ans, 'redistribution');
    const mod = getBool(ans, 'modification');
    const revEng = getBool(ans, 'reverse-engineering');
    addClause('Restrictions', `You may not copy, modify, distribute, sell, or lease any part of the Software. ${redist === false ? 'Redistribution of the Software is strictly prohibited.' : redist === true ? 'You may redistribute the Software only as expressly permitted by us.' : ''} ${mod === false ? 'Modification of the Software is strictly prohibited.' : mod === true ? 'Modification is permitted only as specified in our documentation.' : ''} ${revEng === false ? 'Reverse engineering, decompilation, or disassembly of the Software is strictly prohibited.' : revEng === true ? 'Reverse engineering may be permitted where required by applicable law.' : ''} You may not remove or alter any proprietary notices on the Software.`, 'restrictions');

    addClause('Ownership', `The Software is licensed, not sold. ${cn} retains all right, title, and interest in and to the Software, including all intellectual property rights. This EULA does not grant you any rights to trademarks or service marks of ${cn}. All rights not expressly granted herein are reserved by ${cn}.`, 'ownership');

    addClause('Termination', `${getBool(ans, 'license-revocable') ? 'This license is revocable. We may terminate this license at any time if you breach any term of this EULA.' : 'This license continues until terminated.'} Upon termination, you must cease all use of the Software and destroy all copies. Provisions that by their nature should survive termination shall survive, including ownership, disclaimer of warranties, and limitation of liability.`, 'license-revocable');

    addClause('Limitation of Liability', getBool(ans, 'software-as-is')
      ? `The Software is provided "as is" and "as available" without warranties of any kind. ${cn} disclaims all warranties, express or implied, including merchantability and fitness for a particular purpose. ${getBool(ans, 'updates-provided') ? 'We may provide updates from time to time, but we do not guarantee that updates will be available or compatible with your system.' : 'We do not guarantee that updates will be provided.'} In no event shall ${cn} be liable for any indirect, incidental, special, or consequential damages.`
      : `We warrant that the Software will perform substantially in accordance with its documentation. Our liability is limited to the amount you paid for the Software.`, 'software-as-is');
  }

  else if (documentId === 'disclaimer') {
    addClause('Purpose', `This disclaimer applies to ${pn} operated by ${cn}. The content on our Service is provided for general information purposes only. ${getBool(ans, 'informational-only') ? 'It is intended to be informational only and should not be relied upon as a substitute for professional advice. We make no representations or warranties of any kind regarding the accuracy, completeness, or suitability of the information.' : 'We strive to provide accurate and useful information, but we cannot guarantee its completeness or accuracy.'}`, 'informational-only');

    addClause('Accuracy Statement', getBool(ans, 'accuracy-guaranteed')
      ? `We guarantee the accuracy of the information provided on our Service to the best of our knowledge. We take reasonable steps to ensure that our content is up to date and correct. If you discover any inaccuracies, please contact us at ${em}.`
      : `We do not guarantee the accuracy, completeness, or timeliness of the information on our Service. The content may contain errors or omissions. We reserve the right to correct any errors and to update content at any time without notice. You use the information at your own risk.`, 'accuracy-guaranteed');

    addClause('Liability Statement', `${getBool(ans, 'professional-advice') ? 'We provide professional advice where indicated. Such advice is based on the information you provide and is subject to our professional standards.' : 'We do not provide professional advice. Nothing on our Service constitutes legal, financial, medical, or other professional advice.'} ${getBool(ans, 'external-links') ? 'Our Service may contain links to external websites. We are not responsible for the content or practices of third-party sites.' : ''} ${getBool(ans, 'earnings-guaranteed') ? 'We do not guarantee any specific earnings or results.' : ''} ${getBool(ans, 'user-liability') ? 'We are not liable for any actions you take based on the content of our Service.' : ''} For questions, contact us at ${em} or ${addr}.`, 'liability');
  }

  else if (documentId === 'acceptable-use') {
    addClause('Introduction', `This Acceptable Use Policy ("AUP") governs your use of ${pn} operated by ${cn}. By using our Service, you agree to comply with this AUP. We reserve the right to modify this policy at any time. Violation of this AUP may result in suspension or termination of your access to the Service. We take violations seriously and will take appropriate action to protect our Service and other users.`, 'introduction');

    addClause('Prohibited Conduct', `${getBool(ans, 'illegal-prohibited') ? 'Illegal use of the Service is strictly prohibited. You may not use the Service for any unlawful purpose or in violation of any applicable laws.' : ''} ${getBool(ans, 'spam-prohibited') ? 'Spamming and unsolicited messages are strictly prohibited.' : ''} ${getBool(ans, 'harassment-prohibited') ? 'Harassment of other users or our staff is strictly prohibited.' : ''} ${getBool(ans, 'hacking-prohibited') ? 'Hacking, unauthorized access, or attempts to compromise our systems are strictly prohibited.' : ''} ${getBool(ans, 'abuse-prohibited') ? 'Abuse of the Service, including excessive use that impacts others, is strictly prohibited.' : ''} We reserve the right to determine what constitutes a violation.`, 'prohibited');

    const consequences = getStr(ans, 'violation-consequences') || 'suspension or termination of your account';
    addClause('Consequences', `Violations of this AUP may result in ${consequences}. We may investigate suspected violations and cooperate with law enforcement. We do not assume any obligation to monitor the Service, but we reserve the right to do so. Repeated or serious violations may result in permanent termination of your account and referral to appropriate authorities. For questions about this policy, contact us at ${em}.`, 'violation-consequences');
  }

  else {
    addClause('Introduction', `This document governs your use of ${pn} operated by ${cn}. By using our Service, you agree to the terms set forth herein. For questions, contact us at ${em}, ${ph}, or ${addr}.`, 'introduction');
  }

  return clauses;
}
