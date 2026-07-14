import { Check } from 'lucide-react';

interface Option {
  optionText: string;
  isCorrect: boolean;
}

interface AnswerOptionEditorProps {
  options: Option[];
  onOptionTextChange: (oIdx: number, val: string) => void;
  onCorrectSelect: (oIdx: number) => void;
  optionsCount?: number; // 3 (Part 2) or 4 (others)
  placeholderPrefix?: string;
  isTextarea?: boolean;
}

export default function AnswerOptionEditor({
  options,
  onOptionTextChange,
  onCorrectSelect,
  optionsCount = 4,
  placeholderPrefix = "Đáp án",
  isTextarea = false
}: AnswerOptionEditorProps) {
  
  // Sliced options based on requested count (e.g. 3 options for Part 2)
  const displayOptions = options.slice(0, optionsCount);

  return (
    <div className="space-y-2.5 text-left w-full">
      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Các phương án trả lời & Đáp án đúng</label>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {displayOptions.map((opt, oIdx) => {
          const letter = String.fromCharCode(65 + oIdx); // A, B, C, D
          const isCorrect = opt.isCorrect;
          
          return (
            <div
              key={oIdx}
              onClick={() => onCorrectSelect(oIdx)}
              className={`flex items-start gap-3 px-3 py-2 rounded-xl border transition-all duration-150 cursor-pointer select-none group active:scale-[0.99] ${
                isCorrect 
                  ? 'bg-indigo-50/40 border-indigo-500 ring-1 ring-indigo-500 shadow-sm' 
                  : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
              }`}
            >
              {/* Custom Radio check element */}
              <div 
                className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border text-[11px] font-black tracking-tight transition-all duration-150 mt-1 ${
                  isCorrect 
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm' 
                    : 'bg-slate-50 border-slate-300 text-slate-500 group-hover:bg-white'
                }`}
              >
                {isCorrect ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : letter}
              </div>

              {/* Text input/textarea for option content */}
              {isTextarea ? (
                <textarea
                  value={opt.optionText}
                  onChange={(e) => {
                    e.stopPropagation();
                    onOptionTextChange(oIdx, e.target.value);
                  }}
                  onClick={(e) => e.stopPropagation()}
                  placeholder={`${placeholderPrefix} ${letter}...`}
                  rows={2}
                  className={`flex-grow bg-transparent text-[12.5px] outline-none border-b border-transparent placeholder-slate-400 py-0.5 focus:border-indigo-400 font-medium resize-none min-h-[50px] ${
                    isCorrect ? 'text-indigo-900 font-semibold' : 'text-slate-800'
                  }`}
                />
              ) : (
                <input
                  type="text"
                  value={opt.optionText}
                  onChange={(e) => {
                    e.stopPropagation();
                    onOptionTextChange(oIdx, e.target.value);
                  }}
                  onClick={(e) => e.stopPropagation()}
                  placeholder={`${placeholderPrefix} ${letter}...`}
                  className={`flex-grow bg-transparent text-[12.5px] outline-none border-b border-transparent placeholder-slate-400 py-0.5 focus:border-indigo-400 font-medium ${
                    isCorrect ? 'text-indigo-900 font-semibold' : 'text-slate-800'
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
