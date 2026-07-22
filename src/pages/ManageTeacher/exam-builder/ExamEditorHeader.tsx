import { Plus, Eye, Info } from 'lucide-react';

interface ExamEditorHeaderProps {
  partNum: number;
  partLabel: string;
  partDesc: string;
  itemsCount: number;
  itemsCountLabel: string;
  
  onAddClick: () => void;
  onPreviewClick: () => void;
}

export default function ExamEditorHeader({
  partNum,
  partLabel,
  partDesc,
  itemsCount,
  itemsCountLabel,
  onAddClick,
  onPreviewClick
}: ExamEditorHeaderProps) {
  
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm text-left space-y-4">
      
      {/* Top Section: Title and descriptions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-600">
            TOEIC Listening & Reading · Part {partNum}
          </span>
          <h3 className="text-[16px] font-black text-slate-800 uppercase tracking-tight mt-0.5">
            {partLabel}
          </h3>
          <p className="text-[11.5px] text-slate-500 leading-normal mt-1 max-w-xl">
            {partDesc}
          </p>
        </div>

        {/* Small stats badge */}
        <div className="bg-slate-50 border border-slate-100 px-3.5 py-2 rounded-xl shrink-0 text-left md:text-right max-w-max self-start md:self-center">
          <span className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block">Đang thiết lập</span>
          <span className="text-[13px] font-black text-slate-800 mt-0.5 block">
            {itemsCount} {itemsCountLabel}
          </span>
        </div>
      </div>

      {/* Bottom Section: Action buttons */}
      <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100">
        <div className="text-[11.5px] text-slate-400 italic flex items-center gap-1">
          <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          Hãy điền đầy đủ nội dung câu hỏi dưới đây trước khi xuất bản.
        </div>
        
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onPreviewClick}
            className="px-3.5 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 hover:text-slate-800 rounded-xl text-[11.5px] font-bold transition flex items-center gap-1.5 cursor-pointer shadow-sm"
            title="Xem trước Part này"
          >
            <Eye className="w-3.5 h-3.5 text-slate-500" />
            Xem trước Part
          </button>
          <button
            type="button"
            onClick={onAddClick}
            className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-[11.5px] font-bold transition flex items-center gap-1.5 cursor-pointer shadow-md"
          >
            <Plus className="w-3.5 h-3.5 text-white" />
            Thêm mới
          </button>
        </div>
      </div>

    </div>
  );
}
