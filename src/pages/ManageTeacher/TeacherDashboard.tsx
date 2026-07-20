import { useState } from 'react';
import { 
  BookOpen, Users, FileText, TrendingUp, Bell, PlusCircle
} from 'lucide-react';
import { type CourseItem } from '../Course/types';
import { useTeacherNotifications, useNotificationStore } from '@/store/notificationStore';
import { NOTIFICATION_TYPE_COLORS, NOTIFICATION_TYPE_LABELS } from '@/types/notification.types';
import { notificationService } from '@/services/notification.service';

interface TeacherDashboardProps {
  courses: CourseItem[];
  onOpenCreateCourse: () => void;
  onOpenCreateExam: () => void;
}

export default function TeacherDashboard({
  courses,
  onOpenCreateCourse,
  onOpenCreateExam
}: TeacherDashboardProps) {
  
  // Calculate analytics
  const [chartPeriod, setChartPeriod] = useState<'7days' | '30days'>('7days');
  const [chartMetric, setChartMetric] = useState<'visits' | 'submissions' | 'signups'>('submissions');
  const [hoveredPoint, setHoveredPoint] = useState<number | null>(null);

  const chartData7Days = [
    { label: 'Thứ 2', visits: 185, submissions: 42, signups: 12 },
    { label: 'Thứ 3', visits: 220, submissions: 58, signups: 18 },
    { label: 'Thứ 4', visits: 195, submissions: 50, signups: 14 },
    { label: 'Thứ 5', visits: 240, submissions: 65, signups: 22 },
    { label: 'Thứ 6', visits: 210, submissions: 52, signups: 16 },
    { label: 'Thứ 7', visits: 310, submissions: 88, signups: 29 },
    { label: 'Chủ Nhật', visits: 380, submissions: 105, signups: 34 },
  ];

  const chartData30Days = [
    { label: 'Tuần 1', visits: 1450, submissions: 320, signups: 65 },
    { label: 'Tuần 2', visits: 1620, submissions: 410, signups: 88 },
    { label: 'Tuần 3', visits: 1550, submissions: 380, signups: 74 },
    { label: 'Tuần 4', visits: 1980, submissions: 540, signups: 110 },
  ];

  const currentData = chartPeriod === '7days' ? chartData7Days : chartData30Days;
  
  // Max value calculation for Y scaling
  const maxVal = Math.max(...currentData.map(d => d[chartMetric])) * 1.15 || 100;
  
  // Coordinates mapping helper
  const width = 500;
  const height = 160;
  const paddingLeft = 40;
  const paddingRight = 20;
  const paddingTop = 20;
  const paddingBottom = 30;
  
  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;
  
  const points = currentData.map((d, index) => {
    const x = paddingLeft + (index / (currentData.length - 1)) * chartWidth;
    const y = height - paddingBottom - (d[chartMetric] / maxVal) * chartHeight;
    return { x, y, ...d };
  });
  
  // Generate curve path string (smooth Bezier curve command)
  let linePath = '';
  let areaPath = '';
  
  if (points.length > 0) {
    linePath = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      const p0 = points[i - 1];
      const p1 = points[i];
      const cpX1 = p0.x + (p1.x - p0.x) / 2;
      const cpY1 = p0.y;
      const cpX2 = p0.x + (p1.x - p0.x) / 2;
      const cpY2 = p1.y;
      linePath += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${p1.x} ${p1.y}`;
    }
    areaPath = `${linePath} L ${points[points.length - 1].x} ${height - paddingBottom} L ${points[0].x} ${height - paddingBottom} Z`;
  }

  const metricStyles = {
    visits: { stroke: '#3B82F6', fill: 'url(#grad-visits)', label: 'lượt' },
    submissions: { stroke: '#8B5CF6', fill: 'url(#grad-submissions)', label: 'lượt nộp' },
    signups: { stroke: '#10B981', fill: 'url(#grad-signups)', label: 'học viên' }
  };
  const activeStyle = metricStyles[chartMetric];

  const totalCourses = courses.length;
  const publishedCourses = courses.filter(c => c.status === 'published').length;
  const draftCourses = courses.filter(c => c.status === 'draft' || c.status === 'pending_review').length;
  
  const totalStudents = courses.reduce((acc, c) => acc + (c.studentsCount || 0), 0) + 120;
  const totalExams = 18;

  // Live teacher notifications from store
  const teacherNotifs = useTeacherNotifications();
  const { markRead, markAllRead, deleteNotification, deleteAllNotifications, selectNotificationForView } = useNotificationStore();

  const formatRelativeTime = (dateStr: string) => {
    const now = new Date();
    const date = new Date(dateStr);
    const diffMs = now.getTime() - date.getTime();
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 1) return 'Vừa xong';
    if (diffMin < 60) return `${diffMin} phút trước`;
    const diffHour = Math.floor(diffMin / 60);
    if (diffHour < 24) return `${diffHour} giờ trước`;
    const diffDay = Math.floor(diffHour / 24);
    if (diffDay < 7) return `${diffDay} ngày trước`;
    return date.toLocaleDateString('vi-VN');
  };

  const handleTeacherNotifClick = async (notifId: number) => {
    try {
      await notificationService.markAsRead(notifId);
      markRead(notifId);
    } catch { /* ignore */ }
  };

  const handleTeacherMarkAllRead = async () => {
    try {
      await notificationService.markAllAsRead();
      markAllRead();
    } catch { /* ignore */ }
  };

  const handleTeacherDeleteAll = async () => {
    try {
      await notificationService.deleteAllNotifications();
      deleteAllNotifications();
    } catch { /* ignore */ }
  };

  const handleTeacherDeleteNotif = async (e: React.MouseEvent, notifId: number) => {
    e.stopPropagation();
    try {
      await notificationService.deleteNotification(notifId);
      deleteNotification(notifId);
    } catch { /* ignore */ }
  };

  const handleTeacherViewNotif = async (e: React.MouseEvent, notif: any) => {
    e.stopPropagation();
    selectNotificationForView(notif);
    if (!notif.read) {
      try {
        await notificationService.markAsRead(notif.notificationId);
        markRead(notif.notificationId);
      } catch { /* ignore */ }
    }
  };

  return (
    <div className="space-y-6 text-left animate-fadeIn">
      
      {/* ── KPI STATISTICS GRID ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex items-center gap-3 hover:shadow transition duration-150">
          <div className="w-9 h-9 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-500 shrink-0">
            <BookOpen className="w-4.5 h-4.5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Tổng số khóa học</span>
            <span className="text-[16px] font-black text-slate-800 leading-none mt-0.5 block">{totalCourses} khóa</span>
            <span className="text-[9.5px] text-slate-400 mt-0.5 block font-medium">
              <strong className="text-slate-600 font-bold">{publishedCourses}</strong> hoạt động · {draftCourses} nháp
            </span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex items-center gap-3 hover:shadow transition duration-150">
          <div className="w-9 h-9 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-500 shrink-0">
            <Users className="w-4.5 h-4.5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Học viên quản lý</span>
            <span className="text-[16px] font-black text-slate-800 leading-none mt-0.5 block">{totalStudents} bạn</span>
            <span className="text-[9.5px] text-slate-400 mt-0.5 block font-medium">
              <strong className="text-slate-600 font-bold">+15</strong> học viên mới tuần này
            </span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex items-center gap-3 hover:shadow transition duration-150">
          <div className="w-9 h-9 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-500 shrink-0">
            <FileText className="w-4.5 h-4.5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Đề thi hệ thống</span>
            <span className="text-[16px] font-black text-slate-800 leading-none mt-0.5 block">{totalExams} đề</span>
            <span className="text-[9.5px] text-slate-400 mt-0.5 block font-medium">
              <strong className="text-slate-600 font-bold">12</strong> luyện tập · <strong className="text-slate-600 font-bold">6</strong> thi thử
            </span>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex items-center gap-3 hover:shadow transition duration-150">
          <div className="w-9 h-9 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-500 shrink-0">
            <TrendingUp className="w-4.5 h-4.5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Tỷ lệ hoàn thành</span>
            <span className="text-[16px] font-black text-slate-800 leading-none mt-0.5 block">82.4%</span>
            <span className="text-[9.5px] text-slate-400 mt-0.5 block font-medium">
              <strong className="text-slate-600 font-bold">+1.8%</strong> tiến trình trung bình
            </span>
          </div>
        </div>
      </div>

      {/* Action buttons row */}
      <div className="flex justify-end gap-2">
        <button
          onClick={onOpenCreateCourse}
          className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-extrabold px-3.5 py-1.5 rounded-xl transition active:scale-95 cursor-pointer shadow-sm shadow-slate-950/10"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          Tạo khóa học
        </button>
        <button
          onClick={onOpenCreateExam}
          className="inline-flex items-center gap-1.5 bg-white hover:bg-slate-50 text-slate-800 text-[11px] font-extrabold px-3.5 py-1.5 rounded-xl transition active:scale-95 cursor-pointer border border-slate-200 shadow-sm"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          Tạo đề thi
        </button>
      </div>

      {/* ── TWO COLUMN LAYOUT ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: Course list & Pending approvals */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Learning & Platform Analytics Chart */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden text-left relative flex flex-col">
            {/* Chart Header */}
            <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/50">
              <div>
                <h3 className="text-[13.5px] font-black text-[#111827] uppercase tracking-wider flex items-center gap-1.5">
                  📈 Biểu đồ Thống kê Hiệu suất
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">Phân tích tần suất tương tác, lượt làm đề và học viên mới.</p>
              </div>

              {/* Time Period & Metric Tabs */}
              <div className="flex flex-wrap items-center gap-2">
                {/* Metric Select */}
                <div className="bg-slate-100/80 p-0.5 rounded-lg flex items-center border border-slate-200">
                  {(['submissions', 'visits', 'signups'] as const).map((m) => (
                    <button
                      key={m}
                      onClick={() => {
                        setChartMetric(m);
                        setHoveredPoint(null);
                      }}
                      className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition whitespace-nowrap cursor-pointer ${
                        chartMetric === m
                          ? 'bg-white text-slate-800 shadow-sm'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {m === 'visits' ? 'Truy cập' : m === 'submissions' ? 'Nộp bài' : 'Đăng ký'}
                    </button>
                  ))}
                </div>

                {/* Period Select */}
                <div className="bg-slate-100/80 p-0.5 rounded-lg flex items-center border border-slate-200">
                  {(['7days', '30days'] as const).map((p) => (
                    <button
                      key={p}
                      onClick={() => {
                        setChartPeriod(p);
                        setHoveredPoint(null);
                      }}
                      className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition whitespace-nowrap cursor-pointer ${
                        chartPeriod === p
                          ? 'bg-white text-slate-800 shadow-sm'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {p === '7days' ? '7 ngày' : '30 ngày'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Chart Body */}
            <div className="p-5 flex-grow relative">
              {/* Gradients definitions */}
              <svg className="absolute w-0 h-0">
                <defs>
                  <linearGradient id="grad-visits" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.0" />
                  </linearGradient>
                  <linearGradient id="grad-submissions" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.0" />
                  </linearGradient>
                  <linearGradient id="grad-signups" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10B981" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
              </svg>

              {/* Main SVG Chart */}
              <div className="relative w-full">
                <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible select-none">
                  {/* Vertical Grid Lines */}
                  {points.map((p, i) => (
                    <line
                      key={`v-grid-${i}`}
                      x1={p.x}
                      y1={paddingTop}
                      x2={p.x}
                      y2={height - paddingBottom}
                      stroke="#F1F5F9"
                      strokeWidth="1"
                    />
                  ))}

                  {/* Horizontal Grid Line */}
                  {Array.from({ length: 4 }).map((_, i) => {
                    const y = paddingTop + (i / 3) * chartHeight;
                    const val = Math.round(maxVal - (i / 3) * maxVal);
                    return (
                      <g key={i}>
                        <line
                          x1={paddingLeft}
                          y1={y}
                          x2={width - paddingRight}
                          y2={y}
                          stroke="#F1F5F9"
                          strokeWidth="1"
                        />
                        {/* Y-axis text */}
                        <text
                          x={paddingLeft - 8}
                          y={y + 3}
                          textAnchor="end"
                          className="fill-slate-400 font-mono text-[9px] font-medium"
                        >
                          {val}
                        </text>
                      </g>
                    );
                  })}

                  {/* Axis borders */}
                  <line
                    x1={paddingLeft}
                    y1={paddingTop}
                    x2={paddingLeft}
                    y2={height - paddingBottom}
                    stroke="#E2E8F0"
                    strokeWidth="1.2"
                  />
                  <line
                    x1={paddingLeft}
                    y1={height - paddingBottom}
                    x2={width - paddingRight}
                    y2={height - paddingBottom}
                    stroke="#E2E8F0"
                    strokeWidth="1.2"
                  />

                  {/* Vertical Guide & Hover Interaction Dotted Line */}
                  {hoveredPoint !== null && (
                    <line
                      x1={points[hoveredPoint].x}
                      y1={paddingTop}
                      x2={points[hoveredPoint].x}
                      y2={height - paddingBottom}
                      stroke={activeStyle.stroke}
                      strokeWidth="1.2"
                      strokeDasharray="3 3"
                    />
                  )}

                  {/* Area fill path under trend curve */}
                  {areaPath && (
                    <path
                      d={areaPath}
                      fill={activeStyle.fill}
                    />
                  )}

                  {/* Glow/Stroke path representing trends */}
                  {linePath && (
                    <path
                      d={linePath}
                      fill="none"
                      stroke={activeStyle.stroke}
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                  )}

                  {/* Nodes & Hover triggers */}
                  {points.map((p, i) => (
                    <g key={i}>
                      {/* Active indicator node */}
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r={hoveredPoint === i ? "5.5" : "3.5"}
                        fill="white"
                        stroke={activeStyle.stroke}
                        strokeWidth={hoveredPoint === i ? "3" : "2"}
                        className="transition-all duration-150"
                      />
                      {hoveredPoint === i && (
                        <circle
                          cx={p.x}
                          cy={p.y}
                          r="10"
                          fill="none"
                          stroke={activeStyle.stroke}
                          strokeWidth="1.5"
                          className="animate-ping opacity-60"
                        />
                      )}

                      {/* Invisible Hover Rect to capture mouse easily */}
                      <rect
                        x={p.x - chartWidth / (currentData.length * 1.5)}
                        y={paddingTop}
                        width={chartWidth / (currentData.length - 1 || 1)}
                        height={chartHeight + 10}
                        fill="transparent"
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredPoint(i)}
                        onMouseLeave={() => setHoveredPoint(null)}
                      />

                      {/* X-axis labels */}
                      <text
                        x={p.x}
                        y={height - 10}
                        textAnchor="middle"
                        className="fill-slate-400 font-sans text-[9px] font-semibold"
                      >
                        {p.label}
                      </text>
                    </g>
                  ))}
                </svg>

                {/* Floating Tooltip Box */}
                {hoveredPoint !== null && (
                  <div 
                    className="absolute bg-slate-900/95 backdrop-blur border border-slate-800 text-white rounded-xl p-3.5 shadow-xl text-[11px] space-y-1.5 pointer-events-none z-10 transition-all duration-150"
                    style={{
                      left: `${(points[hoveredPoint].x / width) * 100}%`,
                      top: `${(points[hoveredPoint].y / height) * 100 - 62}%`,
                      transform: 'translateX(-50%)',
                    }}
                  >
                    <div className="font-black text-slate-400 tracking-wider border-b border-slate-800 pb-1 mb-1 font-mono uppercase text-[9px]">
                      {points[hoveredPoint].label}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-4">
                        <span className="flex items-center gap-1.5 text-slate-350">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#8B5CF6]" />
                          Nộp bài:
                        </span>
                        <span className="font-mono font-bold text-white">{points[hoveredPoint].submissions} lượt</span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="flex items-center gap-1.5 text-slate-350">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#3B82F6]" />
                          Truy cập:
                        </span>
                        <span className="font-mono font-bold text-white">{points[hoveredPoint].visits} lượt</span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="flex items-center gap-1.5 text-slate-350">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                          Đăng ký:
                        </span>
                        <span className="font-mono font-bold text-white">{points[hoveredPoint].signups} học viên</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Chart Footer summary metadata widgets */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 grid grid-cols-3 gap-2 text-center shrink-0">
              <div className="text-left px-2 border-r border-slate-200/60">
                <span className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block">Truy cập trung bình</span>
                <span className="text-[13px] font-black text-slate-800 mt-0.5 block font-mono">1,840 lượt/ngày</span>
              </div>
              <div className="text-left px-4 border-r border-slate-200/60">
                <span className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block">Nộp bài trung bình</span>
                <span className="text-[13px] font-black text-slate-800 mt-0.5 block font-mono">342 lượt/ngày</span>
              </div>
              <div className="text-left px-4">
                <span className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block">Thời lượng học trung bình</span>
                <span className="text-[13px] font-black text-slate-800 mt-0.5 block font-mono">48 phút/bài</span>
              </div>
            </div>
          </div>


        </div>

        {/* RIGHT COLUMN: Notifications, System Alerts & Quick Actions */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Notifications Panel */}
          <div className="space-y-4 text-left">
            <div className="flex items-center justify-between">
              <h3 className="text-[13.5px] font-black text-[#111827] uppercase tracking-wider flex items-center gap-1.5">
                <Bell className="w-4 h-4 text-slate-500" />
                Hoạt động gần đây
              </h3>
              <div className="flex items-center gap-2">
                {teacherNotifs.filter(n => !n.read).length > 0 && (
                  <button
                    onClick={handleTeacherMarkAllRead}
                    className="text-[10px] font-bold text-[#6D4AFF] hover:text-[#5A3EE3] cursor-pointer transition-colors"
                  >
                    Đọc tất cả
                  </button>
                )}
                {teacherNotifs.length > 0 && (
                  <button
                    onClick={handleTeacherDeleteAll}
                    className="text-[10px] font-bold text-red-500 hover:text-red-650 cursor-pointer transition-colors"
                  >
                    Xóa tất cả
                  </button>
                )}
              </div>
            </div>
            
            <div className="space-y-3 max-h-[400px] overflow-y-auto scrollbar-none">
              {teacherNotifs.length === 0 ? (
                <div className="p-6 rounded-[16px] bg-white border border-[#E5E7EB] text-center">
                  <div className="text-2xl mb-2">📡</div>
                  <p className="text-[13px] text-[#9CA3AF] font-medium">Chưa có hoạt động nào.</p>
                  <p className="text-[11px] text-[#D1D5DB] mt-1">Các thay đổi khóa học và học viên mới sẽ xuất hiện ở đây.</p>
                </div>
              ) : (
                teacherNotifs.slice(0, 8).map(notif => {
                  const borderColor = NOTIFICATION_TYPE_COLORS[notif.type] || '#6D4AFF';
                  const label = NOTIFICATION_TYPE_LABELS[notif.type] || notif.type;
                  return (
                    <div 
                      key={notif.notificationId}
                      onClick={() => handleTeacherNotifClick(notif.notificationId)}
                      className={`p-4 rounded-[16px] border border-[#E5E7EB] border-l-4 shadow-sm hover:shadow transition-all duration-150 relative group cursor-pointer ${
                        notif.read ? 'bg-white' : 'bg-[#F8F7FF]'
                      }`}
                      style={{ borderLeftColor: borderColor }}
                    >
                      {!notif.read && (
                        <span className="absolute top-3 right-3 h-2 w-2 rounded-full animate-pulse" style={{ backgroundColor: borderColor }} />
                      )}
                      <div className="space-y-1 pr-14">
                        <div className="flex items-center gap-2">
                          <span
                            className="text-[8px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded-[4px] text-white shrink-0"
                            style={{ backgroundColor: borderColor }}
                          >
                            {label}
                          </span>
                          <h4 className="font-bold text-[13px] text-[#111827] group-hover:opacity-80 transition-colors truncate">
                            {notif.title}
                          </h4>
                        </div>
                        <p className="text-[12px] text-[#4B5563] leading-relaxed line-clamp-2">
                          {notif.message}
                        </p>
                        <span className="text-[10px] block text-[#9CA3AF] font-medium font-mono">
                          {formatRelativeTime(notif.createdAt)}
                        </span>
                      </div>

                      {/* Hover actions */}
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-150 bg-inherit pl-2">
                        <button
                          onClick={(e) => handleTeacherViewNotif(e, notif)}
                          className="text-[10px] bg-[#6D4AFF] hover:bg-[#5A3EE3] text-white px-2 py-1 rounded-[6px] font-bold shadow-sm transition cursor-pointer"
                          title="Xem chi tiết"
                        >
                          Xem
                        </button>
                        <button
                          onClick={(e) => handleTeacherDeleteNotif(e, notif.notificationId)}
                          className="text-[10px] bg-red-500 hover:bg-red-650 text-white px-2 py-1 rounded-[6px] font-bold shadow-sm transition cursor-pointer"
                          title="Xóa thông báo"
                        >
                          Xóa
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Quick tips panel */}
          <div className="bg-[#111827] text-white rounded-2xl border border-slate-800 p-5 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-[#6D4AFF]/10 rounded-full blur-xl pointer-events-none"></div>
            <h4 className="text-[12.5px] font-black text-[#A78BFA] uppercase tracking-wider">💡 Mẹo giảng dạy trực tuyến</h4>
            <p className="text-[12px] text-slate-400 mt-2 leading-relaxed">
              Các bài kiểm tra ngắn (Mini Tests) gồm 5-10 câu hỏi có tỷ lệ học viên hoàn thành cao hơn <strong>40%</strong> so với các đề thi thử đầy đủ 200 câu.
            </p>
            <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-[11px]">
              <span className="text-slate-500">Người chia sẻ: Ban biên tập</span>
              <span className="text-[#A78BFA] font-bold">Xem thêm</span>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
