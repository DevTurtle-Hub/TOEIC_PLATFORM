import React from 'react';

export type Tab = 'home' | 'social' | 'courses' | 'placement' | 'documents' | 'translate' | 'support' | 'manage-teacher' | 'profile';

const NAV_ICONS: Record<Tab, React.ReactNode> = {
  home: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
    </svg>
  ),
  courses: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
    </svg>
  ),
  placement: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  documents: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" />
    </svg>
  ),
  social: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" />
    </svg>
  ),
  translate: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 11.37 7.363 16.5 3 19" />
    </svg>
  ),
  support: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
    </svg>
  ),
  'manage-teacher': (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
    </svg>
  ),
  profile: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  ),
};

const TEACHER_ICONS = {
  dashboard: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
    </svg>
  ),
  courses: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
    </svg>
  ),
  students: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
    </svg>
  ),
  exams: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
    </svg>
  )
};

interface SidebarProps {
  user: any;
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
  isDarkMode: boolean;
  isSidebarCollapsed: boolean;
  setIsSidebarCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  teacherManagerView: 'dashboard' | 'courses' | 'students' | 'exams';
  setTeacherManagerView: (view: 'dashboard' | 'courses' | 'students' | 'exams') => void;
  handleLogout: () => Promise<void>;
  allowedTabs: Tab[];
}

export const Sidebar: React.FC<SidebarProps> = ({
  user,
  activeTab,
  setActiveTab,
  isDarkMode,
  isSidebarCollapsed,
  setIsSidebarCollapsed,
  teacherManagerView,
  setTeacherManagerView,
  handleLogout,
  allowedTabs,
}) => {
  const isTeacherTab = activeTab === 'manage-teacher';

  const renderNavItem = (tab: Tab, label: string, icon: React.ReactNode) => {
    const isActive = activeTab === tab;
    return (
      <button
        onClick={() => setActiveTab(tab)}
        className={`w-full flex items-center space-x-3 px-4 py-3 rounded-[12px] transition-all duration-150 relative group cursor-pointer outline-none active:scale-[0.98] ${
          isActive 
            ? 'bg-[#2D3748] text-white font-semibold shadow-sm'
            : 'text-[#E5E7EB] hover:text-white hover:bg-[#1F2937]'
        }`}
      >
        {isActive && (
          <span className="absolute left-1.5 top-3.5 bottom-3.5 w-1 rounded-full bg-[#6D4AFF]"></span>
        )}
        <span className={`transition-transform duration-150 group-hover:scale-105 ${
          isActive ? 'text-white' : 'text-[#9CA3AF] group-hover:text-[#E5E7EB]'
        }`}>
          {icon}
        </span>
        <span className="text-[14px] font-medium tracking-tight">{label}</span>

        {tab === 'courses' && (
          <span className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold bg-[#6D4AFF] text-white">
            HOT
          </span>
        )}
      </button>
    );
  };

  const renderTeacherNavItem = (view: 'dashboard' | 'courses' | 'students' | 'exams', label: string, icon: React.ReactNode) => {
    const isActive = activeTab === 'manage-teacher' && teacherManagerView === view;
    return (
      <button
        onClick={() => {
          setActiveTab('manage-teacher');
          setTeacherManagerView(view);
        }}
        className={`w-full flex items-center space-x-3 px-4 py-3 rounded-[12px] transition-all duration-150 relative group cursor-pointer outline-none active:scale-[0.98] ${
          isActive 
            ? 'bg-[#2D3748] text-white font-semibold shadow-sm'
            : 'text-[#E5E7EB] hover:text-white hover:bg-[#1F2937]'
        }`}
      >
        {isActive && (
          <span className="absolute left-1.5 top-3.5 bottom-3.5 w-1 rounded-full bg-[#6D4AFF]"></span>
        )}
        <span className={`transition-transform duration-150 group-hover:scale-105 ${
          isActive ? 'text-white' : 'text-[#9CA3AF] group-hover:text-[#E5E7EB]'
        }`}>
          {icon}
        </span>
        <span className="text-[14px] font-medium tracking-tight">{label}</span>
      </button>
    );
  };

  return (
    <aside 
      className={`transition-all duration-300 ease-in-out flex h-full z-10 shrink-0 select-none overflow-hidden border-r ${
        isDarkMode 
          ? 'bg-white border-slate-200 text-slate-900'
          : 'bg-[#111827] border-[#1F2937] text-[#E5E7EB]'
      } ${
        isSidebarCollapsed ? 'w-0 md:w-[72px]' : 'w-[280px]'
      }`}
    >
      {isTeacherTab ? (
        /* TEACHER SIDEBAR */
        isSidebarCollapsed ? (
          /* COLUMN 1: Collapsed Teacher Sidebar */
          <div className={`w-[72px] h-full flex flex-col justify-between items-center py-6 shrink-0 border-r animate-fadeIn ${
            isDarkMode ? 'border-slate-200' : 'border-slate-800'
          }`}>
            <div className="flex flex-col items-center gap-6 w-full">
              {/* Logo wrapper as collapsible button */}
              <button
                onClick={() => setIsSidebarCollapsed(false)}
                title="Mở rộng thanh menu"
                className={`relative w-12 h-12 flex items-center justify-center shrink-0 rounded-2xl cursor-pointer transition-all duration-200 shadow-md hover:scale-105 active:scale-95 group ${
                  isDarkMode 
                    ? 'bg-black/5 border border-black/10 hover:bg-black/10 text-slate-800'
                    : 'bg-white/10 border border-white/10 hover:bg-white/15 text-white'
                }`}
              >
                <svg className="w-6 h-6 text-current drop-shadow-[0_0_6px_rgba(255,255,255,0.4)] relative z-10" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" fill="url(#sidebar-hero-gradient)" stroke="url(#sidebar-border-gradient)" strokeWidth="1.5" />
                  <path d="M12 7l6 3.2-6 3.2-6-3.2L12 7z" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" fill="rgba(255,255,255,0.15)" />
                  <path d="M7 11.2v3.3c0 .8 1 1.5 2.5 1.5M17 11.2v3.3c0 .8-1 1.5-2.5 1.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M10.5 13.5h3M12 13.5v-3.5" stroke="#38bdf8" strokeWidth="2.2" strokeLinecap="round" />
                  <defs>
                    <linearGradient id="sidebar-hero-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#ffffff" stopOpacity="0.4" />
                      <stop offset="50%" stopColor="#ffffff" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#ffffff" stopOpacity="0.1" />
                    </linearGradient>
                    <linearGradient id="sidebar-border-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#38bdf8" />
                      <stop offset="100%" stopColor="#6366f1" />
                    </linearGradient>
                  </defs>
                </svg>
              </button>

              {/* Quick Nav Icons */}
              <div className="flex flex-col gap-3.5 w-full px-3.5 pt-4">
                {renderTeacherNavItem('dashboard', 'Tổng quan', TEACHER_ICONS.dashboard)}
                {renderTeacherNavItem('courses', 'Khóa học', TEACHER_ICONS.courses)}
                {renderTeacherNavItem('students', 'Học viên', TEACHER_ICONS.students)}
                {renderTeacherNavItem('exams', 'Đề thi', TEACHER_ICONS.exams)}
              </div>
            </div>

            {/* Bottom Actions collapsed */}
            <div className="flex flex-col items-center gap-3 w-full pb-4">
              <button 
                onClick={() => {
                  setActiveTab('home');
                  setIsSidebarCollapsed(false);
                }}
                title="Quay lại Học viên"
                className="h-9 w-9 flex items-center justify-center rounded-xl text-[#9CA3AF] hover:text-[#E5E7EB] hover:bg-[#1F2937] transition-all duration-150 cursor-pointer active:scale-95"
              >
                <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
              </button>

              <button 
                onClick={handleLogout}
                title="Đăng xuất"
                className="h-9 w-9 flex items-center justify-center rounded-xl text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-all duration-150 cursor-pointer active:scale-95"
              >
                <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </button>

              <div 
                onClick={() => setIsSidebarCollapsed(false)}
                title="Mở rộng"
                className="h-10 w-10 rounded-full border border-[#2D3748] p-[1.5px] cursor-pointer overflow-hidden shadow-sm active:scale-95"
              >
                <div className="h-full w-full bg-[#1F2937] rounded-full flex items-center justify-center font-bold text-xs text-white">
                  {user?.username.slice(0, 2).toUpperCase() || 'VQ'}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* COLUMN 2: Expanded Teacher Sidebar */
          <div className="w-[280px] h-full flex flex-col justify-between shrink-0 animate-fadeIn">
            <div className="p-6 border-b border-[#1F2937]">
              <div className="flex items-center justify-between gap-3">
                <div className="text-left">
                  <span className="block font-black text-lg text-white tracking-tight leading-none mb-1.5">
                    Hệ thống Giáo viên
                  </span>
                  <p className="text-[10px] tracking-wider uppercase font-semibold leading-none text-[#9CA3AF]">
                    Dashboard & Curriculum
                  </p>
                </div>

                <button
                  onClick={() => setIsSidebarCollapsed(true)}
                  title="Thu gọn menu"
                  className="w-8 h-8 rounded-[12px] border border-[#2D3748] hover:border-[#1F2937] bg-transparent hover:bg-[#1F2937] text-[#9CA3AF] hover:text-white flex items-center justify-center cursor-pointer transition-all duration-150 shrink-0 shadow-sm active:scale-95"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="flex-grow px-4 py-6 space-y-6 overflow-y-auto scrollbar-none text-left">
              <div className="space-y-1.5">
                <div className="text-[11px] uppercase font-bold tracking-wider px-4 mb-2 text-[#9CA3AF]/60">
                  Quản lý nội dung
                </div>
                {renderTeacherNavItem('dashboard', 'Tổng quan (Dashboard)', TEACHER_ICONS.dashboard)}
                {renderTeacherNavItem('courses', 'Khóa học giảng dạy', TEACHER_ICONS.courses)}
                {renderTeacherNavItem('students', 'Danh sách học viên', TEACHER_ICONS.students)}
                {renderTeacherNavItem('exams', 'Ngân hàng đề thi', TEACHER_ICONS.exams)}
              </div>
            </div>

            <div className="p-4 border-t border-[#1F2937]/50 space-y-1.5 text-left">
              <button 
                onClick={() => {
                  setActiveTab('home');
                }}
                className="w-full flex items-center space-x-3 px-4 py-2.5 rounded-[12px] text-[#9CA3AF] hover:text-white hover:bg-[#1F2937] transition-all duration-150 cursor-pointer outline-none active:scale-[0.98]"
              >
                <span className="shrink-0">
                  <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                  </svg>
                </span>
                <span className="text-[13px] font-semibold tracking-tight">Quay lại Học viên</span>
              </button>

              <button 
                onClick={handleLogout}
                className="w-full flex items-center space-x-3 px-4 py-2.5 rounded-[12px] text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-all duration-150 cursor-pointer outline-none active:scale-[0.98]"
              >
                <span className="shrink-0">
                  <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                </span>
                <span className="text-[13px] font-semibold tracking-tight">Đăng xuất (Logout)</span>
              </button>
            </div>
          </div>
        )
      ) : (
        /* STUDENT SIDEBAR */
        isSidebarCollapsed ? (
          /* COLUMN 1: Collapsed Student Sidebar */
          <div className="w-[72px] h-full flex flex-col justify-between items-center py-6 shrink-0 border-r border-[#1F2937]/30 animate-fadeIn">
            <div className="flex flex-col items-center gap-6 w-full">
              {/* Collapsed Logo button */}
              <button 
                onClick={() => setIsSidebarCollapsed(false)}
                title="Mở rộng thanh menu"
                className="relative w-12 h-12 flex items-center justify-center shrink-0 rounded-2xl bg-gradient-to-br from-[#1E1B4B] to-[#312E81] border border-[#312E81] text-[#6D4AFF] cursor-pointer transition-all duration-200 shadow-lg shadow-indigo-950/50 hover:scale-105 active:scale-95 group"
              >
                <svg className="w-6 h-6 text-current drop-shadow-[0_0_6px_rgba(109,74,255,0.6)] relative z-10" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" fill="url(#sidebar-student-gradient)" stroke="url(#sidebar-student-border)" strokeWidth="1.5" />
                  <path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  <defs>
                    <linearGradient id="sidebar-student-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#6D4AFF" stopOpacity="0.4" />
                      <stop offset="100%" stopColor="#FF4593" stopOpacity="0.1" />
                    </linearGradient>
                    <linearGradient id="sidebar-student-border" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#6D4AFF" />
                      <stop offset="100%" stopColor="#FF4593" />
                    </linearGradient>
                  </defs>
                </svg>
              </button>

              {/* Compact Nav Icons List */}
              <div className="flex flex-col gap-3.5 w-full px-3.5 pt-4">
                {allowedTabs.map((tab) => {
                  const isActive = activeTab === tab;
                  return (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      title={tab.toUpperCase()}
                      className={`h-9 w-9 flex items-center justify-center rounded-xl transition-all duration-150 relative group cursor-pointer active:scale-95 ${
                        isActive 
                          ? 'bg-[#2D3748] text-white shadow-sm font-semibold'
                          : 'text-[#9CA3AF] hover:text-white hover:bg-[#1F2937]'
                      }`}
                    >
                      {/* Left glow line indicator for active */}
                      {isActive && (
                        <span className="absolute left-0 top-2.5 bottom-2.5 w-1 rounded-full bg-[#6D4AFF]"></span>
                      )}
                      <span className={`transition-transform duration-150 group-hover:scale-105 ${
                        isActive ? 'text-white' : 'text-[#9CA3AF] group-hover:text-[#E5E7EB]'
                      }`}>
                        {NAV_ICONS[tab]}
                      </span>

                      {/* Course HOT Dot indicator when collapsed */}
                      {tab === 'courses' && (
                        <span className="absolute top-1.5 right-1.5 flex h-1.5 w-1.5">
                          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#6D4AFF]"></span>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bottom Area: Help, Settings and Avatar */}
            <div className="flex flex-col items-center gap-3 w-full pb-4">
              {/* Help Icon */}
              <button 
                onClick={() => {
                  setActiveTab('support');
                  setIsSidebarCollapsed(false);
                }}
                title="Trung tâm Hỗ trợ"
                className="h-9 w-9 flex items-center justify-center rounded-xl text-[#9CA3AF] hover:text-[#E5E7EB] hover:bg-[#1F2937] transition-all duration-150 cursor-pointer active:scale-95"
              >
                <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </button>

              {/* Settings Icon */}
              <button 
                onClick={() => {
                  alert("⚙️ Mở bảng thiết lập & cài đặt hệ thống");
                }}
                title="Cài đặt"
                className="h-9 w-9 flex items-center justify-center rounded-xl text-[#9CA3AF] hover:text-[#E5E7EB] hover:bg-[#1F2937] transition-all duration-150 cursor-pointer active:scale-95"
              >
                <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </button>

              {/* Avatar Circle */}
              <div 
                onClick={() => setIsSidebarCollapsed(false)}
                title="Mở rộng thanh menu"
                className="h-10 w-10 rounded-full border border-[#2D3748] hover:border-[#1F2937] p-[1.5px] transition-all duration-150 cursor-pointer overflow-hidden shadow-sm active:scale-95"
              >
                <div className="h-full w-full bg-[#1F2937] rounded-full flex items-center justify-center font-bold text-xs text-white">
                  {user?.username.slice(0, 2).toUpperCase() || 'VQ'}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* COLUMN 2: Detailed text menu panel (visible by default) */
          <div className="w-[280px] h-full flex flex-col justify-between shrink-0 animate-fadeIn">
            {/* Top Branding Header */}
            <div className="p-6 border-b border-[#1F2937]">
              <div className="flex items-center justify-between gap-3">
                <div className="text-left">
                  <span className="block font-bold text-lg text-white tracking-tight leading-none mb-1.5">
                    TOEIC Hero
                  </span>
                  <p className="text-[10px] tracking-wider uppercase font-semibold leading-none text-[#9CA3AF]">
                    Smart Learning Platform
                  </p>
                </div>

                {/* Close Button */}
                <button
                  onClick={() => setIsSidebarCollapsed(true)}
                  title="Thu gọn menu"
                  className="w-8 h-8 rounded-[12px] border border-[#2D3748] hover:border-[#1F2937] bg-transparent hover:bg-[#1F2937] text-[#9CA3AF] hover:text-white flex items-center justify-center cursor-pointer transition-all duration-150 shrink-0 shadow-sm active:scale-95"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Navigation Items (text labels) */}
            <div className="flex-grow px-4 py-6 space-y-6 overflow-y-auto scrollbar-none text-left">
              {/* Group 1: Study & Exam */}
              <div className="space-y-1.5">
                <div className="text-[11px] uppercase font-bold tracking-wider px-4 mb-2 flex items-center justify-between text-[#9CA3AF]/60">
                  <span>Học tập & Luyện thi</span>
                </div>
                
                {renderNavItem('home', 'Trang chủ', NAV_ICONS.home)}
                {renderNavItem('courses', 'Khóa học', NAV_ICONS.courses)}
                {renderNavItem('placement', 'Test đầu vào', NAV_ICONS.placement)}
                {renderNavItem('documents', 'Tài liệu học tập', NAV_ICONS.documents)}
              </div>

              {/* Group 2: Community & Utilities */}
              <div className="space-y-1.5">
                <div className="text-[11px] uppercase font-bold tracking-wider px-4 mb-2 flex items-center justify-between text-[#9CA3AF]/60">
                  <span>Cộng đồng & Tiện ích</span>
                </div>

                {renderNavItem('social', 'Mạng xã hội', NAV_ICONS.social)}
                {renderNavItem('translate', 'Dịch thuật AI', NAV_ICONS.translate)}
                {renderNavItem('support', 'Trung tâm Hỗ trợ', NAV_ICONS.support)}
              </div>

              {/* Group 3: Teacher System */}
              {user?.role === 'teacher' && (
                <div className="space-y-1.5">
                  <div className="text-[11px] uppercase font-bold tracking-wider px-4 mb-2 flex items-center justify-between text-[#9CA3AF]/60">
                    <span>Hệ thống Giáo viên</span>
                  </div>
                  {renderNavItem('manage-teacher', 'Hệ thống Giáo viên', NAV_ICONS['manage-teacher'])}
                </div>
              )}
            </div>

            {/* Secondary Utilities List */}
            <div className={`px-4 py-2 border-t space-y-1.5 text-left ${
              isDarkMode ? 'border-slate-200/50 bg-slate-50/50' : 'border-[#1F2937]/30 bg-black/5'
            }`}>
              {/* Help & Support Link */}
              <button 
                onClick={() => setActiveTab('support')}
                className={`w-full flex items-center space-x-3 px-4 py-2 rounded-[12px] transition-all duration-150 cursor-pointer outline-none active:scale-[0.98] ${
                  activeTab === 'support'
                    ? 'bg-[#2D3748] text-white font-semibold shadow-sm'
                    : isDarkMode 
                      ? 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
                      : 'text-[#9CA3AF] hover:text-white hover:bg-[#1F2937]/50'
                }`}
              >
                <span className="shrink-0">
                  <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </span>
                <span className="text-[13px] font-semibold tracking-tight">Trợ giúp (Help)</span>
              </button>

              {/* Settings Toggle Link */}
              <button 
                onClick={() => alert("⚙️ Mở bảng thiết lập & cài đặt hệ thống")}
                className={`w-full flex items-center space-x-3 px-4 py-2 rounded-[12px] transition-all duration-150 cursor-pointer outline-none active:scale-[0.98] ${
                  isDarkMode 
                    ? 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
                    : 'text-[#9CA3AF] hover:text-white hover:bg-[#1F2937]/50'
                }`}
              >
                <span className="shrink-0">
                  <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </span>
                <span className="text-[13px] font-semibold tracking-tight">Cài đặt (Settings)</span>
              </button>

              {/* Quick Profile Link */}
              <button 
                onClick={() => setActiveTab('profile')}
                className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-[12px] transition-all duration-150 cursor-pointer outline-none active:scale-[0.98] ${
                  activeTab === 'profile'
                    ? 'bg-[#2D3748] text-white font-semibold shadow-sm'
                    : isDarkMode 
                      ? 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
                      : 'text-[#9CA3AF] hover:text-white hover:bg-[#1F2937]/50'
                }`}
              >
                <div className="h-6 w-6 rounded-full bg-[#1F2937] border border-[#2D3748] text-white font-bold text-[10px] flex items-center justify-center uppercase shrink-0">
                  {user?.username.slice(0, 2).toUpperCase() || 'VQ'}
                </div>
                <div className="text-left leading-none flex-1 min-w-0">
                  <span className="block text-[13px] font-bold truncate">
                    {user?.username || 'vanquy'}
                  </span>
                  <span className="text-[9px] text-[#9CA3AF] font-medium tracking-wide uppercase">
                    {user?.role === 'teacher' ? 'Giáo viên' : 'Học viên'}
                  </span>
                </div>
              </button>
            </div>
          </div>
        )
      )}
    </aside>
  );
};
