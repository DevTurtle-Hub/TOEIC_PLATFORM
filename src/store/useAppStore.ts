import { create } from 'zustand';

type Tab = 'home' | 'social' | 'courses' | 'placement' | 'documents' | 'translate' | 'support' | 'manage-teacher';

interface AppState {
  activeTab: Tab;
  streak: number;
  score: number;
  selectedCourse: number | null;
  
  // Translation
  sourceText: string;
  translatedText: string;
  isTranslating: boolean;
  translationDirection: 'en-vi' | 'vi-en';
  
  // Quiz
  selectedQuizAnswer: number | null;
  quizSubmitted: boolean;
  isDarkMode: boolean;
  hideSidebar: boolean;
  hideChat: boolean;
  teacherManagerView: 'dashboard' | 'courses' | 'students' | 'exams';

  // Actions
  setActiveTab: (tab: Tab) => void;
  setStreak: (streak: number) => void;
  incrementScore: (pts: number) => void;
  setSelectedCourse: (courseId: number | null) => void;
  setSourceText: (text: string) => void;
  setTranslatedText: (text: string) => void;
  setIsTranslating: (bool: boolean) => void;
  setTranslationDirection: (dir: 'en-vi' | 'vi-en') => void;
  setSelectedQuizAnswer: (idx: number | null) => void;
  setQuizSubmitted: (bool: boolean) => void;
  resetQuiz: () => void;
  setIsDarkMode: (bool: boolean) => void;
  setHideSidebar: (bool: boolean) => void;
  setHideChat: (bool: boolean) => void;
  setTeacherManagerView: (view: 'dashboard' | 'courses' | 'students' | 'exams') => void;
}

export const useAppStore = create<AppState>((set) => ({
  activeTab: 'home',
  streak: 12,
  score: 0,
  selectedCourse: null,
  isDarkMode: false,  // Cố định giao diện sáng: nền phải = trắng, sidebar = đen
  hideSidebar: false,
  hideChat: false,
  teacherManagerView: 'dashboard',

  sourceText: '',
  translatedText: '',
  isTranslating: false,
  translationDirection: 'en-vi',

  selectedQuizAnswer: null,
  quizSubmitted: false,

  setActiveTab: (tab) => set({ activeTab: tab }),
  setStreak: (streak) => set({ streak }),
  incrementScore: (pts) => set((state) => ({ score: state.score + pts })),
  setSelectedCourse: (courseId) => set({ selectedCourse: courseId }),
  setSourceText: (text) => set({ sourceText: text }),
  setTranslatedText: (text) => set({ translatedText: text }),
  setIsTranslating: (bool) => set({ isTranslating: bool }),
  setTranslationDirection: (dir) => set({ translationDirection: dir }),
  setSelectedQuizAnswer: (idx) => set({ selectedQuizAnswer: idx }),
  setQuizSubmitted: (bool) => set({ quizSubmitted: bool }),
  resetQuiz: () => set({ selectedQuizAnswer: null, quizSubmitted: false }),
  setIsDarkMode: (_bool) => {}, // Đã tắt tính năng chuyển đổi sáng/tối
  setHideSidebar: (bool) => set({ hideSidebar: bool }),
  setHideChat: (bool) => set({ hideChat: bool }),
  setTeacherManagerView: (view) => set({ teacherManagerView: view }),
}));
