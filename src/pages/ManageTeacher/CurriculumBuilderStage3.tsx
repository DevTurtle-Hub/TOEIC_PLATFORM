import { useState, useEffect } from 'react';
import { 
  GraduationCap, ArrowLeft, Folder, CheckCircle2, FolderOpen,
  Music, Image, Volume2, Play, FileSpreadsheet, X
} from 'lucide-react';
import { type CourseItem, type TopicItem } from '../Course/types';
import { lessonService } from '../../services/lesson.service';
import { useAppStore } from '@/store/useAppStore';

interface CurriculumBuilderStage3Props {
  courses: CourseItem[];
  updateGlobalCourses: (newCourses: CourseItem[]) => void;
  curriculumCourseId: number;
  activeContentTopic: {
    stageId: string;
    moduleId: string;
    topic: TopicItem;
    moduleType: string;
  } | null;
  setActiveContentTopic: (val: any) => void;
  setActiveTeacherView: (view: 'list' | 'create-form' | 'curriculum-builder' | 'curriculum-builder-stage3' | 'exam-builder') => void;
  onOpenExamBuilder?: (examId?: number | null, prefilledTitle?: string | null) => void;
}

export default function CurriculumBuilderStage3({
  courses,
  updateGlobalCourses,
  curriculumCourseId,
  activeContentTopic,
  setActiveContentTopic,
  setActiveTeacherView,
  onOpenExamBuilder
}: CurriculumBuilderStage3Props) {
  const { setActiveTab, setTeacherManagerView } = useAppStore();
  
  if (!activeContentTopic) return null;
  const builderCourse = courses.find(c => c.id === curriculumCourseId)!;

  // Track the currently selected Stage, Module, and Topic
  const [selectedStageId, setSelectedStageId] = useState<string>(activeContentTopic.stageId);
  const [selectedModuleId, setSelectedModuleId] = useState<string>(activeContentTopic.moduleId);
  const [selectedTopicId, setSelectedTopicId] = useState<string>(activeContentTopic.topic.id);

  // Derive the active nodes
  const currentStage = builderCourse.stages.find(s => s.id === selectedStageId);
  const currentModule = currentStage?.modules.find(m => m.id === selectedModuleId);
  const currentTopic = currentModule?.topics?.find(t => t.id === selectedTopicId) || activeContentTopic.topic;
  const currentModuleType = currentTopic?.topicType || currentTopic?.contentType || activeContentTopic.topic?.topicType || activeContentTopic.topic?.contentType || activeContentTopic.moduleType || 'VOCABULARY';

  // Vocabulary States
  const [vocabItems, setVocabItems] = useState<any[]>([]);
  const [vocabImporting, setVocabImporting] = useState(false);
  const [showVocabImportModal, setShowVocabImportModal] = useState(false);
  const [tempVocabItems, setTempVocabItems] = useState<any[]>([]);
  const [vocabDraftId, setVocabDraftId] = useState<string | null>(null);

  // Question Draft States
  const [questionImporting, setQuestionImporting] = useState(false);
  const [showQuestionImportModal, setShowQuestionImportModal] = useState(false);
  const [tempReadingQuestions, setTempReadingQuestions] = useState<any[]>([]);
  const [questionDraftId, setQuestionDraftId] = useState<string | null>(null);

  // Grammar States
  const [grammarDocTitle, setGrammarDocTitle] = useState('');
  const [grammarDocName, setGrammarDocName] = useState('');
  const [grammarDocUrl, setGrammarDocUrl] = useState('');
  const [grammarUploadedFile, setGrammarUploadedFile] = useState<string | null>(null);

  // Reading States
  const [readingTitle, setReadingTitle] = useState('');
  const [readingPassage, setReadingPassage] = useState('');
  const [readingImageUrl, setReadingImageUrl] = useState('');
  const [readingQuestions, setReadingQuestions] = useState<any[]>([]);
  const [readingUploadedImage, setReadingUploadedImage] = useState<string | null>(null);

  // Listening States
  const [listeningTitle, setListeningTitle] = useState('');
  const [listeningQuestions, setListeningQuestions] = useState<any[]>([]);
  const [uploadingTargetQId, setUploadingTargetQId] = useState<string | null>(null);

  // Popup modals
  const [showPreviewPopup, setShowPreviewPopup] = useState(false);
  const [showAdminApprovalPopup, setShowAdminApprovalPopup] = useState(false);
  const [showCreateExamPromptModal, setShowCreateExamPromptModal] = useState(false);

  const ctLabels: Record<string, string> = { 
    VOCABULARY: 'Từ vựng', GRAMMAR: 'Ngữ pháp', READING: 'Bài đọc', LISTENING: 'Bài nghe', MIXED: 'Tổng hợp' 
  };

  const ctBadge: Record<string, string> = {
    VOCABULARY: 'bg-emerald-50 border-emerald-200 text-emerald-700',
    GRAMMAR: 'bg-violet-50 border-violet-200 text-violet-700',
    READING: 'bg-blue-50 border-blue-200 text-blue-700',
    LISTENING: 'bg-amber-50 border-amber-200 text-amber-700',
    MIXED: 'bg-rose-50 border-rose-200 text-rose-700',
  };
  const ctColor: Record<string, string> = {
    VOCABULARY: '#10B981', GRAMMAR: '#8B5CF6', READING: '#3B82F6', LISTENING: '#F59E0B', MIXED: '#EF4444'
  };

  // Load existing data whenever the selected topic changes
  useEffect(() => {
    const existingData = currentTopic.data || [];
    if (currentModuleType === 'VOCABULARY') {
      setVocabItems(existingData.map((x: any, idx: number) => ({ id: x.id || idx, ...x })));
    } else if (currentModuleType === 'GRAMMAR') {
      const docItem = existingData.find((x: any) => x.itemType === 'GRAMMAR_DOCUMENT') || {};
      setGrammarDocTitle(docItem.title || '');
      setGrammarDocName(docItem.documentName || '');
      setGrammarDocUrl(docItem.documentUrl || '');
      setGrammarUploadedFile(docItem.documentName || null);
    } else if (currentModuleType === 'READING' || currentModuleType === 'MIXED') {
      const readingItem = existingData.find((x: any) => x.itemType === 'READING_PASSAGE' || x.itemType === 'READING_IMAGE') || {};
      setReadingTitle(readingItem.title || currentTopic.title);
      setReadingPassage(readingItem.passageText || '');
      setReadingImageUrl(readingItem.imageUrl || '');
      setReadingQuestions((readingItem.questions || []).map((q: any, idx: number) => ({ id: q.id || `q-${idx}`, ...q })));
      if (readingItem.itemType === 'READING_IMAGE') {
        setReadingUploadedImage(readingItem.imageUrl || '');
      } else {
        setReadingUploadedImage(null);
      }
    } else if (currentModuleType === 'LISTENING') {
      const listeningItem = existingData.find((x: any) => x.itemType === 'LISTENING_AUDIO') || {};
      const legacyQuestions = listeningItem.questions || [];
      const directQuestions = existingData.filter((x: any) => x.itemType === 'LISTENING_QUESTION');
      const questionsToLoad = directQuestions.length > 0 ? directQuestions : legacyQuestions;

      setListeningTitle(listeningItem.title || currentTopic.title);
      setListeningQuestions(questionsToLoad.map((q: any, idx: number) => ({
        id: q.id || `q-${idx}`,
        question: q.question || '',
        options: q.options || ['', '', '', ''],
        correctOption: q.correctOption || 'A',
        explanation: q.explanation || '',
        audioUrl: q.audioUrl || '',
        uploadedAudioName: q.audioUrl ? q.audioUrl.substring(q.audioUrl.lastIndexOf('/') + 1) : '',
        imageUrl: q.imageUrl || '',
        uploadedImageName: q.imageUrl ? q.imageUrl.substring(q.imageUrl.lastIndexOf('/') + 1) : ''
      })));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTopicId, currentModuleType]);

  // Check for auto-recovery of question drafts on load/refresh or topic change
  useEffect(() => {
    if (!selectedModuleId || !selectedTopicId) return;
    if (currentModuleType !== 'READING' && currentModuleType !== 'MIXED') return;

    const savedDraftId = localStorage.getItem(`question_draft_id_${selectedModuleId}_${selectedTopicId}`);
    if (savedDraftId) {
      setQuestionImporting(true);
      lessonService.getQuestionDraft(selectedModuleId, savedDraftId)
        .then((draft) => {
          if (draft && draft.status === 'DRAFT') {
            setQuestionDraftId(draft.draftId);
            const rawQuestions = (draft.data && draft.data[0]?.questions) ? draft.data[0].questions : (draft.data || []);
            const mappedQuestions = rawQuestions.map((q: any, idx: number) => {
              let options = q.options;
              if (!Array.isArray(options)) {
                const optA = q.optionA ?? q.optiona ?? q.optA ?? q.opt_a ?? q.a ?? '';
                const optB = q.optionB ?? q.optionb ?? q.optB ?? q.opt_b ?? q.b ?? '';
                const optC = q.optionC ?? q.optionc ?? q.optC ?? q.opt_c ?? q.c ?? '';
                const optD = q.optionD ?? q.optiond ?? q.optD ?? q.opt_d ?? q.d ?? '';
                options = [optA, optB, optC, optD];
              }
              const questionText = q.question ?? q.questionText ?? q.content ?? q.question_text ?? '';
              return { id: q.id || `temp-${idx}`, ...q, question: questionText, options };
            });
            setTempReadingQuestions(mappedQuestions);
            setShowQuestionImportModal(true);
          } else {
            localStorage.removeItem(`question_draft_id_${selectedModuleId}_${selectedTopicId}`);
          }
        })
        .catch(() => {
          localStorage.removeItem(`question_draft_id_${selectedModuleId}_${selectedTopicId}`);
        })
        .finally(() => {
          setQuestionImporting(false);
        });
    }
  }, [selectedTopicId, selectedModuleId, currentModuleType]);

  const handleSaveContentData = async (andGoBack = false) => {
    let updatedData: any[] = [];
    let updatedMetadata: any = {};

    if (currentModuleType === 'VOCABULARY') {
      updatedData = vocabItems.map((v) => ({
        word: v.word || '',
        meaning: v.meaning || '',
        phonetic: v.phonetic || '',
        example: v.example || '',
        exampleMeaning: v.exampleMeaning || '',
        note: v.note || ''
      }));
    } else if (currentModuleType === 'GRAMMAR') {
      updatedMetadata = { activeTab: 'docs' };
      updatedData = [{ 
        itemType: 'GRAMMAR_DOCUMENT', 
        title: grammarDocTitle || currentTopic.title, 
        documentUrl: grammarDocUrl || '', 
        documentName: grammarUploadedFile || grammarDocName || 'document.pdf'
      }];
    } else if (currentModuleType === 'READING' || currentModuleType === 'MIXED') {
      updatedData = [{ 
        itemType: 'READING_PASSAGE', 
        passageText: readingPassage, 
        imageUrl: readingUploadedImage || readingImageUrl || '', 
        questions: readingQuestions.map((q) => ({ 
          question: q.question, 
          options: q.options, 
          correctOption: q.correctOption, 
          explanation: q.explanation 
        }))
      }];
    } else if (currentModuleType === 'LISTENING') {
      updatedData = listeningQuestions.map((q, idx) => ({
        itemType: 'LISTENING_QUESTION',
        title: q.title || `Question ${idx + 1}`,
        audioUrl: q.audioUrl || '',
        imageUrl: q.imageUrl || '',
        question: q.question || '',
        options: q.options || [],
        correctOption: q.correctOption || 'A',
        explanation: q.explanation || ''
      }));
    }

    try {
      const savedTopic = await lessonService.saveTopic(selectedModuleId, {
        id: selectedTopicId,
        title: currentTopic.title,
        topicType: currentModuleType as any,
        contentType: currentModuleType as any,
        data: updatedData,
        metadata: updatedMetadata
      });

      const updated = courses.map(c => {
        if (c.id === curriculumCourseId) {
          return {
            ...c,
            stages: c.stages.map(s => s.id === selectedStageId ? {
              ...s,
              modules: s.modules.map(m => m.id === selectedModuleId ? {
                ...m,
                topics: (m.topics || []).map(t => t.id === selectedTopicId ? savedTopic : t)
              } : m)
            } : s)
          };
        }
        return c;
      });

      updateGlobalCourses(updated);
      alert('Đã lưu học liệu thành công!');
      if (andGoBack) {
        setShowCreateExamPromptModal(true);
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.error || err.message;
      alert('Lưu học liệu thất bại: ' + msg);
    }
  };

  return (
    <div className="w-full text-left">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start animate-fadeIn">

      {/* ═══ LEFT SIDEBAR: COMPLETE TREE VIEW (ALL MODULES & TOPICS) ═══ */}
      <div className="lg:col-span-3 bg-white border border-[#E5E7EB] rounded-xl shadow-sm text-left overflow-hidden">
        {/* Header */}
        <div className="px-3.5 py-3 border-b border-[#E5E7EB] bg-slate-50 flex items-center justify-between">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-widest text-[#6D4AFF]">Giai đoạn 3</p>
            <h4 className="text-[12px] font-black text-[#111827] mt-0.5">Mục lục giáo trình</h4>
          </div>
          <button
            onClick={() => { setActiveContentTopic(null); setActiveTeacherView('curriculum-builder'); }}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-[#9CA3AF] hover:text-[#6D4AFF] hover:bg-[#6D4AFF]/8 cursor-pointer transition"
            title="Quay lại"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Tree List */}
        <div className="max-h-[75vh] overflow-y-auto divide-y divide-[#F3F4F6]">
          {builderCourse.stages.map((stage, sIdx) => (
            <div key={stage.id} className="p-2 space-y-1 bg-slate-50/40">
              {/* Stage/Chapter Header */}
              <div className="flex items-center gap-1.5 px-1.5 py-1 text-[10.5px] font-extrabold text-[#6D4AFF] uppercase tracking-wider">
                <Folder className="w-3 h-3 text-[#6D4AFF]/70" />
                <span>CH.{sIdx + 1}: {stage.title}</span>
              </div>

              {/* Modules list */}
              <div className="space-y-1 pl-2.5">
                {stage.modules.length === 0 ? (
                  <p className="text-[9.5px] text-[#9CA3AF] italic px-1.5 py-0.5">Chưa có bài học</p>
                ) : stage.modules.map((mod, mIdx) => {
                  const accent = ctColor[mod.contentType] || '#10B981';
                  return (
                    <div key={mod.id} className="space-y-0.5">
                      {/* Module Title */}
                      <div className="flex items-center justify-between px-1.5 py-0.5">
                        <span className="text-[10.5px] font-black text-[#374151] truncate max-w-[140px]">{mIdx + 1}. {mod.title}</span>
                        <span className="text-[8.5px] font-bold px-1.5 py-0.2 rounded border uppercase scale-90" style={{ borderColor: accent + '44', color: accent, background: accent + '08' }}>
                          {ctLabels[mod.contentType]}
                        </span>
                      </div>

                      {/* Topics inside this module */}
                      <div className="space-y-0.5 pl-2 border-l border-slate-200">
                        {(!mod.topics || mod.topics.length === 0) ? (
                          <p className="text-[9px] text-[#9CA3AF] italic px-1.5 py-0.5">Chưa có chủ đề</p>
                        ) : mod.topics.map((tp, tpIdx) => {
                          const isActive = tp.id === selectedTopicId && mod.id === selectedModuleId;
                          const hasDone = (tp.data?.length || 0) > 0;
                          return (
                            <button
                              key={tp.id}
                              onClick={() => {
                                setSelectedStageId(stage.id);
                                setSelectedModuleId(mod.id);
                                setSelectedTopicId(tp.id);
                              }}
                              className={`w-full text-left px-2 py-1 rounded flex items-center gap-1.5 transition cursor-pointer ${
                                isActive ? 'bg-[#6D4AFF]/10 text-[#6D4AFF] font-bold' : 'hover:bg-slate-100/80 text-[#4B5563]'
                              }`}
                            >
                              <div className={`w-4.5 h-4.5 rounded flex items-center justify-center shrink-0 text-[8.5px] font-bold ${
                                isActive ? 'bg-[#6D4AFF] text-white' : 'bg-slate-200 text-[#6B7280]'
                              }`}>{tpIdx + 1}</div>
                              <span className="text-[11px] truncate flex-grow">{tp.title}</span>
                              {hasDone && <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ═══ CENTER: CONTENT FORM FOR THE SELECTED TOPIC ═══ */}
      <div className="lg:col-span-9 bg-white border border-[#E5E7EB] rounded-xl p-4 space-y-4 shadow-sm relative text-[#4B5563]">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E5E7EB]">
          <div>
            <span className="text-[9.5px] font-bold uppercase text-[#6D4AFF] tracking-wider">Đang soạn học liệu &bull; Giai đoạn 3</span>
            <h4 className="text-[14.5px] font-black text-[#111827] mt-0.5">Chủ đề: {currentTopic.title}</h4>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="text-[10px] font-bold text-slate-500">Loại bài học:</span>
              <span className={`text-[9.5px] font-extrabold uppercase px-1.5 py-0.5 rounded border ${ctBadge[currentModuleType]}`}>
                {ctLabels[currentModuleType]}
              </span>
            </div>
          </div>
          <div className="flex gap-2">
            <button 
              type="button" 
              onClick={() => setShowPreviewPopup(true)}
              className="bg-white border border-[#E5E7EB] text-[#4B5563] hover:text-[#111827] text-[12px] font-bold px-3 py-1.5 rounded-lg transition cursor-pointer shadow-sm active:scale-95"
            >
              Xem trước
            </button>
          </div>
        </div>

        {/* 1. VOCABULARY FORM */}
        {currentModuleType === 'VOCABULARY' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider">Danh sách từ vựng ({vocabItems.length})</span>
              <div className="flex items-center gap-2">
                <input 
                  type="file"
                  id="vocabFilePicker"
                  accept=".xlsx,.xls,.csv"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setVocabImporting(true);
                      try {
                        const res = await lessonService.createVocabDraft(selectedModuleId, file, currentTopic.title);
                        console.log("=== API createVocabDraft Response ===", res);
                        setVocabDraftId(res.draftId);
                        setTempVocabItems(res.data.map((x, idx) => ({ id: x.id || `temp-${idx}`, ...x })));
                        setShowVocabImportModal(true);
                      } catch (err: any) {
                        const msg = err.response?.data?.message || err.response?.data?.error || err.message;
                        alert('Tải tệp Excel/CSV lên thất bại: ' + msg);
                      } finally {
                        setVocabImporting(false);
                      }
                    }
                  }}
                />
                <button 
                  onClick={() => document.getElementById('vocabFilePicker')?.click()}
                  disabled={vocabImporting}
                  className="bg-slate-50 hover:bg-slate-100 border border-[#E5E7EB] text-[#4B5563] text-[11.5px] font-bold px-2.5 py-1.5 rounded-lg transition cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-[#10B981]" />
                  {vocabImporting ? 'Đang gửi...' : 'Import Excel/CSV'}
                </button>
                <button 
                  onClick={() => setVocabItems([...vocabItems, { id: `v-${Date.now()}`, word: '', phonetic: '', meaning: '', example: '', exampleMeaning: '', note: 'Noun' }])}
                  className="bg-[#6D4AFF]/10 border border-[#6D4AFF]/20 text-[#6D4AFF] hover:bg-[#6D4AFF]/15 text-[11.5px] font-bold px-2.5 py-1.5 rounded-lg transition cursor-pointer"
                >
                  + Thêm từ vựng
                </button>
              </div>
            </div>

            {vocabItems.length === 0 ? (
              <div className="border border-dashed border-[#E5E7EB] rounded-lg p-6 text-center text-[12px] text-[#6B7280]">Chưa có từ vựng nào. Hãy nhấn "+ Thêm từ vựng".</div>
            ) : (
              <div className="space-y-2.5 max-h-[50vh] overflow-y-auto pr-1">
                {vocabItems.map((item) => (
                  <div key={item.id} className="bg-slate-50 border border-[#E5E7EB] rounded-lg p-3 relative space-y-2">
                    <button 
                      onClick={() => setVocabItems(vocabItems.filter(v => v.id !== item.id))}
                      className="absolute top-2.5 right-3 text-rose-500 hover:text-rose-700 text-[11px] font-semibold transition cursor-pointer"
                    >
                      Xóa từ
                    </button>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                      <div>
                        <label className="text-[10px] font-bold text-[#6B7280] uppercase">Từ vựng *</label>
                        <input 
                          type="text" 
                          value={item.word || ''} 
                          onChange={e => setVocabItems(vocabItems.map(v => v.id === item.id ? { ...v, word: e.target.value } : v))}
                          placeholder="VD: Business" 
                          className="w-full mt-0.5 bg-white border border-[#E5E7EB] rounded-lg px-2.5 py-1.5 text-[12px] text-[#111827] focus:border-[#6D4AFF] outline-none" 
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-[#6B7280] uppercase">Phiên âm</label>
                        <input 
                          type="text" 
                          value={item.phonetic || ''} 
                          onChange={e => setVocabItems(vocabItems.map(v => v.id === item.id ? { ...v, phonetic: e.target.value } : v))}
                          placeholder="VD: /ˈbɪznəs/" 
                          className="w-full mt-0.5 bg-white border border-[#E5E7EB] rounded-lg px-2.5 py-1.5 text-[12px] text-[#111827] focus:border-[#6D4AFF] outline-none" 
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-[#6B7280] uppercase">Nghĩa tiếng Việt *</label>
                        <input 
                          type="text" 
                          value={item.meaning || ''} 
                          onChange={e => setVocabItems(vocabItems.map(v => v.id === item.id ? { ...v, meaning: e.target.value } : v))}
                          placeholder="VD: Kinh doanh" 
                          className="w-full mt-0.5 bg-white border border-[#E5E7EB] rounded-lg px-2.5 py-1.5 text-[12px] text-[#111827] focus:border-[#6D4AFF] outline-none" 
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      <div>
                        <label className="text-[10px] font-bold text-[#6B7280] uppercase">Câu ví dụ</label>
                        <input 
                          type="text" 
                          value={item.example || ''} 
                          onChange={e => setVocabItems(vocabItems.map(v => v.id === item.id ? { ...v, example: e.target.value } : v))}
                          placeholder="VD: He opened a new business." 
                          className="w-full mt-0.5 bg-white border border-[#E5E7EB] rounded-lg px-2.5 py-1.5 text-[12px] text-[#111827] focus:border-[#6D4AFF] outline-none" 
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-[#6B7280] uppercase">Dịch câu ví dụ</label>
                        <input 
                          type="text" 
                          value={item.exampleMeaning || ''} 
                          onChange={e => setVocabItems(vocabItems.map(v => v.id === item.id ? { ...v, exampleMeaning: e.target.value } : v))}
                          placeholder="VD: Anh ấy đã mở một công ty mới." 
                          className="w-full mt-0.5 bg-white border border-[#E5E7EB] rounded-lg px-2.5 py-1.5 text-[12px] text-[#111827] focus:border-[#6D4AFF] outline-none" 
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 2. GRAMMAR FORM */}
        {currentModuleType === 'GRAMMAR' && (
          <div className="space-y-3">
            <div className="text-left mb-2">
              <span className="text-[11px] font-bold text-[#6D4AFF] uppercase tracking-wider block">Tài liệu ngữ pháp đính kèm</span>
              <p className="text-[10px] text-slate-500 mt-0.5">Tải lên bài lý thuyết ngữ pháp định dạng PDF/DOCX cho học viên tải về học tập.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
              <div className="md:col-span-5 text-left">
                <label className="text-[10.5px] font-bold text-[#6B7280] uppercase block mb-1">Tải lên từ PC</label>
                <input 
                  type="file"
                  id="grammarFilePicker"
                  accept=".pdf,.doc,.docx"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      try {
                        const title = grammarDocTitle || currentTopic.title;
                        const savedTopic = await lessonService.uploadGrammarDocument(
                          selectedModuleId,
                          file,
                          title,
                          selectedTopicId
                        );
                        
                        const docItem = savedTopic.data.find((x: any) => x.itemType === 'GRAMMAR_DOCUMENT') || {};
                        setGrammarDocTitle(docItem.title || '');
                        setGrammarDocName(docItem.documentName || '');
                        setGrammarDocUrl(docItem.documentUrl || '');
                        setGrammarUploadedFile(docItem.documentName || null);

                        const updated = courses.map(c => {
                          if (c.id === curriculumCourseId) {
                            return {
                              ...c,
                              stages: c.stages.map(s => s.id === selectedStageId ? {
                                ...s,
                                modules: s.modules.map(m => m.id === selectedModuleId ? {
                                  ...m,
                                  topics: (m.topics || []).map(t => t.id === selectedTopicId ? savedTopic : t)
                                } : m)
                              } : s)
                            };
                          }
                          return c;
                        });

                        updateGlobalCourses(updated);
                        alert("Đã upload tài liệu ngữ pháp lên hệ thống thành công!");
                      } catch (err) {
                        alert("Tải tài liệu lên thất bại: " + (err as Error).message);
                      }
                    }
                  }}
                />
                <div 
                  onClick={() => document.getElementById('grammarFilePicker')?.click()}
                  className="border-2 border-dashed border-[#E5E7EB] hover:border-[#6D4AFF] rounded-lg p-4 text-center cursor-pointer transition bg-slate-50 hover:bg-[#6D4AFF]/5 flex flex-col items-center justify-center gap-2 min-h-[140px]"
                >
                  <div className="w-10 h-10 rounded-full bg-slate-100 border border-[#E5E7EB] flex items-center justify-center text-[#6B7280] hover:text-[#6D4AFF] transition">
                    <FolderOpen className="w-5 h-5" />
                  </div>
                  {grammarUploadedFile ? (
                    <div className="space-y-0.5">
                       <p className="text-[11.5px] font-bold text-[#10B981] truncate max-w-[150px]">{grammarUploadedFile}</p>
                       <span className="text-[9.5px] text-[#10B981] font-medium block">✓ Đã import</span>
                    </div>
                  ) : (
                    <div className="space-y-0.5">
                      <p className="text-[11px] font-semibold text-[#4B5563]">Kéo thả hoặc Click</p>
                      <span className="text-[9px] text-[#9CA3AF] block font-medium">Hỗ trợ PDF, DOCX</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="md:col-span-7 space-y-2.5 text-left">
                <div>
                  <label className="text-[10px] font-bold text-[#6B7280] uppercase">Tiêu đề tài liệu</label>
                  <input 
                    type="text" 
                    value={grammarDocTitle} 
                    onChange={e => setGrammarDocTitle(e.target.value)} 
                    placeholder="VD: Tóm tắt câu bị động" 
                    className="w-full mt-0.5 bg-white border border-[#E5E7EB] rounded-lg px-3 py-1.5 text-[12px] text-[#111827] focus:border-[#6D4AFF] outline-none" 
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-[#6B7280] uppercase">Tên file</label>
                  <input 
                    type="text" 
                    value={grammarUploadedFile || grammarDocName || ''} 
                    onChange={e => {
                      setGrammarDocName(e.target.value);
                      setGrammarUploadedFile(e.target.value);
                    }} 
                    placeholder="VD: passive_voice_summary.pdf" 
                    className="w-full mt-0.5 bg-white border border-[#E5E7EB] rounded-lg px-3 py-1.5 text-[12px] text-[#111827] focus:border-[#6D4AFF] outline-none" 
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-[#6B7280] uppercase">URL tài liệu</label>
                  <input 
                    type="text" 
                    value={grammarDocUrl} 
                    onChange={e => setGrammarDocUrl(e.target.value)} 
                    placeholder="VD: https://cdn.example.com/passive_voice.pdf" 
                    className="w-full mt-0.5 bg-white border border-[#E5E7EB] rounded-lg px-3 py-1.5 text-[12px] text-[#111827] focus:border-[#6D4AFF] outline-none" 
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 3. READING & MIXED FORM */}
        {(currentModuleType === 'READING' || currentModuleType === 'MIXED') && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="md:col-span-2">
                <label className="text-[10px] font-bold text-[#6B7280] uppercase">Tiêu đề bài đọc</label>
                <input 
                  type="text" 
                  value={readingTitle} 
                  onChange={e => setReadingTitle(e.target.value)} 
                  placeholder="VD: Reading Practice Test 1" 
                  className="w-full mt-0.5 bg-white border border-[#E5E7EB] rounded-lg px-3 py-1.5 text-[12.5px] text-[#111827] focus:border-[#6D4AFF] outline-none" 
                />
              </div>

              {/* Column 1: Passage Text */}
              <div className="md:col-span-1">
                <label className="text-[10px] font-bold text-[#6B7280] uppercase">Đoạn văn bài đọc (Passage Text)</label>
                <textarea 
                  value={readingPassage} 
                  onChange={e => setReadingPassage(e.target.value)} 
                  placeholder="Nhập nội dung đoạn văn bài đọc..." 
                  rows={5} 
                  className="w-full mt-0.5 bg-white border border-[#E5E7EB] rounded-lg p-2.5 text-[12.5px] text-[#111827] focus:border-[#6D4AFF] outline-none resize-none h-[110px]" 
                />
              </div>

              {/* Column 2: Upload Passage Image */}
              <div className="md:col-span-1 flex flex-col justify-end">
                <label className="text-[10px] font-bold text-[#6B7280] uppercase block mb-1">Ảnh đoạn văn đọc hiểu (Tùy chọn)</label>
                <input 
                  type="file"
                  id="readingImageFilePicker"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      try {
                        const res = await lessonService.uploadImage(file);
                        setReadingUploadedImage(res.secureUrl);
                        setReadingImageUrl(res.secureUrl);
                      } catch (err) {
                        alert("Tải ảnh bài đọc thất bại: " + (err as Error).message);
                      }
                    }
                  }}
                />
                <div 
                  onClick={() => document.getElementById('readingImageFilePicker')?.click()}
                  className="border border-dashed border-[#E5E7EB] hover:border-[#6D4AFF] rounded-lg p-3 text-center cursor-pointer transition bg-slate-50 hover:bg-[#6D4AFF]/5 flex flex-col items-center justify-center gap-1.5 h-[110px]"
                >
                  <Image className="w-5 h-5 text-[#6B7280]" />
                  {readingUploadedImage ? (
                    <div className="space-y-0.5">
                      <p className="text-[10px] font-bold text-[#10B981]">✓ Đã upload ảnh</p>
                      <img src={readingUploadedImage} alt="Preview" className="h-8 mx-auto rounded border border-[#E5E7EB] object-cover mt-0.5" />
                    </div>
                  ) : (
                    <p className="text-[10px] font-semibold text-[#4B5563] px-2">Click để chọn và upload ảnh bài đọc</p>
                  )}
                </div>
              </div>
            </div>

            {/* Question builder section */}
            <div className="space-y-3 pt-3 border-t border-[#E5E7EB]">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider">Danh sách câu hỏi ({readingQuestions.length})</span>
                <div className="flex items-center gap-2">
                  <input 
                    type="file"
                    id="readingFilePicker"
                    accept=".xlsx,.xls,.csv"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setQuestionImporting(true);
                        try {
                          const title = readingTitle || currentTopic.title;
                          const res = await lessonService.createQuestionDraft(
                            selectedModuleId,
                            file,
                            title,
                            readingPassage || undefined,
                            readingUploadedImage || readingImageUrl || undefined
                          );
                          setQuestionDraftId(res.draftId);
                          localStorage.setItem(`question_draft_id_${selectedModuleId}_${selectedTopicId}`, res.draftId);
                          const rawQuestions = (res.data && res.data[0]?.questions) ? res.data[0].questions : (res.data || []);
                          const mappedQuestions = rawQuestions.map((q: any, idx: number) => {
                            let options = q.options;
                            if (!Array.isArray(options)) {
                              const optA = q.optionA ?? q.optiona ?? q.optA ?? q.opt_a ?? q.a ?? '';
                              const optB = q.optionB ?? q.optionb ?? q.optB ?? q.opt_b ?? q.b ?? '';
                              const optC = q.optionC ?? q.optionc ?? q.optC ?? q.opt_c ?? q.c ?? '';
                              const optD = q.optionD ?? q.optiond ?? q.optD ?? q.opt_d ?? q.d ?? '';
                              options = [optA, optB, optC, optD];
                            }
                            const questionText = q.question ?? q.questionText ?? q.content ?? q.question_text ?? '';
                            return { id: q.id || `temp-${idx}`, ...q, question: questionText, options };
                          });
                          setTempReadingQuestions(mappedQuestions);
                          setShowQuestionImportModal(true);
                        } catch (err: any) {
                          const msg = err.response?.data?.message || err.response?.data?.error || err.message;
                          alert('Tải câu hỏi lên thất bại: ' + msg);
                        } finally {
                          setQuestionImporting(false);
                        }
                      }
                    }}
                  />
                  <button 
                    type="button"
                    onClick={() => document.getElementById('readingFilePicker')?.click()}
                    disabled={questionImporting}
                    className="bg-slate-50 hover:bg-slate-100 border border-[#E5E7EB] text-[#4B5563] text-[11.5px] font-bold px-2.5 py-1.5 rounded-lg transition cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 text-[#10B981]" />
                    {questionImporting ? 'Đang gửi...' : 'Import câu hỏi'}
                  </button>
                  <button 
                    type="button"
                    onClick={() => setReadingQuestions([...readingQuestions, { id: `q-${Date.now()}`, question: '', options: ['', '', '', ''], correctOption: 'A', explanation: '' }])}
                    className="bg-[#6D4AFF]/10 border border-[#6D4AFF]/20 text-[#6D4AFF] hover:bg-[#6D4AFF]/15 text-[11.5px] font-bold px-2.5 py-1.5 rounded-lg transition cursor-pointer"
                  >
                    + Thêm câu hỏi
                  </button>
                </div>
              </div>

              {readingQuestions.length === 0 ? (
                <div className="border border-dashed border-[#E5E7EB] rounded-lg p-5 text-center text-[12.5px] text-[#6B7280]">Chưa có câu hỏi. Nhấn "+ Thêm câu hỏi".</div>
              ) : (
                <div className="space-y-3 max-h-[40vh] overflow-y-auto pr-1">
                  {readingQuestions.map((q, idx) => (
                    <div key={q.id} className="bg-slate-50 border border-[#E5E7EB] rounded-lg p-3 relative space-y-2">
                      <button 
                        onClick={() => setReadingQuestions(readingQuestions.filter(x => x.id !== q.id))}
                        className="absolute top-2.5 right-3 text-rose-500 hover:text-rose-700 text-[11px] font-semibold transition cursor-pointer"
                      >
                        Xóa câu hỏi
                      </button>
                      <div className="flex items-center gap-2">
                        <span className="text-[11.5px] font-extrabold text-[#6D4AFF] font-mono">Q{idx + 1}</span>
                        <input 
                          type="text" 
                          value={q.question || ''} 
                          onChange={e => setReadingQuestions(readingQuestions.map(x => x.id === q.id ? { ...x, question: e.target.value } : x))}
                          placeholder="VD: What is the main idea?" 
                          className="flex-1 bg-white border border-[#E5E7EB] rounded-lg px-2.5 py-1.5 text-[12px] text-[#111827] focus:border-[#6D4AFF] outline-none" 
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pl-5">
                        {['A', 'B', 'C', 'D'].map((opt, oIdx) => (
                          <div key={opt} className="flex items-center gap-1.5">
                            <span className="text-[11px] font-bold text-[#6B7280]">{opt}.</span>
                            <input 
                              type="text" 
                              value={q.options[oIdx] || ''} 
                              onChange={e => {
                                const newOpts = [...q.options];
                                newOpts[oIdx] = e.target.value;
                                setReadingQuestions(readingQuestions.map(x => x.id === q.id ? { ...x, options: newOpts } : x));
                              }}
                              placeholder={`Lựa chọn ${opt}`} 
                              className="flex-1 bg-white border border-[#E5E7EB] rounded-md px-2 py-1 text-[11.5px] text-[#111827] focus:border-[#6D4AFF] outline-none" 
                            />
                          </div>
                        ))}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 pl-5 items-center">
                        <div>
                          <label className="text-[9.5px] font-bold text-[#6B7280] uppercase">Đáp án đúng</label>
                          <select 
                            value={q.correctOption || 'A'} 
                            onChange={e => setReadingQuestions(readingQuestions.map(x => x.id === q.id ? { ...x, correctOption: e.target.value } : x))}
                            className="w-full mt-0.5 bg-white border border-[#E5E7EB] rounded-md px-2 py-1 text-[12px] text-[#111827] focus:border-[#6D4AFF] outline-none cursor-pointer"
                          >
                            <option value="A">Đáp án A</option>
                            <option value="B">Đáp án B</option>
                            <option value="C">Đáp án C</option>
                            <option value="D">Đáp án D</option>
                          </select>
                        </div>
                        <div className="md:col-span-2">
                          <label className="text-[9.5px] font-bold text-[#6B7280] uppercase">Giải thích</label>
                          <input 
                            type="text" 
                            value={q.explanation || ''} 
                            onChange={e => setReadingQuestions(readingQuestions.map(x => x.id === q.id ? { ...x, explanation: e.target.value } : x))}
                            placeholder="VD: Bởi vì..." 
                            className="w-full mt-0.5 bg-white border border-[#E5E7EB] rounded-md px-2.5 py-1 text-[11.5px] text-[#111827] focus:border-[#6D4AFF] outline-none" 
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 4. LISTENING FORM */}
        {currentModuleType === 'LISTENING' && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-3">
              <div className="text-left">
                <label className="text-[10px] font-bold text-[#6B7280] uppercase">Tiêu đề bài nghe</label>
                <input 
                  type="text" 
                  value={listeningTitle} 
                  onChange={e => setListeningTitle(e.target.value)} 
                  placeholder="VD: Listening Practice" 
                  className="w-full mt-0.5 bg-white border border-[#E5E7EB] rounded-lg px-3 py-1.5 text-[12.5px] text-[#111827] focus:border-[#6D4AFF] outline-none" 
                />
              </div>
            </div>

            {/* Question builder section */}
            <div className="space-y-3 pt-3 border-t border-[#E5E7EB]">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider">Danh sách câu hỏi ({listeningQuestions.length})</span>
                <button 
                  type="button" 
                  onClick={() => setListeningQuestions([...listeningQuestions, { id: `q-${Date.now()}`, question: '', options: ['', '', '', ''], correctOption: 'A', explanation: '', audioUrl: '', uploadedAudioName: '', imageUrl: '', uploadedImageName: '' }])}
                  className="bg-[#6D4AFF]/10 border border-[#6D4AFF]/20 text-[#6D4AFF] hover:bg-[#6D4AFF]/15 text-[11.5px] font-bold px-2.5 py-1.5 rounded-lg transition cursor-pointer"
                >
                  + Thêm câu hỏi
                </button>
              </div>

              {listeningQuestions.length === 0 ? (
                <div className="border border-dashed border-[#E5E7EB] rounded-lg p-5 text-center text-[12.5px] text-[#6B7280]">Chưa có câu hỏi. Nhấn "+ Thêm câu hỏi".</div>
              ) : (
                <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-1">
                  {listeningQuestions.map((q, idx) => (
                    <div key={q.id} className="bg-slate-50 border border-[#E5E7EB] rounded-lg p-4 relative space-y-3">
                      <button 
                        onClick={() => setListeningQuestions(listeningQuestions.filter(x => x.id !== q.id))}
                        className="absolute top-2.5 right-3 text-rose-500 hover:text-rose-700 text-[11px] font-semibold transition cursor-pointer"
                      >
                        Xóa câu hỏi
                      </button>
                      
                      <div className="flex items-center gap-2 pr-16">
                        <span className="text-[11.5px] font-extrabold text-[#6D4AFF] font-mono">Q{idx + 1}</span>
                        <input 
                          type="text" 
                          value={q.question || ''} 
                          onChange={e => setListeningQuestions(listeningQuestions.map(x => x.id === q.id ? { ...x, question: e.target.value } : x))}
                          placeholder="VD: Where is the conversation taking place?" 
                          className="flex-1 bg-white border border-[#E5E7EB] rounded-lg px-2.5 py-1.5 text-[12px] text-[#111827] focus:border-[#6D4AFF] outline-none" 
                        />
                      </div>

                      {/* Options Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pl-5">
                        {['A', 'B', 'C', 'D'].map((opt, oIdx) => (
                          <div key={opt} className="flex items-center gap-1.5">
                            <span className="text-[11px] font-bold text-[#6B7280]">{opt}.</span>
                            <input 
                              type="text" 
                              value={q.options[oIdx] || ''} 
                              onChange={e => {
                                const newOpts = [...q.options];
                                newOpts[oIdx] = e.target.value;
                                setListeningQuestions(listeningQuestions.map(x => x.id === q.id ? { ...x, options: newOpts } : x));
                              }}
                              placeholder={`Lựa chọn ${opt}`} 
                              className="flex-1 bg-white border border-[#E5E7EB] rounded-md px-2 py-1 text-[11.5px] text-[#111827] focus:border-[#6D4AFF] outline-none" 
                            />
                          </div>
                        ))}
                      </div>

                      {/* Core details: Correct Answer & Explanation */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 pl-5 items-center">
                        <div>
                          <label className="text-[9.5px] font-bold text-[#6B7280] uppercase font-mono">Đáp án đúng</label>
                          <select 
                            value={q.correctOption || 'A'} 
                            onChange={e => setListeningQuestions(listeningQuestions.map(x => x.id === q.id ? { ...x, correctOption: e.target.value } : x))}
                            className="w-full mt-0.5 bg-white border border-[#E5E7EB] rounded-md px-2 py-1 text-[12px] text-[#111827] focus:border-[#6D4AFF] outline-none cursor-pointer"
                          >
                            <option value="A">Đáp án A</option>
                            <option value="B">Đáp án B</option>
                            <option value="C">Đáp án C</option>
                            <option value="D">Đáp án D</option>
                          </select>
                        </div>
                        <div className="md:col-span-2">
                          <label className="text-[9.5px] font-bold text-[#6B7280] uppercase font-mono">Giải thích</label>
                          <input 
                            type="text" 
                            value={q.explanation || ''} 
                            onChange={e => setListeningQuestions(listeningQuestions.map(x => x.id === q.id ? { ...x, explanation: e.target.value } : x))}
                            placeholder="VD: Bởi vì..." 
                            className="w-full mt-0.5 bg-white border border-[#E5E7EB] rounded-md px-2.5 py-1 text-[11.5px] text-[#111827] focus:border-[#6D4AFF] outline-none" 
                          />
                        </div>
                      </div>

                      {/* Dynamic Upload Grid for this specific question */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pl-5 pt-3 border-t border-slate-200/50">
                        {/* Audio uploader */}
                        <div className="flex flex-col text-left">
                          <label className="text-[9.5px] font-bold text-[#6B7280] uppercase block mb-1 font-mono">File nghe riêng (.mp3)</label>
                          <div 
                            onClick={() => {
                              setUploadingTargetQId(q.id);
                              document.getElementById('listeningAudioFilePicker')?.click();
                            }}
                            className="w-full border border-dashed border-[#E5E7EB] hover:border-[#6D4AFF] rounded-lg p-2.5 text-center cursor-pointer transition bg-white hover:bg-[#6D4AFF]/5 flex items-center justify-center gap-1.5 min-h-[46px]"
                          >
                            <Music className="w-3.5 h-3.5 text-[#6B7280]" />
                            <span className="text-[10.5px] font-bold text-[#4B5563] truncate">
                              {q.uploadedAudioName || 'Chọn tệp âm thanh nghe từ máy tính (.mp3)'}
                            </span>
                          </div>
                        </div>

                        {/* Image uploader */}
                        <div className="flex flex-col text-left">
                          <label className="text-[9.5px] font-bold text-[#6B7280] uppercase block mb-1 font-mono">Ảnh riêng của câu</label>
                          <div 
                            onClick={() => {
                              setUploadingTargetQId(q.id);
                              document.getElementById('listeningImageFilePicker')?.click();
                            }}
                            className="w-full border border-dashed border-[#E5E7EB] hover:border-[#6D4AFF] rounded-lg p-2.5 text-center cursor-pointer transition bg-white hover:bg-[#6D4AFF]/5 flex items-center justify-center gap-1.5 min-h-[46px]"
                          >
                            <Image className="w-3.5 h-3.5 text-[#6B7280]" />
                            <span className="text-[10.5px] font-bold text-[#4B5563] truncate">
                              {q.uploadedImageName || 'Chọn tệp hình ảnh từ máy tính'}
                            </span>
                          </div>
                        </div>
                      </div>

                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Native Hidden File Inputs for Listening Questions */}
            <input 
              type="file"
              id="listeningAudioFilePicker"
              accept="audio/*,.mp3,.wav,.m4a"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (file && uploadingTargetQId) {
                  try {
                    const res = await lessonService.uploadAudio(file);
                    setListeningQuestions(prev => prev.map(x => x.id === uploadingTargetQId ? { 
                      ...x, 
                      audioUrl: res.secureUrl, 
                      uploadedAudioName: file.name 
                    } : x));
                  } catch (err) {
                    alert("Tải file nghe thất bại: " + (err as Error).message);
                  }
                }
              }}
            />
            <input 
              type="file"
              id="listeningImageFilePicker"
              accept="image/*"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (file && uploadingTargetQId) {
                  try {
                    const res = await lessonService.uploadImage(file);
                    setListeningQuestions(prev => prev.map(x => x.id === uploadingTargetQId ? { 
                      ...x, 
                      imageUrl: res.secureUrl, 
                      uploadedImageName: file.name 
                    } : x));
                  } catch (err) {
                    alert("Tải hình ảnh thất bại: " + (err as Error).message);
                  }
                }
              }}
            />
          </div>
        )}

        {/* Footer save/back buttons */}
        <div className="flex justify-end gap-3 pt-6 border-t border-[#E5E7EB] sticky bottom-0 bg-white pb-2 z-20">
          <button 
            type="button" 
            onClick={() => { setActiveContentTopic(null); setActiveTeacherView('curriculum-builder'); }}
            className="bg-white border border-[#E5E7EB] text-[#6B7280] hover:text-[#111827] text-[13px] font-semibold px-5 py-2.5 rounded-xl cursor-pointer transition active:scale-95"
          >
            Quay lại Giai đoạn 2
          </button>
          <button 
            type="button" 
            onClick={() => handleSaveContentData(false)}
            className="bg-white border border-[#6D4AFF] text-[#6D4AFF] hover:bg-[#6D4AFF]/5 text-[13px] font-semibold px-5 py-2.5 rounded-xl cursor-pointer transition active:scale-95"
          >
            Lưu nháp khóa học
          </button>
          <button 
            type="button" 
            onClick={() => handleSaveContentData(true)}
            className="bg-[#6D4AFF] hover:bg-[#5A3EE3] text-white text-[13px] font-semibold px-6 py-2.5 rounded-xl cursor-pointer shadow-sm transition active:scale-95"
          >
            Hoàn thành khóa học
          </button>
        </div>
      </div>
      </div>

      {/* 👁 HIGH FIDELITY LIVE STUDENT PREVIEW POPUP */}
      {showPreviewPopup && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto animate-fadeIn text-[#4B5563]">
          <div className="bg-white border border-[#E5E7EB] rounded-xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-left animate-slideUp">
            {/* Header */}
            <div className="px-6 py-4 border-b border-[#E5E7EB] flex items-center justify-between bg-slate-50 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#6D4AFF]/10 border border-[#6D4AFF]/20 flex items-center justify-center">
                  <GraduationCap className="w-4 h-4 text-[#6D4AFF]" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#6D4AFF] tracking-wider">Xem trước giao diện học viên (Live Player Preview)</span>
                  <h4 className="text-[14px] font-bold text-[#111827] mt-0.5">Topic: {currentTopic.title} &bull; Loại: {currentModuleType}</h4>
                </div>
              </div>
              <button 
                onClick={() => setShowPreviewPopup(false)}
                className="text-[12px] font-semibold text-[#6B7280] hover:text-[#111827] px-3 py-1.5 border border-[#E5E7EB] rounded-[10px] bg-white transition hover:bg-slate-50 cursor-pointer flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" />
                Đóng bản xem
              </button>
            </div>

            {/* Content Player Body */}
            <div className="p-6 overflow-y-auto flex-grow bg-slate-50/50 space-y-6">
              {/* 1. VOCABULARY VIEW */}
              {currentModuleType === 'VOCABULARY' && (
                <div className="space-y-4">
                  <p className="text-[11.5px] font-medium text-[#6B7280]">Học viên sẽ học từ vựng bằng thẻ thông minh (Flashcards):</p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {vocabItems.map((v, idx) => (
                      <div key={v.id || idx} className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-sm space-y-3 relative overflow-hidden group hover:border-[#6D4AFF] transition duration-200">
                        <div className="flex items-center justify-between">
                          <span className="text-[9.5px] font-bold uppercase px-2 py-0.5 rounded bg-slate-100 text-[#4B5563] tracking-wide">{v.note || 'Vocabulary'}</span>
                          <button 
                            onClick={() => {
                              if ('speechSynthesis' in window) {
                                const utterance = new SpeechSynthesisUtterance(v.word);
                                utterance.lang = 'en-US';
                                window.speechSynthesis.speak(utterance);
                              } else {
                                alert(`🔈 Phát âm: ${v.word}`);
                              }
                            }}
                            className="w-7 h-7 rounded-lg bg-[#6D4AFF]/10 hover:bg-[#6D4AFF]/15 text-[#6D4AFF] transition flex items-center justify-center cursor-pointer"
                            title="Nghe phát âm"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div>
                          <h4 className="text-[18px] font-extrabold text-[#111827]">{v.word || 'Word'}</h4>
                          <p className="text-[12px] text-[#6D4AFF] font-mono mt-0.5">{v.phonetic || '/phonetic/'}</p>
                        </div>
                        <div className="pt-2.5 border-t border-[#E5E7EB] space-y-1 text-left">
                          <p className="text-[13px] font-extrabold text-[#6D4AFF]">{v.meaning || 'Nghĩa của từ'}</p>
                          {v.example && (
                            <div className="mt-2 bg-slate-50 rounded-lg p-2.5 border border-[#E5E7EB]/50">
                              <p className="text-[11px] font-medium italic text-[#111827]">"{v.example}"</p>
                              <p className="text-[10px] text-[#6B7280] mt-0.5">{v.exampleMeaning}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                    {vocabItems.length === 0 && (
                      <p className="col-span-3 text-center py-8 text-[13px] text-[#6B7280] italic">Chưa có dữ liệu từ vựng để xem trước.</p>
                    )}
                  </div>
                </div>
              )}

              {/* 2. GRAMMAR VIEW */}
              {currentModuleType === 'GRAMMAR' && (
                <div className="bg-white border border-[#E5E7EB] rounded-xl p-6 shadow-sm space-y-4 max-w-2xl mx-auto">
                  <div className="text-center py-8 space-y-4">
                    <div className="w-16 h-16 rounded-lg bg-[#6D4AFF]/10 border border-[#6D4AFF]/20 text-[#6D4AFF] flex items-center justify-center mx-auto shadow-sm">
                      <FolderOpen className="w-8 h-8" />
                    </div>
                    <div>
                      <h4 className="text-[15px] font-bold text-[#111827]">{grammarDocTitle || 'Tài liệu lý thuyết ngữ pháp'}</h4>
                      <p className="text-[11px] text-[#6B7280] mt-1">Tên file: <span className="font-mono text-[#111827]">{grammarUploadedFile || grammarDocName || 'chưa tải lên'}</span></p>
                    </div>
                    <button 
                      onClick={() => alert(`📁 Đã giả lập tải file tài liệu ngữ pháp: "${grammarUploadedFile || grammarDocName || 'tai_lieu.pdf'}"`)}
                      className="inline-block bg-[#6D4AFF] hover:bg-[#5A3EE3] text-white text-[12.5px] font-bold px-5 py-2.5 rounded-xl shadow-sm transition active:scale-95 cursor-pointer"
                    >
                      Tải tài liệu học tập (.pdf)
                    </button>
                  </div>
                </div>
              )}

              {/* 3. READING VIEW */}
              {(currentModuleType === 'READING' || currentModuleType === 'MIXED') && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                  {/* Left: Reading Passage (col-span-6) */}
                  <div className="lg:col-span-6 bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-sm space-y-4 min-h-[300px]">
                    <h4 className="text-[14px] font-bold text-[#111827] border-b border-[#E5E7EB] pb-2">Đoạn văn đọc hiểu</h4>
                    <div className="space-y-4">
                      {readingUploadedImage && (
                        <div className="text-center">
                          <img src={readingUploadedImage} alt="Reading passage visual" className="w-full rounded-xl border border-[#E5E7EB] object-contain shadow-sm mx-auto" />
                        </div>
                      )}
                      {readingPassage && (
                        <p className="text-[13px] leading-relaxed text-[#4B5563] whitespace-pre-wrap text-left font-sans font-medium">
                          {readingPassage}
                        </p>
                      )}
                      {!readingUploadedImage && !readingPassage && (
                        <p className="text-[12.5px] text-[#6B7280] italic text-center py-8">Chưa nhập nội dung bài đọc.</p>
                      )}
                    </div>
                  </div>

                  {/* Right: Interactive questions (col-span-6) */}
                  <div className="lg:col-span-6 space-y-4">
                    <h4 className="text-[14px] font-bold text-[#111827] px-1">Luyện tập câu hỏi ({readingQuestions.length})</h4>
                    <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-1">
                      {readingQuestions.map((q, idx) => (
                        <div key={q.id || idx} className="bg-white border border-[#E5E7EB] rounded-xl p-4 shadow-sm space-y-3 text-left">
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-extrabold text-[#6D4AFF] bg-[#6D4AFF]/10 px-2 py-0.5 rounded-full font-mono">Q{idx + 1}</span>
                            <p className="text-[12.5px] font-bold text-[#111827]">{q.question || 'Câu hỏi chưa nhập?'}</p>
                          </div>
                          <div className="grid grid-cols-1 gap-2 pl-1.5">
                            {['A', 'B', 'C', 'D'].map((opt, oIdx) => (
                              <button 
                                key={opt}
                                onClick={() => alert(`Học viên đã chọn Đáp án ${opt} cho câu Q${idx + 1}. Đáp án đúng là: ${q.correctOption || 'A'}.\n\nGiải thích: ${q.explanation || 'Chưa có giải thích'}`)}
                                className="w-full text-left px-3.5 py-2.5 rounded-[12px] border border-[#E5E7EB] hover:border-[#6D4AFF] text-[12px] bg-slate-50 hover:bg-[#6D4AFF]/5 text-[#4B5563] hover:text-[#6D4AFF] font-medium transition cursor-pointer"
                              >
                                <span className="font-bold mr-1">{opt}.</span> {q.options[oIdx] || `Lựa chọn ${opt}`}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                      {readingQuestions.length === 0 && (
                        <p className="text-center py-6 text-[12px] text-[#6B7280] italic">Chưa có câu hỏi luyện tập.</p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* 4. LISTENING VIEW */}
              {currentModuleType === 'LISTENING' && (
                <div className="space-y-5 max-w-2xl mx-auto">
                  <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-sm space-y-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-orange-500/10 border border-orange-500/20 text-orange-500 flex items-center justify-center shrink-0">
                        <Volume2 className="w-5 h-5" />
                      </div>
                      <div className="text-left">
                        <h4 className="text-[13.5px] font-bold text-[#111827]">{listeningTitle || 'Bài nghe chưa đặt tiêu đề'}</h4>
                        <span className="text-[9.5px] text-[#6B7280] block font-mono">Dữ liệu âm thanh và hình ảnh được phân chia chi tiết theo từng câu hỏi học viên.</span>
                      </div>
                    </div>
                  </div>

                  {/* Questions with per-question audio/visuals */}
                  <div className="space-y-4 text-left">
                    <h4 className="text-[14px] font-bold text-[#111827] px-1">Luyện tập câu hỏi ({listeningQuestions.length})</h4>
                    {listeningQuestions.map((q, idx) => (
                      <div key={q.id || idx} className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-sm space-y-4">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-extrabold text-[#6D4AFF] bg-[#6D4AFF]/10 px-2 py-0.5 rounded-full font-mono">Q{idx + 1}</span>
                          <p className="text-[12.5px] font-bold text-[#111827]">{q.question || 'Câu hỏi nghe...'}</p>
                        </div>

                        {/* Image specific to this question */}
                        {q.imageUrl && (
                          <div className="my-2 text-center bg-slate-50 rounded-lg p-2 border border-slate-100 max-w-sm mx-auto">
                            <img src={q.imageUrl} alt={`Visual hint Q${idx + 1}`} className="max-h-40 mx-auto rounded-lg object-contain shadow-sm" />
                          </div>
                        )}

                        {/* Audio player specific to this question */}
                        {q.audioUrl && (
                          <div className="bg-slate-50 rounded-xl p-3 border border-[#E5E7EB] flex items-center gap-4 justify-between max-w-sm mx-auto">
                            <button 
                              onClick={() => {
                                alert(`🔊 Đang phát file âm thanh riêng của câu hỏi Q${idx + 1}: ${q.uploadedAudioName || q.audioUrl}`);
                              }}
                              className="w-8 h-8 rounded-full bg-[#6D4AFF] hover:bg-[#5A3EE3] text-white flex items-center justify-center shadow transition shrink-0 cursor-pointer"
                              title="Nghe câu hỏi"
                            >
                              <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                            </button>
                            <div className="flex-1 text-left px-2">
                              <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                                <div className="h-full w-2/5 bg-[#6D4AFF] rounded-full" />
                              </div>
                            </div>
                            <span className="text-[9.5px] text-slate-500 font-mono font-bold truncate max-w-[80px]">{q.uploadedAudioName || 'audio.mp3'}</span>
                          </div>
                        )}

                        <div className="grid grid-cols-1 gap-2 pl-1.5">
                          {['A', 'B', 'C', 'D'].map((opt, oIdx) => (
                            <button 
                              key={opt}
                              onClick={() => alert(`Học viên đã chọn Đáp án ${opt} cho câu hỏi nghe Q${idx + 1}. Đáp án đúng là: ${q.correctOption || 'A'}.\n\nGiải thích: ${q.explanation || 'Chưa có giải thích'}`)}
                              className="w-full text-left px-3.5 py-2.5 rounded-[12px] border border-[#E5E7EB] hover:border-[#6D4AFF] text-[12px] bg-slate-50 hover:bg-[#6D4AFF]/5 text-[#4B5563] hover:text-[#6D4AFF] font-medium transition cursor-pointer"
                            >
                              <span className="font-bold mr-1">{opt}.</span> {q.options[oIdx] || `Lựa chọn ${opt}`}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-[#E5E7EB] bg-slate-50 flex justify-end shrink-0">
              <button 
                onClick={() => setShowPreviewPopup(false)}
                className="bg-[#111827] hover:bg-slate-800 text-white text-[12.5px] font-bold px-5 py-2 rounded-xl shadow-sm transition active:scale-95 cursor-pointer"
              >
                Đóng Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 📥 ADMIN APPROVAL WAITING POPUP MODAL */}
      {showAdminApprovalPopup && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn text-[#4B5563]">
          <div className="bg-white border border-[#E5E7EB] rounded-xl max-w-md w-full p-6 text-center space-y-3.5 shadow-2xl animate-slideUp">
            <div className="w-14 h-14 rounded-full bg-[#6D4AFF]/10 border border-[#6D4AFF]/20 flex items-center justify-center mx-auto text-[#6D4AFF] animate-bounce">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <h4 className="text-[17px] font-bold text-[#111827]">Gửi phê duyệt thành công!</h4>
              <p className="text-[12.5px] leading-relaxed text-[#4B5563]">
                Khóa học của bạn đã được gửi lên hệ thống và chuyển sang trạng thái <strong>Chờ duyệt</strong>. Vui lòng đợi Admin phê duyệt để xuất bản khóa học công khai.
              </p>
            </div>
            <div className="pt-2">
              <button 
                onClick={() => {
                  setShowAdminApprovalPopup(false);
                  try {
                    setTeacherManagerView('courses');
                    setActiveTab('manage-teacher');
                  } catch (e) {}
                  setActiveTeacherView('list');
                }}
                className="w-full bg-[#111827] hover:bg-slate-800 text-white text-[13px] font-semibold py-2.5 rounded-xl shadow-sm transition active:scale-95 cursor-pointer"
              >
                Đồng ý &amp; Quay lại danh sách
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 📝 CREATE EXAM PROMPT POPUP MODAL */}
      {showCreateExamPromptModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn text-[#4B5563]">
          <div className="bg-white border border-[#E5E7EB] rounded-2xl max-w-md w-full p-6 text-center space-y-4 shadow-2xl animate-slideUp">
            <div className="w-14 h-14 rounded-full bg-[#6D4AFF]/10 border border-[#6D4AFF]/20 flex items-center justify-center mx-auto text-[#6D4AFF]">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <h4 className="text-[16px] font-extrabold text-[#111827]">Đã lưu học liệu thành công!</h4>
              <p className="text-[12.5px] leading-relaxed text-[#4B5563]">
                Bạn có muốn tạo bài thi/kiểm tra thử cho khóa học này ngay bây giờ không?
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button 
                onClick={() => {
                  setShowCreateExamPromptModal(false);
                  setActiveContentTopic(null);
                  setShowAdminApprovalPopup(true);
                }}
                className="bg-white border border-[#E5E7EB] text-[#4B5563] hover:text-[#111827] text-[13px] font-semibold py-2.5 rounded-xl transition cursor-pointer active:scale-95"
              >
                Không, quay lại
              </button>
              <button 
                onClick={() => {
                  setShowCreateExamPromptModal(false);
                  setActiveContentTopic(null);
                  if (onOpenExamBuilder) {
                    onOpenExamBuilder(null, `Bài kiểm tra - ${currentTopic.title}`);
                  } else {
                    setActiveTeacherView('exam-builder');
                  }
                }}
                className="bg-[#6D4AFF] hover:bg-[#5A3EE3] text-white text-[13px] font-semibold py-2.5 rounded-xl shadow-sm transition cursor-pointer active:scale-95 animate-pulse"
              >
                Có, tạo bài thi
              </button>
            </div>
          </div>
        </div>
      )}
      {/* 📊 LARGE VOCABULARY IMPORT TABLE MODAL */}
      {showVocabImportModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto animate-fadeIn text-[#4B5563]">
          <div className="bg-white border border-[#E5E7EB] rounded-[20px] max-w-6xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-left animate-slideUp m-auto">
            
            {/* Header */}
            <div className="px-6 py-4 border-b border-[#E5E7EB] flex items-center justify-between bg-slate-50 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center">
                  <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                </div>
                <div>
                  <h4 className="text-[14px] font-black text-[#111827]">Xem trước &amp; Chỉnh sửa danh sách Từ vựng Import</h4>
                  <p className="text-[10px] text-slate-500 mt-0.5">Vui lòng kiểm tra và sửa thông tin nháp nhận được từ file Excel/CSV trước khi gửi bản chính thức lên máy chủ.</p>
                </div>
              </div>
              <button 
                onClick={() => setShowVocabImportModal(false)}
                className="text-[12px] font-semibold text-[#6B7280] hover:text-[#111827] px-3 py-1.5 border border-[#E5E7EB] rounded-[10px] bg-white transition hover:bg-slate-50 cursor-pointer flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" />
                Hủy bỏ
              </button>
            </div>

            {/* Table Body Area */}
            <div className="flex-1 overflow-auto p-6 scrollbar-thin">
              {tempVocabItems.length === 0 ? (
                <div className="text-center py-12 text-slate-400 italic">Bảng trống. Vui lòng thêm từ vựng mới hoặc import lại.</div>
              ) : (
                <div className="border border-[#E5E7EB] rounded-xl overflow-hidden shadow-sm">
                  <table className="w-full border-collapse text-left text-[12px]">
                    <thead className="bg-slate-50 border-b border-[#E5E7EB] text-slate-700 font-bold uppercase tracking-wider text-[9.5px]">
                      <tr>
                        <th className="p-3 border-r border-[#E5E7EB]">Từ vựng *</th>
                        <th className="p-3 border-r border-[#E5E7EB] w-[14%]">Phiên âm</th>
                        <th className="p-3 border-r border-[#E5E7EB] w-[20%]">Nghĩa tiếng Việt *</th>
                        <th className="p-3 border-r border-[#E5E7EB] w-[11%]">Từ loại</th>
                        <th className="p-3 border-r border-[#E5E7EB]">Câu ví dụ</th>
                        <th className="p-3 border-r border-[#E5E7EB]">Dịch ví dụ</th>
                        <th className="p-3 text-center">Hành động</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E7EB]">
                      {tempVocabItems.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50/50">
                          {/* Word */}
                          <td className="p-2 border-r border-[#E5E7EB]">
                            <input 
                              type="text"
                              value={item.word || ''}
                              onChange={e => setTempVocabItems(tempVocabItems.map(x => x.id === item.id ? { ...x, word: e.target.value } : x))}
                              placeholder="VD: Contract"
                              className="w-full bg-white border border-slate-200 rounded px-2 py-1 focus:border-[#6D4AFF] outline-none font-bold text-[#111827]"
                            />
                          </td>
                          {/* Phonetic */}
                          <td className="p-2 border-r border-[#E5E7EB]">
                            <input 
                              type="text"
                              value={item.phonetic || ''}
                              onChange={e => setTempVocabItems(tempVocabItems.map(x => x.id === item.id ? { ...x, phonetic: e.target.value } : x))}
                              placeholder="/ˈkɒntrækt/"
                              className="w-full bg-white border border-slate-200 rounded px-2 py-1 focus:border-[#6D4AFF] outline-none font-mono"
                            />
                          </td>
                          {/* Meaning */}
                          <td className="p-2 border-r border-[#E5E7EB]">
                            <input 
                              type="text"
                              value={item.meaning || ''}
                              onChange={e => setTempVocabItems(tempVocabItems.map(x => x.id === item.id ? { ...x, meaning: e.target.value } : x))}
                              placeholder="VD: Hợp đồng"
                              className="w-full bg-white border border-slate-200 rounded px-2 py-1 focus:border-[#6D4AFF] outline-none"
                            />
                          </td>
                          {/* Word Type */}
                          <td className="p-2 border-r border-[#E5E7EB]">
                            <select
                              value={item.note || 'Noun'}
                              onChange={e => setTempVocabItems(tempVocabItems.map(x => x.id === item.id ? { ...x, note: e.target.value } : x))}
                              className="w-full bg-white border border-slate-200 rounded px-1.5 py-1 focus:border-[#6D4AFF] outline-none cursor-pointer"
                            >
                              <option value="Noun">Danh từ (N)</option>
                              <option value="Verb">Động từ (V)</option>
                              <option value="Adjective">Tính từ (Adj)</option>
                              <option value="Adverb">Trạng từ (Adv)</option>
                              <option value="Preposition">Giới từ</option>
                              <option value="Pronoun">Đại từ</option>
                            </select>
                          </td>
                          {/* Example */}
                          <td className="p-2 border-r border-[#E5E7EB]">
                            <input 
                              type="text"
                              value={item.example || ''}
                              onChange={e => setTempVocabItems(tempVocabItems.map(x => x.id === item.id ? { ...x, example: e.target.value } : x))}
                              placeholder="VD: They signed a new contract."
                              className="w-full bg-white border border-slate-200 rounded px-2 py-1 focus:border-[#6D4AFF] outline-none"
                            />
                          </td>
                          {/* Example Meaning */}
                          <td className="p-2 border-r border-[#E5E7EB]">
                            <input 
                              type="text"
                              value={item.exampleMeaning || ''}
                              onChange={e => setTempVocabItems(tempVocabItems.map(x => x.id === item.id ? { ...x, exampleMeaning: e.target.value } : x))}
                              placeholder="VD: Họ đã ký kết một hợp đồng mới."
                              className="w-full bg-white border border-slate-200 rounded px-2 py-1 focus:border-[#6D4AFF] outline-none"
                            />
                          </td>
                          {/* Delete row */}
                          <td className="p-2 text-center">
                            <button
                              type="button"
                              onClick={() => setTempVocabItems(tempVocabItems.filter(x => x.id !== item.id))}
                              className="text-rose-500 hover:text-rose-700 hover:underline font-bold"
                            >
                              Xóa hàng
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-[#E5E7EB] bg-slate-50 flex items-center justify-between shrink-0">
              <button 
                type="button"
                onClick={() => setTempVocabItems([...tempVocabItems, { id: `v-${Date.now()}`, word: '', phonetic: '', meaning: '', example: '', exampleMeaning: '', note: 'Noun' }])}
                className="bg-white border border-slate-200 text-[#4B5563] hover:text-[#111827] text-[12px] font-bold px-4 py-2 rounded-xl transition cursor-pointer active:scale-95 flex items-center gap-1.5"
              >
                + Thêm dòng mới
              </button>
              <div className="flex gap-2">
                <button 
                  type="button"
                  onClick={() => setShowVocabImportModal(false)}
                  className="bg-white border border-[#E5E7EB] text-[#6B7280] hover:text-[#111827] text-[12px] font-semibold px-4.5 py-2 rounded-xl cursor-pointer transition active:scale-95"
                >
                  Hủy bộ
                </button>
                <button 
                  type="button"
                  onClick={async () => {
                    const invalid = tempVocabItems.some(x => !x.word || !x.meaning);
                    if (invalid) {
                      alert('Vui lòng điền đầy đủ Từ vựng và Nghĩa tiếng Việt cho tất cả các hàng.');
                      return;
                    }
                    const cleanedData = tempVocabItems.map(x => ({
                      word: x.word,
                      meaning: x.meaning,
                      phonetic: x.phonetic || '',
                      example: x.example || '',
                      exampleMeaning: x.exampleMeaning || '',
                      note: x.note || ''
                    }));
                    try {
                      let savedTopic;
                      if (vocabDraftId) {
                        savedTopic = await lessonService.saveVocabDraft(selectedModuleId, vocabDraftId, {
                          id: selectedTopicId,
                          title: currentTopic.title,
                          topicType: 'VOCABULARY',
                          contentType: 'VOCABULARY',
                          data: cleanedData
                        });
                      } else {
                        savedTopic = await lessonService.saveTopic(selectedModuleId, {
                          id: selectedTopicId,
                          title: currentTopic.title,
                          topicType: 'VOCABULARY',
                          contentType: 'VOCABULARY',
                          data: cleanedData
                        });
                      }

                      const updated = courses.map(c => {
                        if (c.id === curriculumCourseId) {
                          return {
                            ...c,
                            stages: c.stages.map(s => s.id === selectedStageId ? {
                              ...s,
                              modules: s.modules.map(m => m.id === selectedModuleId ? {
                                ...m,
                                topics: (m.topics || []).map(t => t.id === selectedTopicId ? savedTopic : t)
                              } : m)
                            } : s)
                          };
                        }
                        return c;
                      });

                      updateGlobalCourses(updated);
                      setVocabItems(tempVocabItems);
                      setShowVocabImportModal(false);
                      alert('Đã lưu bảng từ vựng hoàn chỉnh thành công!');
                    } catch (err: any) {
                      const msg = err.response?.data?.message || err.response?.data?.error || err.message;
                      alert('Lưu bảng từ vựng thất bại: ' + msg);
                    }
                  }}
                  className="bg-[#6D4AFF] hover:bg-[#5A3EE3] text-white text-[12.5px] font-bold px-5 py-2.5 rounded-xl shadow-sm transition active:scale-95"
                >
                  Xác nhận &amp; Lưu hoàn chỉnh
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
      {/* 📊 LARGE QUESTIONS IMPORT TABLE MODAL */}
      {showQuestionImportModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto animate-fadeIn text-[#4B5563]">
          <div className="bg-white border border-[#E5E7EB] rounded-[20px] max-w-7xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-left animate-slideUp m-auto">
            
            {/* Header */}
            <div className="px-6 py-4 border-b border-[#E5E7EB] flex items-center justify-between bg-slate-50 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center">
                  <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                </div>
                <div>
                  <h4 className="text-[14px] font-black text-[#111827]">Xem trước &amp; Chỉnh sửa danh sách Câu hỏi Import</h4>
                  <p className="text-[10px] text-slate-500 mt-0.5">Vui lòng kiểm tra và sửa thông tin nháp nhận được từ file Excel/CSV trước khi gửi bản chính thức lên máy chủ.</p>
                </div>
              </div>
              <button 
                type="button"
                onClick={async () => {
                  if (questionDraftId) {
                    try {
                      await lessonService.cancelQuestionDraft(selectedModuleId, questionDraftId);
                    } catch (err) {
                      console.error("Hủy draft thất bại", err);
                    }
                  }
                  localStorage.removeItem(`question_draft_id_${selectedModuleId}_${selectedTopicId}`);
                  setQuestionDraftId(null);
                  setShowQuestionImportModal(false);
                }}
                className="text-[12px] font-semibold text-[#6B7280] hover:text-[#111827] px-3 py-1.5 border border-[#E5E7EB] rounded-[10px] bg-white transition hover:bg-slate-50 cursor-pointer flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" />
                Hủy bỏ
              </button>
            </div>

            {/* Table Body Area */}
            <div className="flex-1 overflow-auto p-6 scrollbar-thin">
              {tempReadingQuestions.length === 0 ? (
                <div className="text-center py-12 text-slate-400 italic">Bảng trống. Vui lòng thêm câu hỏi mới hoặc import lại.</div>
              ) : (
                <div className="border border-[#E5E7EB] rounded-xl overflow-hidden shadow-sm">
                  <table className="w-full border-collapse text-left text-[12px]">
                    <thead className="bg-slate-50 border-b border-[#E5E7EB] text-slate-700 font-bold uppercase tracking-wider text-[9.5px]">
                      <tr>
                        <th className="p-3 border-r border-[#E5E7EB] w-[3%] text-center">STT</th>
                        <th className="p-3 border-r border-[#E5E7EB] w-[32%]">Câu hỏi *</th>
                        <th className="p-3 border-r border-[#E5E7EB] w-[11%]">Lựa chọn A *</th>
                        <th className="p-3 border-r border-[#E5E7EB] w-[11%]">Lựa chọn B *</th>
                        <th className="p-3 border-r border-[#E5E7EB] w-[11%]">Lựa chọn C *</th>
                        <th className="p-3 border-r border-[#E5E7EB] w-[11%]">Lựa chọn D *</th>
                        <th className="p-3 border-r border-[#E5E7EB] w-[8%]">Đáp án đúng *</th>
                        <th className="p-3 border-r border-[#E5E7EB] w-[15%]">Giải thích</th>
                        <th className="p-3 text-center">Hành động</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E7EB]">
                      {tempReadingQuestions.map((item, index) => {
                        const opts = item.options || ['', '', '', ''];
                        return (
                          <tr key={item.id} className="hover:bg-slate-50/50">
                            {/* STT */}
                            <td className="p-2 border-r border-[#E5E7EB] text-center font-bold text-slate-500 font-mono">
                              {index + 1}
                            </td>
                            {/* Question text */}
                            <td className="p-2 border-r border-[#E5E7EB]">
                              <textarea
                                value={item.question || ''}
                                onChange={e => setTempReadingQuestions(tempReadingQuestions.map(x => x.id === item.id ? { ...x, question: e.target.value } : x))}
                                placeholder="Nhập câu hỏi..."
                                rows={2}
                                className="w-full bg-white border border-slate-200 rounded px-2 py-1 focus:border-[#6D4AFF] outline-none resize-y"
                              />
                            </td>
                            {/* Options A, B, C, D */}
                            {['A', 'B', 'C', 'D'].map((optName, oIdx) => (
                              <td key={optName} className="p-2 border-r border-[#E5E7EB]">
                                <input 
                                  type="text"
                                  value={opts[oIdx] || ''}
                                  onChange={e => {
                                    const newOpts = [...opts];
                                    newOpts[oIdx] = e.target.value;
                                    setTempReadingQuestions(tempReadingQuestions.map(x => x.id === item.id ? { ...x, options: newOpts } : x));
                                  }}
                                  placeholder={`Lựa chọn ${optName}`}
                                  className="w-full bg-white border border-slate-200 rounded px-2 py-1 focus:border-[#6D4AFF] outline-none"
                                />
                              </td>
                            ))}
                            {/* Correct Option */}
                            <td className="p-2 border-r border-[#E5E7EB]">
                              <select
                                value={item.correctOption || 'A'}
                                onChange={e => setTempReadingQuestions(tempReadingQuestions.map(x => x.id === item.id ? { ...x, correctOption: e.target.value } : x))}
                                className="w-full bg-white border border-slate-200 rounded px-1 py-1.5 focus:border-[#6D4AFF] outline-none cursor-pointer"
                              >
                                <option value="A">A</option>
                                <option value="B">B</option>
                                <option value="C">C</option>
                                <option value="D">D</option>
                              </select>
                            </td>
                            {/* Explanation */}
                            <td className="p-2 border-r border-[#E5E7EB]">
                              <input 
                                type="text"
                                value={item.explanation || ''}
                                onChange={e => setTempReadingQuestions(tempReadingQuestions.map(x => x.id === item.id ? { ...x, explanation: e.target.value } : x))}
                                placeholder="Giải thích..."
                                className="w-full bg-white border border-slate-200 rounded px-2 py-1 focus:border-[#6D4AFF] outline-none"
                              />
                            </td>
                            {/* Delete row */}
                            <td className="p-2 text-center">
                              <button
                                type="button"
                                onClick={() => setTempReadingQuestions(tempReadingQuestions.filter(x => x.id !== item.id))}
                                className="text-rose-500 hover:text-rose-700 hover:underline font-bold"
                              >
                                Xóa hàng
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-[#E5E7EB] bg-slate-50 flex items-center justify-between shrink-0">
              <button 
                type="button"
                onClick={() => setTempReadingQuestions([...tempReadingQuestions, { id: `q-${Date.now()}`, question: '', options: ['', '', '', ''], correctOption: 'A', explanation: '' }])}
                className="bg-white border border-slate-200 text-[#4B5563] hover:text-[#111827] text-[12px] font-bold px-4 py-2 rounded-xl transition cursor-pointer active:scale-95 flex items-center gap-1.5"
              >
                + Thêm dòng mới
              </button>
              <div className="flex gap-2">
                <button 
                  type="button"
                  onClick={async () => {
                    if (questionDraftId) {
                      try {
                        await lessonService.cancelQuestionDraft(selectedModuleId, questionDraftId);
                      } catch (err) {
                        console.error("Hủy draft thất bại", err);
                      }
                    }
                    localStorage.removeItem(`question_draft_id_${selectedModuleId}_${selectedTopicId}`);
                    setQuestionDraftId(null);
                    setShowQuestionImportModal(false);
                  }}
                  className="bg-white border border-[#E5E7EB] text-[#6B7280] hover:text-[#111827] text-[12px] font-semibold px-4.5 py-2 rounded-xl cursor-pointer transition active:scale-95"
                >
                  Hủy bỏ
                </button>
                <button 
                  type="button"
                  onClick={async () => {
                    const invalid = tempReadingQuestions.some(x => !x.question || !x.options || x.options.length < 4 || x.options.some((o: string) => !o));
                    if (invalid) {
                      alert('Vui lòng điền đầy đủ Câu hỏi và 4 Lựa chọn cho tất cả các hàng.');
                      return;
                    }
                    const cleanedData = tempReadingQuestions.map(x => ({
                      question: x.question,
                      options: x.options,
                      correctOption: x.correctOption || 'A',
                      explanation: x.explanation || ''
                    }));
                    try {
                      let savedTopic;
                      if (questionDraftId) {
                        savedTopic = await lessonService.saveQuestionDraft(selectedModuleId, questionDraftId, {
                          id: selectedTopicId,
                          title: readingTitle || currentTopic.title,
                          data: [{
                            itemType: 'READING_PASSAGE',
                            passageText: readingPassage,
                            imageUrl: readingUploadedImage || readingImageUrl || '',
                            questions: cleanedData
                          }]
                        });
                      } else {
                        // Fallback to manual save topic
                        savedTopic = await lessonService.saveTopic(selectedModuleId, {
                          id: selectedTopicId,
                          title: readingTitle || currentTopic.title,
                          data: [{
                            itemType: 'READING_PASSAGE',
                            passageText: readingPassage,
                            imageUrl: readingUploadedImage || readingImageUrl || '',
                            questions: cleanedData
                          }]
                        });
                      }

                      const updated = courses.map(c => {
                        if (c.id === curriculumCourseId) {
                          return {
                            ...c,
                            stages: c.stages.map(s => s.id === selectedStageId ? {
                              ...s,
                              modules: s.modules.map(m => m.id === selectedModuleId ? {
                                ...m,
                                topics: (m.topics || []).map(t => t.id === selectedTopicId ? savedTopic : t)
                              } : m)
                            } : s)
                          };
                        }
                        return c;
                      });

                      updateGlobalCourses(updated);
                      setReadingQuestions(cleanedData.map((q, idx) => ({ id: `q-${idx}`, ...q })));
                      localStorage.removeItem(`question_draft_id_${selectedModuleId}_${selectedTopicId}`);
                      setQuestionDraftId(null);
                      setShowQuestionImportModal(false);
                      alert('Đã lưu bảng câu hỏi hoàn chỉnh thành công!');
                    } catch (err: any) {
                      const msg = err.response?.data?.message || err.response?.data?.error || err.message;
                      alert('Lưu bảng câu hỏi thất bại: ' + msg);
                    }
                  }}
                  className="bg-[#6D4AFF] hover:bg-[#5A3EE3] text-white text-[12.5px] font-bold px-5 py-2.5 rounded-xl shadow-sm transition active:scale-95"
                >
                  Xác nhận &amp; Lưu hoàn chỉnh
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
