import { useState } from 'react';
import { GraduationCap, Unlock, Lock, Users } from 'lucide-react';
import { type CourseItem } from '../Course/types';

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
  handleAdminReject
}: TeacherCourseListProps) {
  const [activeCourseTypeTab, setActiveCourseTypeTab] = useState<'PAID' | 'FREE'>('PAID');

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
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-4 text-left shadow-sm flex items-center justify-between">
          <div className="space-y-0.5">
            <p className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Tổng số khóa học</p>
            <p className="text-[20px] font-black text-[#111827]">{courses.length}</p>
          </div>
          <div className="text-slate-400">
            <GraduationCap className="w-5 h-5 stroke-[1.8]" />
          </div>
        </div>

        <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-4 text-left shadow-sm flex items-center justify-between">
          <div className="space-y-0.5">
            <p className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Đã xuất bản</p>
            <p className="text-[20px] font-black text-emerald-600">{courses.filter(c => c.status === 'published').length}</p>
          </div>
          <div className="text-emerald-500">
            <Unlock className="w-5 h-5 stroke-[1.8]" />
          </div>
        </div>

        <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-4 text-left shadow-sm flex items-center justify-between">
          <div className="space-y-0.5">
            <p className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Chờ phê duyệt</p>
            <p className={`text-[20px] font-black ${courses.filter(c => c.status === 'pending_review').length > 0 ? 'text-amber-500 animate-pulse' : 'text-[#111827]'}`}>
              {courses.filter(c => c.status === 'pending_review').length}
            </p>
          </div>
          <div className="text-amber-500">
            <Lock className="w-5 h-5 stroke-[1.8]" />
          </div>
        </div>

        <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-4 text-left shadow-sm flex items-center justify-between">
          <div className="space-y-0.5">
            <p className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Tổng học viên học</p>
            <p className="text-[20px] font-black text-blue-600">
              {courses.reduce((sum, c) => sum + (c.studentsCount || 0), 0).toLocaleString()}
            </p>
          </div>
          <div className="text-blue-500">
            <Users className="w-5 h-5 stroke-[1.8]" />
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
      <div className="flex bg-slate-100 p-1 rounded-xl w-fit border border-slate-200">
        <button
          type="button"
          onClick={() => setActiveCourseTypeTab('PAID')}
          className={`px-3.5 py-1.5 rounded-lg text-[11px] font-extrabold transition-all cursor-pointer ${
            activeCourseTypeTab === 'PAID'
              ? 'bg-white text-[#6D4AFF] shadow-sm'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          💼 Khóa học Có phí ({courses.filter(c => c.courseType === 'PAID_SCHEDULED').length})
        </button>
        <button
          type="button"
          onClick={() => setActiveCourseTypeTab('FREE')}
          className={`px-3.5 py-1.5 rounded-lg text-[11px] font-extrabold transition-all cursor-pointer ${
            activeCourseTypeTab === 'FREE'
              ? 'bg-white text-[#6D4AFF] shadow-sm'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          🎁 Khóa học Miễn phí ({courses.filter(c => c.courseType === 'FREE_CONTENT').length})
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
                        onClick={() => { setCurriculumCourseId(course.id); setSelectedStageId(course.stages[0]?.id || null); setActiveTeacherView('curriculum-builder'); }}
                        className="text-[11px] font-bold text-[#6D4AFF] hover:text-[#5A3EE3] border border-[#6D4AFF]/25 px-2.5 py-1 rounded-[6px] hover:bg-[#6D4AFF]/5 transition cursor-pointer"
                      >
                        Giáo trình ({course.stages.length})
                      </button>
                      <button 
                        onClick={() => handleOpenEditCourse(course)}
                        className="text-[11px] font-bold border border-slate-250 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-800 px-2.5 py-1 rounded-[6px] transition cursor-pointer"
                      >
                        Sửa
                      </button>
                      <button 
                        onClick={() => {
                          if (window.confirm(`Xóa khóa học "${course.title}"?`)) {
                            const updated = courses.filter(c => c.id !== course.id);
                            updateGlobalCourses(updated);
                            alert('Đã xóa khóa học thành công!');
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
    </>
  );
}
