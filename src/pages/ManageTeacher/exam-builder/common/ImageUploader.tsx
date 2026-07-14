import { Image as ImageIcon, Trash2, CheckCircle2 } from 'lucide-react';

interface ImageUploaderProps {
  imageUrl?: string;
  imageFileName?: string;
  onChange: (url: string, filename: string) => void;
  onRemove: () => void;
  label?: string;
  required?: boolean;
}

export default function ImageUploader({
  imageUrl,
  imageFileName,
  onChange,
  onRemove,
  label = "Hình ảnh minh họa",
  required = false
}: ImageUploaderProps) {
  
  const simulateUpload = () => {
    const id = Math.floor(Math.random() * 1000) + 1;
    const mockFilename = `photograph_part1_${id}.jpg`;
    // We use a set of mock TOEIC-style stock office images
    const urls = [
      'https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1517502884422-41eaaced0168?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=600&auto=format&fit=crop&q=80'
    ];
    const randomUrl = urls[Math.floor(Math.random() * urls.length)];
    onChange(randomUrl, mockFilename);
  };

  return (
    <div className="space-y-1.5 text-left w-full">
      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
        <ImageIcon className="w-3.5 h-3.5" />
        {label} {required && <span className="text-rose-500">*</span>}
      </label>

      {imageUrl ? (
        <div className="border border-slate-200 bg-white rounded-xl p-3 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 animate-fadeIn shadow-sm">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-14 h-14 rounded-lg overflow-hidden border border-slate-100 bg-slate-50 shrink-0 shadow-inner flex items-center justify-center">
              <img src={imageUrl} alt="uploaded preview" className="w-full h-full object-cover" />
            </div>
            <div className="min-w-0 text-left">
              <p className="text-[11.5px] font-bold text-slate-800 truncate max-w-[180px]" title={imageFileName}>
                {imageFileName || "Đường dẫn ảnh"}
              </p>
              <span className="text-[9px] text-emerald-600 font-bold flex items-center gap-0.5 mt-0.5">
                <CheckCircle2 className="w-3 h-3 shrink-0" />
                Ảnh hợp lệ
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
            className="w-8 h-8 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-100 flex items-center justify-center cursor-pointer transition md:self-center self-end"
            title="Xóa ảnh"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <div
          onClick={simulateUpload}
          className="border border-dashed border-slate-200 hover:border-indigo-500 rounded-xl p-4 text-center cursor-pointer transition-all duration-150 bg-white hover:bg-indigo-50/5 flex flex-col items-center justify-center gap-1.5 min-h-[82px] shadow-sm select-none"
        >
          <ImageIcon className="w-5 h-5 text-slate-400" />
          <div>
            <p className="text-[11px] font-bold text-slate-700">Tải lên hình ảnh (.jpg, .png)</p>
            <p className="text-[9px] text-slate-400 mt-0.5">Nhấp vào đây để chọn ảnh từ máy tính</p>
          </div>
        </div>
      )}
    </div>
  );
}
