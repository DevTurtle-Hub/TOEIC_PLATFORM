import { useState } from 'react';
import { X, Eye, EyeOff, Volume2 } from 'lucide-react';
import type { ExamGroup } from './types';

interface PreviewExamDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  duration?: number;
  category: string;
  groups: ExamGroup[];
}

export default function PreviewExamDrawer({
  isOpen,
  onClose,
  title,
  description = '',
  duration,
  category,
  groups
}: PreviewExamDrawerProps) {
  const [previewMode, setPreviewMode] = useState<'teacher' | 'student'>('teacher');
  const [isPlaying, setIsPlaying] = useState<string | null>(null);

  if (!isOpen) return null;

  const isTeacher = previewMode === 'teacher';

  // Get options label (A, B, C, D)
  const getLetter = (oIdx: number) => String.fromCharCode(65 + oIdx);

  // Play audio track helper
  const handlePlayAudio = (url: string) => {
    if (isPlaying === url) {
      setIsPlaying(null);
    } else {
      setIsPlaying(url);
      const audio = new Audio(url);
      audio.play().then(() => {
        audio.onended = () => setIsPlaying(null);
      }).catch(() => setIsPlaying(null));
    }
  };

  return (
    <div className="fixed inset-y-0 right-0 max-w-3xl w-full bg-slate-50 shadow-2xl border-l border-slate-200 z-50 flex flex-col animate-slideLeft text-left text-slate-800">
      
      {/* Header */}
      <div className="px-6 py-4 bg-white border-b border-slate-200 flex items-center justify-between shrink-0">
        <div>
          <span className="text-[10px] font-black uppercase text-indigo-600 tracking-wider">
            Bản xem trước trực quan
          </span>
          <h4 className="text-[14px] font-black text-slate-900 mt-0.5 truncate max-w-[400px]" title={title}>
            {title || "Đề thi chưa đặt tên"}
          </h4>
        </div>

        <button
          onClick={onClose}
          className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 flex items-center justify-center cursor-pointer transition active:scale-95"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Preview Mode Controller Segmented Bar */}
      <div className="px-6 py-3 bg-white border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="bg-slate-100 p-0.5 rounded-xl flex items-center">
          <button
            type="button"
            onClick={() => setPreviewMode('teacher')}
            className={`px-4 py-1.5 rounded-lg text-[11px] font-bold transition flex items-center gap-1.5 cursor-pointer ${
              isTeacher 
                ? 'bg-white text-slate-800 shadow-sm' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            Giáo viên (Teacher View)
          </button>
          <button
            type="button"
            onClick={() => setPreviewMode('student')}
            className={`px-4 py-1.5 rounded-lg text-[11px] font-bold transition flex items-center gap-1.5 cursor-pointer ${
              !isTeacher 
                ? 'bg-white text-slate-800 shadow-sm' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <EyeOff className="w-3.5 h-3.5" />
            Học viên (Student View)
          </button>
        </div>

        <div className="text-[11px] text-slate-400 font-medium">
          {isTeacher 
            ? "💡 Hiển thị đầy đủ transcript, giải thích và đáp án đúng." 
            : "📝 Mô phỏng giao diện làm bài thực tế của học viên."}
        </div>
      </div>

      {/* Content scrollable list */}
      <div className="flex-grow overflow-y-auto p-6 space-y-5 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
        
        {/* Exam stats card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-2">
          <div className="grid grid-cols-2 gap-3 text-[12px] font-medium text-slate-600">
            <p>Thời lượng: <strong className="text-slate-800 font-bold">{duration ? `${duration} phút` : "Không giới hạn"}</strong></p>
            <p>Chuyên mục: <strong className="text-slate-800 font-bold">{category}</strong></p>
          </div>
          {description && (
            <p className="text-[11.5px] text-slate-500 border-t border-slate-100 pt-2 italic leading-relaxed">
              "{description}"
            </p>
          )}
        </div>

        {/* Groups list */}
        <div className="space-y-4">
          {groups.map((g, gIdx) => {
            const hasSharedAudio = !!g.audioUrl;
            const hasSharedImage = !!g.imageUrl;
            const isReadingPart = [5, 6, 7].includes(g.toeicPart);

            return (
              <div key={g.id} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-4">
                
                {/* Header Group */}
                <div className="flex items-center justify-between border-b border-slate-50 pb-2">
                  <span className="text-[11px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full font-mono">
                    Part {g.toeicPart === 0 ? "Vocab" : g.toeicPart} · Câu hỏi nhóm #{gIdx + 1}
                  </span>
                  {g.talkType && (
                    <span className="text-[9.5px] font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded-full capitalize">
                      {g.talkType}
                    </span>
                  )}
                </div>

                {/* Shared Resources section */}
                {(hasSharedAudio || hasSharedImage || g.passageText || (g.documents && g.documents.length > 0)) && (
                  <div className="bg-slate-50/50 border border-slate-100 rounded-xl p-3.5 space-y-3">
                    {/* Audio playing bar (Listening) */}
                    {hasSharedAudio && (
                      <div className="flex items-center justify-between bg-white border border-slate-200/60 p-2.5 rounded-lg max-w-sm shadow-inner">
                        <span className="text-[10px] text-slate-600 font-bold truncate pr-3">{g.audioFileName || "audio_track.mp3"}</span>
                        <button
                          type="button"
                          onClick={() => handlePlayAudio(g.audioUrl!)}
                          className="w-7 h-7 rounded-full bg-indigo-50 hover:bg-indigo-100 text-indigo-600 flex items-center justify-center text-[10.5px] font-bold transition"
                        >
                          {isPlaying === g.audioUrl ? "||" : "▶"}
                        </button>
                      </div>
                    )}

                    {/* Image rendering */}
                    {hasSharedImage && (
                      <div className="max-w-md">
                        <img src={g.imageUrl} alt="attachment" className="rounded-lg border border-slate-200 max-h-56 object-cover" />
                      </div>
                    )}

                    {/* Passage texts */}
                    {/* Text documents (Part 7 Double/Triple passages) */}
                    {g.documents && g.documents.length > 0 ? (
                      <div className="space-y-4">
                        {g.documents.map((doc, dIdx) => (
                          <div key={doc.id || dIdx} className="bg-white border border-slate-200 rounded-xl p-3 text-left">
                            <span className="text-[8.5px] font-bold text-indigo-600 uppercase tracking-wide block mb-1">
                              Document {dIdx + 1}: {doc.docType.toUpperCase()}
                            </span>
                            {doc.title && <h6 className="text-[12px] font-bold text-slate-800 mb-1">{doc.title}</h6>}
                            <p className="text-[12px] text-slate-700 whitespace-pre-wrap leading-relaxed">{doc.content}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      // Single passage (Part 6 or Part 7 Single text)
                      g.passageText && (
                        <div className="bg-white border border-slate-200 rounded-xl p-3 text-left">
                          <p className="text-[12px] text-slate-700 whitespace-pre-wrap leading-relaxed">
                            {g.passageText}
                          </p>
                        </div>
                      )
                    )}

                    {/* Transcript: ONLY in Teacher Preview mode for Listening Parts */}
                    {!isReadingPart && g.passageText && isTeacher && (
                      <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-3.5 text-left">
                        <span className="text-[9.5px] font-bold text-amber-800 uppercase tracking-wide block mb-1">Audio Transcript (Teacher View Only)</span>
                        <p className="text-[11.5px] text-amber-900 whitespace-pre-wrap italic leading-relaxed">
                          "{g.passageText}"
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Sub Questions list */}
                <div className="space-y-4">
                  {g.questions.map((q, qIdx) => {
                    const hasQImage = !!q.imageUrl;
                    const hasQAudio = !!q.audioUrl;
                    const optionsCount = g.toeicPart === 2 ? 3 : 4;

                    return (
                      <div key={q.id} className="border-l-2 border-indigo-200 pl-3.5 py-1 text-left space-y-3">
                        
                        {/* Question title */}
                        <div className="flex items-start gap-2">
                          <span className="text-[12.5px] font-bold text-slate-800">
                            {/* For Part 1, we don't show question content */}
                            {g.toeicPart === 1 
                              ? `Mô tả tranh #${qIdx + 1}: Hãy nghe và chọn phát biểu đúng nhất.` 
                              : `${qIdx + 1}. ${q.content || "..."}`}
                          </span>
                          <span className="ml-auto text-[9.5px] font-bold bg-slate-50 text-slate-500 border border-slate-200 px-1.5 py-0.2 rounded font-sans shrink-0 capitalize">
                            {q.difficulty}
                          </span>
                        </div>

                        {/* Question-level media */}
                        {hasQAudio && (
                          <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-lg max-w-xs border border-slate-200/60">
                            <Volume2 className="w-3.5 h-3.5 text-slate-400" />
                            <span className="text-[10px] text-slate-600 truncate flex-grow">{q.audioFileName || "q_audio.mp3"}</span>
                            <button
                              type="button"
                              onClick={() => handlePlayAudio(q.audioUrl!)}
                              className="w-6 h-6 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center text-[9px]"
                            >
                              {isPlaying === q.audioUrl ? "||" : "▶"}
                            </button>
                          </div>
                        )}

                        {hasQImage && (
                          <div className="max-w-xs">
                            <img src={q.imageUrl} alt="attachment" className="rounded-lg border border-slate-200 max-h-36 object-cover" />
                          </div>
                        )}

                        {/* Option grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                          {q.options.slice(0, optionsCount).map((opt, oIdx) => {
                            const letter = getLetter(oIdx);
                            const isCorrect = opt.isCorrect;
                            
                            return (
                              <div
                                key={oIdx}
                                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl border text-[12px] font-medium transition ${
                                  isTeacher && isCorrect
                                    ? 'bg-emerald-50 border-emerald-300 text-emerald-800 font-bold'
                                    : 'bg-white border-slate-200 text-slate-700'
                                }`}
                              >
                                <span className="font-extrabold text-slate-400">({letter})</span>
                                <span>{opt.optionText || "_____"}</span>
                                {isTeacher && isCorrect && (
                                  <span className="ml-auto text-[8px] bg-emerald-600 text-white font-extrabold px-1 rounded-sm">CORRECT</span>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        {/* Explanation (Teacher Only) */}
                        {isTeacher && q.explanation && (
                          <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 text-[11.5px] text-amber-800 font-medium leading-relaxed">
                            💡 <strong>Giải thích:</strong> {q.explanation}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

              </div>
            );
          })}

          {groups.length === 0 && (
            <div className="text-center py-12 bg-white border border-slate-200 rounded-2xl text-[12.5px] italic text-slate-400">
              Không có câu hỏi nào để xem trước.
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
