import { useState } from 'react';
import { courseService } from '../../services/course.service';
import { 
  BookOpen, 
  User, 
  Award, 
  Layers, 
  GraduationCap 
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { type CourseItem } from './types';

interface CourseCatalogProps {
  courses: CourseItem[];
  user: any;
  onCreateCourse: () => void;
  onEnrollmentChanged?: () => void;
}

const getFilterButtonStyles = (active: boolean) => {
  return active 
    ? 'bg-white text-[#6D4AFF] border border-[#E5E7EB] shadow-sm' 
    : 'text-[#6B7280] hover:text-[#111827]';
};

export default function CourseCatalog({ courses, user, onCreateCourse, onEnrollmentChanged }: CourseCatalogProps) {
  const { setSelectedCourse } = useAppStore();
  
  // Filters State
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'MY_COURSES' | 'VOCABULARY' | 'GRAMMAR' | 'LISTENING' | 'READING' | 'FULL_SKILL'>('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLevel, setSelectedLevel] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Filter & Search Logic
  const filteredCourses = courses.filter((course) => {
    // 1. Text Search query
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      const matchTitle = course.title.toLowerCase().includes(q);
      const matchDesc = course.description.toLowerCase().includes(q);
      const matchBand = course.toeicBand.toLowerCase().includes(q);
      const matchTopic = course.topic?.toLowerCase().includes(q);
      if (!matchTitle && !matchDesc && !matchBand && !matchTopic) return false;
    }

    // 2. Tab Filter
    if (activeFilter !== 'ALL') {
      if (activeFilter === 'MY_COURSES') {
        return course.id === 1 || course.id === 2;
      }
      if (course.contentType !== activeFilter) return false;
    }

    // 3. Level Filter
    if (selectedLevel !== 'all') {
      const bandStr = course.toeicBand || '';
      const bandNumber = parseInt(bandStr.replace(/[^0-9]/g, '')) || 0;
      if (selectedLevel === 'Beginner') {
        if (bandNumber > 0 && bandNumber >= 600) return false;
        if (bandNumber === 0 && !bandStr.toLowerCase().includes('450')) return false;
      }
      if (selectedLevel === 'Intermediate') {
        if (bandNumber > 0 && (bandNumber < 600 || bandNumber >= 850)) return false;
        if (bandNumber === 0 && !bandStr.toLowerCase().includes('600') && !bandStr.toLowerCase().includes('650') && !bandStr.toLowerCase().includes('700')) return false;
      }
      if (selectedLevel === 'Advanced') {
        if (bandNumber > 0 && bandNumber < 850) return false;
        if (bandNumber === 0 && !bandStr.toLowerCase().includes('900') && !bandStr.toLowerCase().includes('850')) return false;
      }
    }

    // Only show published courses (or all courses if user is teacher)
    return course.status === 'published' || course.status === 'public' || course.status === 'ACTIVE' || course.status === 'active' || (user?.role === 'teacher');
  });

  // Pagination Logic
  const itemsPerPage = 4;
  const totalPages = Math.ceil(filteredCourses.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedCourses = filteredCourses.slice(startIndex, itemsPerPage * currentPage);

  return (
    <>
      {/* Header and Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between w-full gap-4">
          <div>
            <h2 className="text-2xl font-black bg-gradient-to-r from-purple-400 via-indigo-200 to-blue-400 bg-clip-text text-transparent tracking-tight">
              Khóa học TOEIC Cá nhân hóa
            </h2>
            <p className="text-[10px] text-slate-550 mt-1">Học theo lộ trình AI hoặc tập trung cải thiện từng kỹ năng riêng biệt</p>
          </div>
          {user?.role === 'teacher' && (
            <button 
              onClick={onCreateCourse}
              className="bg-[#6D4AFF] hover:bg-[#5A3EE3] text-white text-[12px] font-bold px-4 py-2 rounded-[8px] cursor-pointer shadow-sm transition active:scale-[0.98] shrink-0 w-fit flex items-center gap-1.5"
            >
              <span className="text-[15px] leading-none">+</span>
              Tạo khóa học mới
            </button>
          )}
        </div>
      </div>

      {/* Search & Filters Section */}
      <div className="p-4 bg-white border border-[#E5E7EB] rounded-[20px] shadow-premium flex flex-col lg:flex-row gap-4 justify-between items-center z-10 shrink-0">
        {/* Search Input */}
        <div className="relative w-full lg:max-w-md">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-[#9CA3AF]">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </span>
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
            placeholder="Tìm kiếm khóa học, ban điểm, chủ đề..." 
            className="w-full rounded-[12px] pl-10 pr-4 py-2 text-[14px] outline-none bg-white border border-[#E5E7EB] text-[#111827] placeholder-[#9CA3AF] focus:border-[#6D4AFF] focus:ring-1 focus:ring-[#6D4AFF] transition-all"
          />
          {searchQuery && (
            <button 
              onClick={() => { setSearchQuery(''); setCurrentPage(1); }}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-[#9CA3AF] hover:text-[#4B5563]"
            >
              ✕
            </button>
          )}
        </div>

        {/* Dropdown Filters Row */}
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto text-left justify-between lg:justify-end">
          {/* Level Filter */}
          <div className="flex items-center space-x-2">
            <label className="text-[12px] font-semibold uppercase tracking-wider text-[#6B7280]">Trình độ:</label>
            <select
              value={selectedLevel}
              onChange={(e) => { setSelectedLevel(e.target.value); setCurrentPage(1); }}
              className="rounded-[12px] px-3.5 py-2 text-[13px] font-semibold outline-none cursor-pointer bg-white border border-[#E5E7EB] text-[#4B5563] hover:border-slate-355 focus:border-[#6D4AFF] focus:ring-1 focus:ring-[#6D4AFF] transition-all"
            >
              <option value="all">Tất cả trình độ</option>
              <option value="Beginner">Beginner (TOEIC 450+)</option>
              <option value="Intermediate">Intermediate (TOEIC 600-700)</option>
              <option value="Advanced">Advanced (TOEIC 900+)</option>
            </select>
          </div>

          {/* View Mode Switcher */}
          <div className="flex items-center space-x-3 shrink-0">
            <div className="flex p-0.5 rounded-[8px] bg-slate-100/60 border border-[#E5E7EB]">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-[6px] transition-all duration-150 cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-white text-[#6D4AFF] border border-[#E5E7EB] shadow-sm'
                    : 'text-[#6B7280] hover:text-[#111827]'
                }`}
                title="Xem dạng Lưới"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M4 4h4v4H4zm6 0h4v4h-4zm6 0h4v4h-4zM4 10h4v4H4zm6 0h4v4h-4zm6 0h4v4h-4zM4 16h4v4H4zm6 0h4v4h-4zm6 0h4v4h-4z"/>
                </svg>
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-[6px] transition-all duration-150 cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-white text-[#6D4AFF] border border-[#E5E7EB] shadow-sm'
                    : 'text-[#6B7280] hover:text-[#111827]'
                }`}
                title="Xem dạng Danh sách"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M4 14h4v-4H4zm0 5h4v-4H4zm0-10h4V5H4zm5 5h11v-4H9zm0 5h11v-4H9zm0-10v4h11V5z"/>
                </svg>
              </button>
            </div>

            {/* Reset Filters */}
            {(searchQuery || selectedLevel !== 'all' || activeFilter !== 'ALL') && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedLevel('all');
                  setActiveFilter('ALL');
                  setCurrentPage(1);
                }}
                className="text-[13px] font-semibold text-[#EF4444] bg-[#EF4444]/8 border border-[#EF4444]/15 px-3.5 py-1.5 rounded-[12px] hover:bg-[#EF4444]/12 transition-all cursor-pointer shrink-0"
              >
                Đặt lại lọc
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Pill tabs list for Categories */}
      <div className="flex flex-wrap gap-2.5 items-center z-10 shrink-0 text-left">
        <button 
          onClick={() => { setActiveFilter('ALL'); setCurrentPage(1); }}
          className={`px-4.5 py-1.5 text-[13px] font-bold rounded-[8px] cursor-pointer transition-all duration-150 ${getFilterButtonStyles(activeFilter === 'ALL')}`}
        >
          Tất cả khóa học
        </button>
        <button 
          onClick={() => { setActiveFilter('MY_COURSES'); setCurrentPage(1); }}
          className={`px-4.5 py-1.5 text-[13px] font-bold rounded-[8px] cursor-pointer transition-all duration-150 ${getFilterButtonStyles(activeFilter === 'MY_COURSES')}`}
        >
          Khóa của tôi (Đang học)
        </button>
        <div className="h-5 w-[1px] bg-slate-200 hidden sm:block"></div>
        <button 
          onClick={() => { setActiveFilter('VOCABULARY'); setCurrentPage(1); }}
          className={`px-3 py-1.5 text-[13px] font-semibold rounded-[8px] cursor-pointer transition-all duration-150 ${getFilterButtonStyles(activeFilter === 'VOCABULARY')}`}
        >
          Từ vựng
        </button>
        <button 
          onClick={() => { setActiveFilter('GRAMMAR'); setCurrentPage(1); }}
          className={`px-3 py-1.5 text-[13px] font-semibold rounded-[8px] cursor-pointer transition-all duration-150 ${getFilterButtonStyles(activeFilter === 'GRAMMAR')}`}
        >
          Ngữ pháp
        </button>
        <button 
          onClick={() => { setActiveFilter('LISTENING'); setCurrentPage(1); }}
          className={`px-3 py-1.5 text-[13px] font-semibold rounded-[8px] cursor-pointer transition-all duration-150 ${getFilterButtonStyles(activeFilter === 'LISTENING')}`}
        >
          Nghe hiểu
        </button>
        <button 
          onClick={() => { setActiveFilter('READING'); setCurrentPage(1); }}
          className={`px-3 py-1.5 text-[13px] font-semibold rounded-[8px] cursor-pointer transition-all duration-150 ${getFilterButtonStyles(activeFilter === 'READING')}`}
        >
          Đọc hiểu
        </button>
      </div>

      {/* Courses Display */}
      {paginatedCourses.length > 0 ? (
        viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
            {paginatedCourses.map((course) => {
              return (
                <div 
                  key={course.id}
                  className="bg-white border border-[#E5E7EB] rounded-[20px] shadow-premium overflow-hidden flex flex-col justify-between h-full group text-left"
                >
                  <div className="h-28 relative flex items-center justify-center overflow-hidden shrink-0 border-b border-[#E5E7EB]">
                    <img 
                      src={course.imageUrl} 
                      alt={course.title} 
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-300"
                      onError={(e) => {
                        e.currentTarget.src = '/toeic_600_cover.svg';
                      }}
                    />
                    <div className="absolute inset-0 bg-slate-900/10"></div>

                    {/* Floating Marketing Badge (Top Left) */}
                    {course.tags && course.tags.length > 0 && (
                      <div className="absolute top-2 left-2 z-20 flex flex-col gap-1">
                        {course.tags.map((t, idx) => (
                          <span key={idx} className="text-[10px] font-semibold px-2 py-0.5 rounded-[999px] border border-[#6D4AFF]/15 bg-[#6D4AFF]/8 text-[#6D4AFF] uppercase tracking-wider shadow-sm">
                            {t.replace('_', ' ')}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Floating Type (Top Right) */}
                    <div className="absolute top-2 right-2 z-20">
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-[999px] bg-slate-100 border border-slate-200 text-[#4B5563] uppercase tracking-wider">
                        {course.contentType.replace('_', ' ')}
                      </span>
                    </div>

                    {/* Banner Overlay Info */}
                    <div className="relative text-center z-10 p-3 mt-4">
                      <span className="text-[10px] font-semibold uppercase px-2.5 py-0.5 rounded-[999px] bg-[#6D4AFF] text-white shadow-sm">
                        {course.toeicBand}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 space-y-4 flex-1 flex flex-col justify-between">
                    <div className="space-y-2">
                      <h4 className="font-bold text-[15px] text-[#111827] line-clamp-1">
                        {course.title}
                      </h4>
                      <p className="text-[13px] text-[#4B5563] leading-relaxed line-clamp-2 text-left">
                        {course.description}
                      </p>
                      <div className="flex items-center justify-between text-[11px] border-t border-[#E5E7EB] pt-2 mt-2 text-[#6B7280]">
                        <span>GV: <strong className="font-semibold text-[#4B5563]">{course.teacher}</strong></span>
                        <span className="text-[#6D4AFF] font-bold">★ {course.rating}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2.5 border-t border-[#E5E7EB] mt-auto">
                      <div className="text-[13px] text-[#6B7280]">
                        <span>⏱ <strong className="font-mono text-[#4B5563]">{course.durationHours}</strong> giờ</span>
                      </div>
                      
                      {(() => {
                        const isEnrolled = course.enrolledStudents?.some(s => s.email === user?.email);
                        if (isEnrolled) {
                          return (
                            <button 
                              onClick={() => setSelectedCourse(course.id)}
                              className="bg-[#10B981] hover:bg-[#059669] text-white text-[13px] font-semibold px-3.5 py-1.5 rounded-[12px] cursor-pointer transition-all duration-150 active:scale-[0.98] shadow-sm"
                            >
                              Học ngay
                            </button>
                          );
                        }
                        return (
                          <button 
                            onClick={async () => {
                              if (!user) {
                                alert('Vui lòng đăng nhập để đăng ký khóa học!');
                                window.location.href = '/login';
                                return;
                              }
                              try {
                                await courseService.enrollCourse(course.id);
                                alert('Bạn đã đăng ký khóa học thành công!');
                                if (onEnrollmentChanged) {
                                  onEnrollmentChanged();
                                }
                              } catch (err) {
                                alert('Đăng ký thất bại: ' + (err as Error).message);
                              }
                            }}
                            className="bg-[#6D4AFF] hover:bg-[#5A3EE3] text-white text-[13px] font-semibold px-3.5 py-1.5 rounded-[12px] cursor-pointer transition-all duration-150 active:scale-[0.98] shadow-sm"
                          >
                            Đăng ký ngay
                          </button>
                        );
                      })()}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Compact List view showing fields */
          <div className="flex flex-col gap-3">
            {paginatedCourses.map((course) => {
              const isEnrolled = course.enrolledStudents?.some(s => s.email === user?.email);
              return (
                <div
                  key={course.id}
                  className="bg-white border border-[#E5E7EB] rounded-2xl overflow-hidden flex flex-col md:flex-row transition-all duration-150 hover:border-[#D1D5DB] hover:shadow-md group"
                >
                  {/* Thumbnail */}
                  <div className="w-full md:w-[140px] h-[100px] md:h-auto shrink-0 relative overflow-hidden bg-[#F3F4F6]">
                    <img
                      src={course.imageUrl}
                      alt={course.title}
                      className="w-full h-full object-cover"
                      onError={(e) => { e.currentTarget.src = '/toeic_600_cover.svg'; }}
                    />
                    <div className="absolute inset-0 bg-black/5" />
                  </div>

                  {/* Content */}
                  <div className="flex-1 flex flex-col md:flex-row gap-4 p-4">
                    {/* Left: Info */}
                    <div className="flex-1 space-y-2 text-left">
                      {/* Badges */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#F3F4F6] border border-[#E5E7EB] text-[#6B7280] uppercase tracking-wider">
                          {course.contentType.replace('_', ' ')}
                        </span>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#F3F4F6] border border-[#E5E7EB] text-[#6B7280]">
                          {course.toeicBand}
                        </span>
                        {course.tags?.map((t, i) => (
                          <span key={i} className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#F3F4F6] border border-[#E5E7EB] text-[#6B7280] uppercase tracking-wider">
                            {t.replace('_', ' ')}
                          </span>
                        ))}
                      </div>

                      {/* Title */}
                      <h4 className="font-bold text-[14.5px] text-[#111827] leading-snug line-clamp-2">{course.title}</h4>

                      {/* Description */}
                      <p className="text-[12.5px] text-[#6B7280] leading-relaxed line-clamp-2">{course.description}</p>

                      {/* Stats row */}
                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <span className="flex items-center gap-1 text-[12px] text-[#6B7280]">
                          <Layers className="w-3.5 h-3.5 text-[#9CA3AF] shrink-0" />
                          <span>{course.stages?.length ?? 0} chương</span>
                        </span>
                        <span className="flex items-center gap-1 text-[12px] text-[#6B7280]">
                          <BookOpen className="w-3.5 h-3.5 text-[#9CA3AF] shrink-0" />
                          <span>{course.durationHours}h tự học</span>
                        </span>
                        <span className="flex items-center gap-1 text-[12px] text-[#6B7280]">
                          <User className="w-3.5 h-3.5 text-[#9CA3AF] shrink-0" />
                          <span>{course.studentsCount ?? course.enrolledStudents?.length ?? 0} học viên</span>
                        </span>
                        <span className="flex items-center gap-1 text-[12px] text-[#6B7280]">
                          <Award className="w-3.5 h-3.5 text-[#9CA3AF] shrink-0" />
                          <span>{course.rating ?? 0}</span>
                        </span>
                        <span className="flex items-center gap-1 text-[12px] text-[#6B7280]">
                          <GraduationCap className="w-3.5 h-3.5 text-[#9CA3AF] shrink-0" />
                          <span>{typeof course.teacher === 'string' ? course.teacher : (course.teacherProfile?.fullName || 'Giảng viên')}</span>
                        </span>
                      </div>
                    </div>

                    {/* Right: Action */}
                    <div className="shrink-0 flex md:flex-col items-center md:items-end justify-between md:justify-center gap-3">
                      {course.price != null && (
                        <div className="text-right">
                          {course.price === 0 ? (
                            <span className="text-[13px] font-bold text-[#374151]">Miễn phí</span>
                          ) : (
                            <span className="text-[13px] font-bold text-[#374151]">{course.price.toLocaleString()}đ</span>
                          )}
                        </div>
                      )}
                      {isEnrolled ? (
                        <button
                          onClick={() => setSelectedCourse(course.id)}
                          className="bg-[#111827] hover:bg-[#1F2937] text-white text-[12.5px] font-semibold px-4 py-1.5 rounded-xl cursor-pointer transition-all duration-150 active:scale-[0.98] whitespace-nowrap"
                        >
                          Học ngay
                        </button>
                      ) : (
                        <button
                          onClick={async () => {
                            if (!user) {
                              alert('Vui lòng đăng nhập để đăng ký khóa học!');
                              window.location.href = '/login';
                              return;
                            }
                            try {
                              await courseService.enrollCourse(course.id);
                              alert('Bạn đã đăng ký khóa học thành công!');
                              if (onEnrollmentChanged) onEnrollmentChanged();
                            } catch (err) {
                              alert('Đăng ký thất bại: ' + (err as Error).message);
                            }
                          }}
                          className="bg-[#111827] hover:bg-[#1F2937] text-white text-[12.5px] font-semibold px-4 py-1.5 rounded-xl cursor-pointer transition-all duration-150 active:scale-[0.98] whitespace-nowrap"
                        >
                          Đăng ký ngay
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

        )
      ) : (
        <div className="flex-grow flex flex-col items-center justify-center p-8 bg-white border border-[#E5E7EB] rounded-[20px] shadow-premium text-center space-y-3 min-h-[250px] text-slate-700">
          <h3 className="font-semibold text-[16px] text-[#4B5563]">Không tìm thấy khóa học nào được xuất bản</h3>
          <div className="text-[11px] text-rose-600 font-mono text-left max-w-xl mt-2 p-4 bg-rose-50 border border-rose-200 rounded-xl space-y-2">
            <p className="font-bold text-[12px] uppercase tracking-wider text-rose-700">🔍 FE Debugger Info:</p>
            <p>• Tổng số khóa học nhận từ API: <strong className="text-slate-800">{courses?.length ?? 'undefined'}</strong></p>
            {courses && courses.length > 0 && (
              <div>
                <p className="font-bold mb-1">• Danh sách các khóa học từ Server:</p>
                <ul className="list-decimal pl-5 space-y-1 text-[10.5px]">
                  {courses.map((c, i) => (
                    <li key={i} className="text-slate-800">
                      ID: {c.id} | Title: "{c.title}" | Status: <span className="bg-rose-100 text-rose-800 px-1 rounded font-bold">{c.status} (Raw: {c.rawStatus})</span> | ContentType: {c.contentType} | Band: {c.toeicBand}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-900/60 mt-6 pb-6">
          <p className="text-[10px] text-slate-400 font-semibold">
            Hiển thị <strong className="text-slate-300">{startIndex + 1} - {Math.min(endIndex, filteredCourses.length)}</strong> trên tổng số <strong className="text-slate-300">{filteredCourses.length}</strong> khóa học
          </p>
          
          <div className="flex items-center space-x-1.5">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className={`px-3 py-1.5 rounded-xl border text-[10px] font-bold transition-all duration-205 cursor-pointer ${
                currentPage === 1 ? 'border-slate-850 bg-slate-900/10 text-slate-600 opacity-40 cursor-not-allowed pointer-events-none' : 'border-slate-800 bg-slate-900/40 text-slate-455 hover:text-white'
              }`}
            >
              ← Trước
            </button>
            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className={`px-3 py-1.5 rounded-xl border text-[10px] font-bold transition-all duration-205 cursor-pointer ${
                currentPage === totalPages ? 'border-slate-850 bg-slate-900/10 text-slate-600 opacity-40 cursor-not-allowed pointer-events-none' : 'border-slate-800 bg-slate-900/40 text-slate-455 hover:text-white'
              }`}
            >
              Sau →
            </button>
          </div>
        </div>
      )}
    </>
  );
}
