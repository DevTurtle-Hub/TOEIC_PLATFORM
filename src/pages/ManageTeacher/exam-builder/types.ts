export interface SubQuestion {
  id: string;
  content: string; // Question content (e.g. question text)
  difficulty: "EASY" | "MEDIUM" | "HARD";
  explanation?: string;
  options: {
    optionText: string;
    isCorrect: boolean;
  }[];
  questionType?: string; // main idea, detail, grammar, vocabulary, etc.
  knowledgeType?: string; // grammar, vocabulary, word_form, preposition, conjunction, collocation, other
  grammarTag?: string; // Grammar point or vocab tag
  evidenceDocIndex?: number; // 0, 1, 2 for Part 7 documents
  audioFileName?: string;
  imageFileName?: string;
  audioUrl?: string;
  imageUrl?: string;
}

export interface ExamDocument {
  id: string;
  docType: string; // email, letter, memo, advertisement, notice, article, message, other
  title?: string;
  from?: string;
  to?: string;
  subject?: string;
  date?: string;
  content: string;
}

export interface ExamGroup {
  id: string;
  toeicPart: number; // 0 for Vocabulary, 1-7 for TOEIC parts
  groupCode?: string;
  audioUrl?: string;
  audioFileName?: string;
  imageUrl?: string;
  imageFileName?: string;
  passageText?: string;
  passageType?: 'text' | 'image';
  talkType?: string;
  documents?: ExamDocument[];
  questions: SubQuestion[];
}

export interface ValidationError {
  partNum: number;
  groupId: string;
  questionId?: string;
  message: string;
  type: 'error' | 'warning';
}
