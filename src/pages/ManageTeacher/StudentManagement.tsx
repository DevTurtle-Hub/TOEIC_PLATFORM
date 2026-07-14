import { useState, useEffect } from 'react';
import { Users, Sparkles, Star, Loader2 } from 'lucide-react';
import { type CourseItem } from '../Course/types';
import { courseService } from '../../services/course.service';

interface StudentManagementProps {
  courses: CourseItem[];
}

export default function StudentManagement({
  courses
}: StudentManagementProps) {
  const [activeTab, setActiveTab] = useState<'PAID' | 'FREE'>('PAID');
  const [enrolledStudentsMap, setEnrolledStudentsMap] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchAllEnrollments = async () => {
      setLoading(true);
      try {
        const list: any[] = [];
        for (const c of courses) {
          try {
            const res = await courseService.getCourseEnrollments(c.id);
            const studentItems = res.data.map(student => ({
              ...student,
              name: student.fullName || student.name || student.email.split('@')[0],
              courseTitle: c.title,
              courseType: c.courseType
            }));
            list.push(...studentItems);
          } catch (e) {
            console.error(`Failed to fetch enrollments for course ${c.id}:`, e);
          }
        }
        setEnrolledStudentsMap(list);
      } catch (err) {
        console.error('Failed to fetch enrollments:', err);
      } finally {
        setLoading(false);
      }
    };
    if (courses && courses.length > 0) {
      fetchAllEnrollments();
    }
  }, [courses]);

  // Filter based on active tab selection
  const filteredStudents = enrolledStudentsMap.filter(s => 
    activeTab === 'PAID' 
      ? s.courseType === 'PAID_SCHEDULED'
      : s.courseType === 'FREE_CONTENT'
  );

  // Dynamic statistics
  const totalStudents = filteredStudents.length;
  const approvedCount = filteredStudents.filter(s => s.status === 'APPROVED' || !s.status).length;
  const averageProgress = filteredStudents.length > 0 
    ? Math.round(filteredStudents.reduce((acc, s) => acc + s.progress, 0) / filteredStudents.length) 
    : 0;

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-left pb-1">
        <div>
          <h3 className="text-[18px] font-black text-[#111827] tracking-tight">Quản lý Học viên</h3>
          <p className="text-[12px] text-[#6B7280]">Quản lý danh sách và tiến độ học vụ của học viên</p>
        </div>
        
        {/* Toggle Category Segmented Button */}
        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('PAID')}
            className={`px-3.5 py-1.5 rounded-lg text-[11px] font-extrabold transition-all cursor-pointer ${
              activeTab === 'PAID'
                ? 'bg-white text-[#6D4AFF] shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            💼 Khóa học Có phí
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('FREE')}
            className={`px-3.5 py-1.5 rounded-lg text-[11px] font-extrabold transition-all cursor-pointer ${
              activeTab === 'FREE'
                ? 'bg-white text-[#6D4AFF] shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            🎁 Khóa học Miễn phí
          </button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-4 text-left shadow-sm flex items-center justify-between">
          <div className="space-y-0.5">
            <p className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Tổng học viên</p>
            <p className="text-[20px] font-black text-[#111827] mt-0.5">{totalStudents} học viên</p>
          </div>
          <div className="text-slate-400">
            <Users className="w-5 h-5 stroke-[1.8]" />
          </div>
        </div>
        <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-4 text-left shadow-sm flex items-center justify-between">
          <div className="space-y-0.5">
            <p className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Học viên đã tham gia</p>
            <p className="text-[20px] font-black text-emerald-600 mt-0.5">{totalStudents} học viên</p>
          </div>
          <div className="text-emerald-500">
            <Sparkles className="w-5 h-5 stroke-[1.8]" />
          </div>
        </div>
        <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-4 text-left shadow-sm flex items-center justify-between">
          <div className="space-y-0.5">
            <p className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Tiến độ trung bình</p>
            <p className="text-[20px] font-black text-amber-600 mt-0.5">{averageProgress}%</p>
          </div>
          <div className="text-amber-500">
            <Star className="w-5 h-5 stroke-[1.8]" />
          </div>
        </div>
      </div>

      {/* SECTION 2: STUDENT DIRECTORY */}
      <div className="bg-white border border-[#E5E7EB] rounded-[12px] overflow-hidden shadow-sm text-left">
        <div className="px-4 py-3 border-b border-[#F3F4F6] flex justify-between items-center">
          <h4 className="text-[12.5px] font-bold text-[#111827]">
            {activeTab === 'PAID' ? 'Danh bạ học viên khóa có phí' : 'Danh bạ học viên khóa miễn phí'}
          </h4>
          {loading && <Loader2 className="w-4 h-4 animate-spin text-[#6D4AFF]" />}
        </div>
        <div className="overflow-x-auto">
          <table className="table-auto w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b bg-slate-50 text-[10px] uppercase font-black text-[#6B7280]">
                <th className="p-3 pl-4">Tên học viên</th>
                <th className="p-3">Email</th>
                <th className="p-3">Số điện thoại</th>
                <th className="p-3">Khóa học đăng ký</th>
                <th className="p-3 text-center">Tiến độ</th>
                <th className="p-3 text-right pr-4">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6]">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-[12px] text-[#6B7280] italic">
                    Chưa có học viên nào tham gia các khóa học này.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student, sidx) => (
                  <tr key={sidx} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-3 pl-4 font-bold text-[#111827]">{student.name}</td>
                    <td className="p-3 text-[#6B7280]">{student.email}</td>
                    <td className="p-3 text-[#4B5563] font-mono">{student.phone || 'Chưa cập nhật'}</td>
                    <td className="p-3 text-slate-500 font-medium">{student.courseTitle}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-2 justify-center max-w-[120px] mx-auto">
                        <div className="flex-grow h-1.5 bg-slate-100 border border-slate-200/50 rounded-full overflow-hidden">
                          <div className="h-full bg-[#6D4AFF] rounded-full" style={{ width: `${student.progress}%` }} />
                        </div>
                        <span className="font-mono font-bold text-[10px] text-[#4B5563] w-6.5 text-right">{student.progress}%</span>
                      </div>
                    </td>
                    <td className="p-3 text-right pr-4">
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded-[6px] border border-emerald-200 text-emerald-700 bg-emerald-50 uppercase">
                        Đã tham gia
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
