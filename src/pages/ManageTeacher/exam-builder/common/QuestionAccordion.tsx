import React from 'react';
import { ChevronDown, ChevronUp, Copy, Trash2, ArrowUp, ArrowDown, Volume2, Image, AlertTriangle } from 'lucide-react';

interface QuestionAccordionProps {
  id: string;
  index: number;
  title: string;
  snippet?: string;
  questionsCount?: number;
  hasAudio?: boolean;
  hasImage?: boolean;
  difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
  correctAnswers?: string[]; // Summarized list of correct options e.g. ["A", "C", "D"]
  errorCount: number;
  
  isOpen: boolean;
  onToggle: () => void;
  
  onDuplicate?: () => void;
  onDelete: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  isFirst?: boolean;
  isLast?: boolean;
  
  children: React.ReactNode;
}

export default function QuestionAccordion({
  index,
  title,
  snippet = '',
  questionsCount = 1,
  hasAudio = false,
  hasImage = false,
  difficulty,
  correctAnswers = [],
  errorCount,
  isOpen,
  onToggle,
  onDuplicate,
  onDelete,
  onMoveUp,
  onMoveDown,
  isFirst = false,
  isLast = false,
  children
}: QuestionAccordionProps) {
  
  const difficultyColors: Record<string, string> = {
    EASY: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    MEDIUM: 'bg-amber-50 text-amber-700 border-amber-100',
    HARD: 'bg-rose-50 text-rose-700 border-rose-100'
  };

  return (
    <div className={`border rounded-2xl overflow-hidden transition-all duration-200 bg-white ${
      isOpen ? 'border-indigo-400 shadow-md ring-1 ring-indigo-400/20' : 'border-slate-200 hover:border-slate-300 shadow-sm'
    }`}>
      {/* Accordion Header */}
      <div 
        onClick={onToggle}
        className={`px-4 py-3.5 flex flex-wrap md:flex-nowrap items-center justify-between gap-3 select-none cursor-pointer text-left ${
          isOpen ? 'bg-indigo-50/10' : 'bg-white'
        }`}
      >
        {/* Left items: Title & details */}
        <div className="flex items-center gap-3 min-w-0 flex-grow">
          {/* Index Circle */}
          <div className="w-8 h-8 rounded-full bg-slate-800 text-white flex items-center justify-center shrink-0 text-xs font-mono font-bold">
            #{index}
          </div>

          <div className="min-w-0">
            <h5 className="text-[12.5px] font-bold text-slate-800 flex items-center gap-2 truncate">
              <span>{title}</span>
              {questionsCount > 1 && (
                <span className="text-[9.5px] font-bold bg-slate-100 border border-slate-200 text-slate-500 px-1.5 py-0.2 rounded-full shrink-0">
                  {questionsCount} câu hỏi
                </span>
              )}
            </h5>
            {snippet && (
              <p className="text-[11px] text-slate-400 truncate mt-0.5 max-w-[300px]">
                {snippet}
              </p>
            )}
          </div>
        </div>

        {/* Middle items: indicators & badges */}
        <div className="flex items-center flex-wrap gap-2 shrink-0">
          {/* Audio indicator */}
          {hasAudio && (
            <span className="h-5 w-5 rounded bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center cursor-help" title="Có Audio">
              <Volume2 className="w-3 h-3" />
            </span>
          )}

          {hasImage && (
            <span className="h-5 w-5 rounded bg-sky-50 border border-sky-100 text-sky-600 flex items-center justify-center cursor-help" title="Có Hình Ảnh">
              <Image className="w-3 h-3" />
            </span>
          )}

          {/* Correct answer list */}
          {correctAnswers.length > 0 && (
            <div className="flex gap-0.5 text-[9px] font-mono font-black" title="Đáp án đúng">
              {correctAnswers.map((ans, idx) => (
                <span key={idx} className="bg-emerald-50 text-emerald-700 border border-emerald-100 px-1 rounded">
                  ✓ {ans}
                </span>
              ))}
            </div>
          )}

          {/* Difficulty Badge */}
          {difficulty && (
            <span className={`text-[9.5px] font-bold border px-2 py-0.5 rounded uppercase font-sans ${difficultyColors[difficulty] || ''}`}>
              {difficulty}
            </span>
          )}

          {/* Error warning badge */}
          {errorCount > 0 && (
            <span className="bg-rose-50 text-rose-700 border border-rose-100 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shrink-0 animate-pulse">
              <AlertTriangle className="w-3 h-3" />
              {errorCount} lỗi
            </span>
          )}
        </div>

        {/* Right items: Actions & toggle */}
        <div className="flex items-center gap-1.5 shrink-0 ml-auto md:ml-0" onClick={e => e.stopPropagation()}>
          {/* Duplicate Button */}
          {onDuplicate && (
            <button
              type="button"
              onClick={onDuplicate}
              className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-50 transition border border-transparent hover:border-slate-100 cursor-pointer"
              title="Sao chép"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Delete Button */}
          <button
            type="button"
            onClick={onDelete}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition border border-transparent hover:border-rose-100 cursor-pointer"
            title="Xóa câu hỏi"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>

          {/* Up & Down accessibility buttons */}
          <div className="flex items-center border border-slate-100 rounded-lg overflow-hidden bg-slate-50/50">
            <button
              type="button"
              disabled={isFirst}
              onClick={onMoveUp}
              className={`w-6 h-6 flex items-center justify-center text-slate-400 transition hover:bg-slate-100 hover:text-slate-800 ${
                isFirst ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'
              }`}
              title="Di chuyển lên"
            >
              <ArrowUp className="w-3 h-3" />
            </button>
            <button
              type="button"
              disabled={isLast}
              onClick={onMoveDown}
              className={`w-6 h-6 flex items-center justify-center text-slate-400 transition hover:bg-slate-100 hover:text-slate-800 ${
                isLast ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'
              }`}
              title="Di chuyển xuống"
            >
              <ArrowDown className="w-3 h-3" />
            </button>
          </div>

          {/* Collapsed Toggle Arrow */}
          <button 
            type="button"
            onClick={onToggle}
            className="w-7 h-7 flex items-center justify-center text-slate-400 transition hover:text-slate-700 cursor-pointer"
          >
            {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Accordion Content */}
      {isOpen && (
        <div className="p-4 border-t border-slate-100 bg-white space-y-4">
          {children}
        </div>
      )}
    </div>
  );
}
