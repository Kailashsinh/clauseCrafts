import { Answer } from './questions';

export interface GeneratedClause {
  id: string;
  clauseId: string;
  title: string;
  content: string;
  questionId: string;
  questionText: string;
  answer: string | boolean | string[];
  /** Plain-English explanation for users */
  explanation_user?: string;
  /** Explanation for regulators: legal basis and purpose */
  explanation_regulator?: string;
  /** Real legal reference (e.g. GDPR Art. 6(1)(b)) */
  legal_basis?: string;
  /** Question IDs that triggered this clause */
  trigger_fields?: string[];
  /** Section heading for document structure (e.g. "Data Collection") */
  section?: string;
}

export interface DocumentVersion {
  id: string;
  versionNumber: number;
  createdAt: Date;
  answers: Answer[];
  clauses: GeneratedClause[];
  markdown: string;
}

export interface DocumentState {
  documentId: string;
  documentName: string;
  clauses: GeneratedClause[];
  markdown: string;
  html: string;
  versions: DocumentVersion[];
  currentVersionId: string | null;
}
