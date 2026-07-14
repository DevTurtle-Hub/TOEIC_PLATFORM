import { Eye, Save, Send } from 'lucide-react';

interface ExamActionBarProps {
  lastSavedTime?: string;
  isSaving?: boolean;
  onCancel: () => void;
  onSaveDraft: () => void;
  onPreview: () => void;
  onPublish: () => void;
}

export default function ExamActionBar({
  lastSavedTime = "Vừa xong",
  isSaving = false,
  onCancel,
  onSaveDraft,
  onPreview,
  onPublish
}: ExamActionBarProps) {
  
  return (
    <div className="bg-white border-t border-slate-200 px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sticky bottom-0 z-30 shadow-lg rounded-t-2xl mt-8">
      
      {/* Left side: Saving status info */}
      <div className="flex items-center gap-2 text-left">
        <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${isSaving ? 'bg-indigo-500 animate-ping' : 'bg-emerald-500'}`} />
        <span className="text-[12px] text-slate-500 font-medium">
          {isSaving ? "Đang tự động lưu đề thi..." : `Tất cả thay đổi đã được ghi nhận · Lưu gần nhất: ${lastSavedTime}`}
        </span>
      </div>

      {/* Right side: Primary & secondary controls */}
      <div className="flex flex-wrap items-center gap-2.5 justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-500 hover:text-slate-700 rounded-xl text-[12px] font-semibold transition active:scale-95 cursor-pointer shadow-sm"
        >
          Hủy / Quay lại
        </button>

        <button
          type="button"
          onClick={onSaveDraft}
          className="px-4 py-2 bg-white hover:bg-indigo-50/50 border border-indigo-200 hover:border-indigo-300 text-indigo-700 rounded-xl text-[12.5px] font-bold transition active:scale-95 cursor-pointer shadow-sm flex items-center gap-1.5"
        >
          <Save className="w-3.5 h-3.5" />
          Lưu bản nháp
        </button>

        <button
          type="button"
          onClick={onPreview}
          className="px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 hover:text-slate-800 rounded-xl text-[12px] font-bold transition active:scale-95 cursor-pointer shadow-sm flex items-center gap-1.5"
        >
          <Eye className="w-3.5 h-3.5" />
          Xem trước
        </button>

        <button
          type="button"
          onClick={onPublish}
          className="px-5.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-[12.5px] font-black transition active:scale-[0.97] cursor-pointer shadow-md shadow-indigo-600/10 flex items-center gap-1.5"
        >
          <Send className="w-3.5 h-3.5" />
          Xuất bản bài thi
        </button>
      </div>

    </div>
  );
}
