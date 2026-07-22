import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { useAppStore } from '@/store/useAppStore';
import { Upload, Music, Image as ImageIcon, FileText, Trash2, Edit, CheckCircle, Plus, Check, ArrowLeft, Loader2, BookOpen, Headphones } from 'lucide-react';
import { examService, validateFullSkillExam, validateListeningExam } from '@/services/exam.service';
import { lessonService } from '@/services/lesson.service';



// Types & Models
import type { ExamGroup, ValidationError } from './exam-builder/types';

// Components
import ExamStructureSidebar from './exam-builder/ExamStructureSidebar';
import ExamValidationSidebar from './exam-builder/ExamValidationSidebar';
import ExamEditorHeader from './exam-builder/ExamEditorHeader';
import ExamActionBar from './exam-builder/ExamActionBar';
import PreviewExamDrawer from './exam-builder/PreviewExamDrawer';

// Part Editors
import Part1PhotographEditor from './exam-builder/parts/Part1PhotographEditor';
import Part2QuestionResponseEditor from './exam-builder/parts/Part2QuestionResponseEditor';
import Part3ConversationEditor from './exam-builder/parts/Part3ConversationEditor';
import Part4TalkEditor from './exam-builder/parts/Part4TalkEditor';
import Part5IncompleteSentenceEditor from './exam-builder/parts/Part5IncompleteSentenceEditor';
import Part6TextCompletionEditor from './exam-builder/parts/Part6TextCompletionEditor';
import Part7ReadingEditor from './exam-builder/parts/Part7ReadingEditor';

import { type CourseItem } from '../Course/types';

interface ExamBuilderProps {
  courses: CourseItem[];
  updateGlobalCourses?: (newCourses: CourseItem[]) => void;
  curriculumCourseId: number;
  editingExamId?: number | null;
  importDraftId?: string | null;
  importDraftData?: any | null;
  prefilledTitle?: string | null;
  onCancel: () => void;
}

// Reconstruct groups helper
function reconstructGroups(flatQuestions: any[], category: string): ExamGroup[] {
  if (!flatQuestions || flatQuestions.length === 0) return [];

  if (category === "VOCABULARY") {
    return [{
      id: `g-loaded-vocab-${Date.now()}`,
      toeicPart: 0,
      questions: flatQuestions.map((q) => ({
        id: `q-loaded-${q.id}`,
        content: q.content,
        difficulty: q.difficulty || 'MEDIUM',
        explanation: q.explanation || '',
        options: q.options ? q.options.map((o: any) => ({
          optionText: o.optionText,
          isCorrect: o.isCorrect
        })) : []
      }))
    }];
  }

  if (category === "GRAMMAR") {
    return [{
      id: `g-loaded-grammar-${Date.now()}`,
      toeicPart: 8,
      questions: flatQuestions.map((q) => ({
        id: `q-loaded-${q.id}`,
        content: q.content,
        difficulty: q.difficulty || 'MEDIUM',
        explanation: q.explanation || '',
        options: q.options ? q.options.map((o: any) => ({
          optionText: o.optionText,
          isCorrect: o.isCorrect
        })) : []
      }))
    }];
  }

  if (category === "LISTENING") {
    const firstQ = flatQuestions[0];
    return [{
      id: `g-loaded-listening-${Date.now()}`,
      toeicPart: 9,
      audioUrl: firstQ?.audioUrl || '',
      imageUrl: firstQ?.imageUrl || '',
      questions: flatQuestions.map((q) => ({
        id: `q-loaded-${q.id}`,
        content: q.content,
        difficulty: q.difficulty || 'MEDIUM',
        explanation: q.explanation || '',
        options: q.options ? q.options.map((o: any) => ({
          optionText: o.optionText,
          isCorrect: o.isCorrect
        })) : []
      }))
    }];
  }

  if (category === "READING") {
    const firstQ = flatQuestions[0];
    let passageText = '';
    const cleanQuestions = flatQuestions.map((q) => {
      let qContent = q.content || '';
      if (qContent.includes('\n\n[Reading Question]: ')) {
        const parts = qContent.split('\n\n[Reading Question]: ');
        passageText = parts[0];
        qContent = parts[1];
      }
      return {
        id: `q-loaded-${q.id}`,
        content: qContent,
        difficulty: q.difficulty || 'MEDIUM',
        explanation: q.explanation || '',
        options: q.options ? q.options.map((o: any) => ({
          optionText: o.optionText,
          isCorrect: o.isCorrect
        })) : []
      };
    });

    return [{
      id: `g-loaded-reading-${Date.now()}`,
      toeicPart: 7,
      passageText: passageText || firstQ?.content || '',
      passageType: 'text',
      imageUrl: firstQ?.imageUrl || '',
      questions: cleanQuestions
    }];
  }

  const reconstructed: ExamGroup[] = [];
  let index = 0;
  while (index < flatQuestions.length) {
    const q = flatQuestions[index];
    const partNum = q.toeicPart || 1;
    if ([1, 2, 5].includes(partNum)) {
      reconstructed.push({
        id: `g-loaded-${partNum}-${q.id}`,
        toeicPart: partNum,
        imageUrl: q.imageUrl || '',
        audioUrl: q.audioUrl || '',
        questions: [{
          id: `q-loaded-${q.id}`,
          content: q.content,
          difficulty: q.difficulty || 'MEDIUM',
          explanation: q.explanation || '',
          options: q.options ? q.options.map((o: any) => ({
            optionText: o.optionText,
            isCorrect: o.isCorrect
          })) : []
        }]
      });
      index++;
    } else if ([3, 4].includes(partNum)) {
      const groupQs = [];
      const baseAudio = q.audioUrl || '';
      const passage = q.content || '';
      for (let offset = 0; offset < 3 && (index + offset) < flatQuestions.length; offset++) {
        const subQ = flatQuestions[index + offset];
        if (subQ.toeicPart !== partNum) break;
        groupQs.push({
          id: `q-loaded-${subQ.id}`,
          content: subQ.content,
          difficulty: subQ.difficulty || 'MEDIUM',
          explanation: subQ.explanation || '',
          options: subQ.options ? subQ.options.map((o: any) => ({
            optionText: o.optionText,
            isCorrect: o.isCorrect
          })) : []
        });
      }
      reconstructed.push({
        id: `g-loaded-${partNum}-${q.id}`,
        toeicPart: partNum,
        audioUrl: baseAudio,
        passageText: passage,
        questions: groupQs
      });
      index += groupQs.length;
    } else if (partNum === 6) {
      const groupQs = [];
      let passage = q.content || '';
      if (passage.includes('\n\n[Blank Question]: ')) {
        passage = passage.split('\n\n[Blank Question]: ')[0];
      }
      for (let offset = 0; offset < 4 && (index + offset) < flatQuestions.length; offset++) {
        const subQ = flatQuestions[index + offset];
        if (subQ.toeicPart !== partNum) break;
        let subQContent = subQ.content || '';
        if (subQContent.includes('\n\n[Blank Question]: ')) {
          subQContent = subQContent.split('\n\n[Blank Question]: ')[1];
        }
        groupQs.push({
          id: `q-loaded-${subQ.id}`,
          content: subQContent,
          difficulty: subQ.difficulty || 'MEDIUM',
          explanation: subQ.explanation || '',
          options: subQ.options ? subQ.options.map((o: any) => ({
            optionText: o.optionText,
            isCorrect: o.isCorrect
          })) : []
        });
      }
      reconstructed.push({
        id: `g-loaded-${partNum}-${q.id}`,
        toeicPart: partNum,
        passageText: passage,
        questions: groupQs
      });
      index += groupQs.length;
    } else if (partNum === 7) {
      const groupQs = [];
      let passage = q.content || '';
      if (passage.includes('\n\n[Reading Question]: ')) {
        passage = passage.split('\n\n[Reading Question]: ')[0];
      }
      for (let offset = 0; offset < 4 && (index + offset) < flatQuestions.length; offset++) {
        const subQ = flatQuestions[index + offset];
        if (subQ.toeicPart !== partNum) break;
        let subQContent = subQ.content || '';
        if (subQContent.includes('\n\n[Reading Question]: ')) {
          subQContent = subQContent.split('\n\n[Reading Question]: ')[1];
        }
        groupQs.push({
          id: `q-loaded-${subQ.id}`,
          content: subQContent,
          difficulty: subQ.difficulty || 'MEDIUM',
          explanation: subQ.explanation || '',
          options: subQ.options ? subQ.options.map((o: any) => ({
            optionText: o.optionText,
            isCorrect: o.isCorrect
          })) : []
        });
      }
      reconstructed.push({
        id: `g-loaded-${partNum}-${q.id}`,
        toeicPart: partNum,
        passageText: passage,
        passageType: 'text',
        questions: groupQs
      });
      index += groupQs.length;
    } else {
      index++;
    }
  }
  return reconstructed;
}

// ──────────────────────────────────────────────────────────
// CUSTOM EDITORS FOR SIMPLIFIED QUESTION CATEGORIES
// ──────────────────────────────────────────────────────────
interface SimpleQuestionEditorProps {
  categoryName: string;
  questions: any[];
  onUpdateQuestions: (qs: any[]) => void;
  passageText?: string;
  imageUrl?: string;
}

function SimpleQuestionEditor({
  categoryName,
  questions,
  onUpdateQuestions,
  passageText,
  imageUrl
}: SimpleQuestionEditorProps) {
  const [activeTab, setActiveTab] = useState<'manual' | 'import'>('manual');
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileSize, setFileSize] = useState<string | null>(null);
  const [tempQuestions, setTempQuestions] = useState<any[]>([]);
  const [importing, setImporting] = useState(false);
  
  // Manual form states
  const [qContent, setQContent] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correctOption, setCorrectOption] = useState<'A' | 'B' | 'C' | 'D'>('A');
  const [explanation, setExplanation] = useState('');
  const [qImageUrl, setQImageUrl] = useState('');
  const [qImageFileName, setQImageFileName] = useState('');
  const [qAudioUrl, setQAudioUrl] = useState('');
  const [qAudioFileName, setQAudioFileName] = useState('');
  const [editingQId, setEditingQId] = useState<string | null>(null);

  const handleAddOrEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qContent.trim() || !optA.trim() || !optB.trim() || !optC.trim() || !optD.trim()) {
      toast.error("Vui lòng nhập đầy đủ câu hỏi và 4 đáp án!");
      return;
    }

    const options = [
      { optionText: optA.trim(), isCorrect: correctOption === 'A' },
      { optionText: optB.trim(), isCorrect: correctOption === 'B' },
      { optionText: optC.trim(), isCorrect: correctOption === 'C' },
      { optionText: optD.trim(), isCorrect: correctOption === 'D' }
    ];

    if (editingQId) {
      const updated = questions.map(q => q.id === editingQId ? {
        ...q,
        content: qContent.trim(),
        explanation: explanation.trim(),
        imageUrl: qImageUrl || null,
        imageFileName: qImageFileName || null,
        audioUrl: qAudioUrl || null,
        audioFileName: qAudioFileName || null,
        options
      } : q);
      onUpdateQuestions(updated);
      toast.success("Đã cập nhật câu hỏi!");
      setEditingQId(null);
    } else {
      const newQ = {
        id: `q-manual-${Date.now()}`,
        content: qContent.trim(),
        difficulty: 'MEDIUM',
        explanation: explanation.trim(),
        imageUrl: qImageUrl || null,
        imageFileName: qImageFileName || null,
        audioUrl: qAudioUrl || null,
        audioFileName: qAudioFileName || null,
        options
      };
      onUpdateQuestions([...questions, newQ]);
      toast.success("Đã thêm câu hỏi thành công!");
    }

    // Reset Form
    setQContent('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setCorrectOption('A');
    setExplanation('');
    setQImageUrl('');
    setQImageFileName('');
    setQAudioUrl('');
    setQAudioFileName('');
  };

  const handleEditClick = (q: any) => {
    setEditingQId(q.id);
    setQContent(q.content);
    setOptA(q.options[0]?.optionText || '');
    setOptB(q.options[1]?.optionText || '');
    setOptC(q.options[2]?.optionText || '');
    setOptD(q.options[3]?.optionText || '');
    const correctIdx = q.options.findIndex((o: any) => o.isCorrect);
    setCorrectOption(correctIdx === 0 ? 'A' : correctIdx === 1 ? 'B' : correctIdx === 2 ? 'C' : 'D');
    setExplanation(q.explanation || '');
    setQImageUrl(q.imageUrl || '');
    setQImageFileName(q.imageFileName || '');
    setQAudioUrl(q.audioUrl || '');
    setQAudioFileName(q.audioFileName || '');
    setActiveTab('manual');
  };

  const handleDeleteClick = (id: string) => {
    onUpdateQuestions(questions.filter(q => q.id !== id));
    toast.success("Đã xóa câu hỏi!");
  };

  const handleFileSelect = async (file: File) => {
    const lowerName = file.name.toLowerCase();
    if (!lowerName.endsWith('.xlsx') && !lowerName.endsWith('.xls') && !lowerName.endsWith('.csv') && !lowerName.endsWith('.txt')) {
      toast.error("Vui lòng chọn tệp tin Excel (.xlsx, .xls) hoặc CSV (.csv) hoặc Text (.txt)!");
      return;
    }

    setImporting(true);
    try {
      // Call backend preview parser to read Excel/CSV file contents
      const res = await examService.previewQuestions(
        file,
        passageText || undefined,
        imageUrl || undefined
      );
      
      const firstItem = res?.[0] || {};
      const rawQuestions = firstItem.questions || [];
      const parsed = rawQuestions.map((q: any, idx: number) => {
        // Extract options
        let optA = q.optionA ?? q.optiona ?? q.optA ?? q.opt_a ?? q.a ?? '';
        let optB = q.optionB ?? q.optionb ?? q.optB ?? q.opt_b ?? q.b ?? '';
        let optC = q.optionC ?? q.optionc ?? q.optC ?? q.opt_c ?? q.c ?? '';
        let optD = q.optionD ?? q.optiond ?? q.optD ?? q.opt_d ?? q.d ?? '';
        
        if (Array.isArray(q.options)) {
          optA = q.options[0]?.optionText || q.options[0] || optA;
          optB = q.options[1]?.optionText || q.options[1] || optB;
          optC = q.options[2]?.optionText || q.options[2] || optC;
          optD = q.options[3]?.optionText || q.options[3] || optD;
        }

        const questionText = q.question ?? q.questionText ?? q.content ?? q.question_text ?? '';
        const correct = (q.correctOption ?? q.correctAnswer ?? q.correct ?? 'A').toUpperCase();

        return {
          id: `temp-${Date.now()}-${idx}-${Math.random().toString(36).substr(2, 5)}`,
          content: questionText,
          a: optA,
          b: optB,
          c: optC,
          d: optD,
          correct: ['A','B','C','D'].includes(correct) ? correct : 'A',
          explanation: q.explanation || ''
        };
      });

      if (parsed.length > 0) {
        setTempQuestions(parsed);
        setFileName(file.name);
        setFileSize((file.size / 1024).toFixed(1) + ' KB');
        toast.success(`Đọc thành công ${parsed.length} câu hỏi! Hãy kiểm tra lại trước khi lưu.`);
      } else {
        toast.error("Không tìm thấy câu hỏi hợp lệ trong file!");
      }
    } catch (err: any) {
      console.error("Backend parse error detail:", err.response?.data);
      const serverMessage = err.response?.data?.message || err.response?.data?.error || err.response?.data?.result;
      toast.error(serverMessage || err.message || "Lỗi khi tải câu hỏi lên máy chủ để xử lý");
    } finally {
      setImporting(false);
    }
  };

  const handleEditTempCell = (id: string, field: string, val: string) => {
    setTempQuestions(tempQuestions.map(tq => tq.id === id ? { ...tq, [field]: val } : tq));
  };

  const handleSaveImported = () => {
    const invalid = tempQuestions.some(t => !t.content.trim() || !t.a.trim() || !t.b.trim() || !t.c.trim() || !t.d.trim());
    if (invalid) {
      toast.error("Không thể lưu! Vui lòng không để trống câu hỏi và đáp án của các dòng.");
      return;
    }

    const formatted = tempQuestions.map(tq => ({
      id: `q-imported-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      content: tq.content.trim(),
      difficulty: 'MEDIUM',
      explanation: tq.explanation.trim(),
      options: [
        { optionText: tq.a.trim(), isCorrect: tq.correct === 'A' },
        { optionText: tq.b.trim(), isCorrect: tq.correct === 'B' },
        { optionText: tq.c.trim(), isCorrect: tq.correct === 'C' },
        { optionText: tq.d.trim(), isCorrect: tq.correct === 'D' }
      ]
    }));

    onUpdateQuestions([...questions, ...formatted]);
    setTempQuestions([]);
    setFileName(null);
    setFileSize(null);
    toast.success(`Đã thêm thành công ${formatted.length} câu hỏi vào bài thi!`);
  };

  const isListeningMode = categoryName.toLowerCase().includes('listening');
  const currentTab = isListeningMode ? 'manual' : activeTab;

  return (
    <div className="bg-[#18181C] border border-[#2D2E34] rounded-2xl p-5 space-y-5 text-slate-350">
      <div className="flex items-center justify-between border-b border-[#2D2E34] pb-3">
        <h4 className="text-[13px] font-black uppercase tracking-wider text-slate-300">
          Câu hỏi {categoryName} ({questions.length} câu)
        </h4>
        {!isListeningMode ? (
          <div className="flex bg-[#222227] p-1 rounded-lg border border-[#2D2E34]">
            <button
              type="button"
              onClick={() => {
                setActiveTab('manual');
                setTempQuestions([]);
                setFileName(null);
              }}
              className={`px-3 py-1 rounded text-[11px] font-semibold transition ${
                activeTab === 'manual' ? 'bg-slate-700 text-white font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Soạn thủ công
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('import')}
              className={`px-3 py-1 rounded text-[11px] font-semibold transition ${
                activeTab === 'import' ? 'bg-slate-700 text-white font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Import nhanh
            </button>
          </div>
        ) : null}
      </div>

      {currentTab === 'manual' ? (
        <form onSubmit={handleAddOrEdit} className="space-y-4">
          {/* Question-level Media Uploads (Audio & Image - Positioned ABOVE question text, ONLY for Listening) */}
          {isListeningMode && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-3 border-b border-[#2D2E34]">
              {/* Audio Upload */}
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 uppercase font-bold flex items-center gap-1">
                  <Music className="w-3.5 h-3.5 text-slate-400" /> Tệp âm thanh (Audio) *
                </label>
                <div 
                  onClick={() => document.getElementById(`qAudioInput_${editingQId || 'new'}`)?.click()}
                  className="border border-dashed border-[#3E4046] hover:border-slate-500 bg-[#222227] rounded-xl p-2 flex items-center justify-between cursor-pointer text-slate-400 hover:text-white transition"
                >
                  <span className="text-[11px] font-semibold truncate max-w-[200px]">
                    {qAudioFileName ? qAudioFileName : 'Chọn file nghe (.mp3)...'}
                  </span>
                  <Upload className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                </div>
                <input
                  id={`qAudioInput_${editingQId || 'new'}`}
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const url = URL.createObjectURL(file);
                      setQAudioUrl(url);
                      setQAudioFileName(file.name);
                      toast.success("Đã nạp file nghe cho câu hỏi!");
                    }
                  }}
                />
                {qAudioUrl && (
                  <div className="flex items-center gap-2 pt-1">
                    <audio src={qAudioUrl} controls className="h-7 w-full outline-none" />
                    <button
                      type="button"
                      onClick={() => { setQAudioUrl(''); setQAudioFileName(''); }}
                      className="p-1 bg-[#2D2E34] text-slate-300 hover:text-white rounded text-[10px] font-bold shrink-0 cursor-pointer"
                    >
                      Xóa
                    </button>
                  </div>
                )}
              </div>

              {/* Image Upload */}
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 uppercase font-bold flex items-center gap-1">
                  <ImageIcon className="w-3.5 h-3.5 text-slate-400" /> Tranh minh họa (Image) *
                </label>
                <div 
                  onClick={() => document.getElementById(`qImageInput_${editingQId || 'new'}`)?.click()}
                  className="border border-dashed border-[#3E4046] hover:border-slate-500 bg-[#222227] rounded-xl p-2 flex items-center justify-between cursor-pointer text-slate-400 hover:text-white transition"
                >
                  <span className="text-[11px] font-semibold truncate max-w-[200px]">
                    {qImageFileName ? qImageFileName : 'Chọn ảnh minh họa...'}
                  </span>
                  <Upload className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                </div>
                <input
                  id={`qImageInput_${editingQId || 'new'}`}
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const url = URL.createObjectURL(file);
                      setQImageUrl(url);
                      setQImageFileName(file.name);
                      toast.success("Đã nạp ảnh minh họa cho câu hỏi!");
                    }
                  }}
                />
                {qImageUrl && (
                  <div className="flex items-center justify-between pt-1 gap-2">
                    <img src={qImageUrl} alt="preview" className="h-10 w-auto rounded border border-[#3E4046] object-cover" />
                    <button
                      type="button"
                      onClick={() => { setQImageUrl(''); setQImageFileName(''); }}
                      className="p-1 bg-red-950/40 text-red-400 hover:text-red-300 rounded text-[10px] font-bold shrink-0 cursor-pointer"
                    >
                      Xóa
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-[10px] text-slate-400 uppercase font-bold">Nội dung câu hỏi *</label>
            <input
              type="text"
              value={qContent}
              onChange={(e) => setQContent(e.target.value)}
              placeholder="Ví dụ: We need to ____ the contract before tomorrow."
              className="w-full bg-[#222227] border border-[#3E4046] rounded-xl px-3 py-2.5 text-[13px] text-white outline-none focus:border-[#8B5CF6]"
            />
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 uppercase font-bold">Đáp án A *</label>
              <input
                type="text"
                value={optA}
                onChange={(e) => setOptA(e.target.value)}
                className="w-full bg-[#222227] border border-[#3E4046] rounded-xl px-3 py-2 text-[12px] text-white outline-none focus:border-[#8B5CF6]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 uppercase font-bold">Đáp án B *</label>
              <input
                type="text"
                value={optB}
                onChange={(e) => setOptB(e.target.value)}
                className="w-full bg-[#222227] border border-[#3E4046] rounded-xl px-3 py-2 text-[12px] text-white outline-none focus:border-[#8B5CF6]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 uppercase font-bold">Đáp án C *</label>
              <input
                type="text"
                value={optC}
                onChange={(e) => setOptC(e.target.value)}
                className="w-full bg-[#222227] border border-[#3E4046] rounded-xl px-3 py-2 text-[12px] text-white outline-none focus:border-[#8B5CF6]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 uppercase font-bold">Đáp án D *</label>
              <input
                type="text"
                value={optD}
                onChange={(e) => setOptD(e.target.value)}
                className="w-full bg-[#222227] border border-[#3E4046] rounded-xl px-3 py-2 text-[12px] text-white outline-none focus:border-[#8B5CF6]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 uppercase font-bold">Đáp án đúng</label>
              <select
                value={correctOption}
                onChange={(e) => setCorrectOption(e.target.value as any)}
                className="w-full bg-[#222227] border border-[#3E4046] rounded-xl px-3 py-2 text-[12.5px] text-white outline-none focus:border-[#8B5CF6] cursor-pointer"
              >
                <option value="A">A</option>
                <option value="B">B</option>
                <option value="C">C</option>
                <option value="D">D</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 uppercase font-bold">Giải thích đáp án (Optional)</label>
              <input
                type="text"
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                placeholder="Ví dụ: Điền động từ nguyên mẫu đứng sau 'need to'."
                className="w-full bg-[#222227] border border-[#3E4046] rounded-xl px-3 py-2 text-[12px] text-white outline-none focus:border-[#8B5CF6]"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-[#6D4AFF] hover:bg-[#5A3EE3] text-white text-[12px] font-bold rounded-xl shadow-sm transition active:scale-[0.98] cursor-pointer"
          >
            {editingQId ? 'Lưu cập nhật' : 'Thêm câu hỏi mới'}
          </button>
        </form>
      ) : (
        <div className="space-y-4">
          {/* Instructions */}
          <div className="bg-[#1E1F22] border border-[#2D2E34] rounded-xl p-3.5 text-[11.5px] text-slate-400 space-y-1 leading-normal">
            <strong className="text-[#A78BFA]">💡 Định dạng tệp tin Excel/CSV hoặc Văn bản:</strong>
            <p>Hệ thống tự động đọc tiêu đề các cột chuẩn như: *câu hỏi, đáp án A, đáp án B, đáp án C, đáp án D, đáp án đúng*.</p>
            <p className="text-[10.5px] text-slate-500 italic mt-1">Dành cho file Excel: Cột "questionText", "optionA", "optionB", "optionC", "optionD", "correctOption".</p>
          </div>

          {/* Drag & Drop Zone */}
          {!fileName ? (
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (importing) return;
                const file = e.dataTransfer.files?.[0];
                if (file) handleFileSelect(file);
              }}
              onClick={() => !importing && document.getElementById('vocabImportFile')?.click()}
              className={`border-2 border-dashed border-[#3E4046] hover:border-[#8B5CF6] bg-[#222227] rounded-xl p-8 flex flex-col items-center justify-center gap-2 transition ${
                importing ? 'cursor-not-allowed opacity-55' : 'cursor-pointer hover:text-white'
              } text-slate-400`}
            >
              {importing ? (
                <>
                  <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
                  <span className="text-[12px] font-bold text-center">Đang gửi file lên máy chủ để phân tích...</span>
                  <span className="text-[10px] text-slate-500 text-center mt-0.5">Vui lòng chờ trong giây lát</span>
                </>
              ) : (
                <>
                  <Upload className="w-8 h-8 text-indigo-400" />
                  <span className="text-[12px] font-bold text-center">Kéo thả tệp tin hoặc click để chọn từ thiết bị</span>
                  <span className="text-[10px] text-slate-500 text-center mt-0.5">Hỗ trợ file Excel (.xlsx, .xls) hoặc văn bản (.txt, .csv)</span>
                </>
              )}
            </div>
          ) : (
            /* Uploaded file preview list */
            <div className="bg-[#222227] border border-[#2D2E34] rounded-xl p-3 flex items-center justify-between gap-3 text-left">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-400" />
                <div>
                  <p className="text-[12px] font-bold text-white leading-normal">{fileName}</p>
                  <p className="text-[10px] text-slate-400">{fileSize}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setFileName(null);
                  setFileSize(null);
                  setTempQuestions([]);
                }}
                className="text-[11px] text-rose-400 hover:text-rose-300 font-bold hover:underline cursor-pointer"
              >
                Gỡ bỏ file
              </button>
            </div>
          )}
          <input
            id="vocabImportFile"
            type="file"
            accept=".xlsx,.xls,.csv,.txt"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFileSelect(file);
            }}
          />

          {/* Parsed Data Preview Table */}
          {tempQuestions.length > 0 && (
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <span className="text-[11.5px] font-extrabold uppercase text-[#A78BFA]">
                  🔍 Xem trước dữ liệu ({tempQuestions.length} câu hỏi) - Chỉnh sửa trước khi lưu
                </span>
                <span className="text-[10.5px] text-slate-500 italic">Nhấp trực tiếp vào ô để sửa dữ liệu</span>
              </div>
              <div className="overflow-x-auto border border-[#2D2E34] rounded-xl">
                <table className="w-full text-left border-collapse text-[12px] min-w-[700px]">
                  <thead>
                    <tr className="bg-[#222227] border-b border-[#2D2E34] text-slate-400 font-bold">
                      <th className="px-3 py-2 w-8">#</th>
                      <th className="px-3 py-2 w-1/4">Câu hỏi</th>
                      <th className="px-3 py-2">Đáp án A</th>
                      <th className="px-3 py-2">Đáp án B</th>
                      <th className="px-3 py-2">Đáp án C</th>
                      <th className="px-3 py-2">Đáp án D</th>
                      <th className="px-3 py-2 w-16 text-center">Đúng</th>
                      <th className="px-3 py-2 w-1/5">Giải thích</th>
                      <th className="px-3 py-2 w-8 text-center">Xóa</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#2D2E34]">
                    {tempQuestions.map((tempQ, idx) => (
                      <tr key={tempQ.id} className="hover:bg-[#1E1F22]/30">
                        <td className="px-3 py-2 text-slate-500 text-center font-mono">{idx + 1}</td>
                        <td className="px-2 py-1.5">
                          <input
                            type="text"
                            value={tempQ.content}
                            onChange={(e) => handleEditTempCell(tempQ.id, 'content', e.target.value)}
                            className="w-full bg-[#1E1F22] border border-[#3E4046] focus:border-[#8B5CF6] rounded px-2 py-1 text-[12px] text-white outline-none"
                          />
                        </td>
                        <td className="px-2 py-1.5">
                          <input
                            type="text"
                            value={tempQ.a}
                            onChange={(e) => handleEditTempCell(tempQ.id, 'a', e.target.value)}
                            className="w-full bg-[#1E1F22] border border-[#3E4046] focus:border-[#8B5CF6] rounded px-2 py-1 text-[11.5px] text-white outline-none"
                          />
                        </td>
                        <td className="px-2 py-1.5">
                          <input
                            type="text"
                            value={tempQ.b}
                            onChange={(e) => handleEditTempCell(tempQ.id, 'b', e.target.value)}
                            className="w-full bg-[#1E1F22] border border-[#3E4046] focus:border-[#8B5CF6] rounded px-2 py-1 text-[11.5px] text-white outline-none"
                          />
                        </td>
                        <td className="px-2 py-1.5">
                          <input
                            type="text"
                            value={tempQ.c}
                            onChange={(e) => handleEditTempCell(tempQ.id, 'c', e.target.value)}
                            className="w-full bg-[#1E1F22] border border-[#3E4046] focus:border-[#8B5CF6] rounded px-2 py-1 text-[11.5px] text-white outline-none"
                          />
                        </td>
                        <td className="px-2 py-1.5">
                          <input
                            type="text"
                            value={tempQ.d}
                            onChange={(e) => handleEditTempCell(tempQ.id, 'd', e.target.value)}
                            className="w-full bg-[#1E1F22] border border-[#3E4046] focus:border-[#8B5CF6] rounded px-2 py-1 text-[11.5px] text-white outline-none"
                          />
                        </td>
                        <td className="px-2 py-1.5 text-center">
                          <select
                            value={tempQ.correct}
                            onChange={(e) => handleEditTempCell(tempQ.id, 'correct', e.target.value)}
                            className="bg-[#1E1F22] border border-[#3E4046] focus:border-[#8B5CF6] rounded px-1.5 py-1 text-[12px] text-white outline-none cursor-pointer"
                          >
                            <option value="A">A</option>
                            <option value="B">B</option>
                            <option value="C">C</option>
                            <option value="D">D</option>
                          </select>
                        </td>
                        <td className="px-2 py-1.5">
                          <input
                            type="text"
                            value={tempQ.explanation}
                            onChange={(e) => handleEditTempCell(tempQ.id, 'explanation', e.target.value)}
                            className="w-full bg-[#1E1F22] border border-[#3E4046] focus:border-[#8B5CF6] rounded px-2 py-1 text-[11.5px] text-white outline-none"
                          />
                        </td>
                        <td className="px-2 py-1.5 text-center">
                          <button
                            type="button"
                            onClick={() => {
                              setTempQuestions(tempQuestions.filter(t => t.id !== tempQ.id));
                              toast.success("Đã xóa dòng xem trước!");
                            }}
                            className="p-1 text-rose-400 hover:text-rose-350 hover:bg-rose-950/20 rounded transition cursor-pointer"
                            title="Xóa dòng"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setTempQuestions([]);
                    setFileName(null);
                    setFileSize(null);
                  }}
                  className="px-4 py-2 border border-[#3E4046] hover:bg-[#2B2D31] text-slate-350 hover:text-white rounded-xl text-[12px] font-extrabold transition cursor-pointer"
                >
                  Hủy bỏ
                </button>
                <button
                  type="button"
                  onClick={handleSaveImported}
                  className="px-5 py-2 bg-[#22C55E] hover:bg-[#1E9E49] text-white text-[12px] font-bold rounded-xl shadow-md transition active:scale-95 cursor-pointer"
                >
                  Xác nhận & Lưu vào bài thi
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* List of questions */}
      {questions.length > 0 && (
        <div className="space-y-2 pt-3 border-t border-[#2D2E34]">
          <h5 className="text-[11px] font-extrabold uppercase text-slate-400">Danh sách câu đã tạo ({questions.length})</h5>
          <div className="max-h-[300px] overflow-y-auto space-y-2.5 pr-1">
            {questions.map((q, idx) => {
              const correctIdx = q.options.findIndex((o: any) => o.isCorrect);
              const correctLetter = correctIdx === 0 ? 'A' : correctIdx === 1 ? 'B' : correctIdx === 2 ? 'C' : 'D';
              return (
                <div key={q.id} className="bg-[#1E1F22] border border-[#2D2E34] rounded-xl p-3.5 flex items-start justify-between gap-3 text-left">
                  <div className="space-y-2 flex-1 min-w-0">
                    {/* Media preview ABOVE question text */}
                    {(q.audioUrl || q.imageUrl) && (
                      <div className="space-y-1.5 p-2 bg-[#222227] rounded-lg border border-[#2D2E34]">
                        {q.audioUrl && (
                          <div className="flex items-center gap-2">
                            <Music className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                            <audio src={q.audioUrl} controls className="h-7 w-full outline-none" />
                          </div>
                        )}
                        {q.imageUrl && (
                          <img src={q.imageUrl} alt="q-media" className="h-20 w-auto rounded object-cover border border-[#3E4046]" />
                        )}
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-[#6D4AFF]/20 text-[#A78BFA] font-mono">Q{idx + 1}</span>
                      <strong className="text-[13px] text-white leading-normal truncate block">{q.content}</strong>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-1.5 text-[11px] text-slate-400 pl-6">
                      {q.options.map((o: any, oIdx: number) => (
                        <div key={oIdx} className={o.isCorrect ? 'text-[#22C55E] font-bold' : ''}>
                          {oIdx === 0 ? 'A. ' : oIdx === 1 ? 'B. ' : oIdx === 2 ? 'C. ' : 'D. '} {o.optionText}
                        </div>
                      ))}
                    </div>

                    {q.explanation && (
                      <p className="text-[11px] text-slate-500 italic pl-6">
                        💡 Giải thích: {q.explanation}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleEditClick(q)}
                      className="p-1.5 rounded-lg bg-[#222227] hover:bg-[#2B2D31] text-[#A78BFA] transition cursor-pointer"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteClick(q.id)}
                      className="p-1.5 rounded-lg bg-[#222227] hover:bg-rose-950/30 text-rose-400 transition cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// ──────────────────────────────────────────────────────────
// LISTENING EDITOR COMPONENT
// ──────────────────────────────────────────────────────────
interface ListeningEditorComponentProps {
  group: any;
  onUpdateFields?: (fields: any) => void;
  onUpdateQuestions: (qs: any[]) => void;
}

function ListeningEditorComponent({
  group,
  onUpdateQuestions
}: ListeningEditorComponentProps) {
  const questions = group?.questions || [];

  return (
    <div className="w-full text-left">
      <SimpleQuestionEditor
        categoryName="Listening"
        questions={questions}
        onUpdateQuestions={onUpdateQuestions}
      />
    </div>
  );
}

// ──────────────────────────────────────────────────────────
// READING EDITOR COMPONENT
// ──────────────────────────────────────────────────────────
interface ReadingEditorComponentProps {
  group: any;
  onUpdateFields: (fields: any) => void;
  onUpdateQuestions: (qs: any[]) => void;
}

function ReadingEditorComponent({
  group,
  onUpdateFields,
  onUpdateQuestions
}: ReadingEditorComponentProps) {
  const passageText = group?.passageText || '';
  const imageUrl = group?.imageUrl || '';
  const questions = group?.questions || [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-left">
      {/* Passage Area Left Column */}
      <div className="lg:col-span-4 space-y-4">
        <div className="bg-[#18181C] border border-[#2D2E34] rounded-2xl p-5 space-y-4 text-slate-350">
          <span className="text-[10px] font-black uppercase tracking-widest text-[#A78BFA] block">📝 Văn bản đề bài (Reading)</span>
          
          {/* Passage Input */}
          <div className="space-y-1.5">
            <label className="text-[10px] text-slate-400 uppercase font-bold block">Bài đọc / Đoạn văn bản *</label>
            <textarea
              value={passageText}
              onChange={(e) => onUpdateFields({ passageText: e.target.value })}
              rows={9}
              placeholder="Nhập đoạn văn, bài báo hoặc email đọc hiểu..."
              className="w-full bg-[#222227] border border-[#3E4046] rounded-xl p-3 text-[12px] text-white outline-none focus:border-[#8B5CF6] resize-none"
            />
          </div>

          {/* Image Upload */}
          <div className="space-y-1.5 pt-2 border-t border-[#2D2E34]">
            <label className="text-[10px] text-slate-400 uppercase font-bold block">Hình ảnh đi kèm (Optional)</label>
            <div 
              onClick={() => document.getElementById('readingImageFile')?.click()}
              className="border-2 border-dashed border-[#3E4046] hover:border-[#8B5CF6] bg-[#222227] rounded-xl p-4 flex flex-col items-center justify-center gap-1.5 cursor-pointer text-slate-400 hover:text-white transition"
            >
              <ImageIcon className="w-6 h-6 text-indigo-400" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-center line-clamp-1 max-w-[200px]">
                {group?.imageFileName ? `🖼 ${group.imageFileName}` : 'Chọn ảnh minh họa'}
              </span>
            </div>
            <input
              id="readingImageFile"
              type="file"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const url = URL.createObjectURL(file);
                  onUpdateFields({ imageUrl: url, imageFileName: file.name });
                  toast.success("Đã tải ảnh thành công!");
                }
              }}
            />
            {imageUrl && (
              <div className="pt-2 relative rounded-lg overflow-hidden border border-[#2D2E34]">
                <img src={imageUrl} alt="preview" className="w-full h-auto object-cover max-h-[150px]" />
                <button
                  type="button"
                  onClick={() => onUpdateFields({ imageUrl: '', imageFileName: '' })}
                  className="absolute top-1.5 right-1.5 p-1 bg-red-600 hover:bg-red-700 text-white rounded text-[10px] font-bold cursor-pointer"
                >
                  Xóa ảnh
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Questions Right Column */}
      <div className="lg:col-span-8">
        <SimpleQuestionEditor
          categoryName="Reading"
          questions={questions}
          onUpdateQuestions={onUpdateQuestions}
          passageText={passageText}
          imageUrl={imageUrl}
        />
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────────────────
// FULL SKILL EDITOR COMPONENT (TỔNG HỢP 4 KỸ NĂNG)
// ──────────────────────────────────────────────────────────
interface FullSkillEditorProps {
  groups: any[];
  setGroups: React.Dispatch<React.SetStateAction<any[]>>;
}

function FullSkillEditorComponent({ groups, setGroups }: FullSkillEditorProps) {
  const [activeTab, setActiveTab] = useState<'VOCABULARY' | 'GRAMMAR' | 'READING' | 'LISTENING'>('VOCABULARY');

  const getOrCreateGroup = (cat: 'VOCABULARY' | 'GRAMMAR' | 'READING' | 'LISTENING') => {
    let group = groups.find(g => g.category === cat || (
      cat === 'VOCABULARY' ? g.toeicPart === 0 :
      cat === 'GRAMMAR' ? g.toeicPart === 8 :
      cat === 'READING' ? g.toeicPart === 7 :
      cat === 'LISTENING' ? g.toeicPart === 9 : false
    ));

    if (!group) {
      group = {
        id: `full-skill-g-${cat.toLowerCase()}-${Date.now()}`,
        category: cat,
        groupType: cat === 'READING' ? 'READING_PASSAGE' : (cat === 'LISTENING' ? 'AUDIO_GROUP' : 'SINGLE'),
        title: cat === 'VOCABULARY' ? 'Từ vựng' : cat === 'GRAMMAR' ? 'Ngữ pháp' : cat === 'READING' ? 'Đọc' : 'Nghe',
        toeicPart: cat === 'VOCABULARY' ? 0 : cat === 'GRAMMAR' ? 8 : cat === 'READING' ? 7 : 9,
        questions: []
      };
    }
    return group;
  };

  const updateSkillQuestions = (cat: 'VOCABULARY' | 'GRAMMAR' | 'READING' | 'LISTENING', questions: any[]) => {
    let found = false;
    const nextGroups = groups.map(g => {
      if (g.category === cat || (
        cat === 'VOCABULARY' ? g.toeicPart === 0 :
        cat === 'GRAMMAR' ? g.toeicPart === 8 :
        cat === 'READING' ? g.toeicPart === 7 :
        cat === 'LISTENING' ? g.toeicPart === 9 : false
      )) {
        found = true;
        return {
          ...g,
          category: cat,
          groupType: cat === 'READING' ? 'READING_PASSAGE' : (cat === 'LISTENING' ? 'AUDIO_GROUP' : 'SINGLE'),
          questions
        };
      }
      return g;
    });

    if (!found) {
      nextGroups.push({
        id: `full-skill-g-${cat.toLowerCase()}-${Date.now()}`,
        category: cat,
        groupType: cat === 'READING' ? 'READING_PASSAGE' : (cat === 'LISTENING' ? 'AUDIO_GROUP' : 'SINGLE'),
        title: cat === 'VOCABULARY' ? 'Từ vựng' : cat === 'GRAMMAR' ? 'Ngữ pháp' : cat === 'READING' ? 'Đọc' : 'Nghe',
        toeicPart: cat === 'VOCABULARY' ? 0 : cat === 'GRAMMAR' ? 8 : cat === 'READING' ? 7 : 9,
        questions
      });
    }

    setGroups(nextGroups);
  };

  const updateSkillFields = (cat: 'READING' | 'LISTENING', fields: Partial<any>) => {
    let found = false;
    const nextGroups = groups.map(g => {
      if (g.category === cat || (
        cat === 'READING' ? g.toeicPart === 7 :
        cat === 'LISTENING' ? g.toeicPart === 9 : false
      )) {
        found = true;
        return {
          ...g,
          category: cat,
          groupType: cat === 'READING' ? 'READING_PASSAGE' : 'AUDIO_GROUP',
          ...fields
        };
      }
      return g;
    });

    if (!found) {
      nextGroups.push({
        id: `full-skill-g-${cat.toLowerCase()}-${Date.now()}`,
        category: cat,
        groupType: cat === 'READING' ? 'READING_PASSAGE' : 'AUDIO_GROUP',
        title: cat === 'READING' ? 'Đọc' : 'Nghe',
        toeicPart: cat === 'READING' ? 7 : 9,
        questions: [],
        ...fields
      });
    }

    setGroups(nextGroups);
  };

  const vocabGroup = getOrCreateGroup('VOCABULARY');
  const grammarGroup = getOrCreateGroup('GRAMMAR');
  const readingGroup = getOrCreateGroup('READING');
  const listeningGroup = getOrCreateGroup('LISTENING');

  return (
    <div className="space-y-4">
      {/* Skill Navigation Tabs */}
      <div className="flex items-center gap-2 bg-[#18181C] p-1.5 rounded-2xl border border-[#2D2E34]">
        <button
          type="button"
          onClick={() => setActiveTab('VOCABULARY')}
          className={`flex-1 py-2 rounded-xl text-[12px] font-black transition cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'VOCABULARY'
              ? 'bg-slate-700 text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-[#222227]'
          }`}
        >
          <BookOpen className={`w-3.5 h-3.5 ${activeTab === 'VOCABULARY' ? 'text-white' : 'text-slate-400'}`} />
          <span>Từ vựng (VOCABULARY)</span>
          <span className="text-[10px] bg-black/30 px-2 py-0.5 rounded-full font-mono">
            {vocabGroup.questions?.length || 0} câu
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('GRAMMAR')}
          className={`flex-1 py-2 rounded-xl text-[12px] font-black transition cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'GRAMMAR'
              ? 'bg-slate-700 text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-[#222227]'
          }`}
        >
          <FileText className={`w-3.5 h-3.5 ${activeTab === 'GRAMMAR' ? 'text-white' : 'text-slate-400'}`} />
          <span>Ngữ pháp (GRAMMAR)</span>
          <span className="text-[10px] bg-black/30 px-2 py-0.5 rounded-full font-mono">
            {grammarGroup.questions?.length || 0} câu
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('READING')}
          className={`flex-1 py-2 rounded-xl text-[12px] font-black transition cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'READING'
              ? 'bg-slate-700 text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-[#222227]'
          }`}
        >
          <BookOpen className={`w-3.5 h-3.5 ${activeTab === 'READING' ? 'text-white' : 'text-slate-400'}`} />
          <span>Đọc hiểu (READING)</span>
          <span className="text-[10px] bg-black/30 px-2 py-0.5 rounded-full font-mono">
            {readingGroup.questions?.length || 0} câu
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('LISTENING')}
          className={`flex-1 py-2 rounded-xl text-[12px] font-black transition cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'LISTENING'
              ? 'bg-slate-700 text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-[#222227]'
          }`}
        >
          <Headphones className={`w-3.5 h-3.5 ${activeTab === 'LISTENING' ? 'text-white' : 'text-slate-400'}`} />
          <span>Nghe hiểu (LISTENING)</span>
          <span className="text-[10px] bg-black/30 px-2 py-0.5 rounded-full font-mono">
            {listeningGroup.questions?.length || 0} câu
          </span>
        </button>
      </div>

      {/* Tab Panels */}
      <div className="min-h-[50vh]">
        {activeTab === 'VOCABULARY' && (
          <SimpleQuestionEditor
            categoryName="Từ vựng (VOCABULARY)"
            questions={vocabGroup.questions || []}
            onUpdateQuestions={(qs) => updateSkillQuestions('VOCABULARY', qs)}
          />
        )}
        {activeTab === 'GRAMMAR' && (
          <SimpleQuestionEditor
            categoryName="Ngữ pháp (GRAMMAR)"
            questions={grammarGroup.questions || []}
            onUpdateQuestions={(qs) => updateSkillQuestions('GRAMMAR', qs)}
          />
        )}
        {activeTab === 'READING' && (
          <ReadingEditorComponent
            group={readingGroup}
            onUpdateFields={(fields) => updateSkillFields('READING', fields)}
            onUpdateQuestions={(qs) => updateSkillQuestions('READING', qs)}
          />
        )}
        {activeTab === 'LISTENING' && (
          <ListeningEditorComponent
            group={listeningGroup}
            onUpdateFields={(fields) => updateSkillFields('LISTENING', fields)}
            onUpdateQuestions={(qs) => updateSkillQuestions('LISTENING', qs)}
          />
        )}
      </div>
    </div>
  );
}

export default function ExamBuilder({
  courses,
  curriculumCourseId,
  editingExamId = null,
  importDraftId = null,
  importDraftData = null,
  prefilledTitle = null,
  onCancel
}: ExamBuilderProps) {
  const course = courses.find(c => c.id === curriculumCourseId) || {
    id: -1,
    title: 'Standalone Exam',
    teacher: 'Giáo viên Demo',
    stages: []
  };

  // Selected scope state (from the course layout scope target)
  const [selectedCourseId, setSelectedCourseId] = useState<number>(curriculumCourseId);
  const [selectedStageId, setSelectedStageId] = useState<string>(
    course.stages && course.stages[0] ? course.stages[0].id : ""
  );
  const [selectedLessonId, setSelectedLessonId] = useState<string>("");
  const [scopeMode, setScopeMode] = useState<'STAGE' | 'LESSON'>('STAGE');


  const selectedScope = scopeMode;
  const selectedTargetId = scopeMode === 'LESSON' ? selectedLessonId : selectedStageId;

  // Core Form states
  const [title, setTitle] = useState(prefilledTitle || '');
  const [description] = useState('');
  const [duration, setDuration] = useState<number | undefined>(30);
  const [category, setCategory] = useState<"VOCABULARY" | "GRAMMAR" | "LISTENING" | "READING" | "MIXED" | "TOEIC_PART" | "FULL_SKILL">("TOEIC_PART");
  
  // Navigation & View Mode states
  const [activePart, setActivePart] = useState<number>(1);
  
  // Dialogs Visibility states
  const [showPreviewDrawer, setShowPreviewDrawer] = useState(false);

  // Group list states (stores hierarchical TOEIC exam questions)
  const [groups, setGroups] = useState<ExamGroup[]>([]);

  // Simple category updates helper
  const handleUpdateSimpleQuestions = (partNum: number, updatedQs: any[]) => {
    let found = false;
    const nextGroups = groups.map(g => {
      if (g.toeicPart === partNum) {
        found = true;
        return { ...g, questions: updatedQs };
      }
      return g;
    });
    if (!found) {
      nextGroups.push({
        id: `simple-g-${partNum}-${Date.now()}`,
        toeicPart: partNum,
        questions: updatedQs
      });
    }
    setGroups(nextGroups);
  };

  const handleUpdateSimpleFields = (partNum: number, fields: Partial<ExamGroup>) => {
    let found = false;
    const nextGroups = groups.map(g => {
      if (g.toeicPart === partNum) {
        found = true;
        return { ...g, ...fields };
      }
      return g;
    });
    if (!found) {
      nextGroups.push({
        id: `simple-g-${partNum}-${Date.now()}`,
        toeicPart: partNum,
        questions: [],
        ...fields
      });
    }
    setGroups(nextGroups);
  };

  // Load editing exam from backend or fallback on mount
  useEffect(() => {
    if (editingExamId) {
      const loadExam = async () => {
        let loaded = false;
        try {
          const numericId = typeof editingExamId === 'number' ? editingExamId : parseInt(String(editingExamId).replace(/\D/g, ''));
          if (!isNaN(numericId)) {
            const examData = await examService.getExamById(numericId);
            if (examData) {
              setTitle(examData.title || '');
              setDuration(examData.durationMinutes || examData.duration || 30);
              setCategory(examData.category || 'TOEIC_PART');
              if (examData.courseId) {
                setSelectedCourseId(Number(examData.courseId));
              }
              if (examData.scopeType) {
                setScopeMode(examData.scopeType);
                if (examData.scopeType === 'LESSON' && examData.learningModuleId) {
                  setSelectedLessonId(String(examData.learningModuleId));
                }
                if (examData.stageId) {
                  setSelectedStageId(String(examData.stageId));
                }
              }
              if (examData.groups && examData.groups.length > 0) {
                setGroups(examData.groups);
              }
              loaded = true;
            }
          }
        } catch (e: any) {
          console.warn("Could not fetch exam from backend, using fallback data:", e);
        }

        if (!loaded) {
          // Check local or demo fallback if backend fetch did not return
          const MOCK_DEMO_EXAMS = [
            {
              id: 'exam-1',
              title: 'Đề thi thử TOEIC Mini Test số 1 - Khởi động',
              duration: 30,
              category: 'TOEIC_PART',
              questions: [
                { id: '1-1', content: 'Ms. Carter was ________ pleased with the outstanding sales results of the new product line.', options: [{ optionText: 'very', isCorrect: false }, { optionText: 'much', isCorrect: false }, { optionText: 'more', isCorrect: false }, { optionText: 'most', isCorrect: true }], explanation: 'Giải thích: Dùng trạng từ "most" để nhấn mạnh.' }
              ]
            },
            {
              id: 'exam-2',
              title: 'Đề luyện chuyên sâu Reading & Grammar Master',
              duration: 45,
              category: 'TOEIC_PART',
              questions: [
                { id: '2-1', content: 'Notwithstanding the recent economic downturn, our company has reported ________ high earnings this quarter.', options: [{ optionText: 'unexpected', isCorrect: false }, { optionText: 'unexpectedly', isCorrect: true }, { optionText: 'unexpecting', isCorrect: false }, { optionText: 'unexpectedness', isCorrect: false }], explanation: '"Unexpectedly" (trạng từ) đứng trước tính từ "high" để bổ nghĩa cho nó.' }
              ]
            },
            {
              id: 'exam-3',
              title: 'Đề thi thử TOEIC Full Test 200 câu hỏi - Đề số 8',
              duration: 120,
              category: 'TOEIC_PART',
              questions: [
                { id: '3-1', content: 'The board of directors agreed to approve the proposal ________.', options: [{ optionText: 'fully', isCorrect: true }, { optionText: 'full', isCorrect: false }, { optionText: 'fulness', isCorrect: false }, { optionText: 'fullest', isCorrect: false }] }
              ]
            }
          ];

          let storedExams: any[] = [];
          const stored = localStorage.getItem('globalExams');
          if (stored) {
            try { storedExams = JSON.parse(stored); } catch (e) {}
          }

          const combined = [...MOCK_DEMO_EXAMS, ...storedExams];
          const found = combined.find(e => String(e.id) === String(editingExamId));
          if (found) {
            setTitle(found.title || '');
            setDuration(found.duration || 30);
            const loadedCat = found.category === 'MIXED' ? 'TOEIC_PART' : (found.category || 'TOEIC_PART');
            setCategory(loadedCat);
            if (found.courseId) setSelectedCourseId(Number(found.courseId));
            if (found.scopeType) {
              setScopeMode(found.scopeType);
              if (found.scopeType === 'LESSON' && found.learningModuleId) {
                setSelectedLessonId(String(found.learningModuleId));
              }
              if (found.stageId) {
                setSelectedStageId(String(found.stageId));
              }
            }
            if (found.groups && found.groups.length > 0) {
              setGroups(found.groups);
            } else if (found.questions && found.questions.length > 0) {
              const loadedGroups = reconstructGroups(found.questions, loadedCat);
              setGroups(loadedGroups);
            }
          }
        }
      };
      loadExam();
    }
  }, [editingExamId]);


  // Load draft data from backend import-draft response if provided
  useEffect(() => {
    if (importDraftData) {
      if (importDraftData.title) setTitle(importDraftData.title);
      if (importDraftData.durationMinutes || importDraftData.duration) {
        setDuration(importDraftData.durationMinutes || importDraftData.duration);
      }
      if (importDraftData.category) setCategory(importDraftData.category);
      if (importDraftData.courseId) setSelectedCourseId(Number(importDraftData.courseId));
      if (importDraftData.scopeType) setScopeMode(importDraftData.scopeType);
      if (importDraftData.stageId) setSelectedStageId(String(importDraftData.stageId));
      if (importDraftData.learningModuleId) setSelectedLessonId(String(importDraftData.learningModuleId));
      if (importDraftData.groups && importDraftData.groups.length > 0) {
        setGroups(importDraftData.groups);
      }
    }
  }, [importDraftData]);

  // Sync prefilledTitle state if it changes
  useEffect(() => {
    if (prefilledTitle && !editingExamId && !importDraftData) {
      setTitle(prefilledTitle);
    }
  }, [prefilledTitle, editingExamId, importDraftData]);

  // Automatically adjust active Part based on Category change
  useEffect(() => {
    // 1. Always adjust activePart according to category
    if (category === "VOCABULARY") {
      setActivePart(0);
    } else if (category === "GRAMMAR") {
      setActivePart(8);
    } else if (category === "LISTENING") {
      setActivePart(9);
    } else if (category === "READING") {
      setActivePart(7);
    } else {
      // MIXED / TOEIC_PART
      if (activePart < 1 || activePart > 7) {
        setActivePart(1);
      }
    }

    // 2. Only initialize groups with default/dummy questions for NEW exams
    if (editingExamId) return;

    if (category === "VOCABULARY") {
      setGroups([
        {
          id: `vocab-g-${Date.now()}`,
          toeicPart: 0,
          questions: [
            {
              id: `q-vocab-${Date.now()}-1`,
              content: '',
              difficulty: 'MEDIUM',
              explanation: '',
              options: [
                { optionText: '', isCorrect: true },
                { optionText: '', isCorrect: false },
                { optionText: '', isCorrect: false },
                { optionText: '', isCorrect: false }
              ]
            }
          ]
        }
      ]);
    } else if (category === "LISTENING") {
      setGroups([]);
    } else if (category === "READING") {
      setGroups([]);
    } else {
      setGroups([]);
    }
  }, [category, editingExamId]);

  // Group / Question Mutation Handlers
  const handleAddGroup = () => {
    // Add default group structured specifically for each Part
    const newGroup: ExamGroup = {
      id: `g-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      toeicPart: activePart,
      imageUrl: '',
      imageFileName: '',
      audioUrl: '',
      audioFileName: '',
      passageText: '',
      passageType: 'text',
      talkType: activePart === 4 ? 'announcement' : undefined,
      documents: activePart === 7 ? [
        {
          id: `doc-${Date.now()}-0`,
          docType: 'article',
          title: '',
          content: ''
        }
      ] : undefined,
      questions: Array.from({
        length: [3, 4].includes(activePart) ? 3 : (activePart === 6 ? 4 : 1)
      }).map((_, idx) => ({
        id: `q-${Date.now()}-${idx}-${Math.random().toString(36).substr(2, 9)}`,
        content: '',
        difficulty: 'MEDIUM',
        explanation: '',
        questionType: activePart === 7 ? 'detail' : (activePart === 6 ? 'word_phrase' : undefined),
        options: Array.from({ length: activePart === 2 ? 3 : 4 }).map((_, oIdx) => ({
          optionText: '',
          isCorrect: oIdx === 0
        }))
      }))
    };
    setGroups([...groups, newGroup]);
  };

  const handleRemoveGroup = (gId: string) => {
    setGroups(groups.filter(g => g.id !== gId));
    toast.success('Đã xóa câu hỏi/nhóm câu hỏi thành công!');
  };

  const handleUpdateGroup = (gId: string, fields: Partial<ExamGroup>) => {
    setGroups(groups.map(g => g.id === gId ? { ...g, ...fields } : g));
  };

  // Accessibility/Sort Order movement handlers
  const handleMoveGroupUp = (gId: string) => {
    const idx = groups.findIndex(g => g.id === gId);
    if (idx <= 0) return;
    const newGroups = [...groups];
    // Swap
    const temp = newGroups[idx];
    newGroups[idx] = newGroups[idx - 1];
    newGroups[idx - 1] = temp;
    setGroups(newGroups);
  };

  const handleMoveGroupDown = (gId: string) => {
    const idx = groups.findIndex(g => g.id === gId);
    if (idx < 0 || idx >= groups.length - 1) return;
    const newGroups = [...groups];
    const temp = newGroups[idx];
    newGroups[idx] = newGroups[idx + 1];
    newGroups[idx + 1] = temp;
    setGroups(newGroups);
  };



  // Validation engine (real-time error checking)
  const getValidationErrors = (): ValidationError[] => {
    const errorsList: ValidationError[] = [];

    // General validations
    if (!title.trim()) {
      errorsList.push({
        partNum: activePart,
        groupId: '',
        message: "Chưa đặt tiêu đề cho bài kiểm tra.",
        type: 'error'
      });
    }

    // Part-specific validation loops
    groups.forEach((g) => {
      const part = g.toeicPart;

      
      // Part 1 Photograph
      if (part === 1) {
        if (!g.imageUrl) {
          errorsList.push({
            partNum: 1,
            groupId: g.id,
            message: "Chưa tải lên ảnh minh họa bắt buộc cho tranh.",
            type: 'error'
          });
        }
        if (!g.audioUrl) {
          errorsList.push({
            partNum: 1,
            groupId: g.id,
            message: "Chưa tải lên file nghe Audio cho câu hỏi.",
            type: 'error'
          });
        }
        g.questions.forEach((q) => {
          const emptyOptsCount = q.options.filter(o => !o.optionText.trim()).length;
          if (emptyOptsCount > 0) {
            errorsList.push({
              partNum: 1,
              groupId: g.id,
              questionId: q.id,
              message: "Chưa điền đủ transcript phát biểu cho cả 4 phương án A-D.",
              type: 'error'
            });
          }
        });
      }

      // Part 2 Question Response
      if (part === 2) {
        if (!g.audioUrl) {
          errorsList.push({
            partNum: 2,
            groupId: g.id,
            message: "Chưa tải lên file audio đề bài.",
            type: 'error'
          });
        }
        g.questions.forEach((q) => {
          if (!q.content.trim()) {
            errorsList.push({
              partNum: 2,
              groupId: g.id,
              questionId: q.id,
              message: "Chưa nhập transcript câu hỏi / phát biểu.",
              type: 'error'
            });
          }
          const emptyOptsCount = q.options.slice(0, 3).filter(o => !o.optionText.trim()).length;
          if (emptyOptsCount > 0) {
            errorsList.push({
              partNum: 2,
              groupId: g.id,
              questionId: q.id,
              message: "Chưa nhập đầy đủ 3 transcript đáp án A, B, C.",
              type: 'error'
            });
          }
        });
      }

      // Part 3 & 4 Conversations / Talks
      if ([3, 4].includes(part)) {
        if (!g.audioUrl) {
          errorsList.push({
            partNum: part,
            groupId: g.id,
            message: `Chưa tải lên file audio nghe dùng chung cho ${part === 3 ? 'cuộc hội thoại' : 'bài nói'}.`,
            type: 'error'
          });
        }
        if (!g.passageText?.trim()) {
          errorsList.push({
            partNum: part,
            groupId: g.id,
            message: `Chưa nhập transcript nội dung ${part === 3 ? 'hội thoại' : 'bài nói'}.`,
            type: 'error'
          });
        }
        if (g.questions.length !== 3) {
          errorsList.push({
            partNum: part,
            groupId: g.id,
            message: `Số lượng câu hỏi con chưa đúng chuẩn preset (Yêu cầu đúng 3 câu, hiện có: ${g.questions.length} câu).`,
            type: 'warning'
          });
        }
        g.questions.forEach((q, idx) => {
          if (!q.content.trim()) {
            errorsList.push({
              partNum: part,
              groupId: g.id,
              questionId: q.id,
              message: `Câu hỏi con #${idx + 1}: Thiếu tiêu đề nội dung câu hỏi.`,
              type: 'error'
            });
          }
          const emptyOpts = q.options.filter(o => !o.optionText.trim()).length;
          if (emptyOpts > 0) {
            errorsList.push({
              partNum: part,
              groupId: g.id,
              questionId: q.id,
              message: `Câu hỏi con #${idx + 1}: Chưa nhập đầy đủ 4 phương án lựa chọn.`,
              type: 'error'
            });
          }
        });
      }

      // Part 5 Incomplete Sentences
      if (part === 5) {
        g.questions.forEach((q) => {
          if (!q.content.trim()) {
            errorsList.push({
              partNum: 5,
              groupId: g.id,
              questionId: q.id,
              message: "Chưa nhập nội dung câu hỏi điền từ.",
              type: 'error'
            });
          } else if (!q.content.includes('____')) {
            errorsList.push({
              partNum: 5,
              groupId: g.id,
              questionId: q.id,
              message: "Câu hỏi chưa chèn ký hiệu khoảng trống '____' để điền từ.",
              type: 'warning'
            });
          }
          const emptyOpts = q.options.filter(o => !o.optionText.trim()).length;
          if (emptyOpts > 0) {
            errorsList.push({
              partNum: 5,
              groupId: g.id,
              questionId: q.id,
              message: "Chưa nhập đủ 4 đáp án lựa chọn.",
              type: 'error'
            });
          }
        });
      }

      // Part 6 Text Completion
      if (part === 6) {
        if (!g.passageText?.trim()) {
          errorsList.push({
            partNum: 6,
            groupId: g.id,
            message: "Đoạn văn điền từ chưa có nội dung văn bản.",
            type: 'error'
          });
        }
        if (g.questions.length !== 4) {
          errorsList.push({
            partNum: 6,
            groupId: g.id,
            message: `Đoạn văn chưa chứa đủ 4 câu hỏi ô trống theo preset TOEIC (hiện có: ${g.questions.length} câu).`,
            type: 'warning'
          });
        }
        g.questions.forEach((q, idx) => {
          const emptyOpts = q.options.filter(o => !o.optionText.trim()).length;
          if (emptyOpts > 0) {
            errorsList.push({
              partNum: 6,
              groupId: g.id,
              questionId: q.id,
              message: `Câu hỏi con #${idx + 1}: Chưa nhập đủ 4 đáp án lựa chọn.`,
              type: 'error'
            });
          }
        });
      }

      // Part 7 Reading Comprehension
      if (part === 7) {
        const docs = g.documents || [];
        if (docs.length === 0 && !g.passageText?.trim() && !g.imageUrl) {
          errorsList.push({
            partNum: 7,
            groupId: g.id,
            message: "Chưa nhập nội dung văn bản hoặc tải ảnh tài liệu đọc hiểu.",
            type: 'error'
          });
        }
        docs.forEach((doc, dIdx) => {
          if (!doc.content.trim()) {
            errorsList.push({
              partNum: 7,
              groupId: g.id,
              message: `Tài liệu đọc hiểu #${dIdx + 1}: Nội dung trống.`,
              type: 'error'
            });
          }
        });
        g.questions.forEach((q, idx) => {
          if (!q.content.trim()) {
            errorsList.push({
              partNum: 7,
              groupId: g.id,
              questionId: q.id,
              message: `Câu hỏi con #${idx + 1}: Thiếu nội dung câu hỏi.`,
              type: 'error'
            });
          }
          const emptyOpts = q.options.filter(o => !o.optionText.trim()).length;
          if (emptyOpts > 0) {
            errorsList.push({
              partNum: 7,
              groupId: g.id,
              questionId: q.id,
              message: `Câu hỏi con #${idx + 1}: Chưa nhập đầy đủ 4 đáp án lựa chọn.`,
              type: 'error'
            });
          }
        });
      }
    });

    return errorsList;
  };

  const validationErrors = getValidationErrors();

  // Get statistics for Left Sidebar structure
  const getCompletionStatus = (): Record<number, { current: number; target: number }> => {
    const targets: Record<number, number> = {
      1: 6,
      2: 25,
      3: 39,
      4: 30,
      5: 30,
      6: 16,
      7: 54
    };

    const status: Record<number, { current: number; target: number }> = {};
    for (let part = 1; part <= 7; part++) {
      const partGroups = groups.filter(g => g.toeicPart === part);
      const totalQs = partGroups.reduce((acc, curr) => acc + curr.questions.length, 0);
      status[part] = {
        current: totalQs,
        target: targets[part] || 10
      };
    }
    return status;
  };

  const completionStatus = getCompletionStatus();

  // Get error counts by Part
  const getErrorCountsByPart = (): Record<number, number> => {
    const counts: Record<number, number> = {};
    for (let part = 1; part <= 7; part++) {
      counts[part] = validationErrors.filter(e => e.partNum === part).length;
    }
    return counts;
  };

  const errorCountsByPart = getErrorCountsByPart();

  // Flat structured questions generator for database payload
  const getFlattenedQuestions = (): any[] => {
    const flatList: any[] = [];
    let absoluteIdx = 1;

    groups.forEach(g => {
      g.questions.forEach(q => {
        let content = q.content;
        let audioUrl = q.audioUrl || '';
        let imageUrl = q.imageUrl || '';

        if (g.toeicPart === 1) {
          imageUrl = q.imageUrl || g.imageUrl || '';
          audioUrl = q.audioUrl || g.audioUrl || '';
        } else if (g.toeicPart === 2) {
          audioUrl = q.audioUrl || g.audioUrl || '';
        } else if ([3, 4, 9].includes(g.toeicPart)) {
          audioUrl = q.audioUrl || g.audioUrl || '';
          imageUrl = q.imageUrl || g.imageUrl || '';
        } else if (g.toeicPart === 6) {
          content = `${g.passageText || ''}\n\n[Blank Question]: ${q.content}`;
        } else if (g.toeicPart === 7) {
          imageUrl = q.imageUrl || g.imageUrl || '';
          if (g.passageType === 'image') {
            imageUrl = q.imageUrl || g.imageUrl || '';
          } else {
            // merge multi documents for print preview compatibility
            const docsContent = g.documents ? g.documents.map((d, dIdx) => `[Tài liệu ${dIdx + 1} - ${d.docType}]:\n${d.content}`).join('\n\n') : '';
            content = `${docsContent || g.passageText || ''}\n\n[Reading Question]: ${q.content}`;
          }
        }

        flatList.push({
          id: absoluteIdx,
          content,
          audioUrl: audioUrl || undefined,
          imageUrl: imageUrl || undefined,
          toeicPart: g.toeicPart === 0 ? undefined : g.toeicPart,
          difficulty: q.difficulty,
          explanation: q.explanation,
          orderIndex: absoluteIdx,
          options: q.options.map((o, oIdx) => ({
            id: oIdx + 1,
            optionText: o.optionText,
            isCorrect: o.isCorrect
          }))
        });

        absoluteIdx++;
      });
    });

    return flatList;
  };

  // Save/Publish database persistence trigger
  const handleSave = async (publish: boolean) => {

    // Map scope inputs to proper stageId and learningModuleId
    const stageIdValue = (selectedScope === 'STAGE' || selectedScope === 'LESSON') ? selectedStageId : null;
    const learningModuleIdValue = selectedScope === 'LESSON' ? selectedLessonId : null;

    const courseIdValue = selectedCourseId || (courses && courses.length > 0 ? Number(courses[0].id) : 1);

    const examPayload = {
      title: title || "Bài kiểm tra TOEIC mới",
      description: description || "",
      durationMinutes: duration || 30,
      type: selectedScope === 'STAGE' ? 'FULL_TEST' : 'MINI_TEST',
      category: category,
      scopeType: selectedScope,
      courseId: courseIdValue,
      stageId: stageIdValue || null,
      learningModuleId: learningModuleIdValue || null,
      isPublished: publish,
      groups: groups
    };

    try {
      if (importDraftId) {
        const savedExam = await examService.saveExamDraft(importDraftId, examPayload);
        toast.success("Đã lưu đề thi từ bản nháp import thành công!");
        onCancel();
        return;
      }

      let savedExamId = editingExamId;
      const numericId = editingExamId ? parseInt(String(editingExamId).replace(/\D/g, '')) : NaN;

      if (editingExamId && !isNaN(numericId)) {
        // Call update API
        const res = await examService.updateExam(numericId, examPayload);
        savedExamId = res.id;
      } else {
        // Call create API
        const res = await examService.createExam(examPayload);
        savedExamId = res.id;
      }

      if (publish && savedExamId) {
        // Call publish API
        await examService.publishExam(Number(savedExamId));
      }

      toast.success(publish ? "Xuất bản bài kiểm tra thành công!" : "Lưu nháp bài kiểm tra thành công!");
      onCancel();
    } catch (err: any) {
      console.error("Error saving/publishing exam:", err);
      const errMsg = err.response?.data?.message || err.message || "Lỗi lưu trữ bài kiểm tra";
      toast.error(errMsg, { duration: 6000 });
    }
  };

  const handleCancelClick = async () => {
    if (importDraftId) {
      try {
        await examService.cancelExamDraft(importDraftId);
        toast.info("Đã hủy bản nháp import.");
      } catch (err) {
        console.warn("Error cancelling import draft:", err);
      }
    }
    onCancel();
  };


  // Derive Part Label details
  const getPartDetails = (partNum: number) => {
    const details: Record<number, { label: string; desc: string; countLabel: string }> = {
      1: {
        label: "Part 1: Photographs (Ảnh mô tả tranh)",
        desc: "Hãy chọn ảnh và audio nghe phù hợp. Giáo viên điền transcript cho cả 4 phương án lựa chọn và khoanh tròn đáp án phát biểu mô tả đúng nhất.",
        countLabel: "câu hỏi tranh"
      },
      2: {
        label: "Part 2: Question-Response (Hỏi đáp)",
        desc: "Câu hỏi nghe hiểu phản hồi. Chú ý chỉ hiển thị 3 phương án lựa chọn A, B, C. Transcript câu hỏi sẽ hiển thị ở đáp án giải thích.",
        countLabel: "câu hỏi phản hồi"
      },
      3: {
        label: "Part 3: Conversations (Hội thoại ngắn)",
        desc: "Mỗi nhóm tương ứng với 1 đoạn hội thoại dùng chung Audio và Transcript, chứa chính xác 3 câu hỏi trắc nghiệm A-D.",
        countLabel: "đoạn hội thoại"
      },
      4: {
        label: "Part 4: Short Talks (Bài nói ngắn)",
        desc: "Giống với Part 3 nhưng áp dụng cho 1 bài nói đơn phương hướng dẫn, thông báo hoặc tin tức. Định cấu hình thể loại bài nói.",
        countLabel: "bài nói ngắn"
      },
      5: {
        label: "Part 5: Incomplete Sentences (Điền câu khuyết)",
        desc: "Nhập nội dung câu chưa hoàn thành. Giáo viên có thể chèn nhanh ô trống bằng nút trợ giúp. Không hiển thị tệp đính kèm.",
        countLabel: "câu trắc nghiệm lẻ"
      },
      6: {
        label: "Part 6: Text Completion (Hoàn thành đoạn văn)",
        desc: "Biên soạn đoạn văn điền từ. Đoạn văn chứa 4 vị trí ô trống tương ứng với 4 câu hỏi điền từ hoặc chèn câu con bên phải.",
        countLabel: "đoạn văn điền từ"
      },
      7: {
        label: "Part 7: Reading Comprehension (Đọc hiểu văn bản)",
        desc: "Đọc hiểu đơn đoạn, đoạn kép hoặc đoạn ba. Thiết lập các tệp tài liệu đọc, chỉ định nguồn tài liệu chứa bằng chứng cho câu trả lời.",
        countLabel: "bài đọc hiểu"
      }
    };
    return details[partNum] || { label: `Part ${partNum}`, desc: "Trình biên soạn câu hỏi.", countLabel: "câu hỏi" };
  };

  const handleHomeNavigate = () => {
    handleCancelClick();
    useAppStore.getState().setActiveTab('home');
    useAppStore.getState().setHideSidebar(false);
  };

  const partDetails = getPartDetails(activePart);
  const activePartGroups = groups.filter(g => g.toeicPart === activePart);

  return (
    <div className="space-y-3.5 animate-fadeIn">
      {/* Quay lại quản lý đề thi */}
      <div className="flex items-center">
        <button
          type="button"
          onClick={handleCancelClick}
          className="inline-flex items-center gap-1.5 text-slate-500 hover:text-slate-800 font-extrabold text-[12px] cursor-pointer transition py-1"
        >
          <ArrowLeft className="w-4 h-4" />
          Quay lại quản lý đề thi
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start text-left">
      
      {/* ═══ REGION 1: LEFT SIDEBAR - EXAM STRUCTURE & GENERAL CONFIG ═══ */}
      <div className="lg:col-span-3">
        <ExamStructureSidebar
          title={title}
          setTitle={setTitle}
          duration={duration}
          setDuration={setDuration}
          category={category}
          setCategory={setCategory}
          activePart={activePart}
          setActivePart={setActivePart}
          errorCounts={errorCountsByPart}
          completionStatus={completionStatus}
          onHomeClick={handleHomeNavigate}
          courses={courses}
          selectedCourseId={selectedCourseId}
          setSelectedCourseId={setSelectedCourseId}
          selectedStageId={selectedStageId}
          setSelectedStageId={setSelectedStageId}
          selectedLessonId={selectedLessonId}
          setSelectedLessonId={setSelectedLessonId}
          scopeMode={scopeMode}
          setScopeMode={setScopeMode}
          isImportDraft={!!importDraftId}
        />
      </div>

      {/* ═══ REGION 2: CENTER AREA - ACTIVE PART CONTENT EDITOR ═══ */}
      <div className={`${category === 'TOEIC_PART' || category === 'MIXED' ? 'lg:col-span-7' : 'lg:col-span-9'} space-y-4`}>
        {category === 'TOEIC_PART' || category === 'MIXED' ? (
          <>
            <ExamEditorHeader
              partNum={activePart}
              partLabel={partDetails.label}
              partDesc={partDetails.desc}
              itemsCount={activePartGroups.length}
              itemsCountLabel={partDetails.countLabel}
              onAddClick={handleAddGroup}
              onPreviewClick={() => setShowPreviewDrawer(true)}
            />

            {/* Dynamic Part Editor Swapper */}
            <div className="min-h-[50vh]">
              {activePart === 1 && (
                <Part1PhotographEditor
                  groups={activePartGroups}
                  onAddGroup={handleAddGroup}
                  onRemoveGroup={handleRemoveGroup}
                  onUpdateGroup={handleUpdateGroup}
                  onMoveGroupUp={handleMoveGroupUp}
                  onMoveGroupDown={handleMoveGroupDown}
                  errors={validationErrors}
                />
              )}
              {activePart === 2 && (
                <Part2QuestionResponseEditor
                  groups={activePartGroups}
                  onAddGroup={handleAddGroup}
                  onRemoveGroup={handleRemoveGroup}
                  onUpdateGroup={handleUpdateGroup}
                  onMoveGroupUp={handleMoveGroupUp}
                  onMoveGroupDown={handleMoveGroupDown}
                  errors={validationErrors}
                />
              )}
              {activePart === 3 && (
                <Part3ConversationEditor
                  groups={activePartGroups}
                  onAddGroup={handleAddGroup}
                  onRemoveGroup={handleRemoveGroup}
                  onUpdateGroup={handleUpdateGroup}
                  onMoveGroupUp={handleMoveGroupUp}
                  onMoveGroupDown={handleMoveGroupDown}
                  errors={validationErrors}
                />
              )}
              {activePart === 4 && (
                <Part4TalkEditor
                  groups={activePartGroups}
                  onAddGroup={handleAddGroup}
                  onRemoveGroup={handleRemoveGroup}
                  onUpdateGroup={handleUpdateGroup}
                  onMoveGroupUp={handleMoveGroupUp}
                  onMoveGroupDown={handleMoveGroupDown}
                  errors={validationErrors}
                />
              )}
              {activePart === 5 && (
                <Part5IncompleteSentenceEditor
                  groups={activePartGroups}
                  onAddGroup={handleAddGroup}
                  onRemoveGroup={handleRemoveGroup}
                  onUpdateGroup={handleUpdateGroup}
                  onMoveGroupUp={handleMoveGroupUp}
                  onMoveGroupDown={handleMoveGroupDown}
                  errors={validationErrors}
                />
              )}
              {activePart === 6 && (
                <Part6TextCompletionEditor
                  groups={activePartGroups}
                  onAddGroup={handleAddGroup}
                  onRemoveGroup={handleRemoveGroup}
                  onUpdateGroup={handleUpdateGroup}
                  onMoveGroupUp={handleMoveGroupUp}
                  onMoveGroupDown={handleMoveGroupDown}
                  errors={validationErrors}
                />
              )}
              {activePart === 7 && (
                <Part7ReadingEditor
                  groups={activePartGroups}
                  onAddGroup={handleAddGroup}
                  onRemoveGroup={handleRemoveGroup}
                  onUpdateGroup={handleUpdateGroup}
                  onMoveGroupUp={handleMoveGroupUp}
                  onMoveGroupDown={handleMoveGroupDown}
                  errors={validationErrors}
                />
              )}
            </div>
          </>
        ) : (
          <div className="min-h-[50vh]">
            {category === 'FULL_SKILL' && (
              <FullSkillEditorComponent
                groups={groups}
                setGroups={setGroups}
              />
            )}
            {category === 'VOCABULARY' && (
              <SimpleQuestionEditor
                categoryName="Từ vựng"
                questions={groups.find(g => g.toeicPart === 0)?.questions || []}
                onUpdateQuestions={(qs) => handleUpdateSimpleQuestions(0, qs)}
              />
            )}
            {category === 'GRAMMAR' && (
              <SimpleQuestionEditor
                categoryName="Ngữ pháp"
                questions={groups.find(g => g.toeicPart === 8)?.questions || []}
                onUpdateQuestions={(qs) => handleUpdateSimpleQuestions(8, qs)}
              />
            )}
            {category === 'LISTENING' && (
              <ListeningEditorComponent
                group={groups.find(g => g.toeicPart === 9) || { toeicPart: 9, questions: [] }}
                onUpdateFields={(fields) => handleUpdateSimpleFields(9, fields)}
                onUpdateQuestions={(qs) => handleUpdateSimpleQuestions(9, qs)}
              />
            )}
            {category === 'READING' && (
              <ReadingEditorComponent
                group={groups.find(g => g.toeicPart === 7) || { toeicPart: 7, questions: [] }}
                onUpdateFields={(fields) => handleUpdateSimpleFields(7, fields)}
                onUpdateQuestions={(qs) => handleUpdateSimpleQuestions(7, qs)}
              />
            )}
          </div>
        )}

        {/* Sticky footer action triggers */}
        <ExamActionBar
          hidePublish={!!importDraftId}
          saveLabel={importDraftId ? "Lưu đề thi từ bản nháp" : "Lưu bản nháp"}
          onCancel={handleCancelClick}
          onSaveDraft={() => handleSave(false)}
          onPreview={() => setShowPreviewDrawer(true)}
          onPublish={() => handleSave(true)}
        />
      </div>

      {/* ═══ REGION 3: RIGHT SIDEBAR - REAL-TIME VALIDATION & CONTROL ═══ */}
      {(category === 'TOEIC_PART' || category === 'MIXED') && (
        <div className="lg:col-span-2">
          <ExamValidationSidebar
            errors={validationErrors}
            setActivePart={setActivePart}
            onOpenPreview={() => setShowPreviewDrawer(true)}
            completionStatus={completionStatus}
          />
        </div>
      )}



      <PreviewExamDrawer
        isOpen={showPreviewDrawer}
        onClose={() => setShowPreviewDrawer(false)}
        title={title}
        description={description}
        duration={duration}
        category={category}
        groups={groups}
      />

      </div>
    </div>
  );
}
