import { useState, useEffect } from 'react';
import { 
  Plus, Search, Edit, Trash2, Eye, X, Check, BookOpen, Clock, Award, 
  FileText, CheckCircle2, AlertTriangle, HelpCircle
} from 'lucide-react';
import { toast } from 'sonner';
import { useAppStore } from '@/store/useAppStore';
import { type CourseItem } from '../Course/types';

interface QuestionItem {
  id: string;
  question: string;
  options: string[]; // [A, B, C, D]
  correctOption: string; // A, B, C, or D
  explanation?: string;
}

interface ExamItem {
  id: string;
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
  onOpenExamBuilder?: (examId?: number | null) => void;
}

let globalExamsData = [...INITIAL_EXAMS];

export default function ExamManagement({ courses = [], onOpenExamBuilder }: ExamManagementProps) {
  const [exams, setExams] = useState<ExamItem[]>(() => {
    const stored = localStorage.getItem('globalExams');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((e: any) => ({
            id: e.id,
            title: e.title,
            description: e.description || '',
            duration: e.duration || 30,
            targetBand: e.targetBand || '650+',
            status: e.isPublished ? 'Published' : 'Draft',
            category: e.category === 'VOCABULARY' ? 'Mini Test' : 'Full Test',
            questions: e.questions || [],
            courseId: e.courseId,
            stageId: e.stageId,
            learningModuleId: e.learningModuleId,
            scopeType: e.scopeType
          }));
        }
      } catch (err) {
        console.error("Error parsing stored exams: ", err);
      }
    }
    return globalExamsData;
  });
  const { setHideSidebar } = useAppStore();

  const updateExams = (newExams: ExamItem[]) => {
    globalExamsData = newExams;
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
  const [activeModal, setActiveModal] = useState<'none' | 'create' | 'edit' | 'view'>('none');
  const [selectedExam, setSelectedExam] = useState<ExamItem | null>(null);

  useEffect(() => {
    if (activeModal === 'create' || activeModal === 'edit') {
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
  const handleDeleteExam = (id: string) => {
    if (confirm('Bạn có chắc chắn muốn xóa đề thi này không?')) {
      const updated = exams.filter(e => e.id !== id);
      updateExams(updated);
      toast.success('Đã xóa đề thi thành công!');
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
  const handleSubmit = (e: React.FormEvent) => {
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

    if (activeModal === 'create') {
      const newExam: ExamItem = {
        id: `exam-${Date.now()}`,
        title: formTitle,
        description: formDescription,
        duration: formDuration,
        targetBand: formBand,
        category: formCategory,
        status: formStatus,
        questions: formQuestions,
        createdAt: new Date().toISOString().split('T')[0],
        author: 'GV. Hiện tại'
      };
      updateExams([newExam, ...exams]);
      toast.success('Đã thêm đề thi mới thành công!');
    } else if (activeModal === 'edit' && selectedExam) {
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
      toast.success('Cập nhật đề thi thành công!');
    }
    
    setActiveModal('none');
    setSelectedExam(null);
  };

  return (
    <div className="space-y-4 animate-fadeIn">
      
      {/* Top Header Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left pb-1">
        <div>
          <h3 className="text-[18px] font-black text-[#111827] tracking-tight">Quản lý Đề thi</h3>
          <p className="text-[12px] text-[#6B7280]">Tạo lập, chỉnh sửa và kiểm soát ngân hàng đề thi hệ thống của giảng viên</p>
        </div>
        <button
          onClick={() => onOpenExamBuilder ? onOpenExamBuilder(null) : handleOpenCreate()}
          className="inline-flex items-center gap-1.5 bg-[#6D4AFF] hover:bg-[#5A3EE3] text-white text-[11.5px] font-extrabold px-4 py-2.5 rounded-[8px] shadow-sm transition active:scale-95 cursor-pointer self-start sm:self-center"
        >
          <Plus className="w-4 h-4" />
          Tạo đề thi mới
        </button>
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
        <div className="p-4 border-b border-[#F3F4F6] bg-slate-50/50 flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm kiếm đề thi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-[8px] border border-slate-200 text-[11.5px] focus:outline-none focus:border-[#6D4AFF] focus:ring-1 focus:ring-[#6D4AFF]/20 bg-white"
            />
          </div>
          
          <div className="flex gap-2 items-center w-full sm:w-auto">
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
            Không tìm thấy đề thi nào phù hợp với bộ lọc hiện tại.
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

    </div>
  );
}
