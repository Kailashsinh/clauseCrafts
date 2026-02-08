import { create } from 'zustand';
import { Answer } from '@/types/questions';
import { DocumentVersion, GeneratedClause } from '@/types/document';

interface DocumentStore {
  documentId: string | null;
  documentName: string;
  clauses: GeneratedClause[];
  markdown: string;
  versions: DocumentVersion[];
  currentVersionId: string | null;
  answers: Answer[];
  
  // Actions
  setDocument: (id: string, name: string) => void;
  setClauses: (clauses: GeneratedClause[]) => void;
  setMarkdown: (markdown: string) => void;
  setAnswers: (answers: Answer[]) => void;
  updateAnswer: (questionId: string, newAnswer: string | boolean | string[]) => void;
  saveVersion: () => void;
  restoreVersion: (versionId: string) => void;
  clearDocument: () => void;
}

export const useDocumentStore = create<DocumentStore>((set, get) => ({
  documentId: null,
  documentName: '',
  clauses: [],
  markdown: '',
  versions: [],
  currentVersionId: null,
  answers: [],

  setDocument: (id, name) => set({ documentId: id, documentName: name }),
  
  setClauses: (clauses) => set({ clauses }),
  
  setMarkdown: (markdown) => set({ markdown }),
  
  setAnswers: (answers) => set({ answers }),
  
  updateAnswer: (questionId, newAnswer) => {
    const { answers } = get();
    const updatedAnswers = answers.map((a) =>
      a.questionId === questionId ? { ...a, answer: newAnswer } : a
    );
    set({ answers: updatedAnswers });
  },
  
  saveVersion: () => {
    const { versions, clauses, markdown, answers } = get();
    const newVersion: DocumentVersion = {
      id: crypto.randomUUID(),
      versionNumber: versions.length + 1,
      createdAt: new Date(),
      answers: [...answers],
      clauses: [...clauses],
      markdown,
    };
    set({
      versions: [...versions, newVersion],
      currentVersionId: newVersion.id,
    });
  },
  
  restoreVersion: (versionId) => {
    const { versions } = get();
    const version = versions.find((v) => v.id === versionId);
    if (version) {
      set({
        answers: [...version.answers],
        clauses: [...version.clauses],
        markdown: version.markdown,
        currentVersionId: versionId,
      });
    }
  },
  
  clearDocument: () => set({
    documentId: null,
    documentName: '',
    clauses: [],
    markdown: '',
    versions: [],
    currentVersionId: null,
    answers: [],
  }),
}));
