import { FileText, Copy, Trash2, Mail, Calendar, User, Tag } from 'lucide-react';
import ImageUploader from './ImageUploader';

interface PassageEditorProps {
  docIndex?: number; // For Part 7 (Document 1, Document 2, etc.)
  docType: string;
  title?: string;
  from?: string;
  to?: string;
  subject?: string;
  date?: string;
  content: string;
  imageUrl?: string;
  imageFileName?: string;
  passageType?: 'text' | 'image';
  
  onFieldChange: (fields: Partial<{
    docType: string;
    title: string;
    from: string;
    to: string;
    subject: string;
    date: string;
    content: string;
    imageUrl: string;
    imageFileName: string;
    passageType: 'text' | 'image';
  }>) => void;
  
  onDuplicate?: () => void;
  onDelete?: () => void;
  showDeleteDuplicateActions?: boolean;
  showPassageTypeSelector?: boolean;
}

export default function PassageEditor({
  docIndex,
  docType,
  title = '',
  from = '',
  to = '',
  subject = '',
  date = '',
  content,
  imageUrl,
  imageFileName,
  passageType = 'text',
  onFieldChange,
  onDuplicate,
  onDelete,
  showDeleteDuplicateActions = false,
  showPassageTypeSelector = false
}: PassageEditorProps) {
  
  const docTypes = [
    { key: 'email', label: 'E-mail' },
    { key: 'letter', label: 'Thư viết (Letter)' },
    { key: 'notice', label: 'Thông báo (Notice)' },
    { key: 'memo', label: 'Bản ghi nhớ (Memo)' },
    { key: 'advertisement', label: 'Quảng cáo (Advertisement)' },
    { key: 'article', label: 'Bài báo (Article)' },
    { key: 'message', label: 'Đoạn hội thoại chat (Chat Message)' },
    { key: 'schedule', label: 'Lịch trình / Lịch biểu (Schedule)' },
    { key: 'other', label: 'Tài liệu khác (Other)' }
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm text-left space-y-4 animate-fadeIn">
      {/* Title Bar */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
            <FileText className="w-4 h-4" />
          </div>
          <span className="text-[12.5px] font-bold text-slate-800">
            {docIndex !== undefined ? `Tài liệu #${docIndex + 1} (Document ${docIndex + 1})` : "Nội dung đoạn văn dùng chung"}
          </span>
        </div>

        {showDeleteDuplicateActions && (
          <div className="flex items-center gap-1.5">
            {onDuplicate && (
              <button
                type="button"
                onClick={onDuplicate}
                className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-slate-50 rounded-lg border border-transparent hover:border-slate-100 transition cursor-pointer"
                title="Nhân bản tài liệu"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={onDelete}
                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg border border-transparent hover:border-rose-100 transition cursor-pointer"
                title="Xóa tài liệu"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Doc Type Selection */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="space-y-1.5 text-left md:col-span-1">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
            <Tag className="w-3.5 h-3.5 text-slate-400" />
            Loại tài liệu
          </label>
          <select
            value={docType}
            onChange={(e) => onFieldChange({ docType: e.target.value })}
            className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-[12px] text-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none cursor-pointer"
          >
            {docTypes.map((type) => (
              <option key={type.key} value={type.key}>{type.label}</option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5 text-left md:col-span-2">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Tiêu đề tài liệu (Tùy chọn)</label>
          <input
            type="text"
            value={title}
            onChange={(e) => onFieldChange({ title: e.target.value })}
            placeholder="VD: NOTICE OF WATER CUT-OFF / OFFICE POLICIES..."
            className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-[12px] text-slate-800 placeholder-slate-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
          />
        </div>
      </div>

      {/* Metadata for specific documents like email/memos */}
      {['email', 'letter', 'memo'].includes(docType) && (
        <div className="bg-slate-50/50 border border-slate-100 rounded-lg p-3 grid grid-cols-1 md:grid-cols-2 gap-3 text-left">
          <div className="space-y-1">
            <span className="text-[9.5px] font-bold text-slate-400 uppercase flex items-center gap-1"><User className="w-3 h-3" /> Người gửi (From)</span>
            <input
              type="text"
              value={from}
              onChange={(e) => onFieldChange({ from: e.target.value })}
              placeholder="VD: John Smith (jsmith@company.com)"
              className="w-full bg-white border border-slate-200 rounded px-2.5 py-1 text-[11.5px]"
            />
          </div>
          <div className="space-y-1">
            <span className="text-[9.5px] font-bold text-slate-400 uppercase flex items-center gap-1"><User className="w-3 h-3" /> Người nhận (To)</span>
            <input
              type="text"
              value={to}
              onChange={(e) => onFieldChange({ to: e.target.value })}
              placeholder="VD: All Employees"
              className="w-full bg-white border border-slate-200 rounded px-2.5 py-1 text-[11.5px]"
            />
          </div>
          {docType === 'email' && (
            <div className="space-y-1 md:col-span-2">
              <span className="text-[9.5px] font-bold text-slate-400 uppercase flex items-center gap-1"><Mail className="w-3 h-3" /> Tiêu đề email (Subject)</span>
              <input
                type="text"
                value={subject}
                onChange={(e) => onFieldChange({ subject: e.target.value })}
                placeholder="VD: Urgent maintenance notice"
                className="w-full bg-white border border-slate-200 rounded px-2.5 py-1 text-[11.5px]"
              />
            </div>
          )}
          <div className="space-y-1 md:col-span-2">
            <span className="text-[9.5px] font-bold text-slate-400 uppercase flex items-center gap-1"><Calendar className="w-3 h-3" /> Ngày gửi (Date)</span>
            <input
              type="text"
              value={date}
              onChange={(e) => onFieldChange({ date: e.target.value })}
              placeholder="VD: October 14, 2026"
              className="w-full bg-white border border-slate-200 rounded px-2.5 py-1 text-[11.5px] max-w-xs"
            />
          </div>
        </div>
      )}

      {/* Passage Content Type Selector */}
      {showPassageTypeSelector && (
        <div className="flex items-center gap-4 bg-slate-50 p-2.5 rounded-lg border border-slate-100 text-left">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Hình thức soạn tài liệu:</span>
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-1.5 text-[11.5px] text-slate-700 font-semibold cursor-pointer">
              <input
                type="radio"
                name={`passage-type-${docIndex || 'common'}`}
                checked={passageType === 'text'}
                onChange={() => onFieldChange({ passageType: 'text' })}
                className="text-indigo-600 focus:ring-indigo-500"
              />
              Văn bản (Rich Text)
            </label>
            <label className="flex items-center gap-1.5 text-[11.5px] text-slate-700 font-semibold cursor-pointer">
              <input
                type="radio"
                name={`passage-type-${docIndex || 'common'}`}
                checked={passageType === 'image'}
                onChange={() => onFieldChange({ passageType: 'image' })}
                className="text-indigo-600 focus:ring-indigo-500"
              />
              Tải ảnh tài liệu (Image)
            </label>
          </div>
        </div>
      )}

      {/* Main Content Area: Rich Text or Image Uploader */}
      {passageType === 'text' ? (
        <div className="space-y-1.5 text-left">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
            Nội dung đoạn văn bản <span className="text-rose-500">*</span>
          </label>
          <textarea
            value={content}
            onChange={(e) => onFieldChange({ content: e.target.value })}
            placeholder="Nhập nội dung văn bản tại đây..."
            rows={5}
            className="w-full bg-white border border-slate-200 rounded-lg p-3 text-[12px] text-slate-800 placeholder-slate-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition min-h-[120px]"
          />
        </div>
      ) : (
        <div className="pt-1.5">
          <ImageUploader
            imageUrl={imageUrl}
            imageFileName={imageFileName}
            onChange={(url, filename) => onFieldChange({ imageUrl: url, imageFileName: filename })}
            onRemove={() => onFieldChange({ imageUrl: '', imageFileName: '' })}
            label="Hình ảnh tài liệu đọc hiểu"
            required={true}
          />
        </div>
      )}
    </div>
  );
}
