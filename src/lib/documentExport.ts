import { GeneratedClause } from '@/types/document';
import type { CompanyDetails } from './companyDetails';

// Convert markdown to plain text
export const markdownToText = (markdown: string): string => {
  return markdown
    .replace(/#{1,6}\s/g, '')           // Remove headers
    .replace(/\*\*([^*]+)\*\*/g, '$1')  // Remove bold
    .replace(/\*([^*]+)\*/g, '$1')      // Remove italic
    .replace(/`([^`]+)`/g, '$1')        // Remove inline code
    .replace(/---/g, '\n')              // Replace horizontal rules
    .replace(/\n{3,}/g, '\n\n')         // Normalize newlines
    .trim();
};

// Generate semantic HTML from clauses
export const generateSemanticHtml = (
  documentName: string,
  clauses: GeneratedClause[],
  date: string
): string => {
  const clausesHtml = clauses
    .map((clause, index) => `
    <article id="clause-${clause.id}" class="clause" data-question-id="${clause.questionId}">
      <h3>${index + 1}. ${clause.title}</h3>
      <div class="clause-content">
        <p>${clause.content}</p>
      </div>
      <footer class="clause-source">
        <small>Generated from question: "${clause.questionText}"</small>
      </footer>
    </article>`)
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${documentName}</title>
  <style>
    :root {
      --primary: #0d9488;
      --foreground: #1f2937;
      --muted: #6b7280;
      --border: #e5e7eb;
      --background: #ffffff;
    }
    
    * { box-sizing: border-box; margin: 0; padding: 0; }
    
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      line-height: 1.6;
      color: var(--foreground);
      background: var(--background);
      max-width: 800px;
      margin: 0 auto;
      padding: 2rem;
    }
    
    header {
      text-align: center;
      margin-bottom: 2rem;
      padding-bottom: 1.5rem;
      border-bottom: 2px solid var(--border);
    }
    
    header h1 {
      font-size: 2rem;
      color: var(--primary);
      margin-bottom: 0.5rem;
    }
    
    header time {
      color: var(--muted);
      font-size: 0.875rem;
    }
    
    main { margin-bottom: 2rem; }
    
    .clause {
      margin-bottom: 2rem;
      padding: 1.5rem;
      background: #f9fafb;
      border-radius: 0.5rem;
      border-left: 4px solid var(--primary);
    }
    
    .clause h3 {
      font-size: 1.125rem;
      color: var(--foreground);
      margin-bottom: 1rem;
    }
    
    .clause-content p {
      color: var(--foreground);
      margin-bottom: 1rem;
    }
    
    .clause-source small {
      color: var(--muted);
      font-style: italic;
    }
    
    footer.document-footer {
      padding-top: 1.5rem;
      border-top: 2px solid var(--border);
      text-align: center;
    }
    
    .disclaimer {
      background: #fef3c7;
      border: 1px solid #f59e0b;
      border-radius: 0.5rem;
      padding: 1rem;
      margin-bottom: 1rem;
    }
    
    .disclaimer p {
      color: #92400e;
      font-size: 0.875rem;
    }
  </style>
</head>
<body>
  <header>
    <h1>${documentName}</h1>
    <time datetime="${new Date().toISOString()}">${date}</time>
  </header>
  
  <main>
${clausesHtml}
  </main>
  
  <footer class="document-footer">
    <div class="disclaimer">
      <p><strong>Legal Disclaimer:</strong> This tool does not provide legal advice. This document was generated using PoliGen based on user inputs and should be reviewed by a qualified legal professional before use.</p>
    </div>
    <p><small>Generated with PoliGen</small></p>
  </footer>
</body>
</html>`;
};

/** Print-friendly policy HTML with company details, h1/h2/p structure, and section layout */
export function generatePolicyHtml(
  documentName: string,
  clauses: GeneratedClause[],
  date: string,
  company: CompanyDetails
): string {
  const effective = company.effectiveDate || date;
  const lastUpdated = company.lastUpdatedDate || date;

  const sections = new Map<string, GeneratedClause[]>();
  clauses.forEach((c) => {
    const sectionTitle = c.section || c.title;
    if (!sections.has(sectionTitle)) sections.set(sectionTitle, []);
    sections.get(sectionTitle)!.push(c);
  });

  const contactBlockHtml = `
    <div class="contact-block">
      <p><strong>${escapeHtml(company.companyName)}</strong></p>
      <p>${escapeHtml(company.headOfficeAddress)}</p>
      <p>Email: <a href="mailto:${escapeHtml(company.contactEmail)}">${escapeHtml(company.contactEmail)}</a></p>
      <p>Customer support: ${escapeHtml(company.customerSupportNumber)}</p>
    </div>`;

  const sectionsHtml = Array.from(sections.entries())
    .map(([sectionTitle, sectionClauses]) => {
      const paragraphs = sectionClauses
        .map(
          (c) =>
            `    <p id="clause-${c.id}" class="policy-paragraph" data-clause-id="${c.id}">${escapeHtml(c.content)}</p>`
        )
        .join('\n');
      const isContactSection = /contact/i.test(sectionTitle);
      const block = isContactSection ? paragraphs + '\n' + contactBlockHtml : paragraphs;
      return `  <section class="policy-section">
    <h2>${escapeHtml(sectionTitle)}</h2>
${block}
  </section>`;
    })
    .join('\n\n');

  const hasContactSection = Array.from(sections.keys()).some((k) => /contact/i.test(k));
  const contactSectionHtml = hasContactSection
    ? ''
    : `
  <section class="policy-section">
    <h2>Contact Information</h2>
    <p class="policy-paragraph">For questions about this policy or your data, please contact us:</p>
    ${contactBlockHtml}
  </section>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(documentName)} - ${escapeHtml(company.companyName)}</title>
  <style>
    :root {
      --primary: #0d9488;
      --foreground: #1f2937;
      --muted: #6b7280;
      --border: #e5e7eb;
      --background: #ffffff;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: Georgia, 'Times New Roman', serif;
      line-height: 1.75;
      color: var(--foreground);
      background: var(--background);
      max-width: 720px;
      margin: 0 auto;
      padding: 2.5rem 2rem;
    }
    .policy-header {
      text-align: center;
      margin-bottom: 2.5rem;
      padding-bottom: 1.5rem;
      border-bottom: 2px solid var(--border);
    }
    .policy-header h1 {
      font-size: 1.75rem;
      color: var(--foreground);
      margin-bottom: 0.5rem;
    }
    .policy-header .company-name {
      font-size: 1rem;
      color: var(--muted);
      margin-bottom: 0.25rem;
    }
    .policy-header .dates {
      font-size: 0.875rem;
      color: var(--muted);
    }
    .policy-section {
      margin-bottom: 2rem;
    }
    .policy-section h2 {
      font-size: 1.25rem;
      color: var(--foreground);
      margin-bottom: 0.75rem;
      font-weight: 600;
    }
    .policy-paragraph {
      margin-bottom: 1rem;
      text-align: justify;
    }
    .contact-block {
      margin-top: 1rem;
      padding: 1rem;
      background: #f9fafb;
      border-radius: 0.5rem;
      font-size: 0.9375rem;
    }
    .policy-footer {
      margin-top: 2.5rem;
      padding-top: 1.5rem;
      border-top: 2px solid var(--border);
      text-align: center;
      font-size: 0.875rem;
      color: var(--muted);
    }
    .disclaimer {
      background: #fef3c7;
      border: 1px solid #f59e0b;
      border-radius: 0.5rem;
      padding: 1rem;
      margin: 1rem 0;
      font-size: 0.875rem;
      color: #92400e;
    }
    @media print {
      body { padding: 1.5rem; max-width: 100%; }
      .policy-section { break-inside: avoid; }
    }
  </style>
</head>
<body>
  <header class="policy-header">
    <h1>${escapeHtml(documentName)}</h1>
    <p class="company-name">${escapeHtml(company.companyName)}${company.productOrWebsiteName ? ` – ${escapeHtml(company.productOrWebsiteName)}` : ''}</p>
    <p class="dates">Effective: ${escapeHtml(effective)} &nbsp;|&nbsp; Last updated: ${escapeHtml(lastUpdated)}</p>
  </header>

  <main>
${sectionsHtml}${contactSectionHtml}
  </main>

  <footer class="policy-footer">
    <div class="disclaimer">
      <p><strong>Legal Disclaimer:</strong> This tool does not provide legal advice. This document was generated using ClauseCraft based on your inputs. Please have a qualified legal professional review it before use.</p>
    </div>
    <p>${escapeHtml(company.companyName)} &nbsp;|&nbsp; ${escapeHtml(company.headOfficeAddress)}</p>
    <p><small>Generated with ClauseCraft</small></p>
  </footer>
</body>
</html>`;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Download helpers
export const downloadFile = (content: string, filename: string, mimeType: string) => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export const downloadMarkdown = (markdown: string, filename: string) => {
  downloadFile(markdown, `${filename}.md`, 'text/markdown');
};

export const downloadText = (markdown: string, filename: string) => {
  downloadFile(markdownToText(markdown), `${filename}.txt`, 'text/plain');
};

export const downloadHtml = (html: string, filename: string) => {
  downloadFile(html, `${filename}.html`, 'text/html');
};

// DOCX generation (simple RTF-based approach that Word can open)
export const downloadDocx = (markdown: string, documentName: string, filename: string) => {
  const content = markdownToText(markdown);
  const rtfContent = `{\\rtf1\\ansi\\deff0
{\\fonttbl{\\f0 Arial;}}
{\\colortbl;\\red0\\green0\\blue0;}
\\viewkind4\\uc1
{\\pard\\qc\\b\\fs36 ${documentName}\\par}
{\\pard\\par}
${content.split('\n').map(line => `{\\pard ${line.replace(/\\/g, '\\\\').replace(/\{/g, '\\{').replace(/\}/g, '\\}')}\\par}`).join('\n')}
{\\pard\\par}
{\\pard\\i\\fs18 This tool does not provide legal advice. Please consult a qualified legal professional.\\par}
}`;
  downloadFile(rtfContent, `${filename}.rtf`, 'application/rtf');
};

// PDF generation using browser print
export const downloadPdf = (html: string) => {
  const printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.onload = () => {
      printWindow.print();
    };
  }
};
