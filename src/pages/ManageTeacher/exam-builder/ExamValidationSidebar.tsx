import { AlertTriangle, AlertCircle, CheckCircle, Info, ChevronRight } from 'lucide-react';
import type { ValidationError } from './types';

interface ExamValidationSidebarProps {
  errors: ValidationError[];
  setActivePart: (part: number) => void;
  onOpenPreview: () => void;
  completionStatus: Record<number, { current: number; target: number }>;
}

export default function ExamValidationSidebar({
  errors,
  setActivePart,
  onOpenPreview,
  completionStatus
}: ExamValidationSidebarProps) {
  
  // Compute total questions
  const totalCurrentQuestions = Object.values(completionStatus).reduce((acc, curr) => acc + curr.current, 0);
  const totalTargetQuestions = Object.values(completionStatus).reduce((acc, curr) => acc + curr.target, 0);
  const progressPercent = totalTargetQuestions > 0 
    ? Math.min(Math.round((totalCurrentQuestions / totalTargetQuestions) * 100), 100) 
    : 0;

  const handleErrorClick = (err: ValidationError) => {
    setActivePart(err.partNum);
    // Timeout to wait for switcher rendering the Part Editor
    setTimeout(() => {
      // Find the element and scroll
      const container = document.getElementById(`group-card-${err.groupId}`);
      if (container) {
        container.scrollIntoView({ behavior: 'smooth', block: 'center' });
        // Pulse background highlight effect
        container.classList.add('ring-2', 'ring-rose-500');
        setTimeout(() => {
          container.classList.remove('ring-2', 'ring-rose-500');
        }, 1500);
      }
    }, 120);
  };

  const getPartLabel = (partNum: number) => {
    return partNum === 0 ? "Vocabulary" : `Part ${partNum}`;
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-md p-3 sticky top-4 flex flex-col h-[calc(100vh-2rem)] select-none text-left">
      
      {/* Block 1: Statistics Summary */}
      <div className="space-y-3 pb-3 border-b border-slate-100">
        <div>
          <h5 className="text-[11.5px] font-bold text-slate-800 uppercase tracking-wider">Tiến độ tổng quát</h5>
          <div className="flex justify-between items-end mt-1.5">
            <span className="text-[16px] font-black text-slate-900 font-mono leading-none">
              {progressPercent}%
            </span>
            <span className="text-[10px] text-slate-400 font-mono font-medium">
              {totalCurrentQuestions} / {totalTargetQuestions} câu
            </span>
          </div>
          {/* Progress bar */}
          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-1.5">
            <div 
              className="bg-slate-700 h-full rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Action button to review preview */}
        <button
          type="button"
          onClick={onOpenPreview}
          className="w-full py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-[11px] font-bold border border-slate-200 transition active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
        >
          <Info className="w-3.5 h-3.5 text-slate-600" />
          Mở Preview đề thi
        </button>
      </div>

      {/* Block 2: Validation Details */}
      <div className="flex-grow flex flex-col min-h-0 pt-3">
        <h5 className="text-[11.5px] font-bold text-slate-800 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
          <AlertCircle className="w-4 h-4 text-slate-500" />
          Kiểm tra lỗi ({errors.length})
        </h5>

        {/* Scrollable list of errors */}
        <div className="flex-grow overflow-y-auto pr-1 space-y-2 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
          {errors.map((err, i) => {
            const isError = err.type === 'error';
            return (
              <div
                key={i}
                onClick={() => handleErrorClick(err)}
                className={`p-2.5 rounded-lg border transition duration-150 cursor-pointer text-left flex items-start gap-2 group active:scale-[0.98] ${
                  isError 
                    ? 'bg-rose-50/50 border-rose-100 hover:bg-rose-50 hover:border-rose-200' 
                    : 'bg-amber-50/50 border-amber-100 hover:bg-amber-50 hover:border-amber-200'
                }`}
              >
                <div className="shrink-0 mt-0.5">
                  {isError 
                    ? <AlertCircle className="w-3.5 h-3.5 text-slate-600" /> 
                    : <AlertTriangle className="w-3.5 h-3.5 text-slate-600" />
                  }
                </div>

                <div className="min-w-0 flex-grow">
                  <div className="flex items-center justify-between">
                    <span className={`text-[9px] font-bold uppercase px-1 py-0.2 rounded font-mono ${
                      isError ? 'bg-slate-200 text-slate-800' : 'bg-slate-200 text-slate-800'
                    }`}>
                      {getPartLabel(err.partNum)}
                    </span>
                    <ChevronRight className="w-3 h-3 text-slate-400 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition" />
                  </div>
                  <p className="text-[10px] font-medium text-slate-700 leading-normal mt-0.5 break-words">
                    {err.message}
                  </p>
                </div>
              </div>
            );
          })}

          {errors.length === 0 && (
            <div className="py-8 text-center flex flex-col items-center justify-center gap-2">
              <div className="w-9 h-9 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-slate-700" />
              </div>
              <div>
                <p className="text-[11.5px] font-bold text-slate-800">Không tìm thấy lỗi nào!</p>
                <p className="text-[9.5px] text-slate-400 mt-0.5">Bài thi đã sẵn sàng xuất bản</p>
              </div>
            </div>
          )}
        </div>
      </div>
      
    </div>
  );
}
