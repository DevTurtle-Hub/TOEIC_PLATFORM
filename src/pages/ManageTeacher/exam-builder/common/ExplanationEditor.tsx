
interface ExplanationEditorProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
}

export default function ExplanationEditor({ value, onChange, placeholder = "Giải thích chi tiết hoặc mẹo làm bài..." }: ExplanationEditorProps) {
  return (
    <div className="space-y-1.5 text-left">
      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Giải thích đáp án</label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={2}
        className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-[12px] text-slate-800 placeholder-slate-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition duration-150 resize-none min-h-[60px]"
      />
    </div>
  );
}
