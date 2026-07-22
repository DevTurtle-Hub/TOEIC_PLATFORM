import { Eye, Save, Send } from 'lucide-react';

interface ExamActionBarProps {
  lastSavedTime?: string;
  isSaving?: boolean;
  hidePublish?: boolean;
  saveLabel?: string;
  onCancel: () => void;
  onSaveDraft: () => void;
  onPreview: () => void;
  onPublish: () => void;
}

export default function ExamActionBar({
  lastSavedTime = "Vừa xong",
  isSaving = false,
  hidePublish = false,
  saveLabel = "Lưu bản nháp",
  onCancel,
  onSaveDraft,
  onPreview,
  onPublish
}: ExamActionBarProps) {
  
  return (
    <div className="bg-white border-t border-slate-200 px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sticky bottom-0 z-30 shadow-lg rounded-t-2xl mt-8">
      
      {/* Left side: Saving status info */}
      <div className="flex items-center gap-2 text-left">
        <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${isSaving ? 'bg-slate-400 animate-ping' : 'bg-slate-600'}`} />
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
          className="px-4 py-2 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 rounded-xl text-[12.5px] font-bold transition active:scale-95 cursor-pointer shadow-sm flex items-center gap-1.5"
        >
          <Save className="w-3.5 h-3.5 text-slate-600" />
          {saveLabel}
        </button>

        <button
          type="button"
          onClick={onPreview}
          className="px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 hover:text-slate-800 rounded-xl text-[12px] font-bold transition active:scale-95 cursor-pointer shadow-sm flex items-center gap-1.5"
        >
          <Eye className="w-3.5 h-3.5 text-slate-600" />
          Xem trước
        </button>

        {!hidePublish && (
          <button
            type="button"
            onClick={onPublish}
            className="px-5.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-[12.5px] font-black transition active:scale-[0.97] cursor-pointer shadow-md flex items-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5 text-white" />
            Xuất bản bài thi
          </button>
        )}
      </div>

    </div>
  );
}
