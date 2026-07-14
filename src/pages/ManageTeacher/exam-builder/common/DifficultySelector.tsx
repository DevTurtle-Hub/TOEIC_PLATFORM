
interface DifficultySelectorProps {
  value: 'EASY' | 'MEDIUM' | 'HARD';
  onChange: (val: 'EASY' | 'MEDIUM' | 'HARD') => void;
}

export default function DifficultySelector({ value, onChange }: DifficultySelectorProps) {
  const levels = [
    { key: 'EASY', label: 'Dễ (Easy)', color: 'bg-emerald-50 text-emerald-700 border-emerald-200 active:bg-emerald-100 hover:bg-emerald-50/50' },
    { key: 'MEDIUM', label: 'Trung bình (Medium)', color: 'bg-amber-50 text-amber-700 border-amber-200 active:bg-amber-100 hover:bg-amber-50/50' },
    { key: 'HARD', label: 'Khó (Hard)', color: 'bg-rose-50 text-rose-700 border-rose-200 active:bg-rose-100 hover:bg-rose-50/50' }
  ];

  const activeColors: Record<string, string> = {
    EASY: 'bg-emerald-600 border-emerald-600 text-white shadow-sm font-bold',
    MEDIUM: 'bg-amber-500 border-amber-500 text-white shadow-sm font-bold',
    HARD: 'bg-rose-600 border-rose-600 text-white shadow-sm font-bold'
  };

  return (
    <div className="space-y-1.5 text-left">
      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Độ khó</label>
      <div className="flex gap-2">
        {levels.map((level) => {
          const isActive = value === level.key;
          return (
            <button
              key={level.key}
              type="button"
              onClick={() => onChange(level.key as any)}
              className={`flex-1 py-1.5 px-3 rounded-lg border text-[11.5px] text-center transition-all duration-150 cursor-pointer active:scale-95 ${
                isActive ? activeColors[level.key] : `border-slate-200 bg-white text-slate-600 ${level.color}`
              }`}
            >
              {level.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
