export type QuestionType = 'yesno' | 'text' | 'dropdown' | 'multiselect';

export interface QuestionOption {
  value: string;
  label: string;
}

export interface Question {
  id: string;
  clauseId: string;
  text: string;
  type: QuestionType;
  options?: QuestionOption[];
  placeholder?: string;
  conditionalOn?: {
    questionId: string;
    answer: string | boolean;
  };
  required?: boolean;
}

export interface Answer {
  questionId: string;
  clauseId: string;
  questionText: string;
  answer: string | boolean | string[];
}

export interface DocumentType {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  questions: Question[];
}

export interface GeneratedClause {
  clauseId: string;
  title: string;
  content: string;
  questionId: string;
}
