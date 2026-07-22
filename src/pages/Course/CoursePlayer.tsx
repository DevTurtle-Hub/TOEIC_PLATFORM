import { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  ChevronRight, 
  FileText, 
  Sparkles, 
  Play, 
  Volume2, 
  BookOpen, 
  Headphones, 
  BookCheck, 
  Languages,
  CheckCircle2,
  XCircle,
  Download,
  FileDown,
  Hash,
  GraduationCap,
  Mail,
  User,
  Award,
  Layers,
  PenTool,
  ChevronLeft,
  Undo2,
  Loader2,
  Grid,
  CheckSquare,
  AlertTriangle,
  Cpu,
  Zap,
  Target,
  ShieldCheck,
  Activity,
  Check,
  RotateCcw,
  HelpCircle,
  Clock
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { useAuthStore } from '@/store/authStore';
import { type CourseItem, type TopicItem } from './types';
import { lessonService } from '../../services/lesson.service';
import { courseService } from '../../services/course.service';
import { examService } from '../../services/exam.service';
import api from '../../services/axios';

interface CoursePlayerProps {
  selectedCourseObj: CourseItem;
  onEnrollmentChanged?: () => void;
}

export default function CoursePlayer({ selectedCourseObj, onEnrollmentChanged }: CoursePlayerProps) {
  const { setSelectedCourse, setHideSidebar, setHideChat } = useAppStore();
  const { user } = useAuthStore();

  const getTeacherProfile = (teacherName: string, extra?: any) => {
    // If the API returns a structured teacherProfile, prioritize it
    if (selectedCourseObj.teacherProfile) {
      const tp = selectedCourseObj.teacherProfile;
      // Merge with extra data fetched from /api/teachers/{teacherId}
      const merged = extra ? { ...extra, ...Object.fromEntries(Object.entries(tp).filter(([, v]) => v !== null && v !== undefined && v !== '')) } : tp;

      // Build a deduplicated certifications list (Set prevents duplicates)
      const certsSet = new Set<string>();
      if (merged.certifications && Array.isArray(merged.certifications)) {
        merged.certifications.forEach((c: string) => certsSet.add(c));
      }
      if (merged.certificateUrl && typeof merged.certificateUrl === 'string') {
        certsSet.add(merged.certificateUrl);
      }
      const certsList = Array.from(certsSet);

      return {
        name: merged.name || merged.fullName || tp.fullName || teacherName || null,
        avatar: merged.avatar || tp.avatar || null,
        degree: merged.degree || tp.degree || (merged.university ? `Tốt nghiệp ${merged.university}` : null),
        experience: merged.experience || tp.experience || (merged.experienceYears ? `${merged.experienceYears}+ năm giảng dạy` : null),
        certifications: certsList,
        bio: merged.bio || tp.bio || null,
        rating: merged.rating || tp.rating || null,
        totalStudents: (merged.totalStudents || tp.totalStudents) ? ((merged.totalStudents || tp.totalStudents)!.toLocaleString() + ' học viên') : null,
        email: merged.email || tp.email || null,
        phoneNumber: merged.phoneNumber || tp.phoneNumber || null,
        teacherId: merged.teacherId || tp.teacherId || null,
      };
    }
    // Return null if there is no real database teacher profile data
    return null;
  };

  // Fetch full teacher detail from /api/teachers/{teacherId} to supplement course-level teacherProfile
  const [fullTeacherData, setFullTeacherData] = useState<any>(null);

  useEffect(() => {
    const teacherId = selectedCourseObj.teacherProfile?.teacherId;
    if (!teacherId) {
      setFullTeacherData(null);
      return;
    }
    api.get(`/api/teachers/${teacherId}`)
      .then((res: any) => {
        if (res.data?.code === '1000') {
          setFullTeacherData(res.data.result);
        }
      })
      .catch(() => { /* silently ignore if endpoint not available */ });
  }, [selectedCourseObj.teacherProfile?.teacherId]);

  const tProfile = getTeacherProfile(selectedCourseObj.teacher, fullTeacherData);

  // Accordion expand states
  const [expandedStageId, setExpandedStageId] = useState<string | null>(null);
  const [expandedModuleId, setExpandedModuleId] = useState<string | null>(null);

  // Load exams for this course
  const [courseExams, setCourseExams] = useState<any[]>([]);

  useEffect(() => {
    if (selectedCourseObj?.id) {
      const fetchAllExams = async () => {
        try {
          const promises: Promise<any>[] = [];
          
          // 1. Fetch course-wide exams
          promises.push(
            examService.getExams({ courseId: selectedCourseObj.id, publishedOnly: true })
              .then(res => (res.data || []))
          );
          
          // 2. Fetch stage-scoped exams
          selectedCourseObj.stages.forEach(stage => {
            promises.push(
              examService.getExams({ courseId: selectedCourseObj.id, stageId: stage.id, publishedOnly: true })
                .then(res => (res.data || []).map((e: any) => ({ ...e, stageId: stage.id })))
            );
            
            // 3. Fetch lesson-scoped exams
            stage.modules.forEach(mod => {
              promises.push(
                examService.getExams({ courseId: selectedCourseObj.id, learningModuleId: mod.id, publishedOnly: true })
                  .then(res => (res.data || []).map((e: any) => ({ ...e, learningModuleId: mod.id })))
              );
            });
          });
          
          const results = await Promise.all(promises);
          const flatExams = results.flat();
          
          // Deduplicate by ID
          const uniqueMap = new Map<number, any>();
          flatExams.forEach(e => {
            if (e && e.id) {
              uniqueMap.set(e.id, {
                ...uniqueMap.get(e.id),
                ...e
              });
            }
          });
          
          const finalExams = Array.from(uniqueMap.values());
          console.log("=== Loaded Course Curriculum Exams ===", finalExams);
          setCourseExams(finalExams);
        } catch (err) {
          console.error("Failed to load course curriculum exams:", err);
        }
      };
      
      fetchAllExams();
    }
  }, [selectedCourseObj]);

  // Student Exam Player States
  const [activeExam, setActiveExam] = useState<any | null>(null);
  const [activeExamLoading, setActiveExamLoading] = useState(false);
  const [activeAttemptId, setActiveAttemptId] = useState<number | string | null>(null);
  const [beExamResult, setBeExamResult] = useState<any | null>(null);
  const [examAnswers, setExamAnswers] = useState<Record<string, string>>({}); // { questionId: optionIdOrLabel }
  const [examTimer, setExamTimer] = useState<number>(0); // in seconds
  const [examSubmitted, setExamSubmitted] = useState<boolean>(false);
  const [examResult, setExamResult] = useState<{ correct: number; total: number; score: number } | null>(null);
  const [activeExamQIndex, setActiveExamQIndex] = useState<number>(0);
  const [flatExamQuestions, setFlatExamQuestions] = useState<any[]>([]);

  // High-Tech Submission & Scanning States
  const [showSubmitConfirmModal, setShowSubmitConfirmModal] = useState<boolean>(false);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanProgress, setScanProgress] = useState<number>(0);
  const [scanStatusText, setScanStatusText] = useState<string>("Đang kết nối hệ thống dò quét OMR...");
  const [showResultModal, setShowResultModal] = useState<boolean>(false);

  const totalDurationSeconds = activeExam ? (activeExam.durationMinutes || 30) * 60 : 1800;
  const timePercentRemaining = activeExam ? (examTimer / Math.max(1, totalDurationSeconds)) * 100 : 100;
  
  let timeBarColor = "bg-emerald-500";
  if (timePercentRemaining < 20) {
    timeBarColor = "bg-rose-500 animate-pulse";
  } else if (timePercentRemaining < 50) {
    timeBarColor = "bg-amber-550";
  }

  // Timer Effect
  useEffect(() => {
    let intervalId: any;
    if (activeExam && !examSubmitted && examTimer > 0) {
      intervalId = setInterval(() => {
        setExamTimer(prev => {
          if (prev <= 1) {
            clearInterval(intervalId);
            confirmAndSubmitExam();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [activeExam, examSubmitted, examTimer, activeAttemptId]);

  const handleSelectOption = (questionId: string | number, option: any) => {
    if (examSubmitted) return;
    const qIdStr = String(questionId);
    const optionVal = option.id ? String(option.id) : (option.label || '');

    setExamAnswers(prev => ({ ...prev, [qIdStr]: optionVal }));

    // Autosave via PUT /api/exam-attempts/{attemptId}/answers
    if (activeAttemptId) {
      examService.autosaveAnswers(activeAttemptId, [{
        questionId: Number(questionId),
        selectedOptionId: option.id ? Number(option.id) : undefined,
        selectedLabel: option.label
      }]).catch((err) => {
        console.error("Autosave error:", err);
      });
    }
  };

  const handleExamSubmit = () => {
    if (examSubmitted) return;
    setShowSubmitConfirmModal(true);
  };

  const confirmAndSubmitExam = async () => {
    setShowSubmitConfirmModal(false);
    setIsScanning(true);
    setScanProgress(0);
    setScanStatusText("📡 Đang thu thập và nạp dữ liệu bài thi...");

    // Start 3-second high-tech scanning animation timer
    const startTime = Date.now();
    const duration = 3000; // 3 seconds

    const scanInterval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(100, Math.round((elapsed / duration) * 100));
      setScanProgress(progress);

      if (elapsed < 1000) {
        setScanStatusText("📡 Đang thu thập và nạp dữ liệu bài thi...");
      } else if (elapsed < 2000) {
        setScanStatusText("🔍 Phân tích ma trận đáp án & kiểm tra tính khớp OMR...");
      } else if (elapsed < 3000) {
        setScanStatusText("⚡ Kết xuất bảng điểm chính thức & tổng hợp chỉ số năng lực...");
      }

      if (elapsed >= duration) {
        clearInterval(scanInterval);
        setIsScanning(false);
        setShowResultModal(true);
      }
    }, 50);

    try {
      let resultData: any;
      if (activeAttemptId) {
        const answersPayload = Object.entries(examAnswers).map(([qId, ansVal]) => {
          const isNum = !isNaN(Number(ansVal));
          return {
            questionId: Number(qId),
            selectedOptionId: isNum ? Number(ansVal) : undefined,
            selectedLabel: !isNum ? ansVal : undefined
          };
        });

        await examService.submitAttempt(activeAttemptId, answersPayload);
        resultData = await examService.getAttemptResult(activeAttemptId);
      }

      if (resultData) {
        setBeExamResult(resultData);
        setExamResult({
          correct: resultData.correctCount ?? 0,
          total: resultData.totalQuestions ?? flatExamQuestions.length,
          score: resultData.score ?? 0
        });
      } else {
        // Fallback calculation
        let correctCount = 0;
        flatExamQuestions.forEach(q => {
          const userAns = examAnswers[q.id];
          const correctOption = q.options?.find((o: any) => o.isCorrect || o.correct);
          if (correctOption) {
            const isMatch = userAns === String(correctOption.id) || userAns === correctOption.label || userAns === correctOption.optionText;
            if (isMatch) correctCount++;
          }
        });
        setExamResult({
          correct: correctCount,
          total: flatExamQuestions.length,
          score: Math.round((correctCount / Math.max(1, flatExamQuestions.length)) * 100)
        });
      }

      setExamSubmitted(true);
    } catch (err: any) {
      console.error("Gửi bài thi error:", err);
      setExamSubmitted(true);
    }
  };

  const handleSelectExam = async (stageId: string, moduleId: string | null, exam: any) => {
    const enrollment = selectedCourseObj.enrolledStudents?.find(s => s.email === user?.email);
    if (!enrollment) {
      alert('Vui lòng đăng ký khóa học trước khi làm bài thi!');
      return;
    }
    setActiveExamLoading(true);
    try {
      // 1. Call POST /api/exams/{examId}/attempts to start or get existing active attempt
      const attemptRes = await examService.startAttempt(exam.id);
      const attemptId = attemptRes.attemptId;
      setActiveAttemptId(attemptId);

      let examData = attemptRes.exam;
      if (!examData || !examData.groups || examData.groups.length === 0) {
        examData = await examService.getExamForTake(exam.id);
      }

      const flat: any[] = [];
      (examData.groups || []).forEach((g: any) => {
        (g.questions || []).forEach((q: any) => {
          flat.push({
            ...q,
            groupId: g.id,
            groupAudioUrl: g.audioUrl,
            groupImageUrl: g.imageUrl,
            groupPassageText: g.passageText,
            groupTranscript: g.transcript,
            groupTitle: g.title
          });
        });
      });
      
      setFlatExamQuestions(flat);
      setActiveExam(examData);

      // Pre-fill answers from saved attempt
      const savedAnswers: Record<string, string> = {};
      if (attemptRes.answers && Array.isArray(attemptRes.answers)) {
        attemptRes.answers.forEach((ans: any) => {
          if (ans.questionId) {
            savedAnswers[String(ans.questionId)] = String(ans.selectedOptionId ?? ans.selectedLabel ?? '');
          }
        });
      }
      setExamAnswers(savedAnswers);
      setExamSubmitted(false);
      setBeExamResult(null);
      setExamResult(null);
      setActiveExamQIndex(0);
      setExamTimer(attemptRes.remainingSeconds || (examData.durationMinutes || 30) * 60);

      // If attempt is already SUBMITTED or EXPIRED, load attempt result directly
      if (attemptRes.attemptStatus === 'SUBMITTED' || attemptRes.attemptStatus === 'EXPIRED') {
        const resultRes = await examService.getAttemptResult(attemptId);
        setBeExamResult(resultRes);
        setExamResult({
          correct: resultRes.correctCount ?? 0,
          total: resultRes.totalQuestions ?? flat.length,
          score: resultRes.score ?? 0
        });
        setExamSubmitted(true);
      }
    } catch (err: any) {
      alert("Không thể bắt đầu bài thi: " + (err.message || err));
    } finally {
      setActiveExamLoading(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Active topic states (when selected, goes to full-page topic view)
  const [activeTopicId, setActiveTopicId] = useState<string | null>(null);
  const [activeModuleId, setActiveModuleId] = useState<string | null>(null);
  const [activeStageId, setActiveStageId] = useState<string | null>(null);
  const [activeTopicDetail, setActiveTopicDetail] = useState<TopicItem | null>(null);
  const [topicLoading, setTopicLoading] = useState(false);

  // Q&A interaction state
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [revealedAnswers, setRevealedAnswers] = useState<Record<string, boolean>>({});

  // Vocabulary Interactive Modes states
  const [vocabStudyMode, setVocabStudyMode] = useState<'list' | 'flashcard' | 'dictation'>('list');
  const [vocabCardIndex, setVocabCardIndex] = useState(0);
  const [isCardFlipped, setIsCardFlipped] = useState(false);
  const [dictationIndex, setDictationIndex] = useState(0);
  const [dictationInput, setDictationInput] = useState('');
  const [dictationStatus, setDictationStatus] = useState<'idle' | 'correct' | 'incorrect'>('idle');
  const [dictationAnswerRevealed, setDictationAnswerRevealed] = useState(false);
  const [dictationCorrectCount, setDictationCorrectCount] = useState(0);
  const [dictationIncorrectCount, setDictationIncorrectCount] = useState(0);
  const [dictationHasCheckedThisWord, setDictationHasCheckedThisWord] = useState(false);

  useEffect(() => {
    if (activeTopicId || activeExam) {
      setHideSidebar(true);
    } else {
      setHideSidebar(false);
    }

    if (activeExam) {
      setHideChat(true);
    } else {
      setHideChat(false);
    }

    return () => {
      setHideSidebar(false);
      setHideChat(false);
    };
  }, [activeTopicId, activeExam, setHideSidebar, setHideChat]);

  const activeStageObj = selectedCourseObj.stages.find(s => s.id === activeStageId);
  const activeModuleObj = activeStageObj?.modules.find(m => m.id === activeModuleId);
  const activeTopicObj = activeModuleObj?.topics?.find(t => t.id === activeTopicId);

  const contentTypeConfig: Record<string, { label: string; color: string; bg: string; border: string; icon: React.ComponentType<{ className?: string }> }> = {
    VOCABULARY: { label: 'Từ vựng', color: 'text-emerald-600 bg-emerald-50 border-emerald-100', bg: 'bg-emerald-500/10', border: 'border-emerald-200', icon: Languages },
    GRAMMAR:    { label: 'Ngữ pháp', color: 'text-purple-600 bg-purple-50 border-purple-100', bg: 'bg-purple-500/10',  border: 'border-purple-200',  icon: BookCheck },
    READING:    { label: 'Đọc hiểu', color: 'text-blue-600 bg-blue-50 border-blue-100', bg: 'bg-blue-500/10',    border: 'border-blue-200',    icon: BookOpen },
    LISTENING:  { label: 'Nghe hiểu', color: 'text-amber-600 bg-amber-50 border-amber-100', bg: 'bg-amber-500/10',   border: 'border-amber-200',   icon: Headphones },
    MIXED:      { label: 'Tổng hợp', color: 'text-rose-600 bg-rose-50 border-rose-100', bg: 'bg-rose-500/10',    border: 'border-rose-200',    icon: Sparkles },
  };

  const handleSelectTopic = async (stageId: string, moduleId: string, topicId: string) => {
    const enrollment = selectedCourseObj.enrolledStudents?.find(s => s.email === user?.email);
    if (!enrollment) {
      alert('Vui lòng đăng ký khóa học trước khi học bài!');
      return;
    }
    setActiveStageId(stageId);
    setActiveModuleId(moduleId);
    setActiveTopicId(topicId);
    setSelectedAnswers({});
    setRevealedAnswers({});
    setVocabStudyMode('list');
    setVocabCardIndex(0);
    setIsCardFlipped(false);
    setDictationIndex(0);
    setDictationInput('');
    setDictationStatus('idle');
    setDictationAnswerRevealed(false);
    setDictationCorrectCount(0);
    setDictationIncorrectCount(0);
    setDictationHasCheckedThisWord(false);

    setTopicLoading(true);
    try {
      const detail = await lessonService.getTopicDetail(topicId);
      console.log("=== getTopicDetail Result ===", detail);
      setActiveTopicDetail(detail);
    } catch (err) {
      alert("Không thể tải nội dung bài học: " + (err as Error).message);
    } finally {
      setTopicLoading(false);
    }
  };

  const handleCloseTopicView = () => {
    setActiveTopicId(null);
    setActiveModuleId(null);
    setActiveStageId(null);
    setActiveTopicDetail(null);
  };

  // ── 1. DEDICATED TOPIC CONTENT VIEW ──
  if (activeTopicId && activeModuleObj && activeTopicObj) {
    if (topicLoading) {
      return (
        <div className="flex-grow flex items-center justify-center min-h-[400px] bg-[#F9FAFB]">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 rounded-full border-4 border-[#6D4AFF]/20 border-t-[#6D4AFF] animate-spin" />
            <p className="text-[12px] text-slate-500 font-semibold animate-pulse">Đang tải học liệu...</p>
          </div>
        </div>
      );
    }
    const currentTopicData = activeTopicDetail || activeTopicObj;
    const moduleType = currentTopicData.topicType || currentTopicData.contentType || activeModuleObj.contentType || 'MIXED';
    const dataItems = currentTopicData.data || [];
    const cfg = contentTypeConfig[moduleType] || contentTypeConfig['MIXED'];

    return (
      <div className="flex-grow flex flex-col overflow-hidden h-full bg-[#F9FAFB] animate-fadeIn">
        {/* Topic Header Bar */}
        <div className="bg-white border-b border-[#E5E7EB] px-6 py-4 flex items-center justify-between gap-4 shrink-0 shadow-sm">
          <div className="flex items-center gap-4 min-w-0">
            <button
              onClick={handleCloseTopicView}
              className="w-9 h-9 rounded-full border border-slate-200 text-slate-600 hover:text-[#6D4AFF] hover:border-[#6D4AFF]/30 hover:bg-[#6D4AFF]/5 transition duration-150 flex items-center justify-center shrink-0 cursor-pointer shadow-sm"
              title="Quay lại danh sách chương"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-bold text-[#6D4AFF] tracking-wider uppercase font-mono">{selectedCourseObj.title}</span>
                <ChevronRight className="w-3 h-3 text-slate-350" />
                <span className="text-[10px] text-[#6B7280] font-medium truncate">{activeModuleObj.title}</span>
              </div>
              <h4 className="text-[15.5px] font-black text-[#111827] mt-0.5 truncate leading-tight flex items-center gap-2">
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${cfg.color}`}>
                  <cfg.icon className="w-3 h-3" />
                  {cfg.label}
                </span>
                {activeTopicObj.title}
              </h4>
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="text-[11.5px] font-bold text-[#6B7280] hidden md:inline">Giảng viên: <strong className="text-[#111827]">{selectedCourseObj.teacher}</strong></span>
            <img src={selectedCourseObj.imageUrl} alt="GV" className="w-8.5 h-8.5 rounded-full object-cover border border-[#E5E7EB] shadow-sm" />
          </div>
        </div>

        {/* Content Viewer Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6">
          <div className="w-full">
            
            {/* VOCABULARY */}
            {moduleType === 'VOCABULARY' && (
              <div className="space-y-6 animate-fadeIn">
                <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm p-5 md:p-6 space-y-6">
                  
                  {vocabStudyMode === 'list' && (
                    <>
                      {/* Table Header with 2 study buttons */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#F3F4F6]">
                        <div>
                          <h4 className="text-[17px] font-black text-[#111827]">Danh sách từ vựng trọng tâm</h4>
                          <p className="text-[12px] text-[#6B7280] mt-0.5">Bảng tra cứu từ vựng, phiên âm và nghe phát âm chuẩn giọng Mỹ</p>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <button
                            onClick={() => { setVocabStudyMode('flashcard'); setIsCardFlipped(false); }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.8 bg-[#6D4AFF]/10 hover:bg-[#6D4AFF]/20 text-[#6D4AFF] border border-[#6D4AFF]/20 text-[12.5px] font-bold rounded-lg cursor-pointer transition active:scale-95 shadow-sm"
                          >
                            <Layers className="w-4 h-4 text-[#6D4AFF]" />
                            <span>Thẻ ghi nhớ</span>
                          </button>
                          <button
                            onClick={() => { setVocabStudyMode('dictation'); setDictationInput(''); setDictationStatus('idle'); setDictationAnswerRevealed(false); }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.8 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-700 border border-emerald-600/20 text-[12.5px] font-bold rounded-lg cursor-pointer transition active:scale-95 shadow-sm"
                          >
                            <PenTool className="w-4 h-4 text-emerald-600" />
                            <span>Luyện chép từ</span>
                          </button>
                          <span className="text-[11px] font-extrabold text-slate-500 bg-slate-100 border border-slate-200 px-3 py-1.8 rounded-lg font-mono">{dataItems.length} từ</span>
                        </div>
                      </div>

                      {dataItems.length === 0 ? (
                        <div className="text-center py-12 text-[#9CA3AF] italic text-[12px]">
                          Chưa có từ vựng nào được thêm vào chủ đề này.
                        </div>
                      ) : (
                        <div className="overflow-hidden w-full border border-slate-700/85 rounded-md shadow-sm bg-white">
                          <table className="w-full text-left border-collapse min-w-[600px] border-spacing-0">
                            <thead>
                              <tr className="bg-slate-50 border-b border-slate-700/85">
                                <th className="px-3 py-2 text-[10px] font-black uppercase tracking-wider text-[#4B5563] w-12 text-center border-r border-slate-700/85">STT</th>
                                <th className="px-4 py-2 text-[10px] font-black uppercase tracking-wider text-[#4B5563] w-1/4 border-r border-slate-700/85">Từ vựng</th>
                                <th className="px-4 py-2 text-[10px] font-black uppercase tracking-wider text-[#4B5563] w-1/5 border-r border-slate-700/85">Phiên âm</th>
                                <th className="px-4 py-2 text-[10px] font-black uppercase tracking-wider text-[#4B5563] w-1/4 border-r border-slate-700/85">Ý nghĩa</th>
                                <th className="px-4 py-2 text-[10px] font-black uppercase tracking-wider text-[#4B5563]">Ví dụ minh họa</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-700/85">
                              {dataItems.map((v: any, idx: number) => (
                                <tr key={v.id || idx} className="hover:bg-slate-50/50 transition-all duration-100">
                                  <td className="px-3 py-2.5 text-[11.5px] font-bold text-slate-400 font-mono text-center border-r border-slate-700/85 bg-slate-50/20">{idx + 1}</td>
                                  <td className="px-4 py-2.5 border-r border-slate-700/85">
                                    <div className="space-y-1.5 text-left">
                                      <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className="font-extrabold text-[13.5px] text-[#111827]">{v.word}</span>
                                        {v.note && (
                                          <span className="inline-block text-[8.5px] font-extrabold text-[#6D4AFF] bg-[#6D4AFF]/8 border border-[#6D4AFF]/15 px-1.5 py-0.2 rounded">
                                            {v.note}
                                          </span>
                                        )}
                                      </div>
                                      <button
                                        onClick={() => {
                                          if (v.audioUrl) {
                                            const audio = new Audio(v.audioUrl);
                                            audio.play().catch(() => {
                                              if ('speechSynthesis' in window) {
                                                window.speechSynthesis.cancel();
                                                const u = new SpeechSynthesisUtterance(v.word);
                                                u.lang = 'en-US';
                                                u.rate = 0.85;
                                                window.speechSynthesis.speak(u);
                                              }
                                            });
                                          } else if ('speechSynthesis' in window) {
                                            window.speechSynthesis.cancel();
                                            const u = new SpeechSynthesisUtterance(v.word);
                                            u.lang = 'en-US';
                                            u.rate = 0.85;
                                            window.speechSynthesis.speak(u);
                                          }
                                        }}
                                        className="inline-flex items-center gap-1.5 px-2 py-0.8 rounded bg-[#6D4AFF]/8 hover:bg-[#6D4AFF]/15 text-[#6D4AFF] transition text-[10px] font-bold cursor-pointer active:scale-95 border border-[#6D4AFF]/15 mt-0.5"
                                        title="Nghe phát âm"
                                      >
                                        <Volume2 className="w-3 h-3 shrink-0" />
                                        <span>Phát âm</span>
                                      </button>
                                    </div>
                                  </td>
                                  <td className="px-4 py-2.5 border-r border-slate-700/85 text-[11.5px] text-[#4F46E5] font-mono font-semibold">{v.phonetic || '/.../'}</td>
                                  <td className="px-4 py-2.5 border-r border-slate-700/85 text-[12.5px] font-bold text-[#111827]">{v.meaning}</td>
                                  <td className="px-4 py-2.5 text-left">
                                    {v.example ? (
                                      <div className="space-y-1">
                                        <p className="text-[12.5px] italic text-[#4B5563] font-semibold leading-relaxed">"{v.example}"</p>
                                        {v.exampleMeaning && <p className="text-[11px] text-[#8C93A3] font-medium">{v.exampleMeaning}</p>}
                                      </div>
                                    ) : (
                                      <span className="text-[#D1D5DB]">—</span>
                                    )}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </>
                  )}

                  {vocabStudyMode === 'flashcard' && (() => {
                    if (dataItems.length === 0) {
                      return <div className="text-center py-12 text-[#9CA3AF] italic text-[12px]">Chưa có từ vựng nào để ôn tập.</div>;
                    }
                    const currentWord = dataItems[vocabCardIndex];
                    return (
                      <div className="space-y-6 max-w-xl mx-auto py-2 animate-fadeIn text-center">
                        {/* Header: Back to list button & Title */}
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                          <button
                            onClick={() => setVocabStudyMode('list')}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-slate-300 text-slate-600 hover:text-slate-800 bg-white transition text-[11.5px] font-bold cursor-pointer"
                          >
                            <ArrowLeft className="w-3.5 h-3.5" />
                            Quay lại danh sách
                          </button>
                          <span className="text-[13px] font-black text-slate-800">Thẻ Ghi Nhớ Từ Vựng</span>
                        </div>

                        {/* Premium Flashcard container */}
                        <div 
                          onClick={() => setIsCardFlipped(!isCardFlipped)}
                          className="w-full min-h-[300px] bg-gradient-to-br from-white to-slate-50/50 border border-slate-200/90 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 flex flex-col items-center justify-center p-8 relative overflow-hidden select-none cursor-pointer group"
                        >
                          <div className="absolute top-4 right-4 inline-flex items-center gap-1.5 text-[9.5px] font-bold text-slate-400 select-none bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
                            <Undo2 className="w-3 h-3 text-slate-400 group-hover:rotate-45 transition-transform duration-200" />
                            <span>{isCardFlipped ? 'Mặt sau' : 'Mặt trước'}</span>
                          </div>
                          
                          {!isCardFlipped ? (
                            /* Front Side: English word + Pronunciation */
                            <div className="flex flex-col items-center space-y-5 animate-fadeIn">
                              <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#6D4AFF] bg-[#6D4AFF]/8 border border-[#6D4AFF]/15 px-2.5 py-0.8 rounded-full">
                                {currentWord.note || 'Từ vựng'}
                              </span>
                              <h2 className="text-[34px] font-black text-slate-800 tracking-tight leading-none">{currentWord.word}</h2>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (currentWord.audioUrl) {
                                    const audio = new Audio(currentWord.audioUrl);
                                    audio.play().catch(() => {
                                      if ('speechSynthesis' in window) {
                                        window.speechSynthesis.cancel();
                                        const u = new SpeechSynthesisUtterance(currentWord.word);
                                        u.lang = 'en-US';
                                        u.rate = 0.85;
                                        window.speechSynthesis.speak(u);
                                      }
                                    });
                                  } else if ('speechSynthesis' in window) {
                                    window.speechSynthesis.cancel();
                                    const u = new SpeechSynthesisUtterance(currentWord.word);
                                    u.lang = 'en-US';
                                    u.rate = 0.85;
                                    window.speechSynthesis.speak(u);
                                  }
                                }}
                                className="w-12 h-12 rounded-full bg-[#6D4AFF] hover:bg-[#5A3EE3] text-white transition-all flex items-center justify-center shadow-lg shadow-[#6D4AFF]/20 cursor-pointer active:scale-95"
                                title="Nghe phát âm"
                              >
                                <Volume2 className="w-6 h-6" />
                              </button>
                            </div>
                          ) : (
                            /* Back Side: Phonetic + Meaning + Example */
                            <div className="flex flex-col items-center text-center space-y-4 animate-fadeIn">
                              <p className="text-[13.5px] font-mono text-[#4F46E5] font-extrabold bg-[#4F46E5]/8 px-3 py-1 rounded-full border border-[#4F46E5]/15">{currentWord.phonetic || '/.../'}</p>
                              <h3 className="text-[22px] font-black text-slate-800">{currentWord.meaning}</h3>
                              {currentWord.example && (
                                <div className="bg-[#6D4AFF]/5 border-l-4 border-l-[#6D4AFF] border-y border-r border-slate-200/60 rounded-r-xl p-4 max-w-sm mt-3 text-left">
                                  <p className="text-[13px] italic text-[#4B5563] font-semibold leading-relaxed">"{currentWord.example}"</p>
                                  {currentWord.exampleMeaning && (
                                    <p className="text-[11px] text-[#8C93A3] font-medium mt-1">{currentWord.exampleMeaning}</p>
                                  )}
                                </div>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Navigation & Progress */}
                        <div className="w-full flex items-center justify-between gap-4 bg-slate-50 border border-slate-200 p-3 rounded-xl">
                          <button
                            disabled={vocabCardIndex === 0}
                            onClick={() => { setVocabCardIndex(p => p - 1); setIsCardFlipped(false); }}
                            className="inline-flex items-center gap-1 px-3.5 py-2 border border-slate-355 rounded-lg text-[12px] font-bold text-slate-600 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none cursor-pointer transition select-none shadow-sm active:scale-95"
                          >
                            <ChevronLeft className="w-4 h-4" />
                            Trước
                          </button>
                          
                          <span className="text-[12px] font-mono font-bold text-slate-500 bg-white border border-slate-200 px-3 py-1 rounded-full shadow-sm">
                            {vocabCardIndex + 1} / {dataItems.length}
                          </span>

                          <button
                            disabled={vocabCardIndex === dataItems.length - 1}
                            onClick={() => { setVocabCardIndex(p => p + 1); setIsCardFlipped(false); }}
                            className="inline-flex items-center gap-1 px-3.5 py-2 bg-[#6D4AFF] hover:bg-[#5A3EE3] text-white rounded-lg text-[12px] font-bold disabled:opacity-40 disabled:pointer-events-none cursor-pointer transition select-none shadow-sm active:scale-95"
                          >
                            Tiếp theo
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })()}

                  {vocabStudyMode === 'dictation' && (() => {
                    if (dataItems.length === 0) {
                      return <div className="text-center py-12 text-[#9CA3AF] italic text-[12px]">Chưa có từ vựng nào để học chép.</div>;
                    }
                    const currentWord = dataItems[dictationIndex];
                    const cleanAnswer = String(currentWord.word || '').trim().toLowerCase();
                    
                    const handleCheck = () => {
                      const cleanInput = dictationInput.trim().toLowerCase();
                      if (cleanInput === cleanAnswer) {
                        setDictationStatus('correct');
                        if (!dictationHasCheckedThisWord) {
                          setDictationCorrectCount(p => p + 1);
                          setDictationHasCheckedThisWord(true);
                        }
                        if (currentWord.audioUrl) {
                          const audio = new Audio(currentWord.audioUrl);
                          audio.play().catch(() => {
                            if ('speechSynthesis' in window) {
                              window.speechSynthesis.cancel();
                              const u = new SpeechSynthesisUtterance(currentWord.word);
                              u.lang = 'en-US';
                              window.speechSynthesis.speak(u);
                            }
                          });
                        } else if ('speechSynthesis' in window) {
                          window.speechSynthesis.cancel();
                          const u = new SpeechSynthesisUtterance(currentWord.word);
                          u.lang = 'en-US';
                          window.speechSynthesis.speak(u);
                        }
                      } else {
                        setDictationStatus('incorrect');
                        if (!dictationHasCheckedThisWord) {
                          setDictationIncorrectCount(p => p + 1);
                          setDictationHasCheckedThisWord(true);
                        }
                      }
                    };

                    const handleNext = () => {
                      if (dictationIndex < dataItems.length - 1) {
                        setDictationIndex(p => p + 1);
                        setDictationInput('');
                        setDictationStatus('idle');
                        setDictationAnswerRevealed(false);
                        setDictationHasCheckedThisWord(false);
                      }
                    };

                    return (
                      <div className="space-y-6 w-full max-w-3xl mx-auto py-2 animate-fadeIn">
                        {/* Header: Back to list button & Title */}
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                          <button
                            onClick={() => setVocabStudyMode('list')}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-slate-300 text-slate-600 hover:text-slate-800 bg-white transition text-[11.5px] font-bold cursor-pointer"
                          >
                            <ArrowLeft className="w-3.5 h-3.5" />
                            Quay lại danh sách
                          </button>
                          
                          {/* Score Counters at the top, borderless */}
                          <div className="flex items-center gap-4 text-[13px] font-extrabold select-none">
                            <span className="text-slate-550 font-bold">Kết quả ôn tập:</span>
                            <span className="text-emerald-600 font-black">Đúng: {dictationCorrectCount}</span>
                            <span className="text-rose-600 font-black">Sai: {dictationIncorrectCount}</span>
                          </div>
                        </div>

                        {/* Two-Column Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
                          {/* Left Column: Vietnamese Meaning & Prompts (5 cols) */}
                          <div className="md:col-span-5 bg-white border border-slate-200/90 rounded-2xl shadow-md p-6 flex flex-col justify-between space-y-4">
                            <div className="space-y-3">
                              <span className="inline-block text-[10px] font-extrabold uppercase tracking-widest text-[#6D4AFF] bg-[#6D4AFF]/8 border border-[#6D4AFF]/15 px-2.5 py-0.8 rounded-full">
                                {currentWord.note || 'Từ vựng'}
                              </span>
                              <div className="text-left">
                                <p className="text-[11px] text-slate-400 font-extrabold uppercase tracking-wider block">Nghĩa tiếng Việt</p>
                                <h3 className="text-[20px] font-black text-slate-800 mt-1 leading-tight">{currentWord.meaning}</h3>
                              </div>
                            </div>

                            {/* Small tip */}
                            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-[11px] text-slate-500 font-medium text-left">
                              💡 Điền từ tiếng Anh viết đúng chính tả tương ứng với từ loại và ý nghĩa trên.
                            </div>
                          </div>

                          {/* Right Column: Input & Validation & Action Buttons (7 cols) */}
                          <div className="md:col-span-7 bg-white border border-slate-200/90 rounded-2xl shadow-md p-6 flex flex-col justify-between space-y-4">
                            <div className="space-y-4">
                              <label className="text-[11px] text-slate-400 font-extrabold uppercase tracking-wider block text-left">Nhập từ tiếng Anh</label>
                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  value={dictationInput}
                                  onChange={(e) => {
                                    setDictationInput(e.target.value);
                                    if (dictationStatus !== 'idle') setDictationStatus('idle');
                                  }}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' && dictationInput.trim()) {
                                      if (dictationStatus === 'correct') {
                                        handleNext();
                                      } else {
                                        handleCheck();
                                      }
                                    }
                                  }}
                                  placeholder="Gõ từ tiếng Anh..."
                                  disabled={dictationStatus === 'correct'}
                                  className={`flex-1 bg-white border font-extrabold text-[16px] tracking-wide rounded-xl px-4 py-2.5 outline-none transition duration-200 ${
                                    dictationStatus === 'correct' 
                                      ? 'border-emerald-500 focus:ring-1 focus:ring-emerald-500/25 bg-emerald-50/10 text-emerald-700' 
                                      : dictationStatus === 'incorrect'
                                        ? 'border-rose-500 focus:ring-1 focus:ring-rose-500/25 bg-rose-50/10 text-rose-700 animate-shake'
                                        : 'border-slate-300 focus:border-[#6D4AFF] focus:ring-1 focus:ring-[#6D4AFF]/25 text-slate-800'
                                  }`}
                                />
                                {dictationStatus !== 'correct' ? (
                                  <button
                                    onClick={handleCheck}
                                    disabled={!dictationInput.trim()}
                                    className="px-5 py-2.5 bg-[#6D4AFF] hover:bg-[#5A3EE3] disabled:opacity-40 disabled:pointer-events-none text-white text-[12.5px] font-bold rounded-xl cursor-pointer transition active:scale-95 shadow-sm shadow-[#6D4AFF]/20 shrink-0"
                                  >
                                    Kiểm tra
                                  </button>
                                ) : (
                                  <button
                                    onClick={handleNext}
                                    disabled={dictationIndex === dataItems.length - 1}
                                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[12.5px] font-bold rounded-xl cursor-pointer transition active:scale-95 shadow-sm shrink-0"
                                  >
                                    Tiếp tục
                                  </button>
                                )}
                              </div>

                              {/* Validation Message directly below input box */}
                              {dictationStatus === 'correct' && (
                                <div className="flex items-center gap-1.5 text-emerald-600 text-[12px] font-bold animate-fadeIn text-left">
                                  <CheckCircle2 className="w-4 h-4" />
                                  <span>Chính xác! Phát âm chuẩn đã được phát.</span>
                                </div>
                              )}

                              {dictationStatus === 'incorrect' && (
                                <div className="flex items-center gap-1.5 text-rose-600 text-[12px] font-bold animate-fadeIn text-left">
                                  <XCircle className="w-4 h-4" />
                                  <span>Chưa đúng, hãy kiểm tra chính tả hoặc xem đáp án.</span>
                                </div>
                              )}
                            </div>

                            {/* Options and Hint toggles */}
                            <div className="flex items-center justify-between border-t border-slate-100 pt-3 mt-2">
                              <button
                                onClick={() => setDictationAnswerRevealed(!dictationAnswerRevealed)}
                                className="text-[11.5px] font-bold text-slate-500 hover:text-[#6D4AFF] transition cursor-pointer"
                              >
                                {dictationAnswerRevealed ? 'Ẩn đáp án gợi ý' : 'Xem đáp án gợi ý'}
                              </button>
                            </div>

                            {/* Revealed Answer Box */}
                            {dictationAnswerRevealed && (
                              <div className="bg-[#6D4AFF]/5 border border-[#6D4AFF]/15 rounded-xl p-3.5 text-center animate-fadeIn mt-2">
                                <p className="text-[9px] text-slate-400 font-extrabold uppercase tracking-widest">Đáp án đúng</p>
                                <h4 className="text-[20px] font-black text-[#6D4AFF] mt-0.5">{currentWord.word}</h4>
                                <p className="text-[11.5px] text-indigo-500 font-semibold font-mono mt-0.5">{currentWord.phonetic || '/.../'}</p>
                                {currentWord.example && (
                                  <p className="text-[11.5px] text-slate-500 italic mt-2 border-t border-slate-200/60 pt-2">"{currentWord.example}"</p>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Pagination & Indicators */}
                        <div className="w-full flex items-center justify-between text-slate-500 bg-slate-50 border border-slate-200 p-3 rounded-xl">
                          <button
                            disabled={dictationIndex === 0}
                            onClick={() => {
                              setDictationIndex(p => p - 1);
                              setDictationInput('');
                              setDictationStatus('idle');
                              setDictationAnswerRevealed(false);
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 border border-slate-355 rounded-lg text-[11px] font-bold bg-white hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none cursor-pointer transition shadow-sm active:scale-95"
                          >
                            <ChevronLeft className="w-3.5 h-3.5" />
                            Trước
                          </button>

                          <span className="text-[12px] font-mono font-bold text-slate-500 bg-white border border-slate-200 px-3 py-1 rounded-full shadow-sm">
                            Từ số: {dictationIndex + 1} / {dataItems.length}
                          </span>

                          <button
                            disabled={dictationIndex === dataItems.length - 1}
                            onClick={handleNext}
                            className="inline-flex items-center gap-1 px-3 py-1.5 border border-slate-355 rounded-lg text-[11px] font-bold bg-white hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none cursor-pointer transition shadow-sm active:scale-95"
                          >
                            Bỏ qua
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>
            )}

            {/* GRAMMAR */}
            {moduleType === 'GRAMMAR' && (() => {
              const ruleItem = dataItems.find((x: any) => x.itemType === 'GRAMMAR_RULE');
              const docItem  = dataItems.find((x: any) => x.itemType === 'GRAMMAR_DOCUMENT');
              return (
                <div className="w-full space-y-6 animate-fadeIn">
                  {ruleItem ? (
                    <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm p-6 md:p-8 space-y-5">
                      <div className="flex items-start gap-4 pb-4 border-b border-[#F3F4F6]">
                        <div className="w-1.5 self-stretch rounded-full bg-[#6D4AFF] shrink-0" />
                        <div>
                          <h4 className="text-[16px] font-black text-[#111827]">{activeTopicObj.title}</h4>
                          <p className="text-[11.5px] text-[#6B7280] mt-0.5">Lý thuyết ngữ pháp cốt lõi cần nhớ</p>
                        </div>
                      </div>
                      <div className="text-[13.5px] leading-[1.8] text-[#374151] whitespace-pre-wrap bg-[#F8FAFC] p-6 rounded-xl border border-[#E2E8F0] font-medium font-sans">
                        {ruleItem.contentText || 'Nội dung bài học chưa được cập nhật.'}
                      </div>
                    </div>
                  ) : docItem ? (
                    <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm p-8 text-center space-y-6">
                      <div className="w-18 h-18 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-500 flex items-center justify-center mx-auto shadow-inner">
                        <FileDown className="w-9 h-9" />
                      </div>
                      <div className="space-y-2">
                        <h4 className="text-[17px] font-black text-[#111827]">{docItem.title || 'Tài liệu lý thuyết ngữ pháp'}</h4>
                        <p className="text-[12.5px] text-[#6B7280] max-w-md mx-auto">Giáo viên đã chuẩn bị sẵn file tài liệu chi tiết định dạng PDF bên dưới. Hãy tải về để học tập và ôn luyện.</p>
                        <div className="inline-flex items-center gap-2.5 bg-slate-50 border border-[#E5E7EB] rounded-xl px-4 py-2 mt-2">
                          <FileText className="w-4.5 h-4.5 text-rose-500" />
                          <span className="text-[12px] font-mono text-[#4B5563] font-bold">{docItem.documentName || 'tai_lieu_ngu_phap.pdf'}</span>
                        </div>
                      </div>
                      <a
                        href={docItem.documentUrl || '#'}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => {
                          if (docItem.documentUrl === 'local_pc_file') {
                            e.preventDefault();
                            alert(`📁 Đã mô phỏng quá trình tải về tài liệu: "${docItem.documentName}"`);
                          }
                        }}
                        className="inline-flex items-center gap-2 bg-[#6D4AFF] hover:bg-[#5A3EE3] text-white text-[13px] font-extrabold px-6 py-3 rounded-xl shadow-md shadow-[#6D4AFF]/20 transition active:scale-95 cursor-pointer"
                      >
                        <Download className="w-4.5 h-4.5" />
                        Tải về tài liệu PDF
                      </a>
                    </div>
                  ) : (
                    <div className="bg-white rounded-2xl border border-dashed border-[#E5E7EB] p-12 text-center text-[#6B7280] italic">
                      Chưa có nội dung bài học ngữ pháp.
                    </div>
                  )}
                </div>
              );
            })()}

            {/* READING / MIXED */}
            {(moduleType === 'READING' || moduleType === 'MIXED') && (() => {
              const readItem = dataItems.find((x: any) => x.itemType === 'READING_PASSAGE' || x.itemType === 'READING_IMAGE');
              const questions: any[] = readItem?.questions || [];
              return (
                <div className="animate-fadeIn space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    
                    {/* Left: Passage (Sticky & scrollable) */}
                    <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm space-y-4 lg:sticky lg:top-4 lg:max-h-[calc(100vh-150px)] overflow-y-auto scrollbar-thin">
                      <div className="flex items-center gap-2 border-b border-[#F3F4F6] pb-3">
                        <BookOpen className="w-4.5 h-4.5 text-blue-500" />
                        <h4 className="text-[13px] font-black text-[#111827] uppercase tracking-wider">Đoạn văn đọc hiểu</h4>
                      </div>
                      
                      <div className="space-y-4">
                        {readItem?.imageUrl && (
                          <img src={readItem.imageUrl} alt="Reading passage" className="w-full rounded-xl border border-[#E5E7EB] object-contain shadow-sm mx-auto" />
                        )}
                        {readItem?.passageText && (
                          <p className="text-[13.5px] leading-[2.0] text-[#374151] whitespace-pre-wrap font-sans font-medium text-left">
                            {readItem.passageText}
                          </p>
                        )}
                        {!readItem?.imageUrl && !readItem?.passageText && (
                          <p className="text-center py-10 text-[12.5px] text-[#9CA3AF] italic">Nội dung bài đọc chưa được cập nhật.</p>
                        )}
                      </div>
                    </div>

                    {/* Right: Practice Questions */}
                    <div className="lg:col-span-6 space-y-4">
                      <div className="flex items-center gap-2 px-1">
                        <Hash className="w-4 h-4 text-blue-500 font-bold" />
                        <h4 className="text-[13px] font-black text-[#111827] uppercase tracking-wider">Câu hỏi luyện tập ({questions.length})</h4>
                      </div>

                      {questions.length === 0 ? (
                        <div className="bg-white rounded-2xl border border-dashed border-[#E5E7EB] p-12 text-center text-[#9CA3AF] italic">
                          Chưa có câu hỏi luyện tập nào.
                        </div>
                      ) : (
                        questions.map((q: any, idx: number) => {
                          const qKey = q.id || `rq-${idx}`;
                          const answered = selectedAnswers[qKey];
                          const revealed = revealedAnswers[qKey];
                          const correct = q.correctOption || 'A';

                          return (
                            <div key={qKey} className="bg-white rounded-2xl border border-[#E5E7EB] p-5 shadow-sm space-y-4">
                              <div className="flex items-start gap-2.5">
                                <span className="text-[10px] font-black text-[#6D4AFF] bg-[#6D4AFF]/10 border border-[#6D4AFF]/20 px-2 py-0.5 rounded-full font-mono shrink-0">Q{idx + 1}</span>
                                <p className="text-[13px] font-extrabold text-[#111827] leading-snug">{q.question}</p>
                              </div>

                              <div className="grid grid-cols-1 gap-2">
                                {['A','B','C','D'].map(opt => {
                                  const optText = q.options?.[opt.charCodeAt(0) - 65] || `Đáp án ${opt}`;
                                  const isSel = answered === opt;
                                  const isCorr = opt === correct;

                                  let cls = 'border-[#E5E7EB] bg-slate-50 hover:border-[#6D4AFF] hover:bg-[#6D4AFF]/5 text-[#4B5563]';
                                  if (revealed) {
                                    if (isCorr) {
                                      cls = 'border-emerald-400 bg-emerald-50 text-emerald-800 font-semibold';
                                    } else if (isSel) {
                                      cls = 'border-rose-350 bg-rose-55 text-rose-700 font-semibold';
                                    } else {
                                      cls = 'border-[#E5E7EB] bg-slate-50/50 text-[#9CA3AF]';
                                    }
                                  } else if (isSel) {
                                    cls = 'border-[#6D4AFF] bg-[#6D4AFF]/8 text-[#6D4AFF] font-semibold';
                                  }

                                  return (
                                    <button
                                      key={opt}
                                      onClick={() => !revealed && setSelectedAnswers(p => ({ ...p, [qKey]: opt }))}
                                      disabled={revealed}
                                      className={`w-full text-left px-4 py-2.5 rounded-xl border text-[12px] transition flex items-center gap-3 ${revealed ? 'cursor-default' : 'cursor-pointer active:scale-[0.99]'} ${cls}`}
                                    >
                                      <span className={`w-5.5 h-5.5 rounded-full text-[10.5px] font-black border flex items-center justify-center shrink-0 transition ${
                                        revealed && isCorr ? 'bg-emerald-500 border-emerald-500 text-white' :
                                        revealed && isSel && !isCorr ? 'bg-rose-500 border-rose-500 text-white' :
                                        isSel ? 'bg-[#6D4AFF] border-[#6D4AFF] text-white' : 'border-slate-350 bg-white text-slate-500'
                                      }`}>{opt}</span>
                                      <span className="flex-1">{optText}</span>
                                      {revealed && isCorr && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 ml-auto" />}
                                      {revealed && isSel && !isCorr && <XCircle className="w-4 h-4 text-rose-500 shrink-0 ml-auto" />}
                                    </button>
                                  );
                                })}
                              </div>

                              {!revealed && answered && (
                                <button
                                  onClick={() => setRevealedAnswers(p => ({ ...p, [qKey]: true }))}
                                  className="w-full py-2.5 rounded-xl bg-[#6D4AFF] hover:bg-[#5A3EE3] text-white text-[12px] font-bold shadow-md shadow-[#6D4AFF]/10 transition cursor-pointer active:scale-95"
                                >
                                  Kiểm tra kết quả
                                </button>
                              )}

                              {revealed && (
                                <div className={`p-4 rounded-xl text-[12.5px] border ${
                                  answered === correct ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-800'
                                }`}>
                                  <span className="font-extrabold block">{answered === correct ? '🎉 Chính xác!' : `⚠️ Sai rồi. Đáp án đúng là ${correct}.`}</span>
                                  {q.explanation && <p className="mt-1 opacity-90 leading-relaxed text-[11.5px]">{q.explanation}</p>}
                                </div>
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* LISTENING */}
            {moduleType === 'LISTENING' && (() => {
              const questions = dataItems.filter((x: any) => x.itemType === 'LISTENING_QUESTION');
              return (
                <div className="w-full space-y-6 animate-fadeIn">
                  
                  {/* Info Header Card */}
                  <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm p-5 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-orange-100 border border-orange-200 text-orange-500 flex items-center justify-center shrink-0 shadow-inner">
                      <Headphones className="w-5.5 h-5.5" />
                    </div>
                    <div className="text-left">
                      <h5 className="text-[14.5px] font-black text-[#111827]">{activeTopicObj.title}</h5>
                      <p className="text-[11px] text-[#9CA3AF] mt-0.5 font-medium leading-relaxed">
                        Luyện nghe từng câu hỏi. Hãy nhấn nút phát âm thanh trên mỗi thẻ câu hỏi để nghe hội thoại.
                      </p>
                    </div>
                  </div>

                  {/* Practice Questions */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 px-1 text-left">
                      <Headphones className="w-4 h-4 text-orange-500 font-bold" />
                      <h4 className="text-[12px] font-black text-[#111827] uppercase tracking-wider">Luyện tập câu hỏi nghe ({questions.length})</h4>
                    </div>

                    {questions.length === 0 ? (
                      <div className="bg-white rounded-2xl border border-dashed border-[#E5E7EB] p-12 text-center text-[#9CA3AF] italic">
                        Chưa có câu hỏi luyện tập nào.
                      </div>
                    ) : (
                      questions.map((q: any, idx: number) => {
                        const qKey = q.id || `lq-${idx}`;
                        const answered = selectedAnswers[qKey];
                        const revealed = revealedAnswers[qKey];
                        const correct = q.correctOption || 'A';

                        return (
                          <div key={qKey} className="bg-white rounded-2xl border border-[#E5E7EB] p-5 shadow-sm space-y-4 text-left">
                            <div className="flex items-start gap-2.5">
                              <span className="text-[10px] font-black text-amber-600 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full font-mono shrink-0">Q{idx + 1}</span>
                              <p className="text-[13px] font-extrabold text-[#111827] leading-snug">{q.question}</p>
                            </div>

                            {/* Question specific image */}
                            {q.imageUrl && (
                              <div className="my-2 max-w-sm mx-auto bg-slate-50 rounded-lg p-2 border border-slate-100">
                                <img src={q.imageUrl} alt={`Illustration Q${idx + 1}`} className="max-h-40 mx-auto rounded-lg object-contain" />
                              </div>
                            )}

                            {/* Question specific audio player */}
                            {q.audioUrl && (
                              <div className="bg-slate-50 rounded-xl p-3 border border-[#E5E7EB] flex items-center gap-4 justify-between max-w-sm mx-auto">
                                <button
                                  onClick={() => {
                                    const audio = new Audio(q.audioUrl);
                                    audio.play().catch(err => {
                                      alert("Không thể phát âm thanh: " + err.message);
                                    });
                                  }}
                                  className="w-8 h-8 rounded-full bg-[#6D4AFF] hover:bg-[#5A3EE3] text-white flex items-center justify-center shadow transition shrink-0 cursor-pointer"
                                  title="Nghe câu hỏi"
                                >
                                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                                </button>
                                <div className="flex-grow h-1 bg-slate-200 rounded-full overflow-hidden mx-2">
                                  <div className="h-full w-1/4 bg-[#6D4AFF] rounded-full" />
                                </div>
                                <span className="text-[9.5px] text-slate-500 font-mono font-bold truncate max-w-[120px]">
                                  Phát File âm thanh
                                </span>
                              </div>
                            )}

                            <div className="grid grid-cols-1 gap-2">
                              {['A','B','C','D'].map(opt => {
                                const optText = q.options?.[opt.charCodeAt(0) - 65] || `Đáp án ${opt}`;
                                const isSel = answered === opt;
                                const isCorr = opt === correct;

                                let cls = 'border-[#E5E7EB] bg-slate-50 hover:border-amber-400 hover:bg-amber-50/40 text-[#4B5563]';
                                if (revealed) {
                                  if (isCorr) {
                                    cls = 'border-emerald-400 bg-emerald-50 text-emerald-800 font-semibold';
                                  } else if (isSel) {
                                    cls = 'border-rose-355 bg-rose-55 text-rose-700 font-semibold';
                                  } else {
                                    cls = 'border-[#E5E7EB] bg-slate-50/50 text-[#9CA3AF]';
                                  }
                                } else if (isSel) {
                                  cls = 'border-amber-400 bg-amber-50 text-amber-800 font-semibold';
                                }

                                return (
                                  <button
                                    key={opt}
                                    onClick={() => !revealed && setSelectedAnswers(p => ({ ...p, [qKey]: opt }))}
                                    disabled={revealed}
                                    className={`w-full text-left px-4 py-2.5 rounded-xl border text-[12px] transition flex items-center gap-3 ${revealed ? 'cursor-default' : 'cursor-pointer active:scale-[0.99]'} ${cls}`}
                                  >
                                    <span className={`w-5.5 h-5.5 rounded-full text-[10.5px] font-black border flex items-center justify-center shrink-0 transition ${
                                      revealed && isCorr ? 'bg-emerald-500 border-emerald-500 text-white' :
                                      revealed && isSel && !isCorr ? 'bg-rose-500 border-rose-500 text-white' :
                                      isSel ? 'bg-amber-500 border-amber-500 text-white' : 'border-slate-350 bg-white text-slate-500'
                                    }`}>{opt}</span>
                                    <span className="flex-1">{optText}</span>
                                    {revealed && isCorr && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 ml-auto" />}
                                    {revealed && isSel && !isCorr && <XCircle className="w-4 h-4 text-rose-500 shrink-0 ml-auto" />}
                                  </button>
                                );
                              })}
                            </div>

                            {!revealed && answered && (
                              <button
                                onClick={() => setRevealedAnswers(p => ({ ...p, [qKey]: true }))}
                                className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-[12px] font-bold shadow-md shadow-amber-500/10 transition cursor-pointer active:scale-95"
                              >
                                Kiểm tra kết quả
                              </button>
                            )}

                            {revealed && (
                              <div className={`p-4 rounded-xl text-[12.5px] border ${
                                answered === correct ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-800'
                              }`}>
                                <span className="font-extrabold block">{answered === correct ? '🎉 Chính xác!' : `⚠️ Sai rồi. Đáp án đúng là ${correct}.`}</span>
                                {q.explanation && <p className="mt-1 opacity-90 leading-relaxed text-[11.5px]">{q.explanation}</p>}
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })()}

          </div>
        </div>
      </div>
    );
  }

  // ── 2. SINGLE-PAGE ACCORDION ROADMAP VIEW ──
  return (
    <div className="flex-grow flex flex-col overflow-hidden h-full bg-[#F8FAFC] text-left animate-fadeIn">
      {/* Roadmap Top Header */}
      <div className="bg-white border-b border-[#E5E7EB] px-6 py-4 flex items-center justify-between gap-4 shrink-0 shadow-sm">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => setSelectedCourse(null)}
            className="w-9 h-9 rounded-full border border-slate-200 text-slate-600 hover:text-[#6D4AFF] hover:border-[#6D4AFF]/30 hover:bg-[#6D4AFF]/5 transition duration-150 flex items-center justify-center shrink-0 cursor-pointer shadow-sm"
            title="Quay lại danh mục khóa học"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <span className="text-[10px] font-bold text-[#6D4AFF] tracking-wider uppercase font-mono">{selectedCourseObj.toeicBand} · {selectedCourseObj.contentType}</span>
            <h4 className="text-[16px] font-black text-[#111827] truncate leading-tight mt-0.5">{selectedCourseObj.title}</h4>
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <div className="text-right hidden sm:block">
            <span className="text-[9.5px] font-bold text-[#9CA3AF] uppercase block">Giảng viên</span>
            <span className="text-[12.5px] font-black text-[#111827]">{selectedCourseObj.teacher}</span>
          </div>
          <img src={selectedCourseObj.imageUrl} alt="GV" className="w-9 h-9 rounded-full object-cover border-2 border-slate-100 shadow-sm" />
        </div>
      </div>

      {/* Main Roadmap Area */}
      <div className="flex-1 overflow-y-auto px-6 py-6 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Cột trái: Lộ trình và Chi tiết chương trình (8/12) */}
          <div className="lg:col-span-8 space-y-5">
            {/* Elegant Course Mini Card */}
            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 shadow-sm flex items-center gap-5">
              <img src={selectedCourseObj.imageUrl} alt="Cover" className="w-40 h-24 object-cover rounded-xl border border-[#F3F4F6] shrink-0 shadow-sm" />
              <div className="space-y-2 min-w-0 flex-1">
                <h3 className="text-[20px] font-black text-[#111827] leading-tight">{selectedCourseObj.title}</h3>
                <p className="text-[13.5px] text-[#6B7280] leading-relaxed line-clamp-2">{selectedCourseObj.description}</p>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 pt-2 border-t border-[#F3F4F6] text-[12.5px] text-[#6B7280]">
                  <span className="flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-[#9CA3AF] shrink-0" />
                    <strong className="text-[#374151] font-semibold">{selectedCourseObj.stages.length}</strong> chương
                  </span>
                  <span className="flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-[#9CA3AF] shrink-0" />
                    <strong className="text-[#374151] font-semibold">{selectedCourseObj.durationHours}h</strong> tự học
                  </span>
                  <span className="flex items-center gap-1.5">
                    <User className="w-4 h-4 text-[#9CA3AF] shrink-0" />
                    <strong className="text-[#374151] font-semibold">{selectedCourseObj.studentsCount}</strong> học viên
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-[#9CA3AF] shrink-0" />
                    <strong className="text-[#374151] font-semibold">{selectedCourseObj.rating ?? 5.0}</strong> đánh giá
                  </span>
                </div>
              </div>
            </div>

            {/* Accordion Chapters Outline (Larger text and layout for high readability) */}
            <div className="space-y-4">
              <h4 className="text-[14px] font-black text-[#111827] uppercase tracking-widest px-1">Chương trình đào tạo chi tiết</h4>
              
              <div className="space-y-3">
                {selectedCourseObj.stages.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-dashed border-[#E5E7EB] p-8 text-center text-[14px] text-[#9CA3AF] italic">
                    Chương trình đang được cập nhật. Vui lòng quay lại sau!
                  </div>
                ) : (
                  selectedCourseObj.stages.map((stage, sIdx) => {
                    const isStageOpen = expandedStageId === stage.id;
                    const totalLessons = stage.modules.length;
                    return (
                      <div
                        key={stage.id}
                        className={`bg-white rounded-2xl border border-[#E5E7EB] transition-all duration-300 overflow-hidden shadow-sm hover:shadow-md ${
                          isStageOpen ? 'shadow-md shadow-slate-900/5' : ''
                        }`}
                      >
                        {/* Chapter Button */}
                        <button
                          onClick={() => {
                            setExpandedStageId(isStageOpen ? null : stage.id);
                            setExpandedModuleId(null);
                          }}
                          className={`w-full flex items-center justify-between gap-4 px-6 py-5 text-left cursor-pointer select-none transition-all duration-200 ${
                            isStageOpen ? 'bg-gradient-to-r from-slate-50 to-transparent' : 'hover:bg-slate-50/50'
                          }`}
                        >
                          <div className="flex items-center gap-4 min-w-0">
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-[16px] font-black font-mono shrink-0 transition-all duration-200 ${
                              isStageOpen ? 'bg-gradient-to-br from-slate-700 to-slate-900 text-white shadow-md shadow-slate-900/20' : 'bg-slate-100 text-slate-500 border border-slate-200'
                            }`}>
                              {sIdx + 1}
                            </div>
                            <div className="min-w-0">
                              <span className={`text-[10px] font-extrabold uppercase tracking-wider ${isStageOpen ? 'text-slate-700' : 'text-slate-400'}`}>Chương {sIdx + 1}</span>
                              <p className={`text-[16px] font-extrabold leading-tight mt-1 text-[#111827]`}>{stage.title}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <span className={`text-[12px] font-bold px-3.5 py-1 rounded-xl border ${
                              isStageOpen ? 'text-slate-700 bg-slate-100 border-slate-200' : 'text-[#6D4AFF] bg-[#6D4AFF]/8 border-[#6D4AFF]/10'
                            }`}>{totalLessons} bài học</span>
                            <ChevronRight className={`w-4.5 h-4.5 transition-transform duration-200 ${isStageOpen ? 'rotate-90 text-slate-700' : 'text-slate-400'}`} />
                          </div>
                        </button>

                        {/* Level 2: Lessons List */}
                        {isStageOpen && (
                          <div className="border-t border-[#F3F4F6] bg-slate-50/10 divide-y divide-[#F3F4F6]">
                            {stage.modules.length === 0 ? (
                              <p className="px-6 py-4 text-[13px] text-slate-400 italic">Không có bài học nào trong chương này.</p>
                            ) : (
                              stage.modules.map((mod, mIdx) => {
                                const isModOpen = expandedModuleId === mod.id;
                                const cfg = contentTypeConfig[mod.contentType] || contentTypeConfig['MIXED'];
                                const ModIcon = cfg.icon;
                                const topicsCount = mod.topics?.length || 0;

                                // Content Type Border Left Accents
                                const borderClass = mod.contentType === 'VOCABULARY' ? 'border-l-emerald-500' :
                                                    mod.contentType === 'GRAMMAR' ? 'border-l-purple-500' :
                                                    mod.contentType === 'READING' ? 'border-l-blue-500' :
                                                    mod.contentType === 'LISTENING' ? 'border-l-amber-500' :
                                                    'border-l-rose-500';

                                return (
                                  <div key={mod.id} className="transition-all">
                                    
                                    {/* Lesson Trigger Row */}
                                    <button
                                      onClick={() => setExpandedModuleId(isModOpen ? null : mod.id)}
                                      className={`w-full flex items-center justify-between gap-4 pl-12 pr-6 py-4.5 text-left cursor-pointer transition border-l-4 ${borderClass} ${
                                        isModOpen ? 'bg-white/80 shadow-inner' : 'hover:bg-white/60'
                                      }`}
                                    >
                                      <div className="flex items-center gap-3.5 min-w-0">
                                        <span className="text-[11.5px] font-extrabold text-slate-400 bg-slate-100 border border-slate-200/60 px-2 py-0.5 rounded-md font-mono shrink-0">
                                          {sIdx+1}.{mIdx+1}
                                        </span>
                                        <div className={`w-8.5 h-8.5 rounded-xl ${cfg.bg} border ${cfg.border} flex items-center justify-center shrink-0`}>
                                          <ModIcon className={`w-4.5 h-4.5 ${cfg.color.split(' ')[0]}`} />
                                        </div>
                                        <div className="min-w-0">
                                          <p className={`text-[14.5px] font-bold truncate leading-tight ${isModOpen ? 'text-[#111827]' : 'text-[#4B5563]'}`}>{mod.title}</p>
                                          <span className={`inline-block text-[9px] font-bold uppercase mt-1 px-2.5 py-0.5 rounded-md border ${cfg.color}`}>{cfg.label}</span>
                                        </div>
                                      </div>
                                      <div className="flex items-center gap-2.5 shrink-0">
                                        <span className="text-[12px] font-bold text-slate-400">{topicsCount} chủ đề</span>
                                        <ChevronRight className={`w-4.5 h-4.5 transition-transform duration-200 ${isModOpen ? 'rotate-90 text-slate-700' : 'text-slate-400'}`} />
                                      </div>
                                    </button>

                                    {/* Level 3: Topics List */}
                                    {isModOpen && (
                                      <div className="bg-[#FAFBFC] border-t border-[#F3F4F6] divide-y divide-[#F3F4F6] pl-16 pr-5 py-2.5 space-y-1.5">
                                        {(() => {
                                          const lessonExams = courseExams.filter(
                                            e => e.scopeType === 'LESSON' && String(e.learningModuleId) === String(mod.id)
                                          );
                                          const hasTopics = mod.topics && mod.topics.length > 0;
                                          const hasExams = lessonExams.length > 0;

                                          if (!hasTopics && !hasExams) {
                                            return <p className="pl-6 py-2.5 text-[12px] text-slate-400 italic">Chưa biên soạn chủ đề hoặc bài thi.</p>;
                                          }

                                          return (
                                            <>
                                              {hasTopics && mod.topics.map((topic, tIdx) => {
                                                const hasData = (topic.data?.length || 0) > 0;
                                                const topicTypeKey = topic.topicType || topic.contentType || 'VOCABULARY';
                                                const topicCfg = contentTypeConfig[topicTypeKey] || contentTypeConfig['VOCABULARY'];
                                                
                                                return (
                                                  <button
                                                    key={topic.id}
                                                    onClick={() => handleSelectTopic(stage.id, mod.id, topic.id)}
                                                    className="w-full flex items-center gap-4 px-4.5 py-3 rounded-2xl bg-white border border-[#E5E7EB] hover:border-slate-400 hover:shadow-md transition-all duration-200 group cursor-pointer"
                                                  >
                                                    <span className={`w-7 h-7 rounded-xl flex items-center justify-center text-[12px] font-bold font-mono shrink-0 transition-all duration-200 ${
                                                      hasData 
                                                        ? 'bg-emerald-50 border border-emerald-200 text-emerald-600 group-hover:bg-slate-700 group-hover:border-slate-700 group-hover:text-white' 
                                                        : 'bg-slate-50 border border-slate-200 text-slate-400 group-hover:bg-slate-700 group-hover:border-slate-700 group-hover:text-white'
                                                    }`}>
                                                      {tIdx + 1}
                                                    </span>

                                                    <span className="text-[14px] font-bold text-[#111827] group-hover:text-slate-800 transition truncate text-left flex-1 min-w-0">
                                                      {topic.title}
                                                    </span>

                                                    <div className="ml-auto flex items-center gap-2.5 shrink-0">
                                                      <span className={`inline-block text-[8px] font-bold uppercase px-1.5 py-0.2 rounded border ${topicCfg.color} shrink-0`}>
                                                        {topicCfg.label}
                                                      </span>
                                                      {hasData ? (
                                                        <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2.5 py-0.8 rounded-lg flex items-center gap-1 shadow-sm">
                                                          <CheckCircle2 className="w-3.5 h-3.5" /> Đầy đủ
                                                        </span>
                                                      ) : (
                                                        <span className="text-[10px] font-medium text-slate-400 bg-slate-50 border border-slate-200/50 px-2.5 py-0.8 rounded-lg">Trống</span>
                                                      )}
                                                      <span className="text-[#6D4AFF] opacity-0 group-hover:opacity-100 transition duration-200 transform translate-x-1 group-hover:translate-x-0 font-bold text-[12.5px] flex items-center ml-2">
                                                        Học ngay →
                                                      </span>
                                                    </div>
                                                  </button>
                                                );
                                              })}

                                              {hasExams && lessonExams.map((exam, examIdx) => {
                                                const itemNumber = (mod.topics?.length || 0) + examIdx + 1;
                                                return (
                                                  <button
                                                    key={exam.id}
                                                    onClick={() => handleSelectExam(stage.id, mod.id, exam)}
                                                    className="w-full flex items-center gap-4 px-4.5 py-3 rounded-2xl bg-indigo-50/30 border border-indigo-100 hover:border-indigo-400 hover:shadow-md transition-all duration-200 group cursor-pointer"
                                                  >
                                                    <span className="w-7 h-7 rounded-xl bg-indigo-100 border border-indigo-200 text-indigo-700 font-bold font-mono shrink-0 flex items-center justify-center group-hover:bg-indigo-600 group-hover:border-indigo-600 group-hover:text-white transition duration-200">
                                                      {itemNumber}
                                                    </span>

                                                    <span className="text-[14px] font-bold text-[#111827] group-hover:text-indigo-900 transition truncate text-left flex-1 min-w-0">
                                                      [Bài thi] {exam.title}
                                                    </span>

                                                    <div className="ml-auto flex items-center gap-2.5 shrink-0">
                                                      <span className="inline-block text-[8px] font-bold uppercase px-1.5 py-0.2 rounded border bg-indigo-50 border-indigo-200 text-indigo-700 shrink-0">
                                                        TEST ({exam.durationMinutes || 30} phút)
                                                      </span>
                                                      <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-2.5 py-0.8 rounded-lg flex items-center gap-1 shadow-sm">
                                                        {exam.questionsCount || 0} câu hỏi
                                                      </span>
                                                      <span className="text-indigo-600 opacity-0 group-hover:opacity-100 transition duration-200 transform translate-x-1 group-hover:translate-x-0 font-bold text-[12.5px] flex items-center ml-2">
                                                        Làm bài →
                                                      </span>
                                                    </div>
                                                  </button>
                                                );
                                              })}
                                            </>
                                          );
                                        })()}
                                      </div>
                                    )}
                                  </div>
                                );
                              })
                            )}

                            {/* Render stage-linked exams at the end of the stage */}
                            {(() => {
                              const stageExams = courseExams.filter(
                                e => e.scopeType === 'STAGE' && String(e.stageId) === String(stage.id)
                              );
                              if (stageExams.length === 0) return null;
                              
                              return stageExams.map((exam) => (
                                <div key={exam.id} className="p-4 bg-indigo-50/5">
                                  <button
                                    onClick={() => handleSelectExam(stage.id, null, exam)}
                                    className="w-full flex items-center gap-4 px-5 py-3.5 rounded-2xl bg-white border border-indigo-100 hover:border-indigo-400 hover:shadow-md transition-all duration-200 group cursor-pointer"
                                  >
                                    <div className="w-8.5 h-8.5 rounded-xl bg-indigo-500 text-white flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition duration-150">
                                      <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                      </svg>
                                    </div>
                                    <div className="text-left flex-1 min-w-0">
                                      <p className="text-[14.5px] font-extrabold text-[#111827] group-hover:text-indigo-900 transition truncate">{exam.title}</p>
                                      <span className="inline-block text-[9px] font-bold uppercase mt-1 px-2.5 py-0.5 rounded-md border bg-indigo-50 border-indigo-100 text-indigo-700">ĐỀ THI CUỐI CHƯƠNG</span>
                                    </div>
                                    <div className="flex items-center gap-2.5 shrink-0">
                                      <span className="text-[11.5px] font-bold text-slate-400">{exam.durationMinutes || 30} phút</span>
                                      <span className="text-indigo-600 opacity-0 group-hover:opacity-100 transition duration-200 transform translate-x-1 group-hover:translate-x-0 font-bold text-[12.5px] flex items-center ml-2">
                                        Bắt đầu thi →
                                      </span>
                                    </div>
                                  </button>
                                </div>
                              ));
                            })()}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Cột phải: Thông tin giáo viên & Tài khoản đang đăng nhập (4/12) */}
          <div className="lg:col-span-4 space-y-5">
            
            {/* Khung Thông Tin Giáo Viên */}
            {tProfile && (
              <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 shadow-sm space-y-4 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-[#6D4AFF]/5 to-transparent rounded-bl-full pointer-events-none" />
                
                <div className="flex items-center gap-2 pb-2 border-b border-[#F3F4F6]">
                  <GraduationCap className="w-4 h-4 text-[#6D4AFF]" />
                  <span className="text-[12px] font-bold text-[#6B7280] uppercase tracking-wider">Giảng viên</span>
                </div>

                {/* Horizontal Flex for Avatar and Name/Degree */}
                <div className="flex items-start gap-3.5">
                  <div className="relative shrink-0 mt-0.5">
                    <img 
                      src={tProfile.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300'} 
                      alt={tProfile.name || 'Giảng viên'} 
                      className="w-14 h-14 rounded-full object-cover border border-slate-100 shadow-sm"
                    />
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white" title="Đang trực tuyến" />
                  </div>
                  <div className="min-w-0 flex-1 text-left space-y-1.5">
                    {tProfile.name && <h4 className="text-[15.5px] font-black text-[#111827] leading-tight">{tProfile.name}</h4>}
                    {tProfile.degree && (
                      <p className="text-[12px] text-[#6B7280] font-semibold flex items-center gap-1.5" title={tProfile.degree}>
                        <GraduationCap className="w-3.5 h-3.5 shrink-0 text-[#9CA3AF]" />
                        <span className="truncate">{tProfile.degree}</span>
                      </p>
                    )}
                    {tProfile.experience && (
                      <p className="text-[11.5px] text-[#6B7280] font-medium flex items-center gap-1.5" title={tProfile.experience}>
                        <Layers className="w-3.5 h-3.5 shrink-0 text-[#9CA3AF]" />
                        <span className="truncate">{tProfile.experience}</span>
                      </p>
                    )}
                    {tProfile.email && (
                      <p className="text-[11.5px] text-[#6B7280] flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 shrink-0 text-[#9CA3AF]" />
                        <span className="truncate">{tProfile.email}</span>
                      </p>
                    )}
                    {tProfile.phoneNumber && (
                      <p className="text-[11.5px] text-[#6B7280] flex items-center gap-1.5">
                        <Hash className="w-3.5 h-3.5 shrink-0 text-[#9CA3AF]" />
                        <span>{tProfile.phoneNumber}</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Certifications List */}
                {tProfile.certifications && tProfile.certifications.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-3 border-t border-[#F3F4F6]">
                    {tProfile.certifications.map((cert: string, idx: number) => {
                      const isUrl = cert.startsWith('http://') || cert.startsWith('https://');
                      if (isUrl) {
                        return (
                          <a
                            key={idx}
                            href={cert}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F9FAFB] border border-[#E5E7EB] text-[#374151] text-[11px] font-bold hover:bg-[#F3F4F6] transition-colors"
                          >
                            <FileDown className="w-3.5 h-3.5 shrink-0 text-[#6B7280]" />
                            Xem chứng chỉ
                          </a>
                        );
                      }
                      return (
                        <span key={idx} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F9FAFB] border border-[#E5E7EB] text-[#374151] text-[11px] font-bold">
                          <Award className="w-3.5 h-3.5 shrink-0 text-[#6B7280]" />
                          {cert}
                        </span>
                      );
                    })}
                  </div>
                )}


              </div>
            )}

            {/* Khung Tài Khoản Đang Học */}
            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 shadow-sm space-y-3.5">
              <div className="flex items-center gap-1.5 pb-2 border-b border-[#F3F4F6]">
                <User className="w-4 h-4 text-[#6D4AFF]" />
                <span className="text-[12px] font-bold text-[#6B7280] uppercase tracking-wider">Tài khoản đang học</span>
              </div>

              {user ? (
                <div className="flex items-center gap-3">
                  {user.avatarUrl ? (
                    <img 
                      src={user.avatarUrl} 
                      alt={user.username} 
                      className="w-11 h-11 rounded-full object-cover border border-[#6D4AFF]/10 shrink-0"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-full bg-[#6D4AFF]/8 text-[#6D4AFF] border border-[#6D4AFF]/15 flex items-center justify-center font-extrabold text-[14px] font-mono shrink-0">
                      {user.fullName ? user.fullName.charAt(0).toUpperCase() : user.username.charAt(0).toUpperCase()}
                    </div>
                  )}

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h5 className="text-[14.5px] font-black text-[#111827] truncate leading-tight">
                        {user.fullName || user.username}
                      </h5>
                      <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-100 text-[#4B5563] border border-slate-200">
                        {user.role === 'teacher' ? 'Giáo viên' : 'Học viên'}
                      </span>
                    </div>
                    
                    <p className="text-[12px] text-[#6B7280] truncate flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-[#9CA3AF]" />
                      {user.email}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="text-center py-3 space-y-2">
                  <p className="text-[12px] text-[#6B7280] italic">Bạn đang học dưới tư cách khách.</p>
                  <button 
                    onClick={() => {
                      window.location.href = '/login';
                    }}
                    className="w-full py-2 rounded-xl bg-[#6D4AFF] hover:bg-[#5A3EE3] text-white text-[12px] font-bold transition shadow-sm"
                  >
                    Đăng nhập tài khoản
                  </button>
                </div>
              )}
            </div>

            {/* Trạng thái đăng ký học viên */}
            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 shadow-sm space-y-3.5">
              <div className="flex items-center gap-1.5 pb-2 border-b border-[#F3F4F6]">
                <Award className="w-4 h-4 text-[#6D4AFF]" />
                <span className="text-[12px] font-bold text-[#6B7280] uppercase tracking-wider">Trạng thái đăng ký</span>
              </div>
              {(() => {
                const enrollment = selectedCourseObj.enrolledStudents?.find(s => s.email === user?.email);
                if (enrollment) {
                  return (
                    <div className="space-y-3">
                      <span className="text-[12px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-3 py-1.5 rounded-xl block text-center uppercase tracking-wide">
                        ✓ Đã tham gia khóa học
                      </span>
                      <div className="text-[13px] text-[#4B5563] text-center">
                        Tiến độ học tập: <strong className="text-[14px]">{enrollment.progress || 0}%</strong>
                      </div>
                    </div>
                  );
                }

                return (
                  <div className="space-y-3 text-center">
                    <p className="text-[12.5px] text-[#6B7280]">Bạn chưa tham gia khóa học này.</p>
                    <button
                      onClick={async () => {
                        if (!user) {
                          alert('Vui lòng đăng nhập để đăng ký khóa học!');
                          window.location.href = '/login';
                          return;
                        }
                        try {
                          await courseService.enrollCourse(selectedCourseObj.id);
                          alert('Đăng ký khóa học thành công!');
                          if (onEnrollmentChanged) {
                            onEnrollmentChanged();
                          }
                        } catch (err) {
                          alert('Đăng ký thất bại: ' + (err as Error).message);
                        }
                      }}
                      className="w-full py-2.5 rounded-xl bg-[#6D4AFF] hover:bg-[#5A3EE3] text-white text-[13px] font-bold transition shadow-md shadow-[#6D4AFF]/10 cursor-pointer active:scale-95"
                    >
                      Đăng ký học ngay
                    </button>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      </div>

      {activeExam && (
        <div className="fixed inset-0 bg-slate-50 z-[999] flex flex-col text-slate-800 font-sans animate-fadeIn select-none">
          
          {/* Fixed Top Header */}
          <div className="fixed top-0 left-0 right-0 h-20 bg-white border-b border-slate-200 z-50 flex items-center justify-between px-8 shadow-sm">
            {/* Left Section (Title & Exit) */}
            <div className="flex flex-col text-left max-w-[240px] md:max-w-[320px]">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 border border-indigo-150 rounded-md text-[9px] font-black uppercase tracking-wider shrink-0">
                  {activeExam.type || 'MINI_TEST'}
                </span>
                <button
                  onClick={() => {
                    if (!examSubmitted) {
                      if (window.confirm("Bạn đang làm bài thi! Bạn có chắc chắn muốn thoát và hủy kết quả làm bài không?")) {
                        setActiveExam(null);
                      }
                    } else {
                      setActiveExam(null);
                    }
                  }}
                  className="text-[11px] text-slate-400 hover:text-slate-700 font-extrabold flex items-center gap-1 cursor-pointer transition ml-2"
                >
                  <Undo2 className="w-3.5 h-3.5" /> Thoát
                </button>
              </div>
              <h2 className="text-[13.5px] font-black text-slate-800 leading-tight truncate mt-1">
                {activeExam.title}
              </h2>
            </div>

            {/* Center Section (Timer & Progress) */}
            <div className="flex items-center gap-6">
              {/* Timer Wrapper */}
              <div className="flex flex-col gap-1 min-w-[145px]">
                {/* Timer */}
                <div className="bg-slate-50 border border-slate-200/60 px-4 py-1.5 rounded-xl flex items-center justify-between gap-2.5 shadow-inner select-none">
                  <span className="text-[9.5px] font-black text-slate-400 uppercase tracking-widest">Thời gian:</span>
                  {!examSubmitted ? (
                    <span className="text-[18px] font-black font-mono text-slate-700 tracking-tight leading-none">{formatTime(examTimer)}</span>
                  ) : (
                    <span className="text-[14px] font-black text-emerald-600 font-mono tracking-tight leading-none">KẾT THÚC</span>
                  )}
                </div>
                {/* Time Progress Bar */}
                {!examSubmitted && (
                  <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden select-none">
                    <div 
                      className={`h-full transition-all duration-1000 ${timeBarColor}`}
                      style={{ width: `${timePercentRemaining}%` }}
                    />
                  </div>
                )}
              </div>

              {/* Progress */}
              <div className="hidden md:flex flex-col text-left">
                <span className="text-[9.5px] font-extrabold text-slate-400 uppercase tracking-wider leading-none">Tiến độ làm bài</span>
                <span className="text-[12.5px] font-extrabold text-slate-700 font-mono mt-1">
                  <strong className="text-indigo-650">{Object.keys(examAnswers).length}</strong> / {flatExamQuestions.length} câu
                </span>
              </div>
            </div>

            {/* Right Section (Question Grid Dropdown & Submit Button) */}
            <div className="flex items-center gap-4">
              {/* Question list dropdown wrapper */}
              <div className="relative group lg:hidden">
                <button className="px-4 py-2 border border-slate-200 hover:border-slate-350 text-[12.5px] font-extrabold rounded-xl bg-white text-slate-750 flex items-center gap-2 cursor-pointer shadow-sm active:scale-95 transition select-none">
                  <span>Lưới câu hỏi ({Object.keys(examAnswers).length}/{flatExamQuestions.length})</span>
                  <span className="text-slate-400 text-[10px] transform group-hover:rotate-180 transition duration-150">▼</span>
                </button>
                
                {/* Hover dropdown panel */}
                <div className="absolute right-0 top-full mt-2 w-72 bg-white border border-slate-200 shadow-2xl rounded-2xl p-4.5 opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto hover:opacity-100 hover:pointer-events-auto z-[999] transition-all duration-200 transform translate-y-1 group-hover:translate-y-0 text-left">
                  <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-wider mb-3">Mục lục câu hỏi</h4>
                  <div className="grid grid-cols-5 gap-2 max-h-[220px] overflow-y-auto pr-1 scrollbar-thin">
                    {flatExamQuestions.map((q, idx) => {
                      const isAnswered = examAnswers[q.id] !== undefined;
                      const isActive = idx === activeExamQIndex;
                      
                      let btnClass = "bg-white text-slate-650 hover:bg-slate-50 border-slate-200";
                      if (isAnswered) btnClass = "bg-indigo-50 border-indigo-250 text-indigo-750 font-bold";
                      if (isActive) btnClass = "bg-indigo-600 border-indigo-600 text-white font-black shadow-sm ring-2 ring-indigo-500/20";
                      
                      if (examSubmitted) {
                        const correctOption = q.options.find((o: any) => o.isCorrect);
                        const userAns = examAnswers[q.id];
                        const isCorrect = correctOption && (userAns === correctOption.label || userAns === correctOption.optionText);
                        if (isCorrect) btnClass = "bg-emerald-50 border-emerald-350 text-emerald-700 font-bold";
                        else btnClass = "bg-rose-50 border-rose-350 text-rose-700 font-bold";
                        if (isActive) btnClass += " ring-2 ring-indigo-500 ring-offset-1";
                      }
                      
                      return (
                        <button
                          key={q.id}
                          onClick={() => {
                            setActiveExamQIndex(idx);
                            const el = document.getElementById(`exam-q-${idx}`);
                            if (el) {
                              el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                            }
                          }}
                          className={`w-9 h-9 rounded-lg text-[13px] font-mono border transition flex items-center justify-center cursor-pointer active:scale-95 ${btnClass}`}
                        >
                          {idx + 1}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Submit / Results status */}
              {!examSubmitted ? (
                <button
                  onClick={handleExamSubmit}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-550 active:scale-[0.97] text-white font-extrabold text-[13px] rounded-xl transition cursor-pointer shadow-md shadow-indigo-600/15"
                >
                  Nộp bài
                </button>
              ) : (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-2 rounded-xl text-[12.5px] font-extrabold shadow-sm select-none">
                  Điểm số: {examResult?.score}%
                </div>
              )}
            </div>
          </div>

          {/* Bottom Container: Scrollable Paper Sheet */}
          <div className="w-full h-screen pt-20 flex bg-slate-50 overflow-hidden">
            {/* Left Sidebar: Compact Persistent Question Grid */}
            <div className="w-64 border-r border-slate-200 bg-white flex flex-col h-full shrink-0 hidden lg:flex select-none">
              {/* Sidebar Header */}
              <div className="p-4 border-b border-slate-100 space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-[13px] font-black text-slate-800 tracking-tight flex items-center gap-1.5">
                    <Grid className="w-3.5 h-3.5 text-indigo-600" />
                    Lưới câu hỏi
                  </h3>
                  <span className="text-[11px] font-mono font-bold text-indigo-650 bg-indigo-50 px-1.5 py-0.5 rounded">
                    {Object.keys(examAnswers).length}/{flatExamQuestions.length}
                  </span>
                </div>
                {/* Progress bar */}
                <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-indigo-600 transition-all duration-300"
                    style={{ width: `${(Object.keys(examAnswers).length / (flatExamQuestions.length || 1)) * 100}%` }}
                  />
                </div>
              </div>

              {/* Grid List */}
              <div className="flex-1 overflow-y-auto p-4 scrollbar-thin">
                <div className="grid grid-cols-5 gap-1.5">
                  {flatExamQuestions.map((q, idx) => {
                    const isAnswered = examAnswers[q.id] !== undefined;
                    const isActive = idx === activeExamQIndex;
                    
                    let btnClass = "bg-white text-slate-650 hover:bg-slate-50 border-slate-200 hover:border-slate-350";
                    if (isAnswered) btnClass = "bg-indigo-50 border-indigo-250 text-indigo-750 font-bold hover:bg-indigo-100/50";
                    if (isActive) btnClass = "bg-indigo-600 border-indigo-600 text-white font-black shadow-sm ring-2 ring-indigo-500/20";
                    
                    if (examSubmitted) {
                      const correctOption = q.options.find((o: any) => o.isCorrect);
                      const userAns = examAnswers[q.id];
                      const isCorrect = correctOption && (userAns === correctOption.label || userAns === correctOption.optionText);
                      if (isCorrect) btnClass = "bg-emerald-50 border-emerald-350 text-emerald-700 font-bold hover:bg-emerald-100/50";
                      else btnClass = "bg-rose-50 border-rose-350 text-rose-700 font-bold hover:bg-rose-100/50";
                      if (isActive) btnClass += " ring-2 ring-indigo-500 ring-offset-1";
                    }
                    
                    return (
                      <button
                        key={q.id}
                        onClick={() => {
                          setActiveExamQIndex(idx);
                          const el = document.getElementById(`exam-q-${idx}`);
                          if (el) {
                            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                          }
                        }}
                        className={`w-9 h-9 rounded-lg text-[12.5px] font-mono border transition flex items-center justify-center cursor-pointer active:scale-95 ${btnClass}`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sidebar Footer: Exit Exam */}
              <div className="p-4 border-t border-slate-100 bg-slate-50/50">
                <button
                  onClick={() => {
                    if (!examSubmitted) {
                      if (window.confirm("Bạn đang làm bài thi! Bạn có chắc chắn muốn thoát và hủy kết quả làm bài không?")) {
                        setActiveExam(null);
                      }
                    } else {
                      setActiveExam(null);
                    }
                  }}
                  className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 active:scale-[0.98] text-slate-650 hover:text-slate-800 font-extrabold text-[12.5px] rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 border border-slate-200"
                >
                  <Undo2 className="w-3.5 h-3.5" /> Thoát bài thi
                </button>
              </div>
            </div>

            {/* Middle/Right Container: Scrollable Paper Sheet */}
            <div className="flex-1 overflow-y-auto p-6 lg:p-10 select-text scroll-smooth">
              <div className="w-full max-w-5xl bg-white shadow-xl border border-slate-200 rounded-2xl p-8 lg:p-12 space-y-10 text-left min-h-[90vh] mx-auto relative">
                
                {/* Paper Header */}
                <div className="text-center pb-6 border-b-2 border-double border-slate-200 space-y-4 select-none">
                  <div>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">ĐỀ THI ĐÁNH GIÁ NĂNG LỰC HỌC VIÊN</span>
                    <h1 className="text-[20px] font-black text-slate-800 leading-tight uppercase tracking-tight mt-1">
                      {activeExam.title}
                    </h1>
                    <p className="text-[12.5px] text-slate-400 italic mt-1">
                      Thời gian làm bài: {activeExam.durationMinutes || 30} phút • Tổng số {flatExamQuestions.length} câu hỏi
                    </p>
                  </div>

                  {/* Submission Status & Retake Policy Banner */}
                  {examSubmitted && (
                    <div className="space-y-3 text-left animate-fadeIn pt-2">
                      {beExamResult?.status === 'EXPIRED' ? (
                        <div className="bg-amber-50 border border-amber-200/80 rounded-2xl p-4 flex items-center gap-3 text-amber-900 shadow-sm">
                          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-600 flex items-center justify-center shrink-0">
                            <AlertTriangle className="w-5 h-5" />
                          </div>
                          <div>
                            <h4 className="text-[13.5px] font-black uppercase tracking-wide">Trạng thái: Hết giờ làm bài (EXPIRED)</h4>
                            <p className="text-[12px] opacity-90 mt-0.5 font-medium">
                              Bài thi đã vượt quá thời gian làm bài quy định. Hệ thống đã tự động thu bài và chấm điểm các câu bạn đã hoàn thành.
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="bg-emerald-50 border border-emerald-200/80 rounded-2xl p-4 flex items-center gap-3 text-emerald-900 shadow-sm">
                          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 flex items-center justify-center shrink-0">
                            <CheckCircle2 className="w-5 h-5" />
                          </div>
                          <div>
                            <h4 className="text-[13.5px] font-black uppercase tracking-wide">Trạng thái: Đã nộp bài (SUBMITTED)</h4>
                            <p className="text-[12px] opacity-90 mt-0.5 font-medium">
                              Bài thi đã được ghi nhận và chấm điểm hoàn tất. Dưới đây là báo cáo chi tiết từng câu hỏi.
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Retake Policy & Duration Info */}
                      {beExamResult && (beExamResult.attemptsUsedInWindow !== undefined || beExamResult.durationSeconds !== undefined) && (
                        <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 border border-slate-200/80 p-3.5 rounded-xl text-[12px] text-slate-600 font-semibold">
                          {beExamResult.durationSeconds !== undefined && (
                            <span className="flex items-center gap-1.5">
                              <Clock className="w-4 h-4 text-indigo-500 shrink-0" />
                              Thời gian làm thực tế: <strong className="text-slate-800 font-mono">{formatTime(beExamResult.durationSeconds)}</strong>
                            </span>
                          )}

                          {beExamResult.attemptsUsedInWindow !== undefined && (
                            <span className="flex items-center gap-1.5">
                              <Activity className="w-4 h-4 text-indigo-500 shrink-0" />
                              Lượt làm 24h: <strong className="text-slate-800 font-mono">{beExamResult.attemptsUsedInWindow} đã dùng</strong>
                              {beExamResult.attemptsRemainingInWindow !== undefined && (
                                <span className="text-indigo-600 font-mono">({beExamResult.attemptsRemainingInWindow} lượt còn lại)</span>
                              )}
                            </span>
                          )}

                          {beExamResult.nextAttemptAllowedAt && (
                            <span className="text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200 font-mono text-[11px]">
                              Lượt làm lại tiếp theo: {new Date(beExamResult.nextAttemptAllowedAt).toLocaleString('vi-VN')}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Questions Groups Mapping */}
                <div className="space-y-10">
                  {(activeExam.groups || []).map((g: any, gIdx: number) => {
                    return (
                      <div key={g.id || gIdx} className="border-b border-slate-100 pb-10 last:border-b-0 space-y-6">
                        
                        {/* Group Header (Title & Part Badge) */}
                        <div className="flex flex-wrap items-center gap-2">
                          {g.toeicPart !== undefined && g.toeicPart !== null && g.toeicPart > 0 && (
                            <span className="text-[11px] font-black uppercase text-indigo-700 bg-indigo-50 border border-indigo-200 px-2.5 py-1 rounded-md font-mono select-none">
                              Part {g.toeicPart}
                            </span>
                          )}
                          {g.title && (
                            <h4 className="text-[13px] font-black text-indigo-900 uppercase tracking-wider bg-indigo-50/50 px-4 py-1.5 rounded-lg inline-block border border-indigo-100/50 select-none">
                              {g.title}
                            </h4>
                          )}
                        </div>

                        {/* Group Media & Passage / Documents Block */}
                        {(g.audioUrl || g.imageUrl || g.passageText || (g.documents && g.documents.length > 0)) && (
                          <div className="bg-slate-50/80 border border-slate-200/50 p-5 rounded-xl space-y-4 text-left">
                            {g.audioUrl && (
                              <div className="flex items-center gap-3 bg-white border border-slate-200 p-2 rounded-lg max-w-xl select-none shadow-sm">
                                <Volume2 className="w-4 h-4 text-indigo-500 shrink-0" />
                                <audio src={g.audioUrl} controls className="w-full h-8" />
                              </div>
                            )}
                            {g.imageUrl && (
                              <div className="rounded-lg overflow-hidden border border-slate-200 bg-white max-h-[320px] flex items-center justify-center p-1 select-none">
                                <img src={g.imageUrl} alt="group illustration" className="max-h-[300px] object-contain rounded" />
                              </div>
                            )}
                            {g.documents && g.documents.length > 0 ? (
                              <div className="space-y-4">
                                {g.documents.map((doc: any, dIdx: number) => (
                                  <div key={doc.id || dIdx} className="bg-white border border-slate-200 rounded-xl p-4 text-left shadow-sm space-y-1.5">
                                    <span className="text-[10px] font-black text-indigo-600 uppercase tracking-wider block">
                                      Tài liệu {dIdx + 1}: {doc.title || doc.docType || 'Reading Document'}
                                    </span>
                                    <div className="text-[13.5px] text-slate-800 whitespace-pre-wrap leading-relaxed font-serif">
                                      {doc.content}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              g.passageText && (
                                <div className="bg-white border border-slate-200/60 p-4.5 rounded-lg text-[14px] whitespace-pre-wrap leading-relaxed select-text font-serif text-slate-700 shadow-sm">
                                  {g.passageText}
                                </div>
                              )
                            )}
                            {examSubmitted && g.transcript && (
                              <div className="bg-amber-50/60 border border-amber-200 p-3.5 rounded-lg text-[12.5px] text-amber-900 leading-relaxed font-sans">
                                <strong className="block text-[11px] uppercase font-black text-amber-800 mb-1">Transcript Audio (Chế độ xem lại):</strong>
                                <p className="whitespace-pre-wrap italic">{g.transcript}</p>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Group Questions */}
                        <div className="space-y-8 pl-1">
                          {(g.questions || []).map((q: any) => {
                            const qOverallIndex = flatExamQuestions.findIndex((fq: any) => fq.id === q.id);
                            const qNum = qOverallIndex !== -1 ? qOverallIndex + 1 : 1;
                            const userAns = examAnswers[q.id];
                            
                            // Result details & answer details from BE response
                            const qResult = beExamResult?.results?.find((r: any) => Number(r.questionId) === Number(q.id));
                            const qAns = beExamResult?.answers?.find((a: any) => Number(a.questionId) === Number(q.id));

                            const selectedLabel = qResult?.selectedLabel ?? qAns?.selectedLabel ?? (userAns ? (isNaN(Number(userAns)) ? userAns : q.options?.find((o: any) => String(o.id) === String(userAns))?.label) : null);
                            const correctLabel = qResult?.correctLabel ?? q.options?.find((o: any) => o.isCorrect || o.correct)?.label ?? 'A';
                            
                            const isSkipped = examSubmitted && (selectedLabel === null || selectedLabel === undefined || selectedLabel === '');
                            const isQCorrect = qResult ? !!qResult.correct : (qAns ? !!qAns.correct : (
                              q.options?.some((o: any) => (o.isCorrect || o.correct) && (userAns === String(o.id) || userAns === o.label || userAns === o.optionText))
                            ));

                            const isAnswered = !isSkipped && (userAns !== undefined && userAns !== '');

                            return (
                              <div
                                key={q.id}
                                id={`exam-q-${qOverallIndex}`}
                                className={`p-5 rounded-xl border transition-all duration-150 space-y-4 text-left scroll-mt-24 ${
                                  examSubmitted
                                    ? isSkipped
                                      ? 'border-amber-300 bg-amber-50/20'
                                      : isQCorrect
                                        ? 'border-emerald-250 bg-emerald-50/20'
                                        : 'border-rose-250 bg-rose-50/20'
                                    : isAnswered
                                      ? 'border-indigo-150 bg-indigo-50/5'
                                      : 'border-slate-100 hover:border-slate-200'
                                }`}
                              >
                                {/* Question Text & Review Badges */}
                                <div className="flex items-start justify-between gap-3">
                                  <div className="flex items-start gap-3 flex-1 min-w-0">
                                    <span className={`w-7.5 h-7.5 rounded-lg text-[12px] font-black font-mono flex items-center justify-center shrink-0 border select-none transition ${
                                      isAnswered 
                                        ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm' 
                                        : 'bg-slate-50 text-slate-500 border-slate-200'
                                    }`}>
                                      {qNum}
                                    </span>
                                    <p className="text-[14.5px] font-bold text-slate-800 leading-normal pt-0.5 select-text">
                                      {q.content || q.questionText || qResult?.questionText}
                                    </p>
                                  </div>

                                  {/* Answer Review Status Badges */}
                                  {examSubmitted && (
                                    <div className="shrink-0">
                                      {isSkipped ? (
                                        <span className="text-[11px] font-black text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-lg flex items-center gap-1 shadow-sm">
                                          <AlertTriangle className="w-3.5 h-3.5" /> Bỏ trống (Đ/Á: {correctLabel})
                                        </span>
                                      ) : isQCorrect ? (
                                        <span className="text-[11px] font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg flex items-center gap-1 shadow-sm">
                                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Đúng (+{qResult?.points ?? q.points ?? 1}p)
                                        </span>
                                      ) : (
                                        <span className="text-[11px] font-black text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-lg flex items-center gap-1 shadow-sm">
                                          <XCircle className="w-3.5 h-3.5 text-rose-600" /> Sai ({selectedLabel} ➔ Đ/Á: {correctLabel})
                                        </span>
                                      )}
                                    </div>
                                  )}
                                </div>

                                {/* Question-level Media (Audio & Image) */}
                                {(q.audioUrl || q.imageUrl) && (
                                  <div className="space-y-2.5 pl-10.5">
                                    {q.audioUrl && (
                                      <div className="flex items-center gap-3 bg-white border border-slate-200 p-2 rounded-lg max-w-xl select-none">
                                        <Volume2 className="w-4 h-4 text-indigo-500 shrink-0" />
                                        <audio src={q.audioUrl} controls className="w-full h-8" />
                                      </div>
                                    )}
                                    {q.imageUrl && (
                                      <div className="rounded-lg overflow-hidden border border-slate-200 bg-white max-h-[300px] flex items-center justify-center p-1 select-none">
                                        <img src={q.imageUrl} alt="question illustration" className="max-h-[280px] object-contain rounded" />
                                      </div>
                                    )}
                                  </div>
                                )}

                                {/* Options List */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-10.5">
                                  {(qResult?.options || q.options || []).map((o: any, oIdx: number) => {
                                    const labels = ['A', 'B', 'C', 'D'];
                                    const optionLabel = o.label || labels[oIdx] || 'A';
                                    
                                    const isSelected = userAns === String(o.id) || userAns === optionLabel || userAns === o.optionText || selectedLabel === optionLabel;
                                    
                                    let isOptionCorrect = !!(o.isCorrect || o.correct);
                                    if (qResult) {
                                      isOptionCorrect = qResult.correctOptionId 
                                        ? Number(o.id) === Number(qResult.correctOptionId) 
                                        : optionLabel === qResult.correctLabel;
                                    }

                                    let btnClass = "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300";
                                    if (isSelected) btnClass = "bg-indigo-50/50 border-indigo-400 text-indigo-900 font-semibold ring-1 ring-indigo-400 shadow-sm";

                                    if (examSubmitted) {
                                      if (isOptionCorrect) {
                                        btnClass = "bg-emerald-50 border-emerald-400 text-emerald-950 font-bold ring-1 ring-emerald-400";
                                      } else if (isSelected) {
                                        btnClass = "bg-rose-50 border-rose-400 text-rose-950 ring-1 ring-rose-400";
                                      } else {
                                        btnClass = "bg-slate-50/50 border-slate-150 text-slate-400 opacity-60";
                                      }
                                    }

                                    return (
                                      <button
                                        key={oIdx}
                                        disabled={examSubmitted}
                                        onClick={() => handleSelectOption(q.id, o)}
                                        className={`text-left px-4 py-3 rounded-xl border transition-all duration-100 flex items-center gap-3 cursor-pointer select-none active:scale-[0.99] disabled:active:scale-100 ${btnClass}`}
                                      >
                                        <span className={`w-6 h-6 rounded-md text-[11.5px] font-black font-mono flex items-center justify-center shrink-0 border transition ${
                                          isSelected 
                                            ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm' 
                                            : 'bg-slate-50 text-slate-500 border-slate-200/80'
                                        }`}>
                                          {optionLabel}
                                        </span>
                                        <span className="text-[13.5px] font-medium leading-snug">{o.optionText}</span>
                                      </button>
                                    );
                                  })}
                                </div>

                                {/* Explanation */}
                                {examSubmitted && (
                                  <div className="mt-3.5 bg-emerald-50/30 border border-emerald-100/65 p-4 rounded-xl text-[13px] text-slate-700 leading-relaxed select-text space-y-1 pl-10.5 shadow-sm">
                                    <h5 className="font-extrabold text-emerald-800 flex items-center gap-1.5">
                                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Giải thích chi tiết:
                                    </h5>
                                    <p className="font-medium whitespace-pre-wrap">{qResult?.explanation || q.explanation || "Không có giải thích chi tiết."}</p>
                                  </div>
                                )}

                              </div>
                            );
                          })}
                        </div>

                      </div>
                    );
                  })}
                </div>

              </div>
            </div>
          </div>

          {/* ── 1. CONFIRMATION MODAL ── */}
          {showSubmitConfirmModal && (
            <div className="fixed inset-0 z-[1000] bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn select-none">
              <div className="bg-white border border-slate-200 rounded-3xl shadow-2xl p-6 sm:p-8 max-w-md w-full text-center space-y-6 animate-scaleIn relative overflow-hidden">
                <div className="absolute -top-10 -right-10 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />

                <div className="w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center mx-auto shadow-inner">
                  <HelpCircle className="w-8 h-8" />
                </div>

                <div className="space-y-2">
                  <h3 className="text-[20px] font-black text-slate-800 tracking-tight">Xác nhận nộp bài thi?</h3>
                  <p className="text-[13px] text-slate-500 font-medium leading-relaxed">
                    Bạn có chắc chắn muốn nộp bài thi ngay bây giờ không? Hệ thống sẽ kết xuất điểm số tự động.
                  </p>
                </div>

                <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-3 text-left">
                  <div className="flex items-center justify-between text-[12.5px] font-bold text-slate-700">
                    <span className="flex items-center gap-1.5 text-slate-500">
                      <Grid className="w-4 h-4 text-indigo-600" />
                      Tổng số câu hỏi:
                    </span>
                    <span className="font-mono text-[14px] text-slate-800">{flatExamQuestions.length} câu</span>
                  </div>

                  <div className="flex items-center justify-between text-[12.5px] font-bold text-slate-700">
                    <span className="flex items-center gap-1.5 text-emerald-600">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      Đã trả lời:
                    </span>
                    <span className="font-mono text-[14px] text-emerald-600 font-extrabold">
                      {Object.keys(examAnswers).length} câu
                    </span>
                  </div>

                  {flatExamQuestions.length - Object.keys(examAnswers).length > 0 ? (
                    <div className="flex items-center justify-between text-[12.5px] font-bold text-rose-600 bg-rose-50 border border-rose-200/60 p-2.5 rounded-xl">
                      <span className="flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
                        Chưa trả lời:
                      </span>
                      <span className="font-mono text-[14px] font-extrabold">
                        {flatExamQuestions.length - Object.keys(examAnswers).length} câu
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 text-[11.5px] font-extrabold text-emerald-700 bg-emerald-50 p-2.5 rounded-xl border border-emerald-200/60 text-center justify-center">
                      <Sparkles className="w-4 h-4 text-emerald-600" />
                      Tuyệt vời! Bạn đã hoàn thành tất cả các câu hỏi.
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    onClick={() => setShowSubmitConfirmModal(false)}
                    className="flex-1 py-3 px-4 rounded-xl border border-slate-200 hover:border-slate-300 text-slate-700 text-[13px] font-extrabold bg-white hover:bg-slate-50 transition cursor-pointer active:scale-95 shadow-sm"
                  >
                    Tiếp tục làm bài
                  </button>
                  <button
                    onClick={confirmAndSubmitExam}
                    className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-[13px] font-black transition shadow-lg shadow-indigo-600/25 cursor-pointer active:scale-95 flex items-center justify-center gap-1.5"
                  >
                    <Zap className="w-4 h-4 fill-current" />
                    Xác nhận nộp
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ── 2. CLEAN SYSTEM 3-SECOND SCORING ANIMATION OVERLAY ── */}
          {isScanning && (
            <div className="fixed inset-0 z-[1001] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 text-slate-800 animate-fadeIn select-none">
              
              <div className="bg-white border border-slate-200 shadow-2xl rounded-2xl p-8 max-w-md w-full text-center space-y-6 animate-scaleIn">
                
                {/* Center Loading Spinner & Percentage */}
                <div className="space-y-3">
                  <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
                    <Loader2 className="w-16 h-16 text-indigo-600 animate-spin" />
                  </div>
                  
                  <div>
                    <span className="text-[38px] font-black font-mono text-indigo-600 leading-none">
                      {scanProgress}%
                    </span>
                    <h3 className="text-[18px] font-black text-slate-800 tracking-tight mt-2">
                      Đang tính điểm bài thi...
                    </h3>
                  </div>
                </div>

                {/* Status Message */}
                <div className="h-8 flex items-center justify-center">
                  <p className="text-[13px] font-semibold text-slate-600 leading-relaxed">
                    {scanStatusText}
                  </p>
                </div>

                {/* Clean Progress Bar */}
                <div className="w-full space-y-1.5">
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200/80 p-0.5">
                    <div 
                      className="h-full bg-indigo-600 rounded-full transition-all duration-100"
                      style={{ width: `${scanProgress}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] font-mono text-slate-400 font-medium">
                    <span>Hệ thống chấm điểm</span>
                    <span>3s</span>
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* ── 3. MINIMALIST CLEAN RESULT SUMMARY MODAL ── */}
          {showResultModal && (
            <div className="fixed inset-0 z-[1000] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn select-none">
              <div className="bg-white border border-slate-200 shadow-xl rounded-2xl p-6 sm:p-8 max-w-md w-full text-center space-y-6 animate-scaleIn text-slate-800">
                
                {/* Header Title */}
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-[14px] font-bold uppercase tracking-wider text-slate-500">
                    KẾT QUẢ BÀI THI
                  </h3>
                </div>

                {/* Score Section */}
                <div className="space-y-1">
                  <div className="text-[44px] font-bold font-mono text-slate-900 leading-none">
                    {examResult?.score || 0}%
                  </div>
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                    ĐIỂM TỔNG THỂ
                  </span>
                </div>



                {/* Frameless Stat Items (3 Columns) */}
                <div className="grid grid-cols-3 divide-x divide-slate-100 py-1">
                  <div className="flex flex-col items-center space-y-1 px-1">
                    <CheckCircle2 className="w-4 h-4 text-slate-700" />
                    <span className="text-[18px] font-bold font-mono text-slate-900 leading-tight">
                      {beExamResult?.correctCount ?? examResult?.correct ?? 0}
                    </span>
                    <span className="text-[11px] font-medium text-slate-500">Câu đúng</span>
                  </div>

                  <div className="flex flex-col items-center space-y-1 px-1">
                    <XCircle className="w-4 h-4 text-slate-700" />
                    <span className="text-[18px] font-bold font-mono text-slate-900 leading-tight">
                      {Math.max(0, (beExamResult?.totalQuestions ?? examResult?.total ?? flatExamQuestions.length) - (beExamResult?.correctCount ?? examResult?.correct ?? 0))}
                    </span>
                    <span className="text-[11px] font-medium text-slate-500">Câu sai</span>
                  </div>

                  <div className="flex flex-col items-center space-y-1 px-1">
                    <FileText className="w-4 h-4 text-slate-700" />
                    <span className="text-[18px] font-bold font-mono text-slate-900 leading-tight">
                      {beExamResult?.earnedPoints ?? examResult?.correct ?? 0}/{beExamResult?.totalPoints ?? examResult?.total ?? flatExamQuestions.length}
                    </span>
                    <span className="text-[11px] font-medium text-slate-500">Số điểm</span>
                  </div>
                </div>

                {/* Clean Rating Message */}
                <div className="text-[13px] text-slate-700 font-medium bg-slate-50 border border-slate-200 rounded-xl p-3 text-center">
                  {(examResult?.score || 0) >= 80
                    ? "Xuất sắc! Bạn đã đạt mục tiêu điểm số."
                    : (examResult?.score || 0) >= 50
                      ? "Đạt yêu cầu. Hãy tiếp tục rèn luyện thêm."
                      : "Chưa đạt. Hãy ôn lại kiến thức và làm lại nhé."}
                </div>

                {/* Minimalist Action Button */}
                <button
                  onClick={() => setShowResultModal(false)}
                  className="w-full py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-[13.5px] transition cursor-pointer active:scale-95 flex items-center justify-center gap-2"
                >
                  <span>Xem chi tiết từng câu hỏi &amp; Lời giải</span>
                  <ChevronRight className="w-4 h-4" />
                </button>

              </div>
            </div>
          )}

        </div>
      )}
    </div>
  );
}
