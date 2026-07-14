import React, { useState } from 'react';
import { 
  GraduationCap, ArrowLeft, Folder, Pencil, Trash2, FileText,
  Languages, BookCheck, BookOpen, Headphones, Sparkles, Plus,
  ChevronRight, Save, BookMarked, ListChecks
} from 'lucide-react';
import { type CourseItem, type TopicItem } from '../Course/types';
import { lessonService } from '../../services/lesson.service';

interface CurriculumBuilderStage2Props {
  courses: CourseItem[];
  updateGlobalCourses: (newCourses: CourseItem[]) => void;
  curriculumCourseId: number;
  setActiveTeacherView: (view: 'list' | 'create-form' | 'curriculum-builder' | 'curriculum-builder-stage3') => void;
  handleOpenContentTopic: (stageId: string, moduleId: string, topic: TopicItem, moduleType: string) => void;
}

export default function CurriculumBuilderStage2({ courses, updateGlobalCourses, curriculumCourseId, setActiveTeacherView, handleOpenContentTopic }: CurriculumBuilderStage2Props) {
  const builderCourse = courses.find(c => c.id === curriculumCourseId)!;
  const [selectedStageId, setSelectedStageId] = useState<string | null>(builderCourse?.stages[0]?.id || null);
  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(null);
  const [newStageTitle, setNewStageTitle] = useState('');
  const [newStageDesc, setNewStageDesc] = useState('');
  const [newModuleTitle, setNewModuleTitle] = useState('');
  const [newModuleDesc, setNewModuleDesc] = useState('');
  const [newModuleContentType, setNewModuleContentType] = useState<'VOCABULARY' | 'GRAMMAR' | 'READING' | 'LISTENING' | 'MIXED'>('VOCABULARY');
  const [newModuleIsLocked, setNewModuleIsLocked] = useState(false);
  const [newTopicTitle, setNewTopicTitle] = useState('');
  const [newTopicType, setNewTopicType] = useState<'VOCABULARY' | 'GRAMMAR' | 'READING' | 'LISTENING'>('VOCABULARY');
  const [editingStageId, setEditingStageId] = useState<string | null>(null);
  const [editingStageTitle, setEditingStageTitle] = useState('');
  const [editingStageDesc, setEditingStageDesc] = useState('');
  const [editingModuleId, setEditingModuleId] = useState<string | null>(null);
  const [editingModuleTitle, setEditingModuleTitle] = useState('');
  const [editingModuleDesc, setEditingModuleDesc] = useState('');
  const [editingModuleIsLocked, setEditingModuleIsLocked] = useState(false);
  const [editingTopicId, setEditingTopicId] = useState<string | null>(null);
  const [editingTopicTitle, setEditingTopicTitle] = useState('');
  const [editingTopicType, setEditingTopicType] = useState<'VOCABULARY' | 'GRAMMAR' | 'READING' | 'LISTENING'>('VOCABULARY');

  const ctLabels: Record<string, string> = {
    VOCABULARY: 'Từ vựng', GRAMMAR: 'Ngữ pháp', READING: 'Bài đọc', LISTENING: 'Bài nghe', MIXED: 'Tổng hợp'
  };
  const contentTypeIcons: Record<string, React.ComponentType<{ className?: string }>> = {
    VOCABULARY: Languages, GRAMMAR: BookCheck, READING: BookOpen, LISTENING: Headphones, MIXED: Sparkles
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

  const handleAddStage = async () => {
    if (!newStageTitle.trim()) return;
    try {
      const newStage = await lessonService.saveStage(curriculumCourseId, {
        title: newStageTitle,
        description: newStageDesc,
        orderIndex: builderCourse.stages.length + 1
      });
      const updated = courses.map(c => c.id === curriculumCourseId ? { ...c, stages: [...c.stages, newStage] } : c);
      updateGlobalCourses(updated); setNewStageTitle(''); setNewStageDesc(''); setSelectedStageId(newStage.id);
    } catch (err) {
      alert('Thêm chương thất bại: ' + (err as Error).message);
    }
  };
  const handleDeleteStage = async (stageId: string) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa chương học này?')) {
      try {
        await lessonService.deleteStage(stageId);
        const updated = courses.map(c => c.id === curriculumCourseId ? { ...c, stages: c.stages.filter(s => s.id !== stageId) } : c);
        updateGlobalCourses(updated); if (selectedStageId === stageId) setSelectedStageId(null);
      } catch (err) {
        alert('Xóa chương thất bại: ' + (err as Error).message);
      }
    }
  };
  const handleSaveEditStage = async (stageId: string) => {
    try {
      const saved = await lessonService.saveStage(curriculumCourseId, {
        id: stageId,
        title: editingStageTitle,
        description: editingStageDesc
      });
      const updated = courses.map(c => c.id === curriculumCourseId ? { ...c, stages: c.stages.map(s => s.id === stageId ? { ...s, title: saved.title, description: saved.description } : s) } : c);
      updateGlobalCourses(updated); setEditingStageId(null);
    } catch (err) {
      alert('Lưu thay đổi chương thất bại: ' + (err as Error).message);
    }
  };
  const handleAddModule = async () => {
    if (!newModuleTitle.trim() || !selectedStageId) return;
    try {
      const saved = await lessonService.saveModule(selectedStageId, {
        title: newModuleTitle,
        description: newModuleDesc,
        orderIndex: 1,
        isLocked: newModuleIsLocked
      });
      const updated = courses.map(c => c.id === curriculumCourseId ? { ...c, stages: c.stages.map(st => st.id === selectedStageId ? { ...st, modules: [...st.modules, saved] } : st) } : c);
      updateGlobalCourses(updated); setSelectedModuleId(saved.id); setNewModuleTitle(''); setNewModuleDesc(''); setNewModuleIsLocked(false);
    } catch (err) {
      alert('Thêm bài học thất bại: ' + (err as Error).message);
    }
  };
  const handleDeleteModule = async (stageId: string, moduleId: string) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa bài học này?')) {
      try {
        await lessonService.deleteModule(moduleId);
        const updated = courses.map(c => c.id === curriculumCourseId ? { ...c, stages: c.stages.map(s => s.id === stageId ? { ...s, modules: s.modules.filter(m => m.id !== moduleId) } : s) } : c);
        updateGlobalCourses(updated); if (selectedModuleId === moduleId) setSelectedModuleId(null);
      } catch (err) {
        alert('Xóa bài học thất bại: ' + (err as Error).message);
      }
    }
  };
  const handleSaveEditModule = async (stageId: string, moduleId: string) => {
    try {
      const saved = await lessonService.saveModule(stageId, {
        id: moduleId,
        title: editingModuleTitle,
        description: editingModuleDesc,
        isLocked: editingModuleIsLocked
      });
      const updated = courses.map(c => c.id === curriculumCourseId ? { ...c, stages: c.stages.map(s => s.id === stageId ? { ...s, modules: s.modules.map(m => m.id === moduleId ? saved : m) } : s) } : c);
      updateGlobalCourses(updated); setEditingModuleId(null);
    } catch (err) {
      alert('Lưu bài học thất bại: ' + (err as Error).message);
    }
  };
  const handleAddTopic = async (stageId: string, moduleId: string) => {
    if (!newTopicTitle.trim()) return;

    let defaultData: any[] = [];
    if (newTopicType === 'VOCABULARY') {
      defaultData = [{ word: 'Từ mới', meaning: 'Ý nghĩa của từ', phonetic: '', example: '', exampleMeaning: '', note: 'Noun' }];
    } else if (newTopicType === 'GRAMMAR') {
      defaultData = [{ itemType: 'GRAMMAR_DOCUMENT', title: 'Tài liệu đính kèm', documentName: 'tailieu.pdf', documentUrl: 'https://example.com/grammar_placeholder.pdf' }];
    } else if (newTopicType === 'READING') {
      defaultData = [{
        itemType: 'READING_PASSAGE',
        title: newTopicTitle,
        passageText: 'Nội dung bài đọc đang được biên soạn...',
        questions: [{
          id: 'q-initial',
          question: 'Câu hỏi đọc hiểu mẫu?',
          options: ['Đáp án A', 'Đáp án B', 'Đáp án C', 'Đáp án D'],
          correctOption: 'A',
          explanation: ''
        }]
      }];
    } else if (newTopicType === 'LISTENING') {
      defaultData = [{ itemType: 'LISTENING_QUESTION', question: 'Câu hỏi luyện nghe?', options: ['Đáp án A', 'Đáp án B', 'Đáp án C', 'Đáp án D'], correctOption: 'A', explanation: '', audioUrl: 'https://example.com/audio_placeholder.mp3', imageUrl: 'https://example.com/image_placeholder.png' }];
    } else {
      defaultData = [{ word: 'Từ mới', meaning: 'Ý nghĩa của từ', note: 'Noun' }];
    }

    try {
      const saved = await lessonService.saveTopic(moduleId, {
        title: newTopicTitle,
        topicType: newTopicType,
        contentType: newTopicType,
        data: defaultData
      });
      const updated = courses.map(c => c.id === curriculumCourseId ? { ...c, stages: c.stages.map(s => s.id === stageId ? { ...s, modules: s.modules.map(m => m.id === moduleId ? { ...m, topics: [...(m.topics || []), saved] } : m) } : s) } : c);
      updateGlobalCourses(updated); setNewTopicTitle('');
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.error || err.message;
      alert('Thêm chủ đề thất bại: ' + msg);
    }
  };
  const handleDeleteTopic = async (stageId: string, moduleId: string, topicId: string) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa chủ đề này?')) {
      try {
        await lessonService.deleteTopic(topicId);
        const updated = courses.map(c => c.id === curriculumCourseId ? { ...c, stages: c.stages.map(s => s.id === stageId ? { ...s, modules: s.modules.map(m => m.id === moduleId ? { ...m, topics: (m.topics || []).filter(t => t.id !== topicId) } : m) } : s) } : c);
        updateGlobalCourses(updated);
      } catch (err) {
        alert('Xóa chủ đề thất bại: ' + (err as Error).message);
      }
    }
  };
  const handleSaveEditTopic = async (stageId: string, moduleId: string, topicId: string) => {
    try {
      const saved = await lessonService.saveTopic(moduleId, {
        id: topicId,
        title: editingTopicTitle,
        topicType: editingTopicType,
        contentType: editingTopicType
      });
      const updated = courses.map(c => c.id === curriculumCourseId ? { ...c, stages: c.stages.map(s => s.id === stageId ? { ...s, modules: s.modules.map(m => m.id === moduleId ? { ...m, topics: (m.topics || []).map(t => t.id === topicId ? { ...t, title: saved.title, topicType: saved.topicType, contentType: saved.contentType } : t) } : m) } : s) } : c);
      updateGlobalCourses(updated); setEditingTopicId(null);
    } catch (err) {
      alert('Lưu chủ đề thất bại: ' + (err as Error).message);
    }
  };

  const activeStage = builderCourse.stages.find(s => s.id === selectedStageId);
  const activeMod = activeStage?.modules.find(m => m.id === selectedModuleId);
  const inp = 'w-full bg-white border border-[#E5E7EB] focus:border-[#6D4AFF] focus:ring-1 focus:ring-[#6D4AFF]/20 rounded-lg px-3.5 py-2 text-[12.5px] outline-none text-[#111827] placeholder-[#9CA3AF] transition';
  const lbTypes = [['VOCABULARY', 'Từ vựng'], ['GRAMMAR', 'Ngữ pháp'], ['LISTENING', 'Nghe'], ['READING', 'Đọc']] as const;

  return (
    <div className="text-left space-y-4 animate-fadeIn">

      {/* COMPACT HEADER */}
      <div className="relative overflow-hidden rounded-xl shadow-lg" style={{background: 'linear-gradient(135deg,#1e0a4a 0%,#2d1578 55%,#4c1d95 100%)'}}>
        <div className="px-5 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button onClick={() => setActiveTeacherView('list')} className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 text-white transition cursor-pointer border border-white/20">
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div className="w-9 h-9 rounded-lg bg-white/15 border border-white/20 flex items-center justify-center">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-1.5 mb-0.5">
                  <span className="text-[9.5px] font-bold uppercase tracking-widest bg-white/20 text-white/90 px-2 py-0.5 rounded-full">Giai đoạn 2</span>
                  <ChevronRight className="w-2.5 h-2.5 text-white/35" />
                  <span className="text-[9.5px] font-bold uppercase tracking-widest bg-white/10 text-white/55 px-2 py-0.5 rounded-full">Curriculum Builder</span>
                </div>
                <h3 className="text-[16px] font-black text-white truncate max-w-xs sm:max-w-md leading-tight">{builderCourse.title}</h3>
                <p className="text-[10.5px] text-white/50 mt-0.5">Xây dựng chương trình: Chương → Bài học → Chủ đề</p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => {
                  const upd = courses.map(c => c.id === builderCourse.id ? { ...c, status: 'draft' as const } : c);
                  updateGlobalCourses(upd);
                  alert('Đã lưu nháp giáo trình thành công!');
                  setActiveTeacherView('list');
                }}
                className="flex items-center gap-1.5 text-[12px] font-bold text-white/75 hover:text-white border border-white/20 bg-white/10 hover:bg-white/20 px-3.5 py-1.5 rounded-lg transition cursor-pointer active:scale-95"
              >
                <Save className="w-3 h-3" /> Lưu nháp
              </button>
              <button
                onClick={() => {
                  const fs = builderCourse.stages[0];
                  const fm = fs?.modules[0];
                  const ft = fm?.topics?.[0];
                  if (fs && fm && ft) {
                    handleOpenContentTopic(fs.id, fm.id, ft, ft.topicType || ft.contentType || 'VOCABULARY');
                  } else {
                    alert('Vui lòng thêm Chương, Bài học và Chủ đề để soạn học liệu!');
                  }
                }}
                className="flex items-center gap-1.5 text-[12px] font-bold text-white px-3.5 py-1.5 rounded-lg cursor-pointer active:scale-95 shadow-md"
                style={{background: 'linear-gradient(135deg,#a78bfa,#6D4AFF)'}}
              >
                <Sparkles className="w-3 h-3" /> Soạn học liệu (Giai đoạn 3) <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* step bar */}
          <div className="flex items-center mt-3.5 gap-1">
            {([['Thông tin', FileText, true, false], ['Giáo trình', BookMarked, false, true], ['Học liệu', ListChecks, false, false]] as any[]).map(([lbl, Icon, done, active], i, arr) => (
              <React.Fragment key={i}>
                <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${active ? 'bg-white text-[#6D4AFF] shadow-sm' : done ? 'bg-white/20 text-white' : 'bg-white/8 text-white/35'}`}>
                  <Icon className="w-2.5 h-2.5" />{lbl}
                </div>
                {i < arr.length - 1 && <div className={`flex-1 h-px ${done ? 'bg-white/30' : 'bg-white/10'}`} />}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* THREE COLUMN GRID */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">

        {/* PANEL 1: CHAPTERS */}
        <div className="xl:col-span-4 space-y-2.5">
          <div className="flex items-center gap-2 px-0.5">
            <div className="w-6 h-6 rounded-md bg-[#6D4AFF]/10 border border-[#6D4AFF]/20 flex items-center justify-center">
              <Folder className="w-3 h-3 text-[#6D4AFF]" />
            </div>
            <span className="text-[11px] font-black text-[#6D4AFF] uppercase tracking-wider">Chương</span>
            <span className="ml-auto text-[10px] font-bold bg-[#6D4AFF]/8 text-[#6D4AFF] px-1.5 py-0.5 rounded-full border border-[#6D4AFF]/15">{builderCourse.stages.length}</span>
          </div>
          <div className="bg-white rounded-xl p-4 space-y-2.5 shadow-sm border border-[#E5E7EB]">
            <input type="text" placeholder="Tên chương (VD: Chương 1: Nền tảng TOEIC)" value={newStageTitle} onChange={e => setNewStageTitle(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAddStage()} className={inp} />
            <input type="text" placeholder="Mô tả chương (tùy chọn)" value={newStageDesc} onChange={e => setNewStageDesc(e.target.value)} className={inp} />
            <button onClick={handleAddStage} disabled={!newStageTitle.trim()} className="w-full disabled:opacity-30 disabled:pointer-events-none text-white text-[12.5px] font-bold py-2 rounded-lg transition cursor-pointer flex items-center justify-center gap-1.5" style={{background: 'linear-gradient(135deg,#6D4AFF,#5A3EE3)'}}>
              <Plus className="w-3.5 h-3.5" /> Thêm chương
            </button>
          </div>
          <div className="space-y-1.5">
            {builderCourse.stages.length === 0 ? (
              <div className="border border-dashed border-[#E5E7EB] bg-slate-50 rounded-xl p-6 text-center">
                <p className="text-[12px] text-[#9CA3AF]">Chưa có chương nào. Thêm chương đầu tiên!</p>
              </div>
            ) : builderCourse.stages.map((stage, sIdx) => (
              <div key={stage.id} className={`rounded-xl border transition-all overflow-hidden ${selectedStageId === stage.id ? 'border-[#6D4AFF] bg-[#6D4AFF]/5 shadow-sm' : 'bg-white border-[#E5E7EB] hover:border-[#6D4AFF]/30'}`}>
                {editingStageId === stage.id ? (
                  <div className="p-3 space-y-2 bg-white">
                    <input autoFocus value={editingStageTitle} onChange={e => setEditingStageTitle(e.target.value)} className={inp} />
                    <input value={editingStageDesc} onChange={e => setEditingStageDesc(e.target.value)} placeholder="Mô tả..." className={inp} />
                    <div className="flex gap-2">
                      <button onClick={() => handleSaveEditStage(stage.id)} className="flex-1 bg-[#6D4AFF] hover:bg-[#5A3EE3] text-white text-[12px] font-bold py-1.5 rounded-lg cursor-pointer">Lưu</button>
                      <button onClick={() => setEditingStageId(null)} className="flex-1 bg-slate-100 text-[#6B7280] text-[12px] font-bold py-1.5 rounded-lg cursor-pointer">Huỷ</button>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 cursor-pointer" onClick={() => { setSelectedStageId(stage.id === selectedStageId ? null : stage.id); setSelectedModuleId(null); }}>
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="text-[9.5px] font-black text-white bg-[#6D4AFF] px-1.5 py-0.5 rounded-md">CH.{sIdx + 1}</span>
                          <p className="font-bold text-[12.5px] text-[#111827] truncate">{stage.title}</p>
                        </div>
                        {stage.description && <p className="text-[11px] text-[#9CA3AF] truncate pl-7">{stage.description}</p>}
                        <p className="text-[10.5px] text-[#6B7280] mt-1 pl-7"><strong className="text-[#6D4AFF]">{stage.modules.length}</strong> bài học</p>
                      </div>
                      <div className="flex gap-0.5 shrink-0" onClick={e => e.stopPropagation()}>
                        <button onClick={() => { setEditingStageId(stage.id); setEditingStageTitle(stage.title); setEditingStageDesc(stage.description); }} className="w-6 h-6 flex items-center justify-center rounded-md text-[#9CA3AF] hover:text-[#6D4AFF] hover:bg-[#6D4AFF]/8 cursor-pointer transition"><Pencil className="w-2.5 h-2.5" /></button>
                        <button onClick={() => { if(window.confirm(`Xóa chương "${stage.title}"?`)) handleDeleteStage(stage.id); }} className="w-6 h-6 flex items-center justify-center rounded-md text-[#9CA3AF] hover:text-rose-500 hover:bg-rose-50 cursor-pointer transition"><Trash2 className="w-2.5 h-2.5" /></button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* PANEL 2: MODULES */}
        <div className="xl:col-span-4 space-y-2.5">
          <div className="flex items-center gap-2 px-0.5">
            <div className="w-6 h-6 rounded-md bg-emerald-50 border border-emerald-200 flex items-center justify-center">
              <FileText className="w-3 h-3 text-emerald-600" />
            </div>
            <span className="text-[11px] font-black text-emerald-700 uppercase tracking-wider">Bài học</span>
            <span className="ml-auto text-[10px] font-bold bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded-full border border-emerald-200">{activeStage ? activeStage.modules.length : 0}</span>
          </div>
          {!selectedStageId ? (
            <div className="border border-dashed border-[#E5E7EB] bg-slate-50 rounded-xl p-8 text-center">
              <p className="text-[12px] text-[#9CA3AF]">Chọn một chương trước</p>
            </div>
          ) : (
            <>
              <div className="bg-white rounded-xl p-4 space-y-2.5 shadow-sm border border-[#E5E7EB]">
                <input type="text" placeholder="Tên bài học (VD: Bài 1: Từ vựng Office)" value={newModuleTitle} onChange={e => setNewModuleTitle(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAddModule()} className={inp} />
                <input type="text" placeholder="Mô tả tóm tắt..." value={newModuleDesc} onChange={e => setNewModuleDesc(e.target.value)} className={inp} />
                <button onClick={handleAddModule} disabled={!newModuleTitle.trim()} className="w-full disabled:opacity-30 disabled:pointer-events-none text-white text-[12.5px] font-bold py-2 rounded-lg cursor-pointer flex items-center justify-center gap-1.5" style={{background: 'linear-gradient(135deg,#10B981,#059669)'}}>
                  <Plus className="w-3.5 h-3.5" /> Thêm bài học
                </button>
              </div>
              <div className="space-y-1.5">
                {activeStage?.modules.length === 0 ? (
                  <div className="border border-dashed border-[#E5E7EB] bg-white rounded-xl p-6 text-center">
                    <p className="text-[12px] text-[#9CA3AF]">Chương chưa có bài học</p>
                  </div>
                ) : activeStage?.modules.map((mod, mIdx) => {
                  const isSel = selectedModuleId === mod.id;
                  return (
                    <div key={mod.id} className={`rounded-xl border overflow-hidden transition-all ${isSel ? 'shadow-sm bg-white border-emerald-500' : 'bg-white border-[#E5E7EB] hover:border-slate-300'}`}>
                      {editingModuleId === mod.id ? (
                        <div className="p-3 space-y-2 bg-white">
                          <input autoFocus value={editingModuleTitle} onChange={e => setEditingModuleTitle(e.target.value)} className={inp} />
                          <input value={editingModuleDesc} onChange={e => setEditingModuleDesc(e.target.value)} className={inp} />
                          <div className="flex gap-2">
                            <button onClick={() => handleSaveEditModule(activeStage.id, mod.id)} className="flex-1 bg-emerald-500 text-white text-[12px] font-bold py-1.5 rounded-lg cursor-pointer">Lưu</button>
                            <button onClick={() => setEditingModuleId(null)} className="flex-1 bg-slate-100 text-[#6B7280] text-[12px] font-bold py-1.5 rounded-lg cursor-pointer">Huỷ</button>
                          </div>
                        </div>
                      ) : (
                        <div className="cursor-pointer" onClick={() => setSelectedModuleId(mod.id === selectedModuleId ? null : mod.id)}>
                          {isSel && <div className="h-0.5 bg-emerald-500" />}
                          <div className="p-3 flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5 mb-0.5">
                                <span className="text-[9.5px] font-black text-white px-1.5 py-0.5 rounded-md bg-emerald-500">#{mIdx+1}</span>
                                <p className="font-bold text-[12.5px] text-[#111827] truncate">{mod.title}</p>
                              </div>
                              {mod.description && <p className="text-[11px] text-[#9CA3AF] truncate pl-7">{mod.description}</p>}
                            </div>
                            <div className="flex gap-0.5 shrink-0" onClick={e => e.stopPropagation()}>
                              <button onClick={() => { setEditingModuleId(mod.id); setEditingModuleTitle(mod.title); setEditingModuleDesc(mod.description); setEditingModuleIsLocked(mod.isLocked); }} className="w-6 h-6 flex items-center justify-center rounded-md text-[#9CA3AF] hover:text-emerald-600 hover:bg-emerald-50 cursor-pointer transition"><Pencil className="w-2.5 h-2.5" /></button>
                              <button onClick={() => { if(window.confirm(`Xóa bài học "${mod.title}"?`)) handleDeleteModule(activeStage.id, mod.id); }} className="w-6 h-6 flex items-center justify-center rounded-md text-[#9CA3AF] hover:text-rose-500 hover:bg-rose-50 cursor-pointer transition"><Trash2 className="w-2.5 h-2.5" /></button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* PANEL 3: TOPICS */}
        <div className="xl:col-span-4 space-y-2.5">
          <div className="flex items-center gap-2 px-0.5">
            <div className="w-6 h-6 rounded-md bg-indigo-50 border border-indigo-200 flex items-center justify-center">
              <Sparkles className="w-3 h-3 text-indigo-600" />
            </div>
            <span className="text-[11px] font-black text-indigo-700 uppercase tracking-wider">Chủ đề</span>
            <span className="ml-auto text-[10px] font-bold bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded-full border border-indigo-200">{activeMod ? (activeMod.topics?.length || 0) : 0}</span>
          </div>
          {!selectedModuleId ? (
            <div className="border border-dashed border-[#E5E7EB] bg-slate-50 rounded-xl p-8 text-center">
              <p className="text-[12px] text-[#9CA3AF]">Chọn một bài học trước</p>
            </div>
          ) : (
            <>
              <div className="bg-white rounded-xl p-4 space-y-2.5 shadow-sm border border-[#E5E7EB]">
                <input type="text" placeholder="Tên chủ đề (VD: Từ vựng phần 1)" value={newTopicTitle} onChange={e => setNewTopicTitle(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAddTopic(activeStage!.id, activeMod!.id)} className={inp} />
                <div>
                  <label className="text-[9.5px] text-[#9CA3AF] font-bold uppercase tracking-wider block mb-1.5">Loại chủ đề</label>
                  <div className="flex flex-wrap gap-1.5">
                    {lbTypes.map(([val, label]) => (
                      <button key={val} type="button" onClick={() => setNewTopicType(val as any)} className={`px-2.5 py-1 rounded-md text-[11px] font-bold border transition cursor-pointer ${newTopicType === val ? 'bg-[#6D4AFF] border-[#6D4AFF] text-white' : 'bg-slate-50 border-[#E5E7EB] text-[#6B7280] hover:border-[#6D4AFF]/40 hover:text-[#6D4AFF]'}`}>{label}</button>
                    ))}
                  </div>
                </div>
                <button onClick={() => handleAddTopic(activeStage!.id, activeMod!.id)} disabled={!newTopicTitle.trim()} className="w-full disabled:opacity-30 disabled:pointer-events-none text-white text-[12.5px] font-bold py-2 rounded-lg cursor-pointer flex items-center justify-center gap-1.5" style={{background: 'linear-gradient(135deg,#6366f1,#8B5CF6)'}}>
                  <Plus className="w-3.5 h-3.5" /> Thêm chủ đề
                </button>
              </div>
              <div className="space-y-1.5">
                {(!activeMod?.topics || activeMod.topics.length === 0) ? (
                  <div className="border border-dashed border-[#E5E7EB] bg-white rounded-xl p-6 text-center">
                    <p className="text-[12px] text-[#9CA3AF]">Bài học chưa có chủ đề</p>
                  </div>
                ) : activeMod.topics.map((tp, tpIdx) => (
                  <div key={tp.id} className="bg-white border border-[#E5E7EB] hover:border-indigo-200 rounded-xl overflow-hidden transition-all">
                    {editingTopicId === tp.id ? (
                      <div className="p-3 space-y-2 bg-white">
                        <input autoFocus value={editingTopicTitle} onChange={e => setEditingTopicTitle(e.target.value)} className={inp} />
                        <div>
                          <label className="text-[9.5px] text-[#9CA3AF] font-bold uppercase tracking-wider block mb-1.5">Loại chủ đề</label>
                          <div className="flex flex-wrap gap-1.5">
                            {lbTypes.map(([val, label]) => (
                              <button key={val} type="button" onClick={() => setEditingTopicType(val as any)} className={`px-2.5 py-1 rounded-md text-[11px] font-bold border transition cursor-pointer ${editingTopicType === val ? 'bg-[#6D4AFF] border-[#6D4AFF] text-white' : 'bg-slate-50 border-[#E5E7EB] text-[#6B7280]'}`}>{label}</button>
                            ))}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => handleSaveEditTopic(activeStage!.id, activeMod!.id, tp.id)} className="flex-1 bg-indigo-500 text-white text-[12px] font-bold py-1.5 rounded-lg cursor-pointer">Lưu</button>
                          <button onClick={() => setEditingTopicId(null)} className="flex-1 bg-slate-100 text-[#6B7280] text-[12px] font-bold py-1.5 rounded-lg cursor-pointer">Huỷ</button>
                        </div>
                      </div>
                    ) : (
                      <div className="p-3 cursor-pointer" onClick={() => handleOpenContentTopic(activeStage!.id, activeMod!.id, tp, tp.topicType || tp.contentType || 'VOCABULARY')}>
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
                            <span className="text-[10px] font-black text-indigo-600">{tpIdx + 1}</span>
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-bold text-[12.5px] text-[#111827] truncate">{tp.title}</p>
                            <div className="flex flex-wrap items-center gap-2 mt-1">
                              <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-md border ${ctBadge[tp.topicType || tp.contentType || 'VOCABULARY']}`}>
                                {ctLabels[tp.topicType || tp.contentType || 'VOCABULARY']}
                              </span>
                              <span className="text-[10.5px] text-[#9CA3AF]"><strong className="text-indigo-600 font-bold">{tp.data?.length || 0}</strong> học liệu</span>
                            </div>
                          </div>
                          <div className="flex gap-0.5 shrink-0" onClick={e => e.stopPropagation()}>
                            <button onClick={() => { setEditingTopicId(tp.id); setEditingTopicTitle(tp.title); setEditingTopicType(tp.topicType || tp.contentType || 'VOCABULARY'); }} className="w-6 h-6 flex items-center justify-center rounded-md text-[#9CA3AF] hover:text-indigo-600 hover:bg-indigo-50 cursor-pointer transition"><Pencil className="w-2.5 h-2.5" /></button>
                            <button onClick={() => { if(window.confirm(`Xóa chủ đề "${tp.title}"?`)) handleDeleteTopic(activeStage!.id, activeMod!.id, tp.id); }} className="w-6 h-6 flex items-center justify-center rounded-md text-[#9CA3AF] hover:text-rose-500 hover:bg-rose-50 cursor-pointer transition"><Trash2 className="w-2.5 h-2.5" /></button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
