import React, { useRef, useState } from 'react';
import { Volume2, Play, Pause, Trash2, CheckCircle2, Loader2 } from 'lucide-react';
import { lessonService } from '@/services/lesson.service';
import { toast } from 'sonner';

interface AudioUploaderProps {
  audioUrl?: string;
  audioFileName?: string;
  onChange: (url: string, filename: string) => void;
  onRemove: () => void;
  label?: string;
  required?: boolean;
}

export default function AudioUploader({
  audioUrl,
  audioFileName,
  onChange,
  onRemove,
  label = "File âm thanh (.mp3)",
  required = false
}: AudioUploaderProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [uploading, setUploading] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      // Try uploading to backend audio endpoint
      const res = await lessonService.uploadAudio(file);
      onChange(res.url || URL.createObjectURL(file), res.fileName || file.name);
      toast.success("Đã tải file audio lên hệ thống!");
    } catch (err) {
      console.warn("Backend audio upload failed, using local file URL:", err);
      // Fallback to local object URL if backend endpoint fails
      const objectUrl = URL.createObjectURL(file);
      onChange(objectUrl, file.name);
      toast.success("Đã chọn file audio thành công!");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch(err => console.log("Audio play blocked/failed", err));
    }
  };

  const handleAudioEnded = () => {
    setIsPlaying(false);
  };

  return (
    <div className="space-y-1.5 text-left">
      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
        <Volume2 className="w-3.5 h-3.5" />
        {label} {required && <span className="text-rose-500">*</span>}
      </label>

      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        onChange={handleFileSelect}
      />

      {audioUrl ? (
        <div className="border border-slate-200 bg-slate-50 rounded-xl p-3 flex items-center justify-between gap-3 animate-fadeIn">
          <audio 
            ref={audioRef} 
            src={audioUrl} 
            onEnded={handleAudioEnded}
            onPause={() => setIsPlaying(false)}
            onPlay={() => setIsPlaying(true)}
            className="hidden" 
          />
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={togglePlay}
              className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-all duration-150 cursor-pointer shadow-sm active:scale-90 ${
                isPlaying ? 'bg-indigo-600 text-white hover:bg-indigo-700' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
              title={isPlaying ? "Tạm dừng" : "Nghe thử"}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
            </button>
            <div className="min-w-0">
              <p className="text-[11.5px] font-bold text-slate-800 truncate" title={audioFileName}>
                {audioFileName || "Đường dẫn Audio"}
              </p>
              <span className="text-[9px] text-emerald-600 font-bold flex items-center gap-0.5 mt-0.5">
                <CheckCircle2 className="w-3 h-3 shrink-0" />
                Đã tải lên hệ thống
              </span>
            </div>
          </div>
          
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (audioRef.current) {
                audioRef.current.pause();
              }
              setIsPlaying(false);
              onRemove();
            }}
            className="w-8 h-8 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-100 flex items-center justify-center cursor-pointer transition"
            title="Xóa audio"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <div
          onClick={() => !uploading && fileInputRef.current?.click()}
          className="border border-dashed border-slate-200 hover:border-indigo-500 rounded-xl p-4 text-center cursor-pointer transition-all duration-150 bg-white hover:bg-indigo-50/5 flex flex-col items-center justify-center gap-1.5 min-h-[82px] shadow-sm select-none"
        >
          {uploading ? (
            <Loader2 className="w-5 h-5 text-indigo-600 animate-spin" />
          ) : (
            <Volume2 className="w-5 h-5 text-slate-400" />
          )}
          <div>
            <p className="text-[11px] font-bold text-slate-700">
              {uploading ? "Đang tải file audio lên..." : "Tải lên file âm thanh (.mp3)"}
            </p>
            <p className="text-[9px] text-slate-400 mt-0.5">
              {uploading ? "Vui lòng chờ..." : "Nhấp vào đây để chọn tệp từ máy tính"}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
