import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { ArrowLeft, Eye, Clock, Star, Users } from 'lucide-react';
import {
  type CourseItem,
  type CourseSchedule
} from '../Course/types';
import { courseService } from '../../services/course.service';
import { lessonService } from '../../services/lesson.service';

interface CourseFormStage1Props {
  selectedCourseForEdit: CourseItem | null;
  courses: CourseItem[];
  updateGlobalCourses: (newCourses: CourseItem[]) => void;
  onCancel: () => void;
  onSuccess: (courseId: number, nextView: 'list' | 'curriculum-builder', savedCourse?: CourseItem) => void;
}

export default function CourseFormStage1({
  selectedCourseForEdit,
  courses,
  updateGlobalCourses,
  onCancel,
  onSuccess
}: CourseFormStage1Props) {
  // Form Fields State (Stage 1)
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formImageUrl, setFormImageUrl] = useState('');
  const [formVideoUrl, setFormVideoUrl] = useState('');
  const [formRequirementsList, setFormRequirementsList] = useState<string[]>([]);
  const [newRequirementText, setNewRequirementText] = useState('');
  const [formCourseType, setFormCourseType] = useState<'FREE_CONTENT' | 'PAID_SCHEDULED'>('FREE_CONTENT');
  const [formContentType, setFormContentType] = useState<CourseItem['contentType'] | ''>('');
  const [formToeicBand, setFormToeicBand] = useState('');
  const [formTopic, setFormTopic] = useState('');
  const [formDuration, setFormDuration] = useState(30);
  const [formPrice, setFormPrice] = useState(0);
  const [formOriginalPrice, setFormOriginalPrice] = useState(0);
  const [formHot, setFormHot] = useState(false);
  const [formTags, setFormTags] = useState<('HOT' | 'FREE' | 'POPULAR' | 'BEST_SELLER')[]>([]);

  // Schedule Fields
  const [schDeliveryMode, setSchDeliveryMode] = useState<'ONLINE' | 'OFFLINE' | 'HYBRID'>('ONLINE');
  const [schShift, setSchShift] = useState<'MORNING' | 'AFTERNOON' | 'EVENING'>('EVENING');
  const [schWeekdays, setSchWeekdays] = useState<string[]>(['MONDAY', 'WEDNESDAY', 'FRIDAY']);
  const [schStartTime, setSchStartTime] = useState('19:00:00');
  const [schEndTime, setSchEndTime] = useState('21:00:00');
  const [schLocation, setSchLocation] = useState('');
  const [schMeetingUrl, setSchMeetingUrl] = useState('');
  const [schStartDate, setSchStartDate] = useState('2026-07-20');
  const [schEndDate, setSchEndDate] = useState('2026-09-20');
  const [schMaxStudents, setSchMaxStudents] = useState(30);

  const [wizardStep, setWizardStep] = useState<1 | 2 | 3>(1);

  useEffect(() => {
    setFormTitle(selectedCourseForEdit?.title || '');
    setFormDescription(selectedCourseForEdit?.description || '');
    setFormImageUrl(selectedCourseForEdit?.imageUrl || '');
    setFormVideoUrl(selectedCourseForEdit?.promotionalVideoUrl || '');
    
    let reqs: string[] = [];
    if (selectedCourseForEdit) {
      try {
        const parsed = JSON.parse(selectedCourseForEdit.requirements);
        if (Array.isArray(parsed)) {
          reqs = parsed;
        } else {
          reqs = [selectedCourseForEdit.requirements];
        }
      } catch(e) {
        reqs = selectedCourseForEdit.requirements ? [selectedCourseForEdit.requirements] : [];
      }
    }
    setFormRequirementsList(reqs);
    setNewRequirementText('');
    setFormCourseType(selectedCourseForEdit?.courseType || 'FREE_CONTENT');
    setFormContentType(selectedCourseForEdit?.contentType || '');
    setFormToeicBand(selectedCourseForEdit?.toeicBand || '');
    setFormTopic(selectedCourseForEdit?.topic || '');
    setFormDuration(selectedCourseForEdit?.durationHours ?? 30);
    setFormPrice(selectedCourseForEdit?.price ?? 0);
    setFormOriginalPrice(selectedCourseForEdit?.originalPrice ?? 0);
    setFormHot(selectedCourseForEdit?.hot ?? false);
    setFormTags(selectedCourseForEdit?.tags || []);

    if (selectedCourseForEdit?.schedule) {
      setSchDeliveryMode(selectedCourseForEdit.schedule.deliveryMode);
      setSchShift(selectedCourseForEdit.schedule.shift);
      setSchWeekdays(selectedCourseForEdit.schedule.weekdays);
      setSchStartTime(selectedCourseForEdit.schedule.startTime);
      setSchEndTime(selectedCourseForEdit.schedule.endTime);
      setSchLocation(selectedCourseForEdit.schedule.location || '');
      setSchMeetingUrl(selectedCourseForEdit.schedule.meetingUrl || '');
      setSchStartDate(selectedCourseForEdit.schedule.startDate);
      setSchEndDate(selectedCourseForEdit.schedule.endDate);
      setSchMaxStudents(selectedCourseForEdit.schedule.maxStudents);
    } else {
      setSchDeliveryMode('ONLINE');
      setSchShift('EVENING');
      setSchWeekdays(['MONDAY', 'WEDNESDAY', 'FRIDAY']);
      setSchStartTime('19:00:00');
      setSchEndTime('21:00:00');
      setSchLocation('');
      setSchMeetingUrl('');
      setSchStartDate('2026-07-20');
      setSchEndDate('2026-09-20');
      setSchMaxStudents(30);
    }
    setWizardStep(1);
  }, [selectedCourseForEdit]);

  const handleSaveCourse = async (status: 'draft' | 'pending_review') => {
    if (!formTitle.trim()) {
      alert('Tên khóa học bắt buộc nhập!');
      return;
    }
    if (!formContentType) {
      alert('Vui lòng chọn loại nội dung cho khóa học!');
      return;
    }
    if (!formToeicBand.trim()) {
      alert('Vui lòng nhập band TOEIC đầu ra!');
      return;
    }
    if (formCourseType === 'PAID_SCHEDULED' && formPrice <= 0) {
      alert('Khóa học có phí yêu cầu nhập giá lớn hơn 0!');
      return;
    }

    const computedTags: ('HOT' | 'FREE' | 'POPULAR' | 'BEST_SELLER')[] = [...formTags];
    if (formCourseType === 'FREE_CONTENT' && !computedTags.includes('FREE')) {
      computedTags.push('FREE');
    }
    if (formHot && !computedTags.includes('HOT')) {
      computedTags.push('HOT');
    }

    const requirementsJson = JSON.stringify(formRequirementsList);

    const scheduleData: CourseSchedule | undefined = formCourseType === 'PAID_SCHEDULED' ? {
      deliveryMode: schDeliveryMode,
      shift: schShift,
      weekdays: schWeekdays,
      startTime: schStartTime,
      endTime: schEndTime,
      location: schDeliveryMode === 'OFFLINE' ? schLocation : undefined,
      meetingUrl: schDeliveryMode === 'ONLINE' ? schMeetingUrl : undefined,
      startDate: schStartDate,
      endDate: schEndDate,
      maxStudents: schMaxStudents
    } : undefined;

    const generatedPayload: any = {
      title: formTitle,
      description: formDescription,
      imageUrl: formImageUrl || 'https://cdn.example.com/course.jpg',
      promotionalVideoUrl: formVideoUrl || undefined,
      requirements: requirementsJson,
      courseType: formCourseType,
      contentType: formContentType,
      toeicBand: formToeicBand,
      topic: formTopic || undefined,
      durationHours: formDuration,
      price: formCourseType === 'FREE_CONTENT' ? 0 : formPrice,
      originalPrice: formCourseType === 'FREE_CONTENT' ? undefined : (formOriginalPrice || undefined),
      hot: formHot,
      tags: computedTags.filter(t => formCourseType === 'PAID_SCHEDULED' ? t !== 'FREE' : true),
      status: status,
      schedule: scheduleData
    };

    if (selectedCourseForEdit) {
      try {
        const saved = await courseService.updateCourse(selectedCourseForEdit.id, generatedPayload);
        const updated = courses.map((c: CourseItem) => c.id === selectedCourseForEdit.id ? saved : c);
        updateGlobalCourses(updated);
        toast.success(saved.message || 'Cập nhật khóa học thành công!', {
          style: { backgroundColor: '#22C55E', color: '#FFFFFF', border: 'none' }
        });
        onSuccess(saved.id, formCourseType === 'PAID_SCHEDULED' ? 'list' : 'curriculum-builder', saved);
      } catch (err) {
        toast.error('Cập nhật khóa học thất bại: ' + (err as Error).message, {
          style: { backgroundColor: '#EF4444', color: '#FFFFFF', border: 'none' }
        });
      }
    } else {
      try {
        const saved = await courseService.createCourse(generatedPayload);
        updateGlobalCourses([saved, ...courses]);
        toast.success('Tạo khóa học thành công!', {
          style: { backgroundColor: '#22C55E', color: '#FFFFFF', border: 'none' }
        });
        onSuccess(saved.id, formCourseType === 'PAID_SCHEDULED' ? 'list' : 'curriculum-builder', saved);
      } catch (err) {
        toast.error('Tạo khóa học thất bại: ' + (err as Error).message, {
          style: { backgroundColor: '#EF4444', color: '#FFFFFF', border: 'none' }
        });
      }
    }
  };

  return (
    <div className="bg-[#1E1F25] border border-[#32343F] rounded-[24px] p-6 space-y-6 text-left max-w-5xl mx-auto relative overflow-hidden shadow-2xl text-slate-300">
      <div className="absolute top-0 right-0 w-32 h-32 bg-[#6D4AFF]/10 rounded-full blur-2xl pointer-events-none"></div>

      {/* Wizard Stepper */}
      {formCourseType !== 'PAID_SCHEDULED' && (
        <div className="flex items-center justify-between max-w-xl mx-auto pb-6 border-b border-[#32343F]">
          <div className="flex items-center space-x-2.5">
            <span className={`h-8 w-8 rounded-full flex items-center justify-center text-[13px] font-bold border transition duration-150 ${
              wizardStep === 1 
                ? 'bg-[#6D4AFF] border-[#6D4AFF] text-white shadow-sm' 
                : 'bg-[#2B2D31] border-[#3E4046] text-slate-400'
            }`}>
              1
            </span>
            <span className={`text-[11px] font-semibold uppercase tracking-wider ${wizardStep === 1 ? 'text-[#A78BFA]' : 'text-slate-400'}`}>
              Giai đoạn 1: Tổng quan
            </span>
          </div>
          <div className="flex-1 h-[1px] mx-4 bg-[#32343F]"></div>
          <div className="flex items-center space-x-2.5 opacity-40">
            <span className="h-8 w-8 rounded-full border border-[#3E4046] bg-[#2B2D31] flex items-center justify-center text-[13px] font-semibold text-slate-400">
              2
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Giai đoạn 2: Stages
            </span>
          </div>
          <div className="flex-1 h-[1px] mx-4 bg-[#32343F]"></div>
          <div className="flex items-center space-x-2.5 opacity-40">
            <span className="h-8 w-8 rounded-full border border-[#3E4046] bg-[#2B2D31] flex items-center justify-center text-[13px] font-semibold text-slate-400">
              3
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Giai đoạn 3: Modules
            </span>
          </div>
        </div>
      )}
      {/* Primary Stage 1 Form with Real-time Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 relative z-10 items-start">
          
          {/* Left Column: Form Fields */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex justify-between items-center pb-2 border-b border-[#32343F]">
              <div className="flex items-center gap-3">
                <button 
                  onClick={onCancel}
                  className="text-slate-400 hover:text-white hover:bg-[#2B2D31] transition p-1.5 -ml-1 rounded-[6px] shrink-0 cursor-pointer"
                  title="Quay lại"
                >
                  <ArrowLeft className="w-5 h-5 stroke-[2.2]" />
                </button>
                <div>
                  <h3 className="text-[14px] font-bold uppercase tracking-wider text-white">
                    {selectedCourseForEdit ? 'Chỉnh sửa Khung Tổng Quan' : 'Thiết lập Khung Tổng Quan (Stage 1)'}
                  </h3>
                  <p className="text-[12px] mt-0.5 text-slate-400">Xác định cấu hình, thuộc tính tiếp thị và ca học trước khi soạn giáo trình</p>
                </div>
              </div>
            </div>

            {/* Course Type Select Cards */}
            <div className="space-y-2 text-left">
              <label className="text-[11px] font-bold uppercase block tracking-wider text-slate-400">Chọn hình thức khóa học *</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setFormCourseType('FREE_CONTENT');
                    setFormPrice(0);
                  }}
                  className={`px-4 py-3 rounded-[12px] border text-left transition-all cursor-pointer flex items-center gap-2 active:scale-[0.98] duration-150 ${
                    formCourseType === 'FREE_CONTENT'
                      ? 'bg-[#6D4AFF]/20 border-[#8B5CF6] text-[#A78BFA] shadow-[0_0_15px_rgba(109,74,255,0.15)]'
                      : 'bg-[#222227] border-[#3E4046] text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <span className="text-sm shrink-0">🎁 </span>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider block">Khóa học Free</span>
                    <span className="text-[11px] leading-tight block text-slate-400">FREE_CONTENT · Miễn phí</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setFormCourseType('PAID_SCHEDULED')}
                  className={`px-4 py-3 rounded-[12px] border text-left transition-all cursor-pointer flex items-center gap-2 active:scale-[0.98] duration-150 ${
                    formCourseType === 'PAID_SCHEDULED'
                      ? 'bg-[#6D4AFF]/20 border-[#8B5CF6] text-[#A78BFA] shadow-[0_0_15px_rgba(109,74,255,0.15)]'
                      : 'bg-[#222227] border-[#3E4046] text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <span className="text-sm shrink-0">💎</span>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider block">Khóa học Có Phí</span>
                    <span className="text-[11px] leading-tight block text-slate-400">PAID_SCHEDULED · Có lịch</span>
                  </div>
                </button>
              </div>
            </div>

            {/* Core Fields Form Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-left">
              {/* Title */}
              <div className="space-y-1.5 col-span-1 md:col-span-2">
                <label className="text-[11px] font-bold uppercase block tracking-wider text-slate-400">Tên khóa học *</label>
                <input 
                  type="text" 
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="Nhập tên khóa học (ví dụ: TOEIC Vocabulary 450+)" 
                  className="w-full rounded-[12px] px-3.5 py-2.5 text-[14px] outline-none focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6] transition duration-150 border border-[#3E4046] bg-[#222227] text-white placeholder-slate-500"
                />
              </div>

              {/* Image URL / File Picker */}
              <div className="space-y-1.5">
                <label className="text-[11px] text-slate-400 font-bold uppercase block tracking-wider">Ảnh khóa học (imageUrl)</label>

                {/* Click-to-upload zone */}
                <div
                  className="relative group cursor-pointer rounded-[12px] border-2 border-dashed border-[#3E4046] hover:border-[#8B5CF6] bg-[#222227] hover:bg-[#2B2D31] transition-all overflow-hidden"
                  onClick={() => {
                    const input = document.getElementById('imgFilePicker') as HTMLInputElement;
                    input?.click();
                  }}
                >
                  {formImageUrl ? (
                    <div className="relative h-20">
                      <img
                        src={formImageUrl}
                        alt="preview"
                        className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:opacity-100 transition"
                        onError={(e) => { e.currentTarget.style.display = 'none'; }}
                      />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                        <span className="text-white text-[11px] font-bold uppercase tracking-wider">🖼 Thay ảnh</span>
                      </div>
                    </div>
                  ) : (
                    <div className="h-20 flex flex-col items-center justify-center gap-1 text-slate-400 hover:text-white transition">
                      <span className="text-xl">📁 </span>
                      <span className="text-[10px] font-bold uppercase tracking-wider">Chọn ảnh bìa từ thiết bị</span>
                    </div>
                  )}
                </div>

                {/* Hidden native file input */}
                <input
                  id="imgFilePicker"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      try {
                        const res = await lessonService.uploadImage(file);
                        setFormImageUrl(res.secureUrl);
                      } catch (error) {
                        alert('Tải ảnh lên thất bại: ' + (error as Error).message);
                      }
                    }
                  }}
                />
              </div>

              {/* Promo Video */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase block tracking-wider text-slate-400">Video giới thiệu (promotionalVideoUrl - Optional)</label>
                <input 
                  type="text" 
                  value={formVideoUrl}
                  onChange={(e) => setFormVideoUrl(e.target.value)}
                  placeholder="Đường dẫn video Youtube/Intro" 
                  className="w-full rounded-[12px] px-3.5 py-2.5 text-[14px] outline-none focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6] transition duration-150 border border-[#3E4046] bg-[#222227] text-white placeholder-slate-500"
                />
              </div>

              {/* Content Type */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase block tracking-wider text-slate-400">Loại nội dung (contentType)</label>
                <select 
                  value={formContentType}
                  onChange={(e) => setFormContentType(e.target.value as any)}
                  className="w-full rounded-[12px] px-3.5 py-2.5 text-[14px] outline-none cursor-pointer focus:border-[#8B5CF6] transition duration-150 border border-[#3E4046] bg-[#222227] text-white"
                >
                  <option value="" className="bg-[#222227] text-white">-- Chọn loại nội dung --</option>
                  <option value="FULL_SKILL" className="bg-[#222227] text-white">FULL_SKILL (Khóa học 4 kỹ năng)</option>
                  <option value="VOCABULARY" className="bg-[#222227] text-white">VOCABULARY (Khóa học Từ vựng)</option>
                  <option value="GRAMMAR" className="bg-[#222227] text-white">GRAMMAR (Khóa học Ngữ pháp)</option>
                  <option value="LISTENING" className="bg-[#222227] text-white">LISTENING (Khóa học Nghe)</option>
                  <option value="READING" className="bg-[#222227] text-white">READING (Khóa học Đọc)</option>
                </select>
              </div>

              {/* TOEIC Band */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase block tracking-wider text-slate-400">Band TOEIC đầu ra (toeicBand)</label>
                <input 
                  type="text" 
                  value={formToeicBand}
                  onChange={(e) => setFormToeicBand(e.target.value)}
                  placeholder="Ví dụ: TOEIC 600+, TOEIC 450+" 
                  className="w-full rounded-[12px] px-3.5 py-2.5 text-[14px] outline-none focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6] transition duration-150 border border-[#3E4046] bg-[#222227] text-white placeholder-slate-500"
                />
              </div>

              {/* Duration hours */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase block tracking-wider text-slate-400">Thời lượng học (durationHours)</label>
                <input 
                  type="number" 
                  value={formDuration}
                  onChange={(e) => setFormDuration(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full rounded-[12px] px-3.5 py-2.5 text-[14px] outline-none focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6] font-mono transition duration-150 border border-[#3E4046] bg-[#222227] text-white"
                />
              </div>

              {/* Marketing Hot & tags */}
              <div className="flex items-center space-x-6 pt-4 text-left">
                <div className="flex items-center space-x-2">
                  <input 
                    type="checkbox" 
                    id="hotCheck"
                    checked={formHot}
                    onChange={(e) => setFormHot(e.target.checked)}
                    className="h-4.5 w-4.5 rounded border-[#3E4046] bg-[#222227] text-[#6D4AFF] cursor-pointer focus:ring-[#8B5CF6]"
                  />
                  <label htmlFor="hotCheck" className="text-[11px] text-slate-400 font-bold uppercase select-none cursor-pointer tracking-wider">
                    Khóa học HOT 🔥
                  </label>
                </div>
              </div>
            </div>

            {/* Requirements input uploader */}
            <div className="space-y-2 text-left">
              <label className="text-[11px] font-bold uppercase block tracking-wider text-slate-400">Yêu cầu đầu vào (requirements - tag-list)</label>
              <div className="flex space-x-2">
                <input 
                  type="text" 
                  value={newRequirementText}
                  onChange={(e) => setNewRequirementText(e.target.value)}
                  placeholder="Nhập yêu cầu rồi ấn Enter hoặc Thêm (ví dụ: Biết tiếng Anh cơ bản)" 
                  className="flex-1 rounded-[12px] px-3.5 py-2 text-[14px] outline-none focus:border-[#8B5CF6] border border-[#3E4046] bg-[#222227] text-white placeholder-slate-500"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      if (newRequirementText.trim()) {
                        setFormRequirementsList([...formRequirementsList, newRequirementText.trim()]);
                        setNewRequirementText('');
                      }
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => {
                    if (newRequirementText.trim()) {
                      setFormRequirementsList([...formRequirementsList, newRequirementText.trim()]);
                      setNewRequirementText('');
                    }
                  }}
                  className="text-[13px] font-semibold px-4 rounded-[12px] border border-[#3E4046] bg-[#2B2D31] text-slate-300 hover:bg-[#35373C] hover:text-white active:scale-95 transition duration-150 cursor-pointer"
                >
                  Thêm
                </button>
              </div>

              {/* Displaying list items */}
              {formRequirementsList.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {formRequirementsList.map((req, rIdx) => (
                    <span key={rIdx} className="border border-[#3E4046] bg-[#2B2D31] text-slate-300 text-[12px] font-semibold px-2.5 py-1 rounded-[8px] flex items-center space-x-1.5 shadow-sm">
                      <span>{req}</span>
                      <button 
                        type="button"
                        onClick={() => setFormRequirementsList(formRequirementsList.filter((_, i) => i !== rIdx))}
                        className="text-rose-400 hover:text-rose-500 font-bold ml-1 cursor-pointer text-[12px]"
                      >
                        ✕
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Additional tags multi-select */}
            <div className="space-y-2 text-left">
              <label className="text-[11px] text-slate-400 font-bold uppercase block tracking-wider">Nhãn phân loại (Tags)</label>
              <div className="flex flex-wrap gap-2.5">
                {['POPULAR', 'BEST_SELLER'].map((tagOption) => {
                  const isSelected = formTags.includes(tagOption as any);
                  return (
                    <button
                      type="button"
                      key={tagOption}
                      onClick={() => {
                        if (isSelected) {
                          setFormTags(formTags.filter(t => t !== tagOption) as any);
                        } else {
                          setFormTags([...formTags, tagOption] as any);
                        }
                      }}
                      className={`px-3.5 py-1.5 rounded-[10px] border text-[11px] font-semibold uppercase transition duration-150 cursor-pointer active:scale-95 ${
                        isSelected
                          ? 'bg-[#8B5CF6] border-[#8B5CF6] text-white shadow-sm'
                          : 'bg-[#222227] border-[#3E4046] text-slate-400 hover:border-slate-500 hover:text-slate-300'
                      }`}
                    >
                      {tagOption.replace('_', ' ')}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Detailed Description */}
            <div className="space-y-1.5 text-left">
              <label className="text-[11px] font-bold uppercase block tracking-wider text-slate-400">Mô tả chi tiết khóa học *</label>
              <textarea 
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                rows={4}
                placeholder="Chi tiết chương trình đào tạo, cam kết đầu ra..."
                className="w-full rounded-[12px] p-3 text-[14px] outline-none focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6] transition duration-150 border border-[#3E4046] bg-[#222227] text-white placeholder-slate-500"
              />
            </div>

            {/* CONDITIONAL PRICING & SCHEDULING (Only if PAID_SCHEDULED) */}
            {formCourseType === 'PAID_SCHEDULED' && (
              <div className="border-t border-[#2D2E34] pt-6 space-y-6 text-left animate-fadeIn">
                <h4 className="text-[13px] font-bold text-[#A78BFA] uppercase tracking-wider flex items-center gap-1.5">
                  <span>💰</span> Cấu hình giá bán &amp; Lịch học bắt buộc
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Original Price */}
                  <div className="space-y-1.5 text-left">
                    <label className="text-[11px] text-slate-400 font-bold uppercase block tracking-wider">Giá gốc hiển thị (originalPrice)</label>
                    <input 
                      type="number" 
                      value={formOriginalPrice}
                      onChange={(e) => setFormOriginalPrice(Math.max(0, parseInt(e.target.value) || 0))}
                      placeholder="Ví dụ: 2000000 (Hiển thị gạch ngang)" 
                      className="w-full bg-[#222227] border border-[#3E4046] rounded-[12px] px-3.5 py-2.5 text-[14px] text-white font-mono outline-none focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6]"
                    />
                  </div>

                  {/* Price */}
                  <div className="space-y-1.5 text-left">
                    <label className="text-[11px] text-slate-400 font-bold uppercase block tracking-wider">Giá bán thực tế (price) *</label>
                    <input 
                      type="number" 
                      value={formPrice}
                      onChange={(e) => setFormPrice(Math.max(1, parseInt(e.target.value) || 0))}
                      placeholder="Ví dụ: 1500000"
                      className="w-full bg-[#222227] border border-[#3E4046] rounded-[12px] px-3.5 py-2.5 text-[14px] text-white outline-none focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6] font-mono"
                    />
                    {/* Quick-select price chips */}
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      {[299000, 499000, 799000, 999000, 1500000, 2000000, 2500000, 3500000].map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setFormPrice(p)}
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border cursor-pointer transition duration-150 active:scale-95 font-mono ${
                            formPrice === p
                              ? 'bg-[#6D4AFF]/20 border-[#8B5CF6] text-[#A78BFA]'
                              : 'bg-[#222227] border-[#3E4046] text-slate-400 hover:border-[#8B5CF6]/50 hover:text-[#A78BFA]'
                          }`}
                        >
                          {(p / 1000).toFixed(0)}K
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Class Schedule detail form fields */}
                <div className="bg-[#1E1F22] p-5 rounded-[16px] border border-[#2D2E34] space-y-4">
                  <p className="text-[11px] text-slate-200 font-bold uppercase tracking-wider">Chi tiết Lịch học (Schedule parameters)</p>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {/* DeliveryMode dropdown */}
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 uppercase font-bold">Hình thức học *</label>
                      <select
                        value={schDeliveryMode}
                        onChange={(e) => setSchDeliveryMode(e.target.value as any)}
                        className="w-full bg-[#222227] border border-[#3E4046] rounded-[12px] px-3 py-2.5 text-[13px] text-white outline-none cursor-pointer focus:border-[#8B5CF6]"
                      >
                        <option value="ONLINE" className="bg-[#222227] text-white">ONLINE (Lớp trực tuyến)</option>
                        <option value="OFFLINE" className="bg-[#222227] text-white">OFFLINE (Tại cơ sở trung tâm)</option>
                        <option value="HYBRID" className="bg-[#222227] text-white">HYBRID (Kết hợp học tập)</option>
                      </select>
                    </div>

                    {/* Shift select */}
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 uppercase font-bold">Ca học (Shift) *</label>
                      <select
                        value={schShift}
                        onChange={(e) => setSchShift(e.target.value as any)}
                        className="w-full bg-[#222227] border border-[#3E4046] rounded-[12px] px-3 py-2.5 text-[13px] text-white outline-none cursor-pointer focus:border-[#8B5CF6]"
                      >
                        <option value="MORNING" className="bg-[#222227] text-white">MORNING (Ca sáng)</option>
                        <option value="AFTERNOON" className="bg-[#222227] text-white">AFTERNOON (Ca chiều)</option>
                        <option value="EVENING" className="bg-[#222227] text-white">EVENING (Ca tối)</option>
                      </select>
                    </div>

                    {/* Start Time */}
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 uppercase font-bold">Giờ bắt đầu *</label>
                      <input 
                        type="text" 
                        value={schStartTime}
                        onChange={(e) => setSchStartTime(e.target.value)}
                        placeholder="19:00:00" 
                        className="w-full bg-[#222227] border border-[#3E4046] rounded-[12px] px-3 py-2.5 text-[13px] text-white font-mono outline-none focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6]"
                      />
                    </div>

                    {/* End Time */}
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 uppercase font-bold">Giờ kết thúc *</label>
                      <input 
                        type="text" 
                        value={schEndTime}
                        onChange={(e) => setSchEndTime(e.target.value)}
                        placeholder="21:00:00" 
                        className="w-full bg-[#222227] border border-[#3E4046] rounded-[12px] px-3 py-2.5 text-[13px] text-white font-mono outline-none focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6]"
                      />
                    </div>

                    {/* Start Date */}
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 uppercase font-bold">Ngày bắt đầu *</label>
                      <input 
                        type="date" 
                        value={schStartDate}
                        onChange={(e) => setSchStartDate(e.target.value)}
                        className="w-full bg-[#222227] border border-[#3E4046] rounded-[12px] px-3 py-2.5 text-[13px] text-white font-mono outline-none focus:border-[#8B5CF6]"
                      />
                    </div>

                    {/* End Date */}
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 uppercase font-bold">Ngày kết thúc *</label>
                      <input 
                        type="date" 
                        value={schEndDate}
                        onChange={(e) => setSchEndDate(e.target.value)}
                        className="w-full bg-[#222227] border border-[#3E4046] rounded-[12px] px-3 py-2.5 text-[13px] text-white font-mono outline-none focus:border-[#8B5CF6]"
                      />
                    </div>

                    {/* Max Students */}
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 uppercase font-bold">Học viên tối đa *</label>
                      <input 
                        type="number" 
                        value={schMaxStudents}
                        onChange={(e) => setSchMaxStudents(Math.max(1, parseInt(e.target.value) || 0))}
                        className="w-full bg-[#222227] border border-[#3E4046] rounded-[12px] px-3 py-2.5 text-[13px] text-white font-mono outline-none focus:border-[#8B5CF6]"
                      />
                    </div>

                    {/* Meeting Url (Online) */}
                    {schDeliveryMode !== 'OFFLINE' && (
                      <div className="space-y-1 col-span-1 sm:col-span-2">
                        <label className="text-[10px] text-slate-400 uppercase font-bold">Đường dẫn lớp học (meetingUrl) *</label>
                        <input 
                          type="text" 
                          value={schMeetingUrl}
                          onChange={(e) => setSchMeetingUrl(e.target.value)}
                          placeholder="https://meet.google.com/abc" 
                          className="w-full bg-[#222227] border border-[#3E4046] rounded-[12px] px-3 py-2.5 text-[13px] text-white outline-none focus:border-[#8B5CF6]"
                        />
                      </div>
                    )}

                    {/* Location (Offline) */}
                    {schDeliveryMode !== 'ONLINE' && (
                      <div className="space-y-1 col-span-1 sm:col-span-2">
                        <label className="text-[10px] text-slate-400 uppercase font-bold">Địa điểm học (location) *</label>
                        <input 
                          type="text" 
                          value={schLocation}
                          onChange={(e) => setSchLocation(e.target.value)}
                          placeholder="Tòa nhà Hero, Số 12 Đường A, Quận 1" 
                          className="w-full bg-[#222227] border border-[#3E4046] rounded-[12px] px-3 py-2.5 text-[13px] text-white outline-none focus:border-[#8B5CF6]"
                        />
                      </div>
                    )}
                  </div>

                  {/* Weekdays Checkboxes */}
                  <div className="space-y-1.5 pt-2">
                    <label className="text-[10px] text-slate-400 uppercase font-bold block">Ngày học trong tuần *</label>
                    <div className="flex flex-wrap gap-2">
                      {['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'].map((day) => {
                        const isChecked = schWeekdays.includes(day);
                        return (
                          <button
                            type="button"
                            key={day}
                            onClick={() => {
                              if (isChecked) {
                                setSchWeekdays(schWeekdays.filter(d => d !== day));
                              } else {
                                setSchWeekdays([...schWeekdays, day]);
                              }
                            }}
                            className={`px-3.5 py-1.5 rounded-[10px] border text-[11px] font-semibold uppercase transition duration-150 active:scale-95 cursor-pointer ${
                              isChecked
                                ? 'bg-[#8B5CF6] border-[#8B5CF6] text-white shadow-sm'
                                : 'bg-[#2B2D31] border-[#3E4046] text-slate-400 hover:border-slate-500 hover:text-slate-300'
                            }`}
                          >
                            {day}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Form Actions (Stage 1) */}
            <div className="flex items-center justify-end space-x-3 pt-6 border-t border-[#32343F] sticky bottom-0 bg-[#1E1F25] pb-2 z-20">
              <button 
                type="button"
                onClick={onCancel}
                className="bg-transparent border border-[#3E4046] text-slate-300 text-[13px] font-semibold px-5 py-2.5 rounded-[12px] cursor-pointer hover:bg-[#2B2D31] hover:text-white transition active:scale-95 duration-150"
              >
                Hủy bỏ
              </button>
              {formCourseType === 'PAID_SCHEDULED' ? (
                <>
                  <button 
                    type="button"
                    onClick={() => handleSaveCourse('draft')}
                    className="bg-[#6D4AFF]/10 border border-[#6D4AFF]/30 text-[#A78BFA] hover:bg-[#6D4AFF]/20 text-[13px] font-semibold px-6 py-2.5 rounded-[12px] cursor-pointer shadow-sm transition duration-150 active:scale-95"
                  >
                    Lưu bản nháp
                  </button>
                  <button 
                    type="button"
                    onClick={() => handleSaveCourse('pending_review')}
                    className="bg-[#6D4AFF] hover:bg-[#5A3EE3] text-white text-[13px] font-semibold px-6 py-2.5 rounded-[12px] cursor-pointer shadow-sm transition duration-150 active:scale-95"
                  >
                    Gửi yêu cầu duyệt
                  </button>
                </>
              ) : (
                <button 
                  type="button"
                  onClick={() => handleSaveCourse('draft')}
                  className="bg-[#6D4AFF] hover:bg-[#5A3EE3] text-white text-[13px] font-semibold px-6 py-2.5 rounded-[12px] cursor-pointer shadow-sm transition duration-150 active:scale-95"
                >
                  Lưu &amp; Tiếp tục (Giai đoạn 2) →
                </button>
              )}
            </div>
          </div>

          {/* Right Column: Real-time Live Preview Card */}
          <div className="lg:col-span-1 space-y-4 lg:sticky lg:top-6 self-start bg-[#252731] border border-[#32343F] p-5 rounded-[20px] shadow-2xl relative overflow-hidden text-slate-200">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#6D4AFF]/10 rounded-full blur-2xl pointer-events-none"></div>

            {/* Glowing indicator header */}
            <div className="flex items-center justify-between pb-3 border-b border-[#32343F]">
              <span className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase text-slate-400 tracking-widest">
                <Eye className="w-3.5 h-3.5 text-slate-400 stroke-[1.6]" />
                Xem trước thực tế
              </span>
              <span className="flex items-center space-x-1.5 text-[10px] font-semibold text-[#22C55E] bg-[#22C55E]/10 px-2.5 py-0.5 rounded-full border border-[#22C55E]/20">
                <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E] animate-pulse"></span>
                LIVE
              </span>
            </div>

            {/* Preview Course Card Grid Replica */}
            {(() => {
              const computedTags: ('HOT' | 'FREE' | 'POPULAR' | 'BEST_SELLER')[] = [...formTags];
              if (formCourseType === 'FREE_CONTENT' && !computedTags.includes('FREE')) {
                computedTags.push('FREE');
              }
              if (formHot && !computedTags.includes('HOT')) {
                computedTags.push('HOT');
              }

              return (
                <div className="space-y-4 pt-1">
                  <div className="border border-[#32343F] rounded-[20px] overflow-hidden hover:border-[#6D4AFF]/20 transition-all duration-300 shadow-xl bg-[#1E1F25] flex flex-col justify-between max-w-sm mx-auto text-left">
                    <div className="h-32 relative flex items-center justify-center overflow-hidden shrink-0 border-b border-[#32343F] bg-[#262730]">
                      {formImageUrl ? (
                        <img 
                          src={formImageUrl} 
                          alt={formTitle} 
                          className="absolute inset-0 w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.src = 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&w=400&q=80';
                          }}
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center text-[11px] uppercase font-bold tracking-wider text-slate-500 bg-[#222227]">
                          Chưa có ảnh bìa
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>

                      {/* Floating Marketing Badge (Top Left) */}
                      {computedTags.length > 0 && (
                        <div className="absolute top-2.5 left-2.5 z-20 flex flex-col gap-1">
                          {computedTags.map((t, idx) => (
                            <span key={idx} className="text-[9px] font-bold px-2 py-0.5 rounded-[4px] border uppercase tracking-wider bg-[#1F2023] text-slate-300 border-[#3E4046] shadow-sm">
                              {t.replace('_', ' ')}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Floating Type (Top Right) */}
                      {formContentType ? (
                        <div className="absolute top-2.5 right-2.5 z-20">
                          <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-[#3E4046] bg-[#1F2023] text-slate-300 uppercase tracking-wider shadow-sm">
                            {formContentType.replace('_', ' ')}
                          </span>
                        </div>
                      ) : (
                        <div className="absolute top-2.5 right-2.5 z-20">
                          <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-rose-900/50 bg-rose-950/30 text-rose-400 uppercase tracking-wider shadow-sm">
                            Chưa chọn loại
                          </span>
                        </div>
                      )}

                      {/* Banner Overlay Info */}
                      <div className="absolute bottom-2.5 left-2.5 z-10">
                        <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border border-[#3E4046] bg-[#1F2023] text-[#A78BFA] shadow-sm">
                          {formToeicBand || 'Chưa nhập Band'}
                        </span>
                      </div>
                    </div>

                    <div className="p-4 space-y-4 flex-1 flex flex-col justify-between">
                      <div className="space-y-2 text-left">
                        <h4 className="font-bold text-[14px] text-white line-clamp-1">
                          {formTitle || 'Tên khóa học chưa đặt'}
                        </h4>
                        <p className="text-[12px] text-slate-400 leading-normal line-clamp-2 min-h-[36px]">
                          {formDescription || 'Mô tả chi tiết khóa học sẽ xuất hiện ở đây để học viên có thể xem trước...'}
                        </p>

                        {/* Input requirements preview */}
                        {formRequirementsList.length > 0 && (
                          <div className="pt-2 border-t border-[#32343F] space-y-1">
                            <span className="text-[10px] font-bold text-[#A78BFA] uppercase tracking-wider block">Yêu cầu đầu vào:</span>
                            <ul className="space-y-0.5 pl-1.5 text-[10.5px] text-slate-400">
                              {formRequirementsList.map((req, idx) => (
                                <li key={idx} className="flex items-start gap-1">
                                  <span className="text-[#A78BFA] text-[9px] mt-0.5">✓</span>
                                  <span className="truncate leading-tight">{req}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        <div className="flex items-center justify-between text-[11px] text-slate-500 border-t border-[#32343F] pt-2">
                          <span>GV: <strong className="text-slate-200">Giáo viên Demo</strong></span>
                          <span className="flex items-center gap-2 font-mono">
                            <span className="flex items-center gap-0.5 text-slate-500 font-bold">
                              <Star className="w-3 h-3 text-slate-500 fill-none" />
                              0
                            </span>
                            <span className="text-slate-600">•</span>
                            <span className="flex items-center gap-0.5 text-slate-500">
                              <Users className="w-3 h-3 text-slate-500" />
                              0
                            </span>
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2.5 border-t border-[#32343F]">

                        <div className="text-[12px] text-slate-400 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span><strong className="font-mono text-slate-200 font-semibold">{formDuration}</strong> giờ học</span>
                        </div>
                        
                        <div className="text-[13px] font-bold">
                          {formCourseType === 'FREE_CONTENT' ? (
                            <span className="text-[10px] font-extrabold uppercase tracking-widest bg-[#6D4AFF]/10 text-[#A78BFA] border border-[#6D4AFF]/20 px-2 py-0.5 rounded-[6px]">
                              Miễn phí
                            </span>
                          ) : (
                            <span className="text-[#A78BFA] font-mono">{formPrice.toLocaleString('vi-VN')} đ</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Extra schedule preview custom grid layout */}
                  {formCourseType === 'PAID_SCHEDULED' && (
                    <div className="bg-[#222227] p-4 rounded-[16px] border border-[#2D2E34] text-[12px] text-slate-300 space-y-2.5 animate-fadeIn shadow-sm text-left mt-3">
                      <p className="text-[11px] text-[#A78BFA] uppercase font-bold tracking-wider flex items-center gap-1.5 border-b border-[#2D2E34] pb-1.5">
                        <span>📅</span> Lớp học &amp; Lịch học dự kiến:
                      </p>
                      
                      <div className="grid grid-cols-2 gap-2 text-[11px]">
                        <div className="bg-[#1F2023] border border-[#2E3035] p-2 rounded-[10px]">
                          <span className="text-slate-400 block text-[9px] uppercase font-bold">Hình thức học</span>
                          <strong className="text-white block mt-0.5">{schDeliveryMode}</strong>
                        </div>
                        
                        <div className="bg-[#1F2023] border border-[#2E3035] p-2 rounded-[10px]">
                          <span className="text-slate-400 block text-[9px] uppercase font-bold">Ca học (Shift)</span>
                          <strong className="text-white block mt-0.5">{schShift}</strong>
                        </div>
                        
                        <div className="bg-[#1F2023] border border-[#2E3035] p-2 rounded-[10px] col-span-2">
                          <span className="text-slate-400 block text-[9px] uppercase font-bold">Giờ học (Time shift)</span>
                          <strong className="text-[#A78BFA] block mt-0.5 font-mono font-semibold">{schStartTime.slice(0, 5)} - {schEndTime.slice(0, 5)}</strong>
                        </div>

                        <div className="bg-[#1F2023] border border-[#2E3035] p-2 rounded-[10px] col-span-2">
                          <span className="text-slate-400 block text-[9px] uppercase font-bold">Ngày học trong tuần</span>
                          <strong className="text-white block mt-0.5">{schWeekdays.join(', ') || 'Chưa chọn'}</strong>
                        </div>

                        <div className="bg-[#1F2023] border border-[#2E3035] p-2 rounded-[10px]">
                          <span className="text-slate-400 block text-[9px] uppercase font-bold">Ngày khai giảng</span>
                          <strong className="text-white block mt-0.5 font-mono">{schStartDate}</strong>
                        </div>

                        <div className="bg-[#1F2023] border border-[#2E3035] p-2 rounded-[10px]">
                          <span className="text-slate-400 block text-[9px] uppercase font-bold">Sĩ số tối đa</span>
                          <strong className="text-white block mt-0.5 font-mono">{schMaxStudents} học viên</strong>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
    </div>
  );
}
