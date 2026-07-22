import React from 'react';
import { type CourseItem } from '../../Course/types';
import { CourseCard } from '../../Course/CourseCard';
import { NotificationWidget } from '../../Notifications';

interface DashboardViewProps {
  user: any;
  recommendedCourses: CourseItem[];
  isCoursesLoading: boolean;
  coursePage: number;
  setCoursePage: React.Dispatch<React.SetStateAction<number>>;
  setSelectedCourse: (courseId: number | null) => void;
  setActiveTab: (tab: any) => void;
  isDarkMode: boolean;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  user,
  recommendedCourses,
  isCoursesLoading,
  coursePage,
  setCoursePage,
  setSelectedCourse,
  setActiveTab,
  isDarkMode,
}) => {
  return (
    <div className="flex-1 flex flex-col overflow-y-auto p-8 space-y-8 z-10 text-left h-full scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent animate-fadeIn">
      {/* Header Row: Search & Notification Summary */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0">
        {/* Search Bar */}
        <div className="relative w-full max-w-2xl">
          <span className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-[#9CA3AF]">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </span>
          <input 
            type="text" 
            placeholder="Tìm kiếm khóa học, lộ trình, đề thi..." 
            className="w-full rounded-[12px] pl-11 pr-4 py-2.5 text-[15px] outline-none bg-white border border-[#E5E7EB] text-[#111827] placeholder-[#9CA3AF] focus:border-[#6D4AFF] focus:ring-1 focus:ring-[#6D4AFF] transition-all"
          />
        </div>

        {/* Notification Quick Summary */}
        <div className="flex items-center space-x-2.5 p-2.5 px-4 rounded-[12px] bg-[#3B82F6]/5 border border-[#3B82F6]/10 shadow-sm max-w-sm">
          <span className="flex h-2 w-2 relative shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#3B82F6] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#3B82F6]"></span>
          </span>
          <p className="text-[13px] truncate leading-none text-[#4B5563]">
            <strong className="text-[#3B82F6] font-semibold">Thông báo:</strong> Hệ thống vừa cập nhật đề thi TOEIC 2026 mới!
          </p>
        </div>
      </div>

      {/* Dashboard Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start pb-4">
        {/* Left Column (Roadmap & Courses) - col-span-3 */}
        <div className="lg:col-span-3 space-y-6">
          {/* 1. ROADMAP SECTION */}
          <div className="bg-white border border-[#E5E7EB] rounded-[20px] p-6 space-y-6 shadow-premium text-[#4B5563] relative overflow-hidden">
            
            <div className="flex items-center justify-between relative z-10">
              <div>
                <h3 className="text-[18px] font-semibold text-[#111827] ">Sơ đồ lộ trình TOEIC</h3>
                <p className="text-[13px] text-[#6B7280] mt-0.5">Dựa trên mục tiêu điểm thi cá nhân hóa</p>
              </div>
              <span className="text-[13px] font-semibold px-3 py-1 rounded-[8px] text-[#6D4AFF] bg-[#6D4AFF]/10 border border-[#6D4AFF]/20">
                Mục tiêu: <span className="font-mono font-bold">750+</span>
              </span>
            </div>

            {/* Horizontal Roadmap Nodes */}
            <div className="relative flex flex-col md:flex-row items-start justify-between gap-6 md:gap-0 py-4 px-2">
              {/* Connecting Line (for MD screens and up) */}
              <div className="absolute top-[34px] left-[12.5%] right-[12.5%] h-[3px] hidden md:block z-0 bg-slate-100 rounded-full"></div>
              {/* Active Connecting Line (Progress from Step 1 to Step 2) */}
              <div className="absolute top-[34px] left-[12.5%] w-[25%] h-[3px] hidden md:block z-0 bg-[#6D4AFF] rounded-full"></div>

              {/* Step 1: Starter */}
              <div className="relative flex md:flex-col items-center gap-3 md:gap-2.5 z-10 flex-1 w-full md:w-auto text-left md:text-center group">
                <div className="h-9 w-9 rounded-full flex items-center justify-center font-bold text-[14px] shrink-0 transition-all duration-150 group-hover:scale-105 bg-[#6D4AFF] border-2 border-[#6D4AFF] text-white">
                  <svg className="w-4.5 h-4.5 stroke-[3] text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div className="space-y-0.5">
                  <h4 className="font-bold text-[15px] tracking-tight text-[#111827]">TOEIC <span className="font-mono">350+</span></h4>
                  <p className="text-[13px] leading-tight text-[#6B7280]">Nền tảng từ vựng & ngữ pháp</p>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-[999px] mt-1 inline-block text-[#22C55E] bg-[#22C55E]/10 border border-[#22C55E]/20">Đã xong</span>
                </div>
              </div>

              {/* Step 2: Booster */}
              <div className="relative flex md:flex-col items-center gap-3 md:gap-2.5 z-10 flex-1 w-full md:w-auto text-left md:text-center group">
                <div className="h-9 w-9 rounded-full flex items-center justify-center font-bold text-[14px] shrink-0 transition-all duration-150 group-hover:scale-105 bg-white border-2 border-[#6D4AFF] text-[#6D4AFF] select-none">
                  <span className="leading-none">2</span>
                </div>
                <div className="space-y-0.5">
                  <h4 className="font-bold text-[15px] tracking-tight text-[#111827]">TOEIC <span className="font-mono">550+</span></h4>
                  <p className="text-[13px] leading-tight text-[#6B7280]">Luyện kỹ năng nghe & đọc hiểu</p>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-[999px] mt-1 inline-block text-[#6D4AFF] bg-[#6D4AFF]/10 border border-[#6D4AFF]/20">Đang học</span>
                </div>
              </div>

              {/* Step 3: Advanced */}
              <div className="relative flex md:flex-col items-center gap-3 md:gap-2.5 z-10 flex-1 w-full md:w-auto text-left md:text-center group">
                <div className="h-9 w-9 rounded-full flex items-center justify-center font-bold text-[14px] shrink-0 transition-all duration-150 group-hover:scale-105 bg-[#FAFAFB] border-2 border-[#E5E7EB] text-[#9CA3AF] select-none">
                  <span className="leading-none">3</span>
                </div>
                <div className="space-y-0.5">
                  <h4 className="font-bold text-[15px] tracking-tight text-[#111827]">TOEIC <span className="font-mono">750+</span></h4>
                  <p className="text-[13px] leading-tight text-[#6B7280]">Tối ưu hóa chiến thuật làm bài</p>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-[999px] mt-1 inline-block text-[#9CA3AF] bg-slate-100 border border-slate-200">Chưa mở</span>
                </div>
              </div>

              {/* Step 4: Expert */}
              <div className="relative flex md:flex-col items-center gap-3 md:gap-2.5 z-10 flex-1 w-full md:w-auto text-left md:text-center group">
                <div className="h-9 w-9 rounded-full flex items-center justify-center font-bold text-[14px] shrink-0 transition-all duration-150 group-hover:scale-105 bg-[#FAFAFB] border-2 border-[#E5E7EB] text-[#9CA3AF] select-none">
                  <span className="leading-none">4</span>
                </div>
                <div className="space-y-0.5">
                  <h4 className="font-bold text-[15px] tracking-tight text-[#111827]">TOEIC <span className="font-mono">900+</span></h4>
                  <p className="text-[13px] leading-tight text-[#6B7280]">Chinh phục điểm số tối đa</p>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-[999px] mt-1 inline-block text-[#9CA3AF] bg-slate-100 border border-slate-200">Chưa mở</span>
                </div>
              </div>
            </div>
          </div>

          {/* 2. COURSES SECTION */}
          {(() => {
            const coursesPerPage = 4;
            const totalCoursePages = Math.ceil(recommendedCourses.length / coursesPerPage);
            const currentHomeCourses = recommendedCourses.slice(
              (coursePage - 1) * coursesPerPage,
              coursePage * coursesPerPage
            );

            return (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className={`text-xs font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-300' : 'text-slate-800'}`}>
                    Khóa học đề xuất
                  </h3>
                  <button onClick={() => setActiveTab('courses')} className="text-[11px] text-[#6D4AFF] hover:underline font-bold transition-colors cursor-pointer">
                    Xem tất cả ({recommendedCourses.length})
                  </button>
                </div>

                {/* Course Cards Row (3 per row for clean column width) */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                  {isCoursesLoading ? (
                    <div className="col-span-4 text-center py-12 text-slate-400 text-xs font-semibold animate-pulse">
                      Đang tải danh sách khóa học đề xuất...
                    </div>
                  ) : recommendedCourses.length === 0 ? (
                    <div className="col-span-4 text-center py-12 text-slate-400 text-xs font-semibold">
                      Chưa có khóa học nào được phát hành.
                    </div>
                  ) : (
                    currentHomeCourses.map((course) => (
                      <CourseCard
                        key={course.id}
                        course={course}
                        user={user}
                        onSelectCourse={(courseId) => {
                          setSelectedCourse(courseId);
                          setActiveTab('courses');
                        }}
                      />
                    ))
                  )}
                </div>

                {/* Pagination Controls (Always visible when there are courses) */}
                {recommendedCourses.length > 0 && (
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-[#E5E7EB] mt-4">
                    <p className="text-[12px] text-[#6B7280] font-medium">
                      Hiển thị <strong className="text-[#111827]">{(coursePage - 1) * coursesPerPage + 1} - {Math.min(coursePage * coursesPerPage, recommendedCourses.length)}</strong> trên <strong className="text-[#111827]">{recommendedCourses.length}</strong> khóa học
                    </p>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setCoursePage(p => Math.max(p - 1, 1))}
                        disabled={coursePage === 1}
                        className={`px-3 py-1.5 rounded-xl border text-[12px] font-bold transition-all cursor-pointer ${
                          coursePage === 1 
                            ? 'border-slate-200 bg-slate-50 text-slate-300 cursor-not-allowed' 
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-[#6D4AFF] shadow-sm'
                        }`}
                      >
                        ‹ Trước
                      </button>
                      {Array.from({ length: Math.max(totalCoursePages, 1) }, (_, i) => i + 1).map(page => (
                        <button
                          key={page}
                          onClick={() => setCoursePage(page)}
                          className={`w-8 h-8 rounded-xl text-[12px] font-bold transition-all cursor-pointer flex items-center justify-center ${
                            coursePage === page 
                              ? 'bg-[#6D4AFF] text-white font-extrabold shadow-sm' 
                              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-[#6D4AFF]'
                          }`}
                        >
                          {page}
                        </button>
                      ))}
                      <button
                        onClick={() => setCoursePage(p => Math.min(p + 1, Math.max(totalCoursePages, 1)))}
                        disabled={coursePage === totalCoursePages || totalCoursePages <= 1}
                        className={`px-3 py-1.5 rounded-xl border text-[12px] font-bold transition-all cursor-pointer ${
                          coursePage === totalCoursePages || totalCoursePages <= 1
                            ? 'border-slate-200 bg-slate-50 text-slate-300 cursor-not-allowed' 
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-[#6D4AFF] shadow-sm'
                        }`}
                      >
                        Sau ›
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })()}
        </div>

        {/* Right Column (Detailed Announcements) - col-span-1 */}
        <div className="space-y-6">
          <NotificationWidget maxItems={8} />
        </div>
      </div>
    </div>
  );
};
