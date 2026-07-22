import { useState, useEffect } from 'react';
import { 
  Plus, Search, Edit, Trash2, Eye, X, Check, BookOpen, Clock, Award, 
  FileText, CheckCircle2, AlertTriangle, HelpCircle, Loader2, FileSpreadsheet, Download, Send, Filter
} from 'lucide-react';
import { toast } from 'sonner';
import { useAppStore } from '@/store/useAppStore';
import { type CourseItem } from '../Course/types';
import { examService, validateFullSkillExam, validateListeningExam } from '@/services/exam.service';
import { lessonService } from '@/services/lesson.service';

interface QuestionItem {
  id: string | number;
  question: string;
  options: string[]; // [A, B, C, D]
  correctOption: string; // A, B, C, or D
  explanation?: string;
}

interface ExamItem {
  id: string | number;
  title: string;
  description: string;
  duration: number; // minutes
  targetBand: string; // e.g. "450+", "650+", "800+"
  category: 'Mini Test' | 'Full Test' | 'Practice Test';
  status: 'Published' | 'Draft';
  questions: QuestionItem[];
  createdAt: string;
  author: string;
}


// Initial mock exam data
const INITIAL_EXAMS: ExamItem[] = [
  {
    id: 'exam-1',
    title: 'Đề thi thử TOEIC Mini Test số 1 - Khởi động',
    description: 'Đề thi rút gọn tập trung vào cấu trúc ngữ pháp cơ bản và từ vựng thông dụng trong Phần 5 & Phần 6 bài thi TOEIC.',
    duration: 30,
    targetBand: '450+',
    category: 'Mini Test',
    status: 'Published',
    author: 'GV. Trần Thị Mai',
    createdAt: '2026-07-01',
    questions: [
      {
        id: 'q-1-1',
        question: 'Ms. Carter was ________ pleased with the outstanding sales results of the new product line.',
        options: [
          'extreme',
          'extremely',
          'extremity',
          'extremes'
        ],
        correctOption: 'B',
        explanation: 'Từ cần điền đứng trước tính từ "pleased" để bổ nghĩa cho tính từ đó, vì vậy ta cần điền một trạng từ (extremely).'
      },
      {
        id: 'q-1-2',
        question: 'The management team plans to ________ the new budget guidelines at the general staff meeting tomorrow.',
        options: [
          'announce',
          'announcement',
          'announced',
          'announcing'
        ],
        correctOption: 'A',
        explanation: 'Cấu trúc "plan to + V_inf" (kế hoạch làm gì), do đó từ cần điền là động từ nguyên mẫu "announce" (thông báo).'
      },
      {
        id: 'q-1-3',
        question: 'The marketing director has requested a ________ update on the current promotional campaign.',
        options: [
          'detail',
          'detailed',
          'detailing',
          'details'
        ],
        correctOption: 'B',
        explanation: 'Cần một tính từ bổ nghĩa cho danh từ "update". "Detailed" (chi tiết) là tính từ phân từ phù hợp nghĩa.'
      }
    ]
  },
  {
    id: 'exam-2',
    title: 'Đề luyện chuyên sâu Reading & Grammar Master',
    description: 'Tuyển tập các câu hỏi nâng cao phần đọc hiểu Part 7 và các điểm ngữ pháp khó thường xuất hiện trong mục tiêu 650+.',
    duration: 45,
    targetBand: '650+',
    category: 'Practice Test',
    status: 'Published',
    author: 'GV. Nguyễn Văn Hùng',
    createdAt: '2026-07-05',
    questions: [
      {
        id: 'q-2-1',
        question: 'Please review the attached contract carefully ________ signing it to ensure all terms are acceptable.',
        options: [
          'before',
          'between',
          'during',
          'without'
        ],
        correctOption: 'A',
        explanation: 'Dựa vào ngữ nghĩa: "Vui lòng xem kỹ hợp đồng đính kèm TRƯỚC KHI ký tên..." -> Chọn "before".'
      },
      {
        id: 'q-2-2',
        question: 'The conference organizers decided to postpone the keynote speech because the guest speaker had ________ flight delays.',
        options: [
          'encounter',
          'encountered',
          'encountering',
          'encounters'
        ],
        correctOption: 'B',
        explanation: 'Thì quá khứ hoàn thành "had + V3/ed" biểu thị hành động xảy ra trước hành động hoãn (postpone). Chọn "encountered".'
      }
    ]
  },
  {
    id: 'exam-3',
    title: 'Đề thi thử TOEIC Full Test 200 câu hỏi - Đề số 8',
    description: 'Mô phỏng 100% cấu trúc đề thi TOEIC thực tế gồm đầy đủ phần Listening và Reading. Dành cho các học viên muốn đánh giá trình độ trước khi thi thật.',
    duration: 120,
    targetBand: '800+',
    category: 'Full Test',
    status: 'Draft',
    author: 'GV. Lê Minh Đức',
    createdAt: '2026-07-10',
    questions: [
      {
        id: 'q-3-1',
        question: 'Notwithstanding the recent economic downturn, our company has reported ________ high earnings this quarter.',
        options: [
          'unexpected',
          'unexpectedly',
          'unexpecting',
          'unexpectedness'
        ],
        correctOption: 'B',
        explanation: '"Unexpectedly" (trạng từ) đứng trước tính từ "high" để bổ nghĩa cho nó.'
      }
    ]
  }
];

interface ExamManagementProps {
  courses?: CourseItem[];
  onOpenExamBuilder?: (examId?: number | null, draftId?: string | null, draftData?: any | null) => void;
}

let globalExamsData = [...INITIAL_EXAMS];

export default function ExamManagement({ courses = [], onOpenExamBuilder }: ExamManagementProps) {
  const [exams, setExams] = useState<ExamItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { setHideSidebar } = useAppStore();

  // Backend filters
  const [filterCourseId, setFilterCourseId] = useState<number | -1>(-1);
  const [filterStageId, setFilterStageId] = useState<string>('ALL');
  const [filterModuleId, setFilterModuleId] = useState<string>('ALL');

  const fetchExams = async (
    cId: number | -1 = filterCourseId, 
    sId: string = filterStageId, 
    mId: string = filterModuleId
  ) => {
    setIsLoading(true);
    try {
      const params: any = { page: 0, size: 20 };
      if (cId !== undefined && cId !== null && cId !== -1 && String(cId).trim() !== '') {
        params.courseId = cId;
      }
      if (sId !== undefined && sId !== null && sId !== 'ALL' && String(sId).trim() !== '') {
        params.stageId = sId;
      }
      if (mId !== undefined && mId !== null && mId !== 'ALL' && String(mId).trim() !== '') {
        params.learningModuleId = mId;
      }

      const res = await examService.getExams(params);
      const mappedExams: ExamItem[] = (res.data || []).map((e: any) => {
        // Flatten questions structure for UI display if needed
        const questionsList: QuestionItem[] = [];
        if (e.groups) {
          e.groups.forEach((g: any) => {
            if (g.questions) {
              g.questions.forEach((q: any, qIdx: number) => {
                questionsList.push({
                  id: q.id || `q-${Date.now()}-${qIdx}`,
                  question: q.content || q.questionText || '',
                  options: (q.options || []).map((o: any) => o.optionText || ''),
                  correctOption: String.fromCharCode(65 + Math.max(0, (q.options || []).findIndex((o: any) => o.isCorrect))),
                  explanation: q.explanation || ''
                });
              });
            }
          });
        }

        let uiCategory: 'Mini Test' | 'Full Test' | 'Practice Test' = 'Mini Test';
        if (e.category === 'TOEIC_PART') {
          uiCategory = 'Full Test';
        } else if (e.category === 'VOCABULARY' || e.category === 'GRAMMAR') {
          uiCategory = 'Practice Test';
        }

        return {
          id: e.id,
          title: e.title,
          description: e.description || '',
          duration: e.duration || e.durationMinutes || 30,
          targetBand: e.targetBand || '650+',
          status: e.status === 'Published' || e.status === 'PUBLISHED' || e.published ? 'Published' : 'Draft',
          category: uiCategory,
          questions: questionsList,
          courseId: e.courseId,
          stageId: e.stageId,
          learningModuleId: e.learningModuleId,
          scopeType: e.scopeType
        };
      });
      setExams(mappedExams);
    } catch (err: any) {
      console.error("Error loading exams:", err);
      toast.error(err.response?.data?.message || err.message || "Lỗi tải danh sách đề thi từ máy chủ.");
      setExams([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchExams();
  }, []);

  const updateExams = (newExams: ExamItem[]) => {
    setExams(newExams);
  };


  const getExamScopeDetails = (exam: ExamItem) => {
    const courseId = (exam as any).courseId;
    if (!courseId || courseId === -1) {
      return {
        scopeLabel: "Tự do",
        badgeColor: "bg-slate-50 border-slate-200 text-slate-500",
        tooltipText: "Đề thi tự do (Không liên kết với khóa học nào)"
      };
    }

    const courseObj = courses.find(c => c.id === courseId);
    const courseTitle = courseObj ? courseObj.title : `Khóa học #${courseId}`;

    const scopeType = (exam as any).scopeType;
    if (scopeType === 'STAGE') {
      const stageId = (exam as any).stageId;
      const stageObj = courseObj?.stages?.find(s => s.id === String(stageId));
      const stageTitle = stageObj ? stageObj.title : `Chương #${stageId}`;
      return {
        scopeLabel: "Bài thi Chương",
        badgeColor: "bg-indigo-50 border-indigo-200 text-indigo-700",
        tooltipText: `Khóa học: ${courseTitle}\nChương: ${stageTitle}`
      };
    } else if (scopeType === 'LESSON') {
      const learningModuleId = (exam as any).learningModuleId;
      let lessonTitle = `Bài học #${learningModuleId}`;
      let stageTitle = "";
      if (courseObj?.stages) {
        for (const stage of courseObj.stages) {
          const mod = stage.modules?.find(m => m.id === String(learningModuleId));
          if (mod) {
            lessonTitle = mod.title;
            stageTitle = stage.title;
            break;
          }
        }
      }
      return {
        scopeLabel: "Bài thi Bài học",
        badgeColor: "bg-blue-50 border-blue-200 text-blue-700",
        tooltipText: `Khóa học: ${courseTitle}\n${stageTitle ? `Chương: ${stageTitle}\n` : ''}Bài học: ${lessonTitle}`
      };
    }

    return {
      scopeLabel: "Tự do",
      badgeColor: "bg-slate-50 border-slate-200 text-slate-500",
      tooltipText: "Đề thi tự do (Không liên kết với khóa học nào)"
    };
  };

  const getNormalizedQuestions = (questions: any[]): QuestionItem[] => {
    if (!questions) return [];
    return questions.map(q => {
      // Format A check: question is string, options is string array
      if (typeof q.question === 'string' && Array.isArray(q.options) && typeof q.options[0] === 'string') {
        return q;
      }
      
      // Format B (flat / database schema) conversion
      const optionsArray: string[] = [];
      let correctOption = 'A';
      
      if (Array.isArray(q.options)) {
        q.options.forEach((opt: any, idx: number) => {
          const text = typeof opt === 'string' ? opt : (opt?.optionText || '');
          optionsArray.push(text);
          
          const isCorrect = typeof opt === 'string' ? (String.fromCharCode(65 + idx) === q.correctOption) : !!opt?.isCorrect;
          if (isCorrect) {
            correctOption = String.fromCharCode(65 + idx);
          }
        });
      }
      
      return {
        id: q.id || String(Math.random()),
        question: q.content || q.question || '',
        options: optionsArray,
        correctOption: correctOption,
        explanation: q.explanation || ''
      };
    });
  };
  
  // Filtering & Searching state
  const [searchQuery, setSearchQuery] = useState('');
  const [bandFilter, setBandFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  
  // UI Modal Management state
  const [activeModal, setActiveModal] = useState<'none' | 'create' | 'edit' | 'view' | 'import'>('none');
  const [selectedExam, setSelectedExam] = useState<ExamItem | null>(null);

  // States for importing from Excel
  const [importTitle, setImportTitle] = useState('');
  const [importDuration, setImportDuration] = useState(30);
  const [importCategory, setImportCategory] = useState<'VOCABULARY' | 'GRAMMAR' | 'LISTENING' | 'READING' | 'TOEIC_PART' | 'FULL_SKILL'>('TOEIC_PART');
  const [importType, setImportType] = useState<'FULL_TEST' | 'MINI_TEST' | 'PLACEMENT_TEST'>('MINI_TEST');
  const [importScopeType, setImportScopeType] = useState<'COURSE' | 'STAGE' | 'LESSON'>('COURSE');
  const [importCourseId, setImportCourseId] = useState<number>(courses[0]?.id || 1);
  const [importStageId, setImportStageId] = useState<string>('');
  const [importLessonId, setImportLessonId] = useState<string>('');
  const [importToeicPart, setImportToeicPart] = useState<number>(3);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [isImporting, setIsImporting] = useState(false);

  // Advanced import settings for Reading/Listening and TOEIC parts
  const [importPassageText, setImportPassageText] = useState('');
  const [importTranscript, setImportTranscript] = useState('');
  const [importImageFile, setImportImageFile] = useState<File | null>(null);
  const [importAudioFile, setImportAudioFile] = useState<File | null>(null);

  const selectedCourse = courses.find(c => c.id === importCourseId);
  useEffect(() => {
    if (selectedCourse && selectedCourse.stages && selectedCourse.stages[0]) {
      setImportStageId(selectedCourse.stages[0].id);
    } else {
      setImportStageId('');
    }
  }, [importCourseId, selectedCourse]);

  const selectedStageObj = selectedCourse?.stages?.find(s => s.id === importStageId);
  useEffect(() => {
    if (selectedStageObj && selectedStageObj.modules && selectedStageObj.modules[0]) {
      setImportLessonId(selectedStageObj.modules[0].id);
    } else {
      setImportLessonId('');
    }
  }, [importStageId, selectedStageObj]);

  const handleOpenImportModal = () => {
    setImportTitle('');
    setImportDuration(30);
    setImportCategory('TOEIC_PART');
    setImportType('MINI_TEST');
    setImportScopeType('COURSE');
    if (courses[0]) {
      setImportCourseId(courses[0].id);
    }
    setImportFile(null);
    setImportPassageText('');
    setImportTranscript('');
    setImportImageFile(null);
    setImportAudioFile(null);
    setActiveModal('import');
  };

  useEffect(() => {
    if (activeModal === 'create' || activeModal === 'edit' || activeModal === 'import') {
      setHideSidebar(true);
    } else {
      setHideSidebar(false);
    }
    return () => setHideSidebar(false);
  }, [activeModal, setHideSidebar]);


  // Form input state
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formDuration, setFormDuration] = useState<number>(30);
  const [formBand, setFormBand] = useState<string>('450+');
  const [formCategory, setFormCategory] = useState<'Mini Test' | 'Full Test' | 'Practice Test'>('Mini Test');
  const [formStatus, setFormStatus] = useState<'Published' | 'Draft'>('Published');
  const [formQuestions, setFormQuestions] = useState<QuestionItem[]>([]);

  // Filter exams
  const filteredExams = exams.filter(exam => {
    const matchSearch = exam.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                        exam.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchBand = bandFilter === 'ALL' || exam.targetBand === bandFilter;
    const matchStatus = statusFilter === 'ALL' || exam.status === statusFilter;
    return matchSearch && matchBand && matchStatus;
  });

  // Calculate statistics
  const totalExams = exams.length;
  const publishedExams = exams.filter(e => e.status === 'Published').length;
  const draftExams = exams.filter(e => e.status === 'Draft').length;

  // Open Create Form
  const handleOpenCreate = () => {
    setFormTitle('');
    setFormDescription('');
    setFormDuration(30);
    setFormBand('450+');
    setFormCategory('Mini Test');
    setFormStatus('Published');
    setFormQuestions([
      {
        id: `q-${Date.now()}-1`,
        question: '',
        options: ['', '', '', ''],
        correctOption: 'A',
        explanation: ''
      }
    ]);
    setActiveModal('create');
  };

  // Open Edit Form
  const handleOpenEdit = (exam: ExamItem) => {
    setSelectedExam(exam);
    setFormTitle(exam.title);
    setFormDescription(exam.description);
    setFormDuration(exam.duration);
    setFormBand(exam.targetBand);
    setFormCategory(exam.category);
    setFormStatus(exam.status);
    // Deep-copy questions list to prevent immediate mutation on original state before submit
    setFormQuestions(getNormalizedQuestions(exam.questions).map(q => ({
      ...q,
      options: [...q.options]
    })));
    setActiveModal('edit');
  };

  // Open View Details
  const handleOpenView = (exam: ExamItem) => {
    setSelectedExam(exam);
    setActiveModal('view');
  };

  // Delete Exam
  const handleDeleteExam = async (id: string | number) => {
    if (confirm('Bạn có chắc chắn muốn xóa đề thi này không?')) {
      try {
        const numericId = typeof id === 'number' ? id : parseInt(String(id).replace(/\D/g, ''));
        if (isNaN(numericId)) {
          const updated = exams.filter(e => e.id !== id);
          updateExams(updated);
          toast.success('Đã xóa đề thi nháp thành công!');
          return;
        }
        await examService.deleteExam(numericId);
        toast.success('Đã xóa đề thi thành công!');
        await fetchExams(filterCourseId, filterStageId, filterModuleId);
      } catch (err: any) {
        console.error(err);
        toast.error(err.response?.data?.message || err.message || 'Lỗi khi xóa đề thi. Vui lòng kiểm tra quyền sở hữu khóa học.');
      }
    }
  };

  // Publish Exam
  const handlePublishExam = async (id: string | number) => {
    try {
      const numericId = typeof id === 'number' ? id : parseInt(String(id).replace(/\D/g, ''));
      if (isNaN(numericId)) {
        toast.error('ID đề thi không hợp lệ.');
        return;
      }
      await examService.publishExam(numericId);
      toast.success('Đã xuất bản đề thi thành công!');
      await fetchExams(filterCourseId, filterStageId, filterModuleId);
    } catch (err: any) {
      console.error(err);
      toast.error(err.response?.data?.message || err.message || 'Lỗi khi xuất bản đề thi. Vui lòng kiểm tra quyền sở hữu khóa học.');
    }
  };

  // Add Question to Form
  const handleAddQuestion = () => {
    const newQ: QuestionItem = {
      id: `q-${Date.now()}-${formQuestions.length + 1}`,
      question: '',
      options: ['', '', '', ''],
      correctOption: 'A',
      explanation: ''
    };
    setFormQuestions([...formQuestions, newQ]);
  };

  // Remove Question from Form
  const handleRemoveQuestion = (idx: number) => {
    if (formQuestions.length <= 1) {
      toast.error('Đề thi phải có ít nhất 1 câu hỏi.');
      return;
    }
    const updated = formQuestions.filter((_, i) => i !== idx);
    setFormQuestions(updated);
  };

  // Edit Question Field (Pure State)
  const handleQuestionChange = (idx: number, field: string, val: any) => {
    const updated = formQuestions.map((q, i) => {
      if (i === idx) {
        return { ...q, [field]: val };
      }
      return q;
    });
    setFormQuestions(updated);
  };

  // Edit Option Field (Pure State)
  const handleOptionChange = (qIdx: number, optIdx: number, val: string) => {
    const updated = formQuestions.map((q, i) => {
      if (i === qIdx) {
        const newOpts = [...q.options];
        newOpts[optIdx] = val;
        return { ...q, options: newOpts };
      }
      return q;
    });
    setFormQuestions(updated);
  };

  // Submit Form (Create or Edit)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) {
      toast.error('Vui lòng nhập tiêu đề đề thi.');
      return;
    }
    if (!formDuration || formDuration <= 0) {
      toast.error('Thời gian làm bài không hợp lệ.');
      return;
    }
    
    // Check questions validation
    for (let i = 0; i < formQuestions.length; i++) {
      const q = formQuestions[i];
      if (!q.question.trim()) {
        toast.error(`Vui lòng nhập nội dung câu hỏi số ${i + 1}`);
        return;
      }
      for (let o = 0; o < 4; o++) {
        if (!q.options[o].trim()) {
          toast.error(`Vui lòng nhập đáp án ${String.fromCharCode(65 + o)} cho câu hỏi số ${i + 1}`);
          return;
        }
      }
    }

    try {
      const categoryMap: Record<string, string> = {
        'Mini Test': 'VOCABULARY',
        'Full Test': 'TOEIC_PART',
        'Practice Test': 'GRAMMAR'
      };
      const categoryBE = categoryMap[formCategory] || 'VOCABULARY';

      // Reconstruct single default group for the simple MCQ creator in this modal
      const defaultGroup = {
        id: `g-modal-${Date.now()}`,
        toeicPart: categoryBE === 'TOEIC_PART' ? 5 : undefined,
        questions: formQuestions.map((q, qIdx) => ({
          content: q.question,
          difficulty: 'MEDIUM',
          explanation: q.explanation || '',
          options: q.options.map((optText, oIdx) => ({
            optionText: optText,
            isCorrect: String.fromCharCode(65 + oIdx) === q.correctOption
          }))
        }))
      };

      const examPayload = {
        title: formTitle,
        description: formDescription,
        durationMinutes: formDuration,
        type: categoryBE === 'TOEIC_PART' ? 'FULL_TEST' : 'MINI_TEST',
        category: categoryBE,
        scopeType: 'COURSE',
        courseId: courses[0]?.id || 1,
        isPublished: formStatus === 'Published',
        groups: [defaultGroup]
      };

      if (activeModal === 'create') {
        await examService.createExam(examPayload);
        toast.success('Đã thêm đề thi mới thành công!');
      } else if (activeModal === 'edit' && selectedExam) {
        const numericId = typeof selectedExam.id === 'number' ? selectedExam.id : parseInt(String(selectedExam.id).replace(/\D/g, ''));
        if (isNaN(numericId)) {
          // Fallback to local update
          const updated = exams.map(e => {
            if (e.id === selectedExam.id) {
              return {
                ...e,
                title: formTitle,
                description: formDescription,
                duration: formDuration,
                targetBand: formBand,
                category: formCategory,
                status: formStatus,
                questions: formQuestions
              };
            }
            return e;
          });
          updateExams(updated);
          toast.success('Cập nhật đề thi nháp thành công!');
        } else {
          await examService.updateExam(numericId, examPayload);
          if (formStatus === 'Published' && selectedExam.status !== 'Published') {
            await examService.publishExam(numericId);
          }
          toast.success('Cập nhật đề thi thành công!');
        }
      }
      await fetchExams();
      setActiveModal('none');
      setSelectedExam(null);
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || 'Lỗi khi lưu đề thi');
    }
  };

  const handleImportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!importTitle.trim()) {
      toast.error('Vui lòng nhập tiêu đề đề thi.');
      return;
    }
    if (!importFile) {
      toast.error('Vui lòng chọn tệp Excel/CSV để import.');
      return;
    }

    // Client-side validations for category constraints
    if (importCategory === 'READING') {
      if (!importPassageText.trim() && !importImageFile) {
        toast.error('Đối với đề thi Reading, vui lòng nhập đoạn văn bản đọc hiểu hoặc chọn ảnh minh họa!');
        return;
      }
    }

    if (importCategory === 'LISTENING') {
      toast.error('Bài thi Nghe (LISTENING) không hỗ trợ Import từ Excel. Vui lòng chọn thể loại khác hoặc tạo bài thi và nhập tệp âm thanh/ảnh từng câu bằng tay.');
      return;
    }

    setIsImporting(true);
    try {
      const stageIdValue = importScopeType !== 'COURSE' ? importStageId : null;
      const learningModuleIdValue = importScopeType === 'LESSON' ? importLessonId : null;

      // 1. Upload image if provided
      let uploadedImageUrl = '';
      if (importImageFile) {
        const uploadRes = await lessonService.uploadImage(importImageFile);
        uploadedImageUrl = uploadRes.url;
      }

      // 2. Upload audio if provided
      let uploadedAudioUrl = '';
      if (importAudioFile) {
        const uploadRes = await lessonService.uploadAudio(importAudioFile);
        uploadedAudioUrl = uploadRes.url;
      }

      // 3. Trigger exam import draft API
      const res = await examService.createExamImportDraft({
        title: importTitle,
        durationMinutes: importDuration,
        type: importCategory === 'TOEIC_PART' ? 'FULL_TEST' : importType,
        category: importCategory,
        scopeType: importScopeType,
        courseId: importCourseId,
        stageId: stageIdValue,
        learningModuleId: learningModuleIdValue,
        toeicPart: importCategory === 'TOEIC_PART' ? importToeicPart : null,
        file: importFile,
        passageText: importPassageText || null,
        transcript: importTranscript || null,
        imageUrl: uploadedImageUrl || null,
        audioUrl: uploadedAudioUrl || null
      });
      
      toast.success('Đã tải bản nháp import thành công! Đang mở trình chỉnh sửa...');
      setActiveModal('none');
      setImportFile(null);
      setImportTitle('');
      setImportPassageText('');
      setImportTranscript('');
      setImportImageFile(null);
      setImportAudioFile(null);
      
      // Open the exam builder for preview/edit with draftId & draftData
      if (onOpenExamBuilder && res.draftId) {
        onOpenExamBuilder(null, res.draftId, res.data);
      } else {
        await fetchExams();
      }
    } catch (err: any) {
      console.error(err);
      toast.error(err.response?.data?.message || err.message || 'Lỗi khi tạo bản nháp import đề thi');
    } finally {
      setIsImporting(false);
    }
  };



  return (
    <div className="space-y-4 animate-fadeIn">
      
      {/* Top Header Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left pb-1">
        <div>
          <h3 className="text-[18px] font-black text-[#111827] tracking-tight">Quản lý Đề thi</h3>
          <p className="text-[12px] text-[#6B7280]">Tạo lập, chỉnh sửa và kiểm soát ngân hàng đề thi hệ thống của giảng viên</p>
        </div>
        <div className="flex gap-2.5 self-start sm:self-center">
          <button
            onClick={handleOpenImportModal}
            className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[11.5px] font-extrabold px-4 py-2.5 rounded-[8px] shadow-sm transition active:scale-95 cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Import Excel/CSV
          </button>
          <button
            onClick={() => onOpenExamBuilder ? onOpenExamBuilder(null) : handleOpenCreate()}
            className="inline-flex items-center gap-1.5 bg-[#6D4AFF] hover:bg-[#5A3EE3] text-white text-[11.5px] font-extrabold px-4 py-2.5 rounded-[8px] shadow-sm transition active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Tạo đề thi mới
          </button>
        </div>
      </div>

      {/* Summary Statistics */}
      <div className="grid grid-cols-3 gap-3.5">
        <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-3.5 text-left shadow-sm flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider block">Tổng số đề thi</span>
            <span className="text-[20px] font-black text-[#111827] leading-none mt-1 block">{totalExams} đề</span>
          </div>
          <div className="text-slate-400 shrink-0">
            <BookOpen className="w-5 h-5 stroke-[1.8]" />
          </div>
        </div>
        
        <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-3.5 text-left shadow-sm flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider block">Đang hoạt động</span>
            <span className="text-[20px] font-black text-emerald-600 leading-none mt-1 block">{publishedExams} đề</span>
          </div>
          <div className="text-emerald-500 shrink-0">
            <CheckCircle2 className="w-5 h-5 stroke-[1.8]" />
          </div>
        </div>
        
        <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-3.5 text-left shadow-sm flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider block">Bản nháp</span>
            <span className="text-[20px] font-black text-amber-600 leading-none mt-1 block">{draftExams} đề</span>
          </div>
          <div className="text-amber-500 shrink-0">
            <AlertTriangle className="w-5 h-5 stroke-[1.8]" />
          </div>
        </div>
      </div>

      {/* Filters & Table View */}
      <div className="bg-white rounded-[12px] border border-[#E5E7EB] shadow-sm overflow-hidden">
        
        {/* Filter Bar */}
        <div className="p-4 border-b border-[#F3F4F6] bg-slate-50/50 flex flex-col lg:flex-row gap-3 items-center justify-between">
          <div className="relative w-full lg:w-64">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm kiếm đề thi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-[8px] border border-slate-200 text-[11.5px] focus:outline-none focus:border-[#6D4AFF] focus:ring-1 focus:ring-[#6D4AFF]/20 bg-white"
            />
          </div>
          
          <div className="flex flex-wrap gap-2 items-center w-full lg:w-auto justify-end">
            {/* BE Filter 1: Course */}
            <select
              value={filterCourseId}
              onChange={(e) => {
                const cId = Number(e.target.value);
                setFilterCourseId(cId);
                setFilterStageId('ALL');
                setFilterModuleId('ALL');
                fetchExams(cId, 'ALL', 'ALL');
              }}
              className="px-2.5 py-1.5 rounded-[8px] border border-slate-200 text-[11.5px] bg-white text-slate-700 font-bold focus:outline-none cursor-pointer transition"
            >
              <option value={-1}>🎓 Tất cả Khóa học</option>
              {(courses || []).map((c) => (
                <option key={c.id} value={c.id}>🎓 {c.title}</option>
              ))}
            </select>

            {/* BE Filter 2: Stage */}
            {filterCourseId !== -1 && (
              <select
                value={filterStageId}
                onChange={(e) => {
                  const sId = e.target.value;
                  setFilterStageId(sId);
                  setFilterModuleId('ALL');
                  fetchExams(filterCourseId, sId, 'ALL');
                }}
                className="px-2.5 py-1.5 rounded-[8px] border border-slate-200 text-[11.5px] bg-white text-slate-700 font-bold focus:outline-none cursor-pointer transition animate-fadeIn"
              >
                <option value="ALL">📂 Tất cả Chương</option>
                {(courses.find(c => c.id === filterCourseId)?.stages || []).map((s) => (
                  <option key={s.id} value={s.id}>📂 {s.title}</option>
                ))}
              </select>
            )}

            {/* BE Filter 3: Lesson/Module */}
            {filterCourseId !== -1 && filterStageId !== 'ALL' && (
              <select
                value={filterModuleId}
                onChange={(e) => {
                  const mId = e.target.value;
                  setFilterModuleId(mId);
                  fetchExams(filterCourseId, filterStageId, mId);
                }}
                className="px-2.5 py-1.5 rounded-[8px] border border-slate-200 text-[11.5px] bg-white text-slate-700 font-bold focus:outline-none cursor-pointer transition animate-fadeIn"
              >
                <option value="ALL">📖 Tất cả Bài học</option>
                {((courses.find(c => c.id === filterCourseId)?.stages || []).find(s => s.id === filterStageId)?.modules || []).map((m) => (
                  <option key={m.id} value={m.id}>📖 {m.title}</option>
                ))}
              </select>
            )}

            <select
              value={bandFilter}
              onChange={(e) => setBandFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-[8px] border border-slate-200 text-[11.5px] bg-white text-slate-600 focus:outline-none font-bold cursor-pointer transition"
            >
              <option value="ALL">Mục tiêu điểm (Tất cả)</option>
              <option value="450+">TOEIC 450+</option>
              <option value="650+">TOEIC 650+</option>
              <option value="800+">TOEIC 800+</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-[8px] border border-slate-200 text-[11.5px] bg-white text-slate-600 focus:outline-none font-bold cursor-pointer transition"
            >
              <option value="ALL">Trạng thái (Tất cả)</option>
              <option value="Published">Đang hoạt động</option>
              <option value="Draft">Bản nháp</option>
            </select>
          </div>
        </div>

        {/* Exams Table */}
        {filteredExams.length === 0 ? (
          <div className="text-center py-12 text-slate-400 italic text-[12px] bg-white">
            {isLoading ? (
              <div className="flex items-center justify-center gap-2 text-indigo-600 font-bold not-italic">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Đang tải danh sách đề thi từ máy chủ...</span>
              </div>
            ) : (
              'Không tìm thấy đề thi nào phù hợp với bộ lọc hiện tại.'
            )}
          </div>
        ) : (
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-slate-50 border-b border-[#F3F4F6]">
                  <th className="px-4 py-3 text-[10px] font-black uppercase text-[#6B7280] tracking-wider w-1/3">Tên Đề Thi</th>
                  <th className="px-4 py-3 text-[10px] font-black uppercase text-[#6B7280] tracking-wider">Thời gian</th>
                  <th className="px-4 py-3 text-[10px] font-black uppercase text-[#6B7280] tracking-wider">Số câu hỏi</th>
                  <th className="px-4 py-3 text-[10px] font-black uppercase text-[#6B7280] tracking-wider">Target Band</th>
                  <th className="px-4 py-3 text-[10px] font-black uppercase text-[#6B7280] tracking-wider">Phạm vi</th>
                  <th className="px-4 py-3 text-[10px] font-black uppercase text-[#6B7280] tracking-wider">Trạng thái</th>
                  <th className="px-4 py-3 text-[10px] font-black uppercase text-[#6B7280] tracking-wider text-right pr-5">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F4F6]">
                {filteredExams.map((exam) => (
                  <tr key={exam.id} className="hover:bg-slate-50/40 transition duration-150">
                    <td className="px-4 py-3">
                      <div>
                        <div className="font-extrabold text-[12.5px] text-[#111827]">{exam.title}</div>
                        <div className="text-[11px] text-[#6B7280] mt-0.5 line-clamp-1">{exam.description || 'Không có mô tả.'}</div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[11.5px] text-slate-600 font-bold font-mono">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {exam.duration} phút
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[11.5px] text-slate-600 font-bold font-mono">{exam.questions.length} câu</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 text-[9px] font-black text-[#6D4AFF] bg-[#6D4AFF]/10 border border-[#6D4AFF]/15 px-2 py-0.5 rounded-[6px] font-mono">
                        <Award className="w-3 h-3" />
                        {exam.targetBand}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {(() => {
                        const scopeInfo = getExamScopeDetails(exam);
                        return (
                          <div className="flex items-center gap-1.5">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-[6px] text-[9.5px] font-bold border ${scopeInfo.badgeColor}`}>
                              {scopeInfo.scopeLabel}
                            </span>
                            
                            {/* Hover Tooltip */}
                            <div className="relative group inline-block">
                              <HelpCircle className="w-3.5 h-3.5 text-slate-400 hover:text-[#6D4AFF] cursor-help transition-colors" />
                              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 hidden group-hover:block bg-slate-900 text-white text-[11px] rounded-lg p-2.5 shadow-md w-60 z-50 whitespace-pre-line leading-relaxed border border-slate-800 text-left">
                                {scopeInfo.tooltipText}
                              </div>
                            </div>
                          </div>
                        );
                      })()}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[6px] text-[9.5px] font-bold border ${
                        exam.status === 'Published' 
                          ? 'bg-emerald-50 border-emerald-250 text-emerald-700' 
                          : 'bg-slate-50 border-slate-200 text-slate-500'
                      }`}>
                        <span className={`w-1 h-1 rounded-full ${exam.status === 'Published' ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                        {exam.status === 'Published' ? 'Hoạt động' : 'Bản nháp'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right pr-5">
                      <div className="flex items-center justify-end gap-1">
                        {exam.status !== 'Published' && (
                          <button
                            onClick={() => handlePublishExam(exam.id)}
                            className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition cursor-pointer flex items-center gap-1 font-extrabold text-[10.5px]"
                            title="Xuất bản đề thi"
                          >
                            <Send className="w-3.5 h-3.5 text-emerald-600" />
                            <span className="hidden md:inline">Xuất bản</span>
                          </button>
                        )}
                        <button
                          onClick={() => handleOpenView(exam)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                          title="Xem chi tiết"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onOpenExamBuilder ? onOpenExamBuilder(exam.id) : handleOpenEdit(exam)}
                          className="p-1.5 rounded-lg text-[#6D4AFF] hover:bg-[#6D4AFF]/10 transition cursor-pointer"
                          title="Chỉnh sửa đề"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteExam(exam.id)}
                          className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 transition cursor-pointer"
                          title="Xóa đề"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── VIEW EXAM DETAILS MODAL ── */}
      {activeModal === 'view' && selectedExam && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px] z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[16px] border border-[#E5E7EB] max-w-xl w-full flex flex-col shadow-xl animate-scaleUp text-slate-700">
            
            {/* Modal Header */}
            <div className="px-5 py-3.5 border-b border-[#F3F4F6] bg-slate-50/30 flex items-center justify-between">
              <div>
                <span className="text-[9px] font-black text-[#6D4AFF] bg-[#6D4AFF]/10 border border-[#6D4AFF]/15 px-2 py-0.5 rounded-[6px] font-mono uppercase tracking-wider">{selectedExam.category}</span>
                <h3 className="text-[14px] font-black text-[#111827] mt-1">{selectedExam.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal('none')}
                className="w-7 h-7 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-[#111827] cursor-pointer transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 overflow-y-auto space-y-4 text-left">
              {/* 4 core stats cards */}
              <div className="bg-slate-50 border border-[#E5E7EB] rounded-[10px] p-3.5 grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <span className="text-[9px] font-bold text-slate-400 block uppercase tracking-wider">Thời gian</span>
                  <span className="text-[12px] font-extrabold text-[#111827] block mt-0.5">{selectedExam.duration} phút</span>
                </div>
                <div>
                  <span className="text-[9px] font-bold text-slate-400 block uppercase tracking-wider">Số câu hỏi</span>
                  <span className="text-[12px] font-extrabold text-[#111827] block mt-0.5">{selectedExam.questions.length} câu</span>
                </div>
                <div>
                  <span className="text-[9px] font-bold text-slate-400 block uppercase tracking-wider">Target Band</span>
                  <span className="text-[12px] font-extrabold text-[#6D4AFF] block mt-0.5 font-mono">{selectedExam.targetBand}</span>
                </div>
                <div>
                  <span className="text-[9px] font-bold text-slate-400 block uppercase tracking-wider">Trạng thái</span>
                  <span className="text-[12px] font-extrabold text-[#111827] block mt-0.5">{selectedExam.status === 'Published' ? 'Hoạt động' : 'Bản nháp'}</span>
                </div>
              </div>

              {/* Curriculum link details */}
              {(() => {
                const scopeInfo = getExamScopeDetails(selectedExam);
                return (
                  <div className="bg-slate-50/50 border border-[#E5E7EB] rounded-[10px] p-3.5 space-y-2">
                    <h4 className="text-[11px] font-black text-[#111827] uppercase tracking-wider pb-1 border-b border-[#F3F4F6]">Liên kết giáo trình</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[12px] pt-1">
                      <div>
                        <span className="text-[9px] font-bold text-slate-400 block uppercase tracking-wider">Phân loại liên kết</span>
                        <span className={`inline-flex items-center px-2 py-0.5 mt-1 rounded-[6px] text-[9.5px] font-bold border ${scopeInfo.badgeColor}`}>
                          {scopeInfo.scopeLabel}
                        </span>
                      </div>
                      <div className="sm:col-span-2">
                        <span className="text-[9px] font-bold text-slate-400 block uppercase tracking-wider">Chi tiết vị trí</span>
                        <span className="text-[11.5px] text-slate-600 block mt-1 font-medium whitespace-pre-line leading-relaxed">
                          {scopeInfo.tooltipText}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Description */}
              <div className="space-y-1">
                <h4 className="text-[11px] font-black text-[#111827] uppercase tracking-wider pb-1 border-b border-[#F3F4F6]">Mô tả đề thi</h4>
                <p className="text-[12px] text-slate-500 mt-1.5 leading-relaxed">{selectedExam.description || 'Không có mô tả.'}</p>
              </div>

              {/* Author & Creation details */}
              <div className="bg-slate-50 border border-[#E5E7EB] rounded-[10px] p-3.5 grid grid-cols-2 gap-3 text-[12px]">
                <div>
                  <span className="text-[9px] font-bold text-slate-400 block uppercase tracking-wider">Người tạo đề</span>
                  <span className="text-[12px] font-extrabold text-[#111827] block mt-0.5">
                    {selectedExam.author || (selectedExam as any).createdByName || 'Giảng viên'}
                  </span>
                </div>
                <div>
                  <span className="text-[9px] font-bold text-slate-400 block uppercase tracking-wider">Ngày tạo đề</span>
                  <span className="text-[12px] font-extrabold text-[#111827] block mt-0.5">
                    {selectedExam.createdAt ? new Date(selectedExam.createdAt).toLocaleDateString('vi-VN') : 'Không rõ'}
                  </span>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-5 py-3 border-t border-[#F3F4F6] bg-slate-50/50 flex justify-end shrink-0">
              <button
                type="button"
                onClick={() => setActiveModal('none')}
                className="px-4 py-1.5 bg-[#6D4AFF] hover:bg-[#5A3EE3] text-white text-[12px] font-bold rounded-[8px] cursor-pointer transition shadow-sm active:scale-95"
              >
                Đóng
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ── CREATE / EDIT EXAM FORM OVERLAY MODAL ── */}
      {(activeModal === 'create' || activeModal === 'edit') && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px] z-50 flex items-center justify-center p-4">
          <form 
            onSubmit={handleSubmit}
            className="bg-white rounded-[16px] border border-[#E5E7EB] max-w-3xl w-full max-h-[85vh] flex flex-col shadow-xl animate-scaleUp text-left text-slate-700"
          >
            {/* Form Header */}
            <div className="px-5 py-3.5 border-b border-[#F3F4F6] bg-slate-50/30 flex items-center justify-between">
              <h3 className="text-[14px] font-black text-[#111827] flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-[#6D4AFF]/10 text-[#6D4AFF]">
                  <Plus className="w-4 h-4" />
                </span>
                {activeModal === 'create' ? 'Tạo mới đề thi' : 'Chỉnh sửa cấu hình đề thi'}
              </h3>
              <button
                type="button"
                onClick={() => setActiveModal('none')}
                className="w-7 h-7 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-[#111827] cursor-pointer transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form Scrollable Content */}
            <div className="p-5 overflow-y-auto space-y-4 flex-1">
              
              {/* Row 1: Title & Category */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                <div className="md:col-span-2 space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Tiêu đề đề thi *</label>
                  <input
                    type="text"
                    required
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="Ví dụ: Đề thi thử TOEIC Reading Part 5 & 6..."
                    className="w-full px-3 py-2 rounded-[8px] border border-[#D1D5DB] bg-white text-[#111827] placeholder-slate-400 text-[12px] focus:outline-none focus:border-[#6D4AFF] focus:ring-1 focus:ring-[#6D4AFF]/20 transition"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Loại đề thi</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as any)}
                    className="w-full px-2.5 py-2 rounded-[8px] border border-[#D1D5DB] bg-white text-[#111827] text-[12px] focus:outline-none focus:border-[#6D4AFF] transition"
                  >
                    <option value="Mini Test" className="bg-white text-[#111827]">Mini Test (Ngắn)</option>
                    <option value="Full Test" className="bg-white text-[#111827]">Full Test (Đầy đủ)</option>
                    <option value="Practice Test" className="bg-white text-[#111827]">Luyện đề</option>
                  </select>
                </div>
              </div>

              {/* Row 2: Duration, Target Band, Status */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Thời gian (Phút) *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={formDuration}
                    onChange={(e) => setFormDuration(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-[8px] border border-[#D1D5DB] bg-white text-[#111827] placeholder-slate-400 text-[12px] focus:outline-none focus:border-[#6D4AFF] focus:ring-1 focus:ring-[#6D4AFF]/20 transition"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Mục tiêu điểm (Target)</label>
                  <select
                    value={formBand}
                    onChange={(e) => setFormBand(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-[8px] border border-[#D1D5DB] bg-white text-[#111827] text-[12px] focus:outline-none focus:border-[#6D4AFF] transition"
                  >
                    <option value="450+" className="bg-white text-[#111827]">TOEIC 450+</option>
                    <option value="650+" className="bg-white text-[#111827]">TOEIC 650+</option>
                    <option value="800+" className="bg-white text-[#111827]">TOEIC 800+</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Trạng thái phát hành</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as any)}
                    className="w-full px-2.5 py-2 rounded-[8px] border border-[#D1D5DB] bg-white text-[#111827] text-[12px] focus:outline-none focus:border-[#6D4AFF] transition"
                  >
                    <option value="Published" className="bg-white text-[#111827]">Hoạt động (Published)</option>
                    <option value="Draft" className="bg-white text-[#111827]">Bản nháp (Draft)</option>
                  </select>
                </div>
              </div>

              {/* Row 3: Description */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Mô tả / Hướng dẫn đề thi</label>
                <textarea
                  rows={2}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Nhập thông tin giới thiệu, cấu trúc bài hoặc chỉ dẫn thí sinh..."
                  className="w-full px-3 py-2 rounded-[8px] border border-[#D1D5DB] bg-white text-[#111827] placeholder-slate-400 text-[12px] focus:outline-none focus:border-[#6D4AFF] focus:ring-1 focus:ring-[#6D4AFF]/20 transition resize-none"
                />
              </div>

              {/* Row 4: Question Manager */}
              <div className="space-y-3.5 pt-1">
                <div className="flex items-center justify-between pb-2 border-b border-[#F3F4F6]">
                  <span className="text-[11.5px] font-black text-[#111827] flex items-center gap-1.5">
                    <HelpCircle className="w-4 h-4 text-[#6D4AFF]" />
                    Soạn thảo Câu hỏi ({formQuestions.length})
                  </span>
                  <button
                    type="button"
                    onClick={handleAddQuestion}
                    className="inline-flex items-center gap-1 text-[10px] font-extrabold text-[#6D4AFF] hover:text-[#5A3EE3] hover:underline cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Thêm câu hỏi mới
                  </button>
                </div>

                {formQuestions.length === 0 ? (
                  <div className="text-center py-6 text-slate-400 italic text-[11px]">
                    Bấm nút thêm câu hỏi mới phía trên để bắt đầu soạn đề.
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    {formQuestions.map((q, idx) => (
                      <div key={q.id} className="bg-slate-50 border border-[#E5E7EB] rounded-[10px] p-3.5 relative space-y-2.5">
                        
                        {/* Remove question button */}
                        <button
                          type="button"
                          onClick={() => handleRemoveQuestion(idx)}
                          className="absolute right-2.5 top-2.5 text-slate-400 hover:text-rose-500 p-1 hover:bg-slate-200/50 rounded-full transition cursor-pointer"
                          title="Xóa câu này"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>

                        <div className="flex items-start gap-2">
                          <span className="text-[9px] font-black text-[#6D4AFF] bg-[#6D4AFF]/10 border border-[#6D4AFF]/15 px-2 py-0.5 rounded-full font-mono shrink-0 mt-0.5">Q{idx + 1}</span>
                          <div className="flex-1 space-y-1">
                            <label className="text-[9.5px] font-bold text-slate-500 uppercase tracking-wider block">Nội dung câu hỏi *</label>
                            <input
                              type="text"
                              required
                              value={q.question}
                              onChange={(e) => handleQuestionChange(idx, 'question', e.target.value)}
                              placeholder="Nhập nội dung câu hỏi..."
                              className="w-full px-3 py-1.5 rounded-[6px] border border-[#D1D5DB] bg-white text-[#111827] placeholder-slate-400 text-[11.5px] focus:outline-none focus:border-[#6D4AFF]"
                            />
                          </div>
                        </div>

                        {/* Options Inputs */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pl-7">
                          {['A','B','C','D'].map((optLetter, optIdx) => (
                            <div key={optLetter} className="space-y-0.5">
                              <label className="text-[9px] font-bold text-slate-400 uppercase font-mono block">Đáp án {optLetter} *</label>
                              <input
                                type="text"
                                required
                                value={q.options[optIdx]}
                                onChange={(e) => handleOptionChange(idx, optIdx, e.target.value)}
                                placeholder={`Đáp án {optLetter}`}
                                className="w-full px-2.5 py-1.5 rounded-[6px] border border-[#D1D5DB] bg-white text-[#111827] placeholder-slate-400 text-[11.5px] focus:outline-none focus:border-[#6D4AFF]"
                              />
                            </div>
                          ))}
                        </div>

                        {/* Correct Option & Explanation */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pl-7">
                          <div className="space-y-0.5">
                            <label className="text-[9px] font-bold text-slate-400 uppercase block">Đáp án đúng *</label>
                            <select
                              value={q.correctOption}
                              onChange={(e) => handleQuestionChange(idx, 'correctOption', e.target.value)}
                              className="w-full px-2 py-1.5 rounded-[6px] border border-[#D1D5DB] bg-white text-[#111827] text-[11.5px] focus:outline-none focus:border-[#6D4AFF] font-bold"
                            >
                              <option value="A" className="bg-white text-slate-700">Đáp án A</option>
                              <option value="B" className="bg-white text-slate-700">Đáp án B</option>
                              <option value="C" className="bg-white text-slate-700">Đáp án C</option>
                              <option value="D" className="bg-white text-slate-700">Đáp án D</option>
                            </select>
                          </div>
                          
                          <div className="sm:col-span-2 space-y-0.5">
                            <label className="text-[9px] font-bold text-slate-400 uppercase block">Giải thích chi tiết</label>
                            <input
                              type="text"
                              value={q.explanation || ''}
                              onChange={(e) => handleQuestionChange(idx, 'explanation', e.target.value)}
                              placeholder="Lý do lựa chọn đáp án này..."
                              className="w-full px-2.5 py-1.5 rounded-[6px] border border-[#D1D5DB] bg-white text-[#111827] placeholder-slate-400 text-[11.5px] focus:outline-none focus:border-[#6D4AFF]"
                            />
                          </div>
                        </div>

                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>

            {/* Form Footer */}
            <div className="px-5 py-3 border-t border-[#F3F4F6] bg-slate-50/50 flex items-center justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setActiveModal('none')}
                className="px-3.5 py-1.5 bg-white border border-[#D1D5DB] text-slate-700 hover:bg-slate-100 hover:text-[#111827] text-[12px] font-bold rounded-[8px] transition cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                type="submit"
                className="px-3.5 py-1.5 bg-[#6D4AFF] hover:bg-[#5A3EE3] text-white text-[12px] font-bold rounded-[8px] shadow-sm transition active:scale-95 cursor-pointer"
              >
                {activeModal === 'create' ? 'Tạo đề thi' : 'Lưu thay đổi'}
              </button>
            </div>

          </form>
        </div>
      )}

      {/* ── IMPORT EXAM MODAL ── */}
      {activeModal === 'import' && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px] z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[16px] border border-[#E5E7EB] max-w-lg w-full flex flex-col shadow-xl animate-scaleUp text-slate-700 max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-[#F3F4F6] bg-slate-50/30 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center">
                  <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                </div>
                <div>
                  <h3 className="text-[14px] font-black text-[#111827]">Import Đề thi từ Excel/CSV</h3>
                  <p className="text-[10px] text-slate-500 mt-0.5">Tạo nhanh đề thi bằng cách tải lên danh sách câu hỏi</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal('none')}
                className="w-7 h-7 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-[#111827] cursor-pointer transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form Scrollable Content */}
            <form onSubmit={handleImportSubmit} className="flex flex-col flex-1 min-h-0">
              <div className="p-5 overflow-y-auto space-y-4 flex-1 text-left">
                
                {/* Title */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Tiêu đề đề thi *</label>
                  <input
                    type="text"
                    required
                    value={importTitle}
                    onChange={(e) => setImportTitle(e.target.value)}
                    placeholder="Ví dụ: Đề thi thử TOEIC Mini Test số 5..."
                    className="w-full px-3 py-2 rounded-[8px] border border-[#D1D5DB] bg-white text-[#111827] placeholder-slate-400 text-[12px] focus:outline-none focus:border-[#6D4AFF] focus:ring-1 focus:ring-[#6D4AFF]/20 transition"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {/* Category */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Loại chuyên mục (Category)</label>
                    <select
                      value={importCategory}
                      onChange={(e) => setImportCategory(e.target.value as any)}
                      className="w-full px-2.5 py-2 rounded-[8px] border border-[#D1D5DB] bg-white text-[#111827] text-[12px] focus:outline-none focus:border-[#6D4AFF] transition"
                    >
                      <option value="TOEIC_PART">TOEIC Part (1 - 7)</option>
                      <option value="FULL_SKILL">⭐ Bài thi tổng hợp (FULL_SKILL)</option>
                      <option value="VOCABULARY">Vocabulary (Từ vựng)</option>
                      <option value="GRAMMAR">Grammar (Ngữ pháp)</option>
                      <option value="LISTENING">Listening (Nghe hiểu)</option>
                      <option value="READING">Reading (Đọc hiểu)</option>
                    </select>
                  </div>

                  {/* TOEIC Part sub-select */}
                  {importCategory === 'TOEIC_PART' ? (
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Chọn TOEIC Part</label>
                      <select
                        value={importToeicPart}
                        onChange={(e) => setImportToeicPart(Number(e.target.value))}
                        className="w-full px-2.5 py-2 rounded-[8px] border border-[#D1D5DB] bg-white text-[#111827] text-[12px] focus:outline-none focus:border-[#6D4AFF] transition font-bold"
                      >
                        {[1, 2, 3, 4, 5, 6, 7].map(part => (
                          <option key={part} value={part}>TOEIC Part {part}</option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    /* Type */
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Kiểu đề thi</label>
                      <select
                        value={importType}
                        onChange={(e) => setImportType(e.target.value as any)}
                        className="w-full px-2.5 py-2 rounded-[8px] border border-[#D1D5DB] bg-white text-[#111827] text-[12px] focus:outline-none focus:border-[#6D4AFF] transition"
                      >
                        <option value="MINI_TEST">Mini Test</option>
                        <option value="FULL_TEST">Full Test</option>
                        <option value="PLACEMENT_TEST">Placement Test</option>
                      </select>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {/* Duration */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Thời gian làm bài (Phút) *</label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={importDuration}
                      onChange={(e) => setImportDuration(parseInt(e.target.value) || 0)}
                      className="w-full px-3 py-2 rounded-[8px] border border-[#D1D5DB] bg-white text-[#111827] text-[12px] focus:outline-none focus:border-[#6D4AFF] transition"
                    />
                  </div>

                  {/* Scope Type */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Phạm vi liên kết (Scope)</label>
                    <select
                      value={importScopeType}
                      onChange={(e) => setImportScopeType(e.target.value as any)}
                      className="w-full px-2.5 py-2 rounded-[8px] border border-[#D1D5DB] bg-white text-[#111827] text-[12px] focus:outline-none focus:border-[#6D4AFF] transition"
                    >
                      <option value="COURSE">Khóa học (Course)</option>
                      <option value="STAGE">Chương (Stage)</option>
                      <option value="LESSON">Bài học (Lesson)</option>
                    </select>
                  </div>
                </div>

                {/* Scope Details (Course / Stage / Lesson selects) */}
                <div className="bg-slate-50 border border-slate-200 rounded-[12px] p-3.5 space-y-3">
                  {/* Course select */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="text-[9.5px] font-black text-slate-400 uppercase block">Thuộc Khóa học *</label>
                      <span className="text-[9px] font-bold text-[#6D4AFF]">Chỉ hỗ trợ Khóa Free</span>
                    </div>
                    <select
                      value={importCourseId}
                      onChange={(e) => setImportCourseId(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 rounded-[8px] border border-slate-200 bg-white text-[#111827] text-[12px] focus:outline-none"
                    >
                      {(courses || []).filter(c => c.courseType === 'FREE_CONTENT' || c.courseType !== 'PAID_SCHEDULED' || c.isFree === true || c.price === 0 || !c.price).map(c => (
                        <option key={c.id} value={c.id}>{c.title}</option>
                      ))}
                    </select>
                  </div>

                  {/* Stage select */}
                  {importScopeType !== 'COURSE' && selectedCourse && (
                    <div className="space-y-1">
                      <label className="text-[9.5px] font-black text-slate-400 uppercase block">Chọn Chương *</label>
                      <select
                        value={importStageId}
                        onChange={(e) => setImportStageId(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-[8px] border border-slate-200 bg-white text-[#111827] text-[12px] focus:outline-none"
                      >
                        {selectedCourse.stages?.map(s => (
                          <option key={s.id} value={s.id}>{s.title}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Lesson/Module select */}
                  {importScopeType === 'LESSON' && selectedStageObj && (
                    <div className="space-y-1">
                      <label className="text-[9.5px] font-black text-slate-400 uppercase block">Chọn Bài học *</label>
                      <select
                        value={importLessonId}
                        onChange={(e) => setImportLessonId(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-[8px] border border-slate-200 bg-white text-[#111827] text-[12px] focus:outline-none"
                      >
                        {selectedStageObj.modules?.map(m => (
                          <option key={m.id} value={m.id}>{m.title}</option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                {/* Conditional Inputs for Reading (Passage / Image) */}
                {(importCategory === 'READING' || (importCategory === 'TOEIC_PART' && [6, 7].includes(importToeicPart))) && (
                  <div className="bg-slate-50 border border-slate-200 rounded-[12px] p-3.5 space-y-3">
                    <span className="text-[10px] font-black uppercase text-[#6D4AFF] block">📖 Cấu hình bài đọc (Reading)</span>
                    
                    {/* Passage text */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Đoạn văn đọc hiểu (Passage Text)</label>
                      <textarea
                        value={importPassageText}
                        onChange={(e) => setImportPassageText(e.target.value)}
                        rows={3}
                        placeholder="Nhập đoạn văn, bài báo hoặc email đọc hiểu..."
                        className="w-full px-3 py-2 rounded-[8px] border border-[#D1D5DB] bg-white text-[#111827] placeholder-slate-400 text-[12px] focus:outline-none focus:border-[#6D4AFF] resize-none"
                      />
                    </div>

                    {/* Image file */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Hình ảnh bài đọc (Image File - Optional)</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="file"
                          id="importImageFileInput"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) setImportImageFile(file);
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => document.getElementById('importImageFileInput')?.click()}
                          className="px-2.5 py-1.5 bg-white border border-slate-200 text-slate-700 text-[11px] font-bold rounded-lg cursor-pointer hover:bg-slate-50 transition"
                        >
                          Chọn ảnh
                        </button>
                        <span className="text-[11px] font-mono text-slate-500 truncate max-w-xs">
                          {importImageFile ? importImageFile.name : 'Chưa chọn ảnh'}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Conditional Inputs for Listening (Audio / Transcript / Image) */}
                {(importCategory === 'LISTENING' || (importCategory === 'TOEIC_PART' && [1, 2, 3, 4].includes(importToeicPart))) && (
                  <div className="bg-slate-50 border border-slate-200 rounded-[12px] p-3.5 space-y-3">
                    <span className="text-[10px] font-black uppercase text-indigo-600 block">Cấu hình bài nghe (Listening)</span>
                    
                    {/* Audio file */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Tệp âm thanh nghe hiểu (Audio File) *</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="file"
                          id="importAudioFileInput"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) setImportAudioFile(file);
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => document.getElementById('importAudioFileInput')?.click()}
                          className="px-2.5 py-1.5 bg-white border border-slate-200 text-slate-700 text-[11px] font-bold rounded-lg cursor-pointer hover:bg-slate-50 transition"
                        >
                          Chọn audio
                        </button>
                        <span className="text-[11px] font-mono text-slate-500 truncate max-w-xs">
                          {importAudioFile ? importAudioFile.name : 'Chưa chọn audio'}
                        </span>
                      </div>
                    </div>

                    {/* Transcript */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Transcript / Lời bài nghe (Transcript)</label>
                      <textarea
                        value={importTranscript}
                        onChange={(e) => setImportTranscript(e.target.value)}
                        rows={2}
                        placeholder="Nhập transcript lời thoại bài nghe..."
                        className="w-full px-3 py-2 rounded-[8px] border border-[#D1D5DB] bg-white text-[#111827] placeholder-slate-400 text-[12px] focus:outline-none focus:border-[#6D4AFF] resize-none"
                      />
                    </div>

                    {/* Image file (optional) */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Hình ảnh đi kèm (Image File - Ví dụ Part 1)</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="file"
                          id="importListeningImageFileInput"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) setImportImageFile(file);
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => document.getElementById('importListeningImageFileInput')?.click()}
                          className="px-2.5 py-1.5 bg-white border border-slate-200 text-slate-700 text-[11px] font-bold rounded-lg cursor-pointer hover:bg-slate-50 transition"
                        >
                          Chọn ảnh
                        </button>
                        <span className="text-[11px] font-mono text-slate-500 truncate max-w-xs">
                          {importImageFile ? importImageFile.name : 'Chưa chọn ảnh'}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* File picker */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Chọn tệp tin câu hỏi (.xlsx, .xls, .csv)</label>
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      type="file"
                      id="excelExamImportFile"
                      accept=".xlsx,.xls,.csv"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) setImportFile(file);
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => document.getElementById('excelExamImportFile')?.click()}
                      className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 text-[11.5px] font-bold rounded-[8px] cursor-pointer transition flex items-center gap-1.5"
                    >
                      <Download className="w-4 h-4 text-slate-500" />
                      Chọn file từ máy tính
                    </button>
                    <span className="text-[11.5px] font-mono text-slate-600 truncate max-w-xs">
                      {importFile ? importFile.name : 'Chưa chọn file'}
                    </span>
                  </div>
                </div>

              </div>

              {/* Form Footer */}
              <div className="px-5 py-3 border-t border-[#F3F4F6] bg-slate-50/50 flex items-center justify-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveModal('none')}
                  className="px-3.5 py-1.5 bg-white border border-[#D1D5DB] text-slate-700 hover:bg-slate-100 hover:text-[#111827] text-[12px] font-bold rounded-[8px] transition cursor-pointer"
                  disabled={isImporting}
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[12px] font-bold rounded-[8px] shadow-sm transition active:scale-95 cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                  disabled={isImporting}
                >
                  {isImporting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Đang xử lý import...
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      Bắt đầu Import
                    </>
                  )}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
