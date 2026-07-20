import { useState, useEffect } from 'react';
import { GraduationCap, Unlock, Lock, Users, X, Layers, BookOpen, FileText, Gift, CreditCard, Eye, Clock } from 'lucide-react';
import { type CourseItem } from '../Course/types';

const translateWeekday = (day: string) => {
  const days: Record<string, string> = {
    MONDAY: 'Thứ 2',
    TUESDAY: 'Thứ 3',
    WEDNESDAY: 'Thứ 4',
    THURSDAY: 'Thứ 5',
    FRIDAY: 'Thứ 6',
    SATURDAY: 'Thứ 7',
    SUNDAY: 'Chủ nhật'
  };
  return days[day.toUpperCase()] || day;
};

const translateDeliveryMode = (mode: string) => {
  const modes: Record<string, string> = {
    ONLINE: 'Trực tuyến (Online)',
    OFFLINE: 'Trực tiếp (Offline)',
    HYBRID: 'Kết hợp (Hybrid)'
  };
  return modes[mode.toUpperCase()] || mode;
};

const translateShift = (shift: string) => {
  const shifts: Record<string, string> = {
    MORNING: 'Ca Sáng',
    AFTERNOON: 'Ca Chiều',
    EVENING: 'Ca Tối'
  };
  return shifts[shift.toUpperCase()] || shift;
};

interface TeacherCourseListProps {
  courses: CourseItem[];
  updateGlobalCourses: (newCourses: CourseItem[]) => void;
  teacherSearchQuery: string;
  setTeacherSearchQuery: (query: string) => void;
  teacherFilterType: string;
  setTeacherFilterType: (type: string) => void;
  handleOpenCreateForm: () => void;
  handleOpenEditCourse: (course: CourseItem) => void;
  setCurriculumCourseId: (id: number | null) => void;
  setSelectedStageId: (id: string | null) => void;
  setActiveTeacherView: (view: 'list' | 'create-form' | 'curriculum-builder' | 'curriculum-builder-stage3') => void;
  handleAdminApprove: (courseId: number) => void;
  handleAdminReject: (courseId: number) => void;
  handleDeleteCourse: (courseId: number) => Promise<void>;
}

export default function TeacherCourseList({
  courses,
  updateGlobalCourses,
  teacherSearchQuery,
  setTeacherSearchQuery,
  teacherFilterType,
  setTeacherFilterType,
  handleOpenCreateForm,
  handleOpenEditCourse,
  setCurriculumCourseId,
  setSelectedStageId,
  setActiveTeacherView,
  handleAdminApprove,
  handleAdminReject,
  handleDeleteCourse
}: TeacherCourseListProps) {
  const [activeCourseTypeTab, setActiveCourseTypeTab] = useState<'ALL' | 'PAID' | 'FREE'>('ALL');
  const [previewCurriculumCourse, setPreviewCurriculumCourse] = useState<CourseItem | null>(null);

  useEffect(() => {
    setActiveCourseTypeTab('ALL');
  }, []);

  const filteredTeacherCourses = courses.filter(c => {
    const isPaid = c.courseType === 'PAID_SCHEDULED';
    if (activeCourseTypeTab === 'PAID' && !isPaid) return false;
    if (activeCourseTypeTab === 'FREE' && isPaid) return false;

    if (teacherFilterType !== 'ALL' && c.contentType !== teacherFilterType) return false;
    if (teacherSearchQuery.trim() !== '') {
      const q = teacherSearchQuery.toLowerCase();
      const matchTitle = c.title.toLowerCase().includes(q);
      const matchBand = c.toeicBand.toLowerCase().includes(q);
      return matchTitle || matchBand;
    }
    return true;
  });

  return (
    <>
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-2 text-left">
        <div>
          <h3 className="text-[18px] font-black text-[#111827] tracking-tight">Bảng điều khiển giáo viên</h3>
          <p className="text-[12px] text-[#6B7280]">Quản lý khóa học, xây dựng giáo trình và phê duyệt học vụ</p>
        </div>
        <button 
          onClick={handleOpenCreateForm}
          className="bg-[#6D4AFF] hover:bg-[#5A3EE3] text-white text-[12px] font-bold px-4 py-2 rounded-[8px] cursor-pointer shadow-sm transition active:scale-[0.98]"
        >
          + Tạo khóa học mới
        </button>
      </div>

      {/* Stats Dashboard Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 py-3 px-1 border-b border-slate-200 mb-4 bg-transparent select-none">
        <div className="flex items-center justify-between text-left pr-4 border-r border-slate-200/60">
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Tổng số khóa học</span>
            <span className="text-[20px] font-black text-[#111827] tracking-tight leading-none block">{courses.length}</span>
          </div>
          <div className="text-slate-400">
            <GraduationCap className="w-5 h-5 stroke-[1.5]" />
          </div>
        </div>

        <div className="flex items-center justify-between text-left pr-4 lg:border-r border-slate-200/60">
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Đã xuất bản</span>
            <span className="text-[20px] font-black text-[#111827] tracking-tight leading-none block">{courses.filter(c => c.status === 'published').length}</span>
          </div>
          <div className="text-slate-400">
            <Eye className="w-5 h-5 stroke-[1.5]" />
          </div>
        </div>

        <div className="flex items-center justify-between text-left pr-4 border-r border-slate-200/60">
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Chờ phê duyệt</span>
            <span className="text-[20px] font-black text-[#111827] tracking-tight leading-none block">
              {courses.filter(c => c.status === 'pending_review').length}
            </span>
          </div>
          <div className="text-slate-400">
            <Clock className="w-5 h-5 stroke-[1.5]" />
          </div>
        </div>

        <div className="flex items-center justify-between text-left pr-4 lg:pr-0">
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Tổng học viên học</span>
            <span className="text-[20px] font-black text-[#111827] tracking-tight leading-none block">
              {courses.reduce((sum, c) => sum + (c.studentsCount || 0), 0).toLocaleString()}
            </span>
          </div>
          <div className="text-slate-400">
            <Users className="w-5 h-5 stroke-[1.5]" />
          </div>
        </div>
      </div>

      {/* Teacher course approval requests queue */}
      {courses.filter(c => c.status === 'pending_review').length > 0 && (
        <div className="bg-white border border-[#E5E7EB] rounded-[12px] overflow-hidden shadow-sm text-left p-3.5 space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
            <h4 className="text-[12px] font-bold text-[#111827]">Đề xuất khóa học cần phê duyệt xuất bản:</h4>
          </div>
          <div className="divide-y divide-[#F3F4F6]">
            {courses.filter(c => c.status === 'pending_review').map((course) => (
              <div key={course.id} className="py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[12px]">
                <div className="text-left">
                  <p className="font-bold text-[#111827]">{course.title}</p>
                  <p className="text-[11px] text-[#6B7280]">Tác giả: {course.teacher} · Cấp độ: {course.toeicBand}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button 
                    onClick={() => {
                      handleAdminApprove(course.id);
                      alert(`Đã phê duyệt khóa học "${course.title}"!`);
                    }}
                    className="text-[11px] font-bold text-white bg-emerald-500 hover:bg-emerald-600 px-2.5 py-1 rounded-[6px] cursor-pointer shadow-sm transition active:scale-95"
                  >
                    Duyệt
                  </button>
                  <button 
                    onClick={() => {
                      if (window.confirm(`Từ chối đề xuất khóa học "${course.title}"?`)) {
                        handleAdminReject(course.id);
                      }
                    }}
                    className="text-[11px] font-bold text-[#EF4444] border border-[#EF4444]/15 bg-white hover:bg-red-50 px-2.5 py-1 rounded-[6px] cursor-pointer transition active:scale-95"
                  >
                    Từ chối
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab bar for Paid vs Free */}
      <div className="flex space-x-6 border-b border-slate-200 w-full mb-2 pb-px shrink-0 select-none">
        <button
          type="button"
          onClick={() => setActiveCourseTypeTab('ALL')}
          className={`pb-2.5 text-[12.5px] font-extrabold transition-all relative cursor-pointer outline-none flex items-center gap-1.5 active:scale-[0.98] ${
            activeCourseTypeTab === 'ALL'
              ? 'text-[#6D4AFF]'
              : 'text-slate-555 hover:text-slate-800'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          Tất cả khóa học ({courses.length})
          {activeCourseTypeTab === 'ALL' && (
            <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#6D4AFF] rounded-full" />
          )}
        </button>
        <button
          type="button"
          onClick={() => setActiveCourseTypeTab('PAID')}
          className={`pb-2.5 text-[12.5px] font-extrabold transition-all relative cursor-pointer outline-none flex items-center gap-1.5 active:scale-[0.98] ${
            activeCourseTypeTab === 'PAID'
              ? 'text-[#6D4AFF]'
              : 'text-slate-555 hover:text-slate-800'
          }`}
        >
          <CreditCard className="w-3.5 h-3.5" />
          Khóa học Có phí ({courses.filter(c => c.courseType === 'PAID_SCHEDULED').length})
          {activeCourseTypeTab === 'PAID' && (
            <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#6D4AFF] rounded-full" />
          )}
        </button>
        <button
          type="button"
          onClick={() => setActiveCourseTypeTab('FREE')}
          className={`pb-2.5 text-[12.5px] font-extrabold transition-all relative cursor-pointer outline-none flex items-center gap-1.5 active:scale-[0.98] ${
            activeCourseTypeTab === 'FREE'
              ? 'text-[#6D4AFF]'
              : 'text-slate-555 hover:text-slate-800'
          }`}
        >
          <Gift className="w-3.5 h-3.5" />
          Khóa học Miễn phí ({courses.filter(c => c.courseType === 'FREE_CONTENT').length})
          {activeCourseTypeTab === 'FREE' && (
            <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#6D4AFF] rounded-full" />
          )}
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between p-3.5 bg-white border border-[#E5E7EB] rounded-[12px] shadow-sm">
        <div className="relative w-full sm:max-w-xs text-left">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-[#9CA3AF]">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </span>
          <input 
            type="text" 
            value={teacherSearchQuery}
            onChange={(e) => setTeacherSearchQuery(e.target.value)}
            placeholder="Tìm kiếm khóa học..." 
            className="w-full rounded-[8px] pl-8.5 pr-3 py-1.5 text-[12.5px] outline-none bg-white border border-[#E5E7EB] text-[#111827] placeholder-[#9CA3AF] focus:border-[#6D4AFF] focus:ring-1 focus:ring-[#6D4AFF] transition-all"
          />
          {teacherSearchQuery && (
            <button 
              onClick={() => setTeacherSearchQuery('')}
              className="absolute inset-y-0 right-0 flex items-center pr-2.5 text-[#9CA3AF] hover:text-[#4B5563]"
            >
              ✕
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <label className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280] whitespace-nowrap">Phân loại:</label>
          <select
            value={teacherFilterType}
            onChange={(e) => setTeacherFilterType(e.target.value)}
            className="rounded-[8px] px-2.5 py-1.5 text-[12px] font-semibold outline-none cursor-pointer bg-white border border-[#E5E7EB] text-[#4B5563] hover:border-slate-350 focus:border-[#6D4AFF] focus:ring-1 focus:ring-[#6D4AFF] transition-all flex-grow sm:flex-grow-0"
          >
            <option value="ALL">Tất cả thể loại</option>
            <option value="VOCABULARY">Từ vựng (Vocabulary)</option>
            <option value="GRAMMAR">Ngữ pháp (Grammar)</option>
            <option value="LISTENING">Kỹ năng Nghe (Listening)</option>
            <option value="READING">Kỹ năng Đọc (Reading)</option>
            <option value="FULL_SKILL">Trọn gói (Full Skill)</option>
          </select>
        </div>
      </div>

      {/* Teacher course list */}
      <div className="bg-white border border-[#E5E7EB] rounded-[12px] shadow-sm overflow-hidden text-left">
        <div className="overflow-x-auto">
          <table className="table-auto w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b bg-slate-50 text-[10px] uppercase font-black text-[#6B7280]">
                <th className="p-3 pl-4">Khóa học</th>
                <th className="p-3">Phân loại</th>
                <th className="p-3">Loại bán</th>
                <th className="p-3">Band điểm</th>
                <th className="p-3 text-center">Trạng thái</th>
                <th className="p-3 text-right pr-4">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6]">
              {filteredTeacherCourses.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-[12px] text-[#6B7280] italic">
                    Không tìm thấy khóa học nào phù hợp.
                  </td>
                </tr>
              ) : (
                filteredTeacherCourses.map((course) => (
                  <tr key={course.id} className="hover:bg-slate-50/50 transition-colors">
                    {/* Course Title with Thumbnail */}
                    <td className="p-3 pl-4 font-bold text-[#111827]">
                      <div className="flex items-center gap-2.5">
                        <img 
                          src={course.imageUrl} 
                          alt={course.title} 
                          className="w-10 h-7 rounded-[6px] object-cover border border-[#E5E7EB] shrink-0 shadow-sm"
                        />
                        <span className="text-[13px] font-black line-clamp-1">{course.title}</span>
                      </div>
                    </td>
                    {/* Content type */}
                    <td className="p-3">
                      <span className="text-[11px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-[6px] border border-slate-200">
                        {course.contentType}
                      </span>
                    </td>
                    {/* Sale type */}
                    <td className="p-3 text-slate-500 font-medium text-[11.5px]">
                      {course.courseType === 'PAID_SCHEDULED' ? 'Khóa học có phí' : 'Khóa tự học miễn phí'}
                    </td>
                    {/* Band score */}
                    <td className="p-3 font-semibold text-[#6D4AFF] text-[12px]">
                      {course.toeicBand}
                    </td>
                    {/* Status badge */}
                    <td className="p-3 text-center">
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-[6px] border uppercase ${
                        course.status === 'published' ? 'text-emerald-700 bg-emerald-50 border-emerald-200' :
                        course.status === 'pending_review' ? 'text-amber-700 bg-amber-50 border-amber-200 animate-pulse' :
                        course.status === 'rejected' ? 'text-rose-700 bg-rose-50 border-rose-200' :
                        'text-slate-500 bg-slate-50 border-slate-200'
                      }`}>
                        {course.status === 'published' ? 'Đã duyệt' :
                         course.status === 'pending_review' ? 'Đang duyệt' :
                         course.status === 'rejected' ? 'Từ chối' : 'Bản nháp'}
                      </span>
                    </td>
                    {/* Action Buttons */}
                    <td className="p-3 text-right pr-4 space-x-1.5 shrink-0">
                      <button 
                        onClick={() => setPreviewCurriculumCourse(course)}
                        className="text-[11px] font-bold text-[#6D4AFF] hover:text-[#5A3EE3] border border-[#6D4AFF]/25 px-2.5 py-1 rounded-[6px] hover:bg-[#6D4AFF]/5 transition cursor-pointer"
                      >
                        {course.courseType === 'PAID_SCHEDULED' ? 'Chi tiết' : `Giáo trình (${course.stages?.length ?? 0})`}
                      </button>
                      <button 
                        onClick={() => handleOpenEditCourse(course)}
                        className="text-[11px] font-bold border border-slate-250 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-800 px-2.5 py-1 rounded-[6px] transition cursor-pointer"
                      >
                        Sửa
                      </button>
                      <button 
                        onClick={async () => {
                          if (window.confirm(`Xóa khóa học "${course.title}"?`)) {
                            await handleDeleteCourse(course.id);
                          }
                        }}
                        className="text-[11px] font-bold border border-rose-250 bg-white hover:bg-rose-50 text-rose-600 px-2.5 py-1 rounded-[6px] transition cursor-pointer"
                      >
                        Xóa
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Curriculum Preview Modal */}
      {previewCurriculumCourse && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E5E7EB] rounded-[12px] max-w-2xl w-full flex flex-col max-h-[85vh] text-left shadow-2xl animate-scaleUp text-[#374151] overflow-hidden">
            
            {/* Header */}
            <div className="p-5 border-b border-[#E5E7EB] flex items-center justify-between bg-[#F9FAFB]">
              <div>
                <span className="text-[10px] font-bold text-[#6D4AFF] uppercase tracking-wider bg-[#6D4AFF]/10 border border-[#6D4AFF]/20 px-2.5 py-0.5 rounded-full">
                  {previewCurriculumCourse.courseType === 'PAID_SCHEDULED' ? 'Thông tin khóa học' : 'Giáo trình'}
                </span>
                <h3 className="text-base font-black text-[#111827] mt-1.5 truncate max-w-[500px]" title={previewCurriculumCourse.title}>
                  {previewCurriculumCourse.title}
                </h3>
              </div>
              <button
                onClick={() => setPreviewCurriculumCourse(null)}
                className="text-[#6B7280] hover:text-[#111827] hover:bg-slate-100 p-1.5 rounded-lg transition cursor-pointer"
                title="Đóng"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin">
              {/* General Course Info */}
              <div className="bg-slate-50 border border-[#E5E7EB] rounded-xl p-4.5 space-y-3.5 text-left">
                <h4 className="text-[12px] font-bold text-[#111827] uppercase tracking-wider border-b border-slate-200 pb-2">Thông tin chung</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[12.5px]">
                  <div>
                    <span className="text-slate-500 font-medium block">Giảng viên:</span>
                    <span className="font-semibold text-slate-800">{previewCurriculumCourse.teacher}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 font-medium block">Trình độ:</span>
                    <span className="font-semibold text-slate-800">{previewCurriculumCourse.toeicBand}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 font-medium block">Phân loại:</span>
                    <span className="text-[11px] font-bold text-[#6D4AFF] bg-[#6D4AFF]/8 border border-[#6D4AFF]/15 px-2 py-0.5 rounded mt-0.5 inline-block uppercase font-mono">
                      {previewCurriculumCourse.contentType}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 font-medium block">Học viên tham gia:</span>
                    <span className="font-semibold text-slate-800">{(previewCurriculumCourse.studentsCount || 0).toLocaleString()} học viên</span>
                  </div>
                </div>

                {previewCurriculumCourse.courseType === 'PAID_SCHEDULED' ? (
                  <div className="border-t border-slate-200 pt-3.5 space-y-3.5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[12.5px]">
                      <div>
                        <span className="text-slate-500 font-medium block">Học phí:</span>
                        <span className="font-black text-emerald-600 text-[14px]">
                          {previewCurriculumCourse.price.toLocaleString('vi-VN')}đ
                          {previewCurriculumCourse.originalPrice && (
                            <span className="text-[11px] text-slate-400 font-medium line-through ml-2 font-mono">
                              {previewCurriculumCourse.originalPrice.toLocaleString('vi-VN')}đ
                            </span>
                          )}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 font-medium block">Sĩ số tối đa:</span>
                        <span className="font-semibold text-slate-800">{previewCurriculumCourse.schedule?.maxStudents || 'Không giới hạn'} học viên</span>
                      </div>
                    </div>

                    {/* Schedule panel */}
                    <div className="bg-white border border-[#E5E7EB] rounded-lg p-3.5 space-y-2.5">
                      <p className="text-[12px] font-extrabold text-[#111827] flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
                        📅 Lịch học chi tiết
                      </p>
                      {previewCurriculumCourse.schedule ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[12px]">
                          <div>
                            <span className="text-slate-500 font-medium block text-[11px] uppercase tracking-wider">Hình thức học:</span>
                            <span className="font-semibold text-slate-750">{translateDeliveryMode(previewCurriculumCourse.schedule.deliveryMode)}</span>
                          </div>
                          <div>
                            <span className="text-slate-500 font-medium block text-[11px] uppercase tracking-wider">Thời gian học:</span>
                            <span className="font-semibold text-slate-750">
                              {translateShift(previewCurriculumCourse.schedule.shift)} ({previewCurriculumCourse.schedule.startTime} - {previewCurriculumCourse.schedule.endTime})
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-500 font-medium block text-[11px] uppercase tracking-wider">Ngày học trong tuần:</span>
                            <span className="font-semibold text-slate-750">
                              {previewCurriculumCourse.schedule.weekdays?.map(translateWeekday).join(', ') || 'Chưa thiết lập'}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-500 font-medium block text-[11px] uppercase tracking-wider">Thời gian khóa học:</span>
                            <span className="font-semibold text-slate-750">
                              Từ {previewCurriculumCourse.schedule.startDate ? new Date(previewCurriculumCourse.schedule.startDate).toLocaleDateString('vi-VN') : 'N/A'} đến {previewCurriculumCourse.schedule.endDate ? new Date(previewCurriculumCourse.schedule.endDate).toLocaleDateString('vi-VN') : 'N/A'}
                            </span>
                          </div>
                          {previewCurriculumCourse.schedule.location && (
                            <div className="md:col-span-2">
                              <span className="text-slate-500 font-medium block text-[11px] uppercase tracking-wider">Địa điểm học:</span>
                              <span className="font-semibold text-slate-750">{previewCurriculumCourse.schedule.location}</span>
                            </div>
                          )}
                          {previewCurriculumCourse.schedule.meetingUrl && (
                            <div className="md:col-span-2">
                              <span className="text-slate-500 font-medium block text-[11px] uppercase tracking-wider">Phòng học trực tuyến:</span>
                              <a href={previewCurriculumCourse.schedule.meetingUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#6D4AFF] hover:underline break-all">
                                {previewCurriculumCourse.schedule.meetingUrl}
                              </a>
                            </div>
                          )}
                        </div>
                      ) : (
                        <p className="text-[11.5px] text-slate-400 italic">Chưa cấu hình chi tiết lịch học.</p>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="border-t border-slate-200 pt-3.5 grid grid-cols-1 md:grid-cols-2 gap-4 text-[12.5px]">
                    <div>
                      <span className="text-slate-500 font-medium block">Hình thức:</span>
                      <span className="font-semibold text-slate-700">Khóa tự học miễn phí</span>
                    </div>
                    <div>
                      <span className="text-slate-500 font-medium block">Thời lượng video:</span>
                      <span className="font-semibold text-slate-700">{previewCurriculumCourse.durationHours} giờ</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Curriculum section (Only for Free courses) */}
              {previewCurriculumCourse.courseType !== 'PAID_SCHEDULED' && (
                <div className="space-y-4">
                  <h4 className="text-[12px] font-bold text-[#111827] uppercase tracking-wider border-b border-slate-200 pb-2 text-left">Giáo trình chi tiết</h4>
                  {(!previewCurriculumCourse.stages || previewCurriculumCourse.stages.length === 0) ? (
                    <div className="text-center py-8 text-slate-500 italic text-[13px] bg-slate-50 border border-dashed border-[#E5E7EB] rounded-lg">
                      Chưa thiết lập chương học nào cho giáo trình này.
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {previewCurriculumCourse.stages.map((stage, sIdx) => (
                        <div key={stage.id} className="border border-[#E5E7EB] bg-[#F9FAFB] rounded-lg p-4.5 space-y-4 text-left">
                          {/* Chapter/Stage Header */}
                          <div className="flex items-start gap-3">
                            <div className="h-7 w-7 rounded-lg bg-[#6D4AFF]/10 text-[#6D4AFF] border border-[#6D4AFF]/20 flex items-center justify-center text-[12px] font-bold shrink-0">
                              {sIdx + 1}
                            </div>
                            <div className="space-y-0.5">
                              <h4 className="font-extrabold text-[13.5px] text-[#111827] leading-tight">
                                {stage.title}
                              </h4>
                              {stage.description && (
                                <p className="text-[11.5px] text-[#6B7280] leading-normal">
                                  {stage.description}
                                </p>
                              )}
                            </div>
                          </div>

                          {/* Learning Modules inside Stage */}
                          {(!stage.modules || stage.modules.length === 0) ? (
                            <p className="text-[11px] text-slate-500 italic pl-10">Chưa có bài học nào trong chương này.</p>
                          ) : (
                            <div className="pl-10 space-y-3.5 border-l-2 border-[#E5E7EB] ml-3.5">
                              {stage.modules.map((mod) => (
                                <div key={mod.id} className="bg-white border border-[#E5E7EB] rounded-md p-3 space-y-2.5">
                                  {/* Module Info */}
                                  <div className="flex items-center justify-between gap-3 text-[12px]">
                                    <div className="flex items-center gap-2">
                                      <div className="text-[#6B7280]">
                                        <BookOpen className="w-3.5 h-3.5" />
                                      </div>
                                      <span className="font-bold text-[#111827]">{mod.title}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5 shrink-0">
                                      {mod.contentType && (
                                        <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 uppercase border border-slate-200 font-mono">
                                          {mod.contentType}
                                        </span>
                                      )}
                                      {mod.isLocked ? (
                                        <span className="text-slate-500" title="Đang khóa"><Lock className="w-3 h-3" /></span>
                                      ) : (
                                        <span className="text-emerald-500" title="Mở khóa"><Unlock className="w-3 h-3" /></span>
                                      )}
                                    </div>
                                  </div>
                                  {mod.description && (
                                    <p className="text-[11px] text-[#4B5563] leading-relaxed bg-[#F9FAFB] border border-[#E5E7EB] p-2 rounded-md">
                                      {mod.description}
                                    </p>
                                  )}

                                  {/* Topics inside Module (Simple text titles) */}
                                  {(!mod.topics || mod.topics.length === 0) ? (
                                    <p className="text-[10px] text-slate-500 italic">Chưa có chủ đề nào.</p>
                                  ) : (
                                    <div className="space-y-1.5 pt-1.5 border-t border-[#E5E7EB]">
                                      {mod.topics.map((topic) => (
                                        <div key={topic.id} className="flex items-center gap-2 text-[11.5px] text-[#4B5563] hover:text-[#111827] transition bg-[#F3F4F6] px-2.5 py-1 rounded-md">
                                          <FileText className="w-3.5 h-3.5 text-[#6D4AFF]" />
                                          <span className="font-semibold text-slate-500 font-mono text-[9px] uppercase tracking-wider bg-slate-200 px-1.5 rounded">
                                            {topic.topicType || topic.contentType || 'TOPIC'}
                                          </span>
                                          <span className="truncate text-slate-700">{topic.title}</span>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 bg-[#F9FAFB] border-t border-[#E5E7EB] flex items-center justify-between text-[11px] rounded-b-xl">
              <span className="text-[#6B7280]">
                {previewCurriculumCourse.courseType === 'PAID_SCHEDULED' ? (
                  <>Khóa học theo lịch giảng dạy (Có phí)</>
                ) : (
                  <>Tổng cộng: <strong className="text-[#111827] font-mono">{previewCurriculumCourse.stages?.length ?? 0}</strong> chương học</>
                )}
              </span>
              <button
                onClick={() => setPreviewCurriculumCourse(null)}
                className="px-5 py-2 bg-[#6D4AFF] hover:bg-[#5A3EE3] hover:shadow-lg text-white rounded-xl text-[12px] font-extrabold transition active:scale-95 cursor-pointer shadow-md shadow-[#6D4AFF]/10"
              >
                Đóng
              </button>
            </div>

          </div>
        </div>
      )}

    </>
  );
}
