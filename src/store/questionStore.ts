import { create } from 'zustand';
import { Answer } from '@/types/questions';

interface QuestionStore {
  answers: Answer[];
  currentDocumentId: string | null;
  addAnswer: (answer: Answer) => void;
  updateAnswer: (questionId: string, answer: string | boolean | string[]) => void;
  getAnswer: (questionId: string) => Answer | undefined;
  clearAnswers: () => void;
  setCurrentDocument: (documentId: string) => void;
}

export const useQuestionStore = create<QuestionStore>((set, get) => ({
  answers: [],
  currentDocumentId: null,
  addAnswer: (answer) =>
    set((state) => ({
      answers: [...state.answers.filter((a) => a.questionId !== answer.questionId), answer],
    })),
  updateAnswer: (questionId, answer) =>
    set((state) => ({
      answers: state.answers.map((a) =>
        a.questionId === questionId ? { ...a, answer } : a
      ),
    })),
  getAnswer: (questionId) => get().answers.find((a) => a.questionId === questionId),
  clearAnswers: () => set({ answers: [] }),
  setCurrentDocument: (documentId) => set({ currentDocumentId: documentId }),
}));
