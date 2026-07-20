import React from 'react';
import { Clock, GraduationCap } from 'lucide-react';
import { type CourseItem } from './types';
import { courseService } from '@/services/course.service';

interface CourseCardProps {
  course: CourseItem;
  user: any;
  onCheckout?: (course: CourseItem) => void;
  onEnrollmentChanged?: () => void;
  onSelectCourse: (courseId: number) => void;
}

export const CourseCard: React.FC<CourseCardProps> = ({
  course,
  user,
  onCheckout,
  onEnrollmentChanged,
  onSelectCourse,
}) => {
  const isEnrolled = course.enrolledStudents?.some(s => s.email === user?.email);

  const parsedReqs = (() => {
    if (!course.requirements) return [];
    try {
      const parsed = JSON.parse(course.requirements);
      return Array.isArray(parsed) ? parsed : [course.requirements];
    } catch (e) {
      return [course.requirements];
    }
  })();

  const handleActionClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isEnrolled) {
      onSelectCourse(course.id);
      return;
    }
    if (!user) {
      alert('Vui lòng đăng nhập để đăng ký khóa học!');
      window.location.href = '/login';
      return;
    }
    if (course.courseType === 'PAID_SCHEDULED') {
      if (onCheckout) {
        onCheckout(course);
      }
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
  };

  // Determine if image URL is valid or should show gradient fallback with icon
  const hasValidImage = (() => {
    const url = course.imageUrl;
    if (!url) return false;
    if (url.includes('course.jpg') || url.includes('placeholder')) return false;
    try {
      const parsed = new URL(url);
      if (!parsed.hostname || parsed.hostname === 'localhost') return false;
    } catch {
      // Relative path e.g. /toeic_600_cover.svg
      if (!url.startsWith('/')) return false;
    }
    return true;
  })();

  const isFree = course.courseType === 'FREE_CONTENT' || course.price === 0 || !course.price;
  const isPaid = course.courseType === 'PAID_SCHEDULED' && (course.price ?? 0) > 0;

  const displayPrice = isPaid ? (course.price || 0) : 0;
  const displayOriginalPrice = isPaid && course.originalPrice && course.originalPrice > displayPrice 
    ? course.originalPrice 
    : undefined;

  return (
    <div 
      onClick={() => onSelectCourse(course.id)}
      className="bg-white border border-[#E5E7EB] rounded-[24px] shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden flex flex-col justify-between h-full group text-left cursor-pointer relative"
    >
      {/* Banner Header Area */}
      <div className="h-32 relative flex items-center justify-center overflow-hidden shrink-0 border-b border-[#E5E7EB]">
        {hasValidImage ? (
          <img 
            src={course.imageUrl}
            alt={course.title} 
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.style.display = 'none';
            }}
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#120C2D] via-[#1B1242] to-[#0E0924] flex items-center justify-center">
            <GraduationCap className="w-10 h-10 text-[#6D4AFF]/40" />
          </div>
        )}

        <div className="absolute inset-0 bg-slate-900/10"></div>

        {/* Top-Left Marketing Badges e.g. FREE • POPULAR */}
        {course.tags && course.tags.length > 0 ? (
          <div className="absolute top-2.5 left-2.5 z-20">
            <span className="text-[9px] font-extrabold uppercase px-2.5 py-0.5 rounded-[6px] bg-gradient-to-r from-[#6D4AFF] to-[#FF4593] text-white shadow-sm tracking-wider">
              {course.tags.map(t => t.replace('_', ' ')).join(' • ')}
            </span>
          </div>
        ) : isFree ? (
          <div className="absolute top-2.5 left-2.5 z-20">
            <span className="text-[9px] font-extrabold uppercase px-2.5 py-0.5 rounded-[6px] bg-gradient-to-r from-[#6D4AFF] to-[#FF4593] text-white shadow-sm tracking-wider">
              FREE • POPULAR
            </span>
          </div>
        ) : null}
      </div>

      {/* Details Content */}
      <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
        <div className="space-y-2">
          {/* Badges Row (TOEIC Band & Content Type) */}
          <div className="flex flex-wrap gap-1.5 items-center">
            <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-[#F3E8FF] text-[#6D4AFF] uppercase tracking-wider whitespace-nowrap">
              {course.toeicBand || 'TOEIC'}
            </span>
            {course.contentType && (
              <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-[#F3F4F6] text-[#4B5563] uppercase tracking-wider whitespace-nowrap">
                {course.contentType.replace('_', ' ')}
              </span>
            )}
          </div>

          {/* Title */}
          <h4 className="font-extrabold text-[15px] text-[#111827] line-clamp-1 group-hover:text-[#6D4AFF] transition-colors leading-snug">
            {course.title}
          </h4>

          {/* Description */}
          <p className="text-[12.5px] text-[#6B7280] leading-relaxed line-clamp-2 text-left min-h-[38px]">
            {course.description || 'Khóa học bài bản giúp bứt phá điểm số TOEIC của bạn.'}
          </p>

          {/* Teacher and Ratings */}
          <div className="flex items-center justify-between text-[11.5px] text-[#6B7280] pt-0.5">
            <span className="truncate pr-1">GV: <strong className="font-bold text-[#111827]">{course.teacher || 'Nguyễn Văn Quy'}</strong></span>
            <span className="text-[#6D4AFF] font-bold flex items-center gap-0.5 shrink-0">★ {course.rating ?? 0}</span>
          </div>

          {/* Requirements Rounded Box */}
          <div className="text-[11.5px] font-medium p-2 rounded-[12px] bg-[#F8FAFC] border border-[#E5E7EB] text-left text-[#4B5563] flex items-center gap-1">
            <span className="font-bold shrink-0 text-[#6D4AFF]">Yêu cầu:</span>
            <span className="text-[#4B5563] truncate">
              {parsedReqs.length > 0 ? parsedReqs.join(', ') : 'Không có'}
            </span>
          </div>
        </div>

        {/* Footer Area */}
        <div className="flex items-center justify-between pt-2.5 border-t border-[#E5E7EB] mt-auto">
          {/* Duration */}
          <div className="text-[12px] text-[#6B7280] flex items-center gap-1 font-medium whitespace-nowrap shrink-0">
            <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span><strong className="font-mono text-[#111827]">{course.durationHours || 30}</strong> giờ</span>
          </div>

          {/* Price & Action Button */}
          <div className="flex flex-col items-end gap-1 shrink-0">
            <button 
              onClick={handleActionClick}
              className={`text-[12px] font-bold px-4 py-1.5 rounded-full cursor-pointer transition-all duration-150 active:scale-95 shadow-sm flex items-center justify-center whitespace-nowrap ${
                isEnrolled || isFree
                  ? 'bg-[#00C853] hover:bg-[#00E676] text-white shadow-emerald-500/20 shadow-md' 
                  : 'bg-[#111827] hover:bg-black text-white shadow-md'
              }`}
            >
              {isEnrolled ? 'Học ngay' : (isPaid ? 'Mua ngay' : 'Học ngay')}
            </button>

            {/* Price display under button */}
            {isPaid ? (
              <div className="flex items-center justify-end gap-1 text-right text-[11px] leading-none whitespace-nowrap select-none">
                {displayOriginalPrice && displayOriginalPrice > displayPrice && (
                  <span className="text-slate-400 line-through font-mono text-[10px]">
                    {displayOriginalPrice.toLocaleString('vi-VN')}đ
                  </span>
                )}
                <span className="text-[#6D4AFF] font-extrabold font-mono text-[11.5px]">
                  {displayPrice.toLocaleString('vi-VN')}đ
                </span>
              </div>
            ) : (
              <div className="flex items-center justify-end text-right text-[11px] leading-none whitespace-nowrap select-none">
                <span className="text-[#00C853] font-extrabold font-mono text-[11px] uppercase">
                  MIỄN PHÍ
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

