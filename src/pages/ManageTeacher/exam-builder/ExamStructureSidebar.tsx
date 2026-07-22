import { BookOpen, Headphones, Clock, Home, Flag, GraduationCap, Folder, FileText, Lock } from 'lucide-react';

interface ExamStructureSidebarProps {
  title: string;
  setTitle: (t: string) => void;
  duration?: number;
  setDuration: (m: number | undefined) => void;
  category: 'VOCABULARY' | 'GRAMMAR' | 'LISTENING' | 'READING' | 'MIXED' | 'TOEIC_PART' | 'FULL_SKILL';
  setCategory: (c: any) => void;
  
  activePart: number;
  setActivePart: (part: number) => void;
  
  errorCounts: Record<number, number>;
  completionStatus: Record<number, { current: number; target: number }>;
  onHomeClick: () => void;

  courses: any[];
  selectedCourseId: number;
  setSelectedCourseId: (id: number) => void;
  selectedStageId: string;
  setSelectedStageId: (id: string) => void;
  selectedLessonId: string;
  setSelectedLessonId: (id: string) => void;

  scopeMode: 'STAGE' | 'LESSON';
  setScopeMode: (m: 'STAGE' | 'LESSON') => void;
  isImportDraft?: boolean;
}

export default function ExamStructureSidebar({
  title,
  setTitle,
  duration,
  setDuration,
  category,
  setCategory,
  activePart,
  setActivePart,
  errorCounts,
  completionStatus,
  onHomeClick,
  courses,
  selectedCourseId,
  setSelectedCourseId,
  selectedStageId,
  setSelectedStageId,
  selectedLessonId,
  setSelectedLessonId,
  scopeMode,
  setScopeMode,
  isImportDraft = false
}: ExamStructureSidebarProps) {
  
  const getPartStatus = (partNum: number) => {
    const status = completionStatus[partNum] || { current: 0, target: 0 };
    const errorCount = errorCounts[partNum] || 0;
    
    if (errorCount > 0) return { label: 'Có lỗi', color: 'bg-rose-500 text-rose-500' };
    if (status.current === 0) return { label: 'Chưa có nội dung', color: 'bg-slate-400 text-slate-400' };
    if (status.current >= status.target) return { label: 'Hoàn thành', color: 'bg-emerald-500 text-emerald-500' };
    return { label: 'Chưa hoàn thành', color: 'bg-amber-500 text-amber-500' };
  };

  const getPartHeaderLabel = (partNum: number) => {
    const labels: Record<number, string> = {
      1: "Part 1: Photographs",
      2: "Part 2: Question-Response",
      3: "Part 3: Conversations",
      4: "Part 4: Short Talks",
      5: "Part 5: Incomplete Sentences",
      6: "Part 6: Text Completion",
      7: "Part 7: Reading Comprehension"
    };
    return labels[partNum] || `Part ${partNum}`;
  };

  const listeningParts = [1, 2, 3, 4];
  const readingParts = [5, 6, 7];

  const allowedParts = () => {
    if (category === 'TOEIC_PART' || category === 'MIXED') return [...listeningParts, ...readingParts];
    return [];
  };

  return (
    <div className="bg-slate-900 border border-slate-800 text-slate-300 rounded-2xl shadow-xl overflow-hidden sticky top-4 flex flex-col h-[calc(100vh-2rem)] select-none mr-[10px]">
      {/* Scrollable container */}
      <div className="flex-grow overflow-y-auto p-4 space-y-5 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent text-left">
        
        {/* Section 1: Exam General Details */}
        <div className="space-y-4 pb-4 border-b border-slate-800">
          <div>
            <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Cấu hình đề thi</span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Nhập tiêu đề đề thi..."
              className="w-full mt-1.5 bg-slate-950 border border-slate-800 focus:border-slate-700 rounded-xl px-3 py-2 text-[12px] text-white outline-none transition-all duration-150"
            />
          </div>

          <div className="space-y-1.5">
            <span className="text-[9px] font-black uppercase text-slate-500 flex items-center gap-1">
              <Clock className="w-3 h-3 text-slate-400" /> Thời gian làm bài
            </span>
            <div className="relative">
              <input
                type="number"
                value={duration === undefined ? '' : duration}
                onChange={(e) => setDuration(e.target.value === '' ? undefined : Number(e.target.value))}
                placeholder="Nhập số phút..."
                className="w-full bg-slate-950 border border-slate-800 focus:border-slate-700 rounded-xl pl-3 pr-12 py-2 text-[12px] text-white outline-none transition-all duration-150"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-500 select-none">
                phút
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-[9px] font-black uppercase text-slate-500 block">Thể loại đề thi</span>
            <div className="grid grid-cols-2 gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
              {[
                { value: 'TOEIC_PART', label: 'TOEIC Part' },
                { value: 'FULL_SKILL', label: 'Tổng hợp' },
                { value: 'VOCABULARY', label: 'Từ vựng' },
                { value: 'GRAMMAR', label: 'Ngữ pháp' },
                { value: 'LISTENING', label: 'Bài nghe' },
                { value: 'READING', label: 'Bài đọc' }
              ].map((cat) => {
                const isActive = category === cat.value;
                return (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => setCategory(cat.value)}
                    className={`py-1 rounded-lg text-[10px] font-extrabold transition-all duration-150 cursor-pointer text-center select-none ${
                      isActive
                        ? 'bg-slate-800 text-white shadow-md'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Section 1.5: Course Placement Selection */}
        <div className="space-y-4 pb-4 border-b border-slate-800 text-[11.5px]">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 block">Vị trí hiển thị bài thi</span>
            <span className="text-[9px] font-bold text-slate-400 bg-slate-800/50 px-2 py-0.5 rounded border border-slate-700">Chỉ áp dụng khóa Free</span>
          </div>
          
          {/* Linked Course Selector (Filtered ONLY for Free Courses) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wide">1. Chọn Khóa học (Miễn phí)</label>
              {isImportDraft && <span className="text-[9px] font-extrabold text-slate-400 flex items-center gap-1"><Lock className="w-3 h-3 text-slate-400" /> Đã khóa</span>}
            </div>
            <div className="relative">
              <select
                disabled={isImportDraft}
                value={selectedCourseId}
                onChange={(e) => {
                  const cId = Number(e.target.value);
                  setSelectedCourseId(cId);
                  const freeCourses = (courses || []).filter(c => c.courseType === 'FREE_CONTENT' || c.courseType !== 'PAID_SCHEDULED' || c.isFree === true || c.price === 0 || !c.price);
                  const foundCourse = freeCourses.find(c => c.id === cId);
                  if (foundCourse && foundCourse.stages && foundCourse.stages[0]) {
                    setSelectedStageId(foundCourse.stages[0].id);
                    if (foundCourse.stages[0].modules && foundCourse.stages[0].modules[0]) {
                      setSelectedLessonId(foundCourse.stages[0].modules[0].id);
                    } else {
                      setSelectedLessonId('');
                    }
                  } else {
                    setSelectedStageId('');
                    setSelectedLessonId('');
                  }
                }}
                className={`w-full bg-slate-950 border border-slate-800 focus:border-slate-700 rounded-xl pl-8 pr-3 py-2 text-[12px] text-white outline-none appearance-none transition-all duration-150 ${isImportDraft ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                <option value="-1">Đề thi tự do (Không liên kết)</option>
                {(courses || []).filter(c => c.courseType === 'FREE_CONTENT' || c.courseType !== 'PAID_SCHEDULED' || c.isFree === true || c.price === 0 || !c.price).map(c => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none">
                <GraduationCap className="w-3.5 h-3.5 text-slate-400" />
              </span>
            </div>
          </div>

          {selectedCourseId !== -1 && (
            <div className="space-y-3 pt-1">
              {/* Segmented Mode Picker */}
              <div className="space-y-1.5">
                <label className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wide">Phạm vi bài thi</label>
                <div className="grid grid-cols-2 bg-slate-950 p-1 rounded-xl border border-slate-800">
                  <button
                    type="button"
                    onClick={() => setScopeMode('STAGE')}
                    className={`py-1 rounded-lg text-[10px] font-extrabold transition cursor-pointer flex items-center justify-center gap-1.5 ${
                      scopeMode === 'STAGE' 
                        ? 'bg-slate-800 text-white shadow-sm' 
                        : 'text-slate-400 hover:text-white hover:bg-slate-900/40'
                    }`}
                  >
                    <Flag className={`w-3 h-3 ${scopeMode === 'STAGE' ? 'text-white' : 'text-slate-400'}`} />
                    Cuối chương
                  </button>
                  <button
                    type="button"
                    onClick={() => setScopeMode('LESSON')}
                    className={`py-1 rounded-lg text-[10px] font-extrabold transition cursor-pointer flex items-center justify-center gap-1.5 ${
                      scopeMode === 'LESSON' 
                        ? 'bg-slate-800 text-white shadow-sm' 
                        : 'text-slate-400 hover:text-white hover:bg-slate-900/40'
                    }`}
                  >
                    <BookOpen className={`w-3 h-3 ${scopeMode === 'LESSON' ? 'text-white' : 'text-slate-400'}`} />
                    Trong bài học
                  </button>
                </div>
              </div>

              {(() => {
                const course = courses.find(c => c.id === selectedCourseId);
                if (!course) return null;
                
                const currentStageObj = course.stages.find(s => s.id === selectedStageId);
                const currentLessonObj = currentStageObj?.modules?.find(m => m.id === selectedLessonId);

                return (
                  <>
                    {/* Stage Selector */}
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wide">
                        {scopeMode === 'LESSON' ? '2. Chọn Chương học (Stage)' : '2. Chọn Chương học đánh giá'}
                      </label>
                      <div className="relative">
                        <select
                          value={selectedStageId}
                          onChange={(e) => {
                            const sId = e.target.value;
                            setSelectedStageId(sId);
                            const foundStage = course.stages.find(s => s.id === sId);
                            if (foundStage && foundStage.modules && foundStage.modules[0]) {
                              setSelectedLessonId(foundStage.modules[0].id);
                            } else {
                              setSelectedLessonId('');
                            }
                          }}
                          className="w-full bg-slate-950 border border-slate-800 focus:border-slate-700 rounded-xl pl-8 pr-3 py-2 text-[12px] text-white outline-none cursor-pointer appearance-none transition-all duration-150"
                        >
                          <option value="">-- Chọn chương học --</option>
                          {course.stages.map((s, idx) => (
                            <option key={s.id} value={s.id}>[Chương {idx + 1}] {s.title}</option>
                          ))}
                        </select>
                        <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none">
                          <Folder className="w-3.5 h-3.5 text-slate-400" />
                        </span>
                      </div>
                    </div>

                    {/* Lesson Selector (Only shown if scopeMode is LESSON) */}
                    {scopeMode === 'LESSON' && (
                      <div className="space-y-1.5">
                        <label className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wide">3. Chọn Bài học (Lesson)</label>
                        <div className="relative">
                          <select
                            value={selectedLessonId}
                            onChange={(e) => setSelectedLessonId(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 focus:border-slate-700 rounded-xl pl-8 pr-3 py-2 text-[12px] text-white outline-none cursor-pointer appearance-none transition-all duration-150"
                          >
                            <option value="">-- Chọn bài học --</option>
                            {(() => {
                              const stage = course.stages.find(s => s.id === selectedStageId);
                              if (!stage || !stage.modules) return null;
                              return stage.modules.map((m, mIdx) => (
                                <option key={m.id} value={m.id}>[Bài {mIdx + 1}] {m.title}</option>
                              ));
                            })()}
                          </select>
                          <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none">
                            <FileText className="w-3.5 h-3.5 text-slate-400" />
                          </span>
                        </div>
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          )}
        </div>

        {/* Section 2: Listening Section Parts */}
        {allowedParts().some(p => listeningParts.includes(p)) && (
          <div className="space-y-2">
            <span className="text-[9.5px] font-black text-slate-500 uppercase tracking-wider flex items-center gap-1.5 mb-1">
              <Headphones className="w-3.5 h-3.5 text-slate-400" />
              Listening Section
            </span>
            <div className="space-y-1.5">
              {listeningParts.map((part) => {
                if (!allowedParts().includes(part)) return null;
                const status = completionStatus[part] || { current: 0, target: 0 };
                const partStatus = getPartStatus(part);
                const isActive = activePart === part;

                return (
                  <button
                    key={part}
                    type="button"
                    onClick={() => setActivePart(part)}
                    className={`w-full flex items-center justify-between text-left px-3 py-2 rounded-xl transition duration-150 border cursor-pointer ${
                      isActive 
                        ? 'bg-indigo-600 border-indigo-600 text-white font-bold shadow-md shadow-indigo-600/10' 
                        : 'bg-slate-950/40 border-slate-800/60 hover:bg-slate-800/50 text-slate-300'
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <p className="text-[11.5px] truncate font-medium">{getPartHeaderLabel(part)}</p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        {isActive ? (
                          <span className="relative flex h-1.5 w-1.5 shrink-0">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                          </span>
                        ) : (
                          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${partStatus.color.split(' ')[0]}`} />
                        )}
                        <span className="text-[9.5px] text-slate-400 font-bold truncate leading-none">
                          {isActive ? 'Đang soạn thảo' : partStatus.label}
                        </span>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <span className={`text-[10px] font-bold font-mono px-1.5 py-0.5 rounded ${
                        isActive ? 'bg-indigo-750 text-white' : 'bg-slate-900 text-slate-400 border border-slate-800'
                      }`}>
                        {status.current}/{status.target}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Section 3: Reading Section Parts */}
        {allowedParts().some(p => readingParts.includes(p)) && (
          <div className="space-y-2 pt-2">
            <span className="text-[9.5px] font-black text-slate-500 uppercase tracking-wider flex items-center gap-1.5 mb-1">
              <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
              Reading Section
            </span>
            <div className="space-y-1.5">
              {readingParts.map((part) => {
                if (!allowedParts().includes(part)) return null;
                const status = completionStatus[part] || { current: 0, target: 0 };
                const partStatus = getPartStatus(part);
                const isActive = activePart === part;

                return (
                  <button
                    key={part}
                    type="button"
                    onClick={() => setActivePart(part)}
                    className={`w-full flex items-center justify-between text-left px-3 py-2 rounded-xl transition duration-150 border cursor-pointer ${
                      isActive 
                        ? 'bg-indigo-600 border-indigo-600 text-white font-bold shadow-md shadow-indigo-600/10' 
                        : 'bg-slate-950/40 border-slate-800/60 hover:bg-slate-800/50 text-slate-300'
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <p className="text-[11.5px] truncate font-medium">{getPartHeaderLabel(part)}</p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        {isActive ? (
                          <span className="relative flex h-1.5 w-1.5 shrink-0">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                          </span>
                        ) : (
                          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${partStatus.color.split(' ')[0]}`} />
                        )}
                        <span className="text-[9.5px] text-slate-400 font-bold truncate leading-none">
                          {isActive ? 'Đang soạn thảo' : partStatus.label}
                        </span>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <span className={`text-[10px] font-bold font-mono px-1.5 py-0.5 rounded ${
                        isActive ? 'bg-indigo-750 text-white' : 'bg-slate-900 text-slate-400 border border-slate-800'
                      }`}>
                        {status.current}/{status.target}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

      </div>

      {/* Footer section with Home button */}
      <div className="p-3 border-t border-slate-800 bg-slate-950/85 shrink-0">
        <button
          type="button"
          onClick={onHomeClick}
          className="w-full py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white rounded-xl text-[11.5px] font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-sm active:scale-95"
        >
          <Home className="w-3.5 h-3.5 text-slate-400" />
          Quay về Home
        </button>
      </div>
    </div>
  );
}
