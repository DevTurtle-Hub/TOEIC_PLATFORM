import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import { useAppStore } from '@/store/useAppStore';
import { useAuthStore } from '@/store/authStore';
import { authService } from '@/services/auth.service';
import Login from '../Auth/Login';
import Register from '../Auth/Register';
import Course from '../Course/Course';
import Placement from '../Placement/Placement';
import ManageTeacher from '../ManageTeacher/ManageTeacher';
import UserProfileView from '../Profile/UserProfileView';

type Tab = 'home' | 'social' | 'courses' | 'placement' | 'documents' | 'translate' | 'support' | 'manage-teacher' | 'profile';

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
};

const TAB_LABELS: Record<Tab, string> = {
  home: 'Trang chủ',
  courses: 'Khóa học',
  placement: 'Test đầu vào',
  documents: 'Tài liệu học tập',
  social: 'Mạng xã hội',
  translate: 'Dịch thuật AI',
  support: 'Trung tâm Hỗ trợ',
  'manage-teacher': 'Hệ thống Giáo viên',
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

export default function Home() {
  const navigate = useNavigate();
  const location = useLocation();
  const { activeTab, setActiveTab, isDarkMode, hideSidebar, teacherManagerView, setTeacherManagerView } = useAppStore();
  const { user, isAuthenticated, clearAuth } = useAuthStore();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const showLogin = location.pathname === '/login';
  const showRegister = location.pathname === '/register';

  const isTeacherTab = activeTab === 'manage-teacher';

  useEffect(() => {
    if (isTeacherTab && (!isAuthenticated || user?.role !== 'teacher')) {
      setActiveTab('home');
      toast.error('Bạn không có quyền truy cập trang quản trị này.');
    }
  }, [activeTab, isAuthenticated, user, isTeacherTab, setActiveTab]);

  const allowedTabs = (Object.keys(NAV_ICONS) as Tab[]).filter(tab => {
    if (tab === 'manage-teacher') return user?.role === 'teacher';
    return true;
  });


  const handleLogout = async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      await authService.logout(refreshToken || undefined);
      clearAuth();
      toast.success('Đăng xuất thành công');
      navigate('/login');
    } catch {
      toast.error('Có lỗi xảy ra khi đăng xuất');
    }
  };

  // Render navigation item in the detailed menu panel
  // Light mode sidebar = dark bg → white text; Dark mode sidebar = light bg → dark text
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
        {/* Glow indicator line on the left side of active item */}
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

  const renderTeacherNavItem = (view: 'courses' | 'students' | 'exams', label: string, icon: React.ReactNode) => {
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
        {/* Glow indicator line on the left side of active item */}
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
    <div className="flex h-full w-full bg-[#F8FAFC] text-[#4B5563] font-sans overflow-hidden relative">

      {/* Floating Toggle button to show Sidebar on mobile/tablet */}
      {!hideSidebar && isSidebarCollapsed && (
        <button 
          onClick={() => setIsSidebarCollapsed(false)}
          title="Hiện thanh sidebar"
          className="md:hidden absolute top-4 left-4 z-45 w-10 h-10 rounded-[12px] bg-white border border-[#E5E7EB] hover:bg-slate-50 text-[#4B5563] hover:text-[#111827] flex items-center justify-center transition shadow-sm cursor-pointer hover:scale-102"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      )}

      {/* LEFT SIDEBAR - The focus of the page */}
      {!hideSidebar && (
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
                        <stop offset="0%" stopColor="#ffffff" />
                        <stop offset="100%" stopColor="#ffffff" stopOpacity="0.3" />
                      </linearGradient>
                    </defs>
                  </svg>
                </button>

                <div className="flex flex-col items-center gap-1.5 w-full px-2 mt-2">
                  {([
                    { view: 'dashboard', label: 'Tổng quan hệ thống', icon: TEACHER_ICONS.dashboard },
                    { view: 'courses', label: 'Quản lý Khóa học', icon: TEACHER_ICONS.courses },
                    { view: 'students', label: 'Quản lý Học viên', icon: TEACHER_ICONS.students },
                    { view: 'exams', label: 'Quản lý Đề thi', icon: TEACHER_ICONS.exams }
                  ] as { view: 'dashboard' | 'courses' | 'students' | 'exams'; label: string; icon: React.ReactNode }[]).map((item) => {
                    const isActive = activeTab === 'manage-teacher' && teacherManagerView === item.view;
                    return (
                      <button
                        key={item.view}
                        onClick={() => {
                          setActiveTab('manage-teacher');
                          setTeacherManagerView(item.view);
                          setIsSidebarCollapsed(false);
                        }}
                        title={item.label}
                        className={`h-10 w-10 flex items-center justify-center rounded-[12px] transition-all duration-150 cursor-pointer active:scale-95 relative group ${
                          isActive
                            ? 'bg-[#2D3748] text-white shadow-sm'
                            : 'text-[#9CA3AF] hover:text-[#E5E7EB] hover:bg-[#1F2937]'
                        }`}
                      >
                        {isActive && (
                          <span className="absolute left-0 top-2.5 bottom-2.5 w-1 rounded-full bg-[#6D4AFF]"></span>
                        )}
                        <span className={`transition-transform duration-150 group-hover:scale-105 ${
                          isActive ? 'text-white' : 'text-[#9CA3AF] group-hover:text-[#E5E7EB]'
                        }`}>
                          {item.icon}
                        </span>
                      </button>
                    );
                  })}

                  {/* Return home button */}
                  <button
                    onClick={() => {
                      setActiveTab('home');
                      setIsSidebarCollapsed(false);
                    }}
                    title="Quay lại Trang chủ"
                    className={`h-10 w-10 flex items-center justify-center rounded-[12px] transition-all duration-150 cursor-pointer active:scale-95 relative group ${
                      activeTab === 'home'
                        ? 'bg-[#2D3748] text-white shadow-sm'
                        : 'text-[#9CA3AF] hover:text-[#E5E7EB] hover:bg-[#1F2937]'
                    }`}
                  >
                    {activeTab === 'home' && (
                      <span className="absolute left-0 top-2.5 bottom-2.5 w-1 rounded-full bg-[#6D4AFF]"></span>
                    )}
                    <span className="transition-transform duration-150 group-hover:scale-105 text-[#9CA3AF] group-hover:text-[#E5E7EB]">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 15l-3-3m0 0l3-3m-3 3h8M3 12a9 9 0 1118 0 9 9 0 01-18 0z" />
                      </svg>
                    </span>
                  </button>
                </div>
              </div>

              {/* Bottom Area (Avatar only, settings not needed for admin) */}
              <div className="flex flex-col items-center gap-3 w-full pb-4">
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
            /* COLUMN 2: Expanded Teacher Sidebar */
            <div className="w-[280px] h-full flex flex-col justify-between shrink-0 animate-fadeIn">
              {/* Top Header */}
              <div className="p-6 border-b border-[#1F2937]">
                <div className="flex items-center justify-between gap-3">
                  <div className="text-left">
                    <span className="block font-bold text-lg text-white tracking-tight leading-none mb-1.5">
                      Teacher Hub
                    </span>
                    <p className="text-[10px] tracking-wider uppercase font-semibold leading-none text-[#6D4AFF]">
                      TOEIC Hero Management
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

              {/* Navigation Items */}
              <div className="flex-grow px-4 py-6 space-y-6 overflow-y-auto scrollbar-none text-left">
                <div className="space-y-1.5">
                  <div className="text-[11px] uppercase font-bold tracking-wider px-4 mb-2 flex items-center justify-between text-[#9CA3AF]/60">
                    <span>Hệ thống Giáo viên</span>
                  </div>
                  {renderTeacherNavItem('dashboard', 'Tổng quan hệ thống', TEACHER_ICONS.dashboard)}
                  {renderTeacherNavItem('courses', 'Quản lý Khóa học', TEACHER_ICONS.courses)}
                  {renderTeacherNavItem('students', 'Quản lý Học viên', TEACHER_ICONS.students)}
                  {renderTeacherNavItem('exams', 'Quản lý Đề thi', TEACHER_ICONS.exams)}
                </div>

                <div className="space-y-1.5 pt-4 border-t border-[#1F2937]/30">
                  <div className="text-[11px] uppercase font-bold tracking-wider px-4 mb-2 flex items-center justify-between text-[#9CA3AF]/60">
                    <span>Hệ thống chính</span>
                  </div>
                  <button
                    onClick={() => setActiveTab('home')}
                    className="w-full flex items-center space-x-3 px-4 py-3 rounded-[12px] transition-all duration-150 relative group cursor-pointer outline-none active:scale-[0.98] text-[#E5E7EB] hover:text-white hover:bg-[#1F2937]"
                  >
                    <span className="transition-transform duration-150 group-hover:scale-105 text-[#9CA3AF] group-hover:text-[#E5E7EB]">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 15l-3-3m0 0l3-3m-3 3h8M3 12a9 9 0 1118 0 9 9 0 01-18 0z" />
                      </svg>
                    </span>
                    <span className="text-[14px] font-medium tracking-tight">Quay lại Trang chủ</span>
                  </button>
                </div>
              </div>

              {/* Footer */}
              <div className="p-3 border-t border-[#1F2937]/60">
                {isAuthenticated && user && (
                  <div className="border border-[#2D3748]/50 bg-[#1A202C] rounded-[12px] p-2.5 flex items-center justify-between shadow-sm animate-fadeIn text-[#E5E7EB]">
                    <div className="flex items-center space-x-2 text-left">
                      <div 
                        onClick={() => setActiveTab('profile')}
                        className="h-7.5 w-7.5 rounded-full border border-[#2D3748] bg-[#2D3748] hover:border-[#6D4AFF] flex items-center justify-center font-bold text-[11px] text-white cursor-pointer transition active:scale-95 shrink-0"
                        title="Xem trang cá nhân"
                      >
                        {user.username.slice(0, 2).toUpperCase()}
                      </div>
                      <div 
                        onClick={() => setActiveTab('profile')}
                        className="cursor-pointer hover:underline text-left"
                        title="Xem trang cá nhân"
                      >
                        <h4 className="font-bold text-[11px] truncate max-w-[90px] text-white leading-tight">{user.fullName || user.username}</h4>
                        <p className="text-[9px] uppercase font-semibold text-[#9CA3AF] mt-0.5">Giáo viên</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-1">
                      <button 
                        onClick={handleLogout}
                        title="Đăng xuất"
                        className="h-6 w-6 rounded-[6px] hover:bg-red-950/30 text-[#9CA3AF] hover:text-red-400 flex items-center justify-center cursor-pointer transition-colors group"
                      >
                        <svg className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform duration-150" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )
        ) : (
          /* SYSTEM SIDEBAR */
          isSidebarCollapsed ? (
            /* COLUMN 1: Narrow Left icon bar (always visible on desktop, hidden on mobile collapse) */
            <div className={`w-[72px] h-full flex flex-col justify-between items-center py-6 shrink-0 border-r animate-fadeIn ${
              isDarkMode ? 'border-slate-200' : 'border-slate-800'
            }`}>
              {/* Top Logo and Nav Icons */}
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
                        <stop offset="0%" stopColor="#ffffff" />
                        <stop offset="100%" stopColor="#ffffff" stopOpacity="0.3" />
                      </linearGradient>
                    </defs>
                  </svg>
                </button>

                {/* Icons Stack */}
                <div className="flex flex-col items-center gap-1.5 w-full px-2 mt-2">
                  {allowedTabs.map((tabKey) => {
                    const tab = tabKey as Tab;
                    const isActive = activeTab === tab;
                    return (
                      <button
                        key={tab}
                        onClick={() => {
                          setActiveTab(tab);
                          setIsSidebarCollapsed(false);
                        }}
                        title={TAB_LABELS[tab]}
                        className={`h-10 w-10 flex items-center justify-center rounded-[12px] transition-all duration-150 cursor-pointer active:scale-95 relative group ${
                          isActive
                            ? 'bg-[#2D3748] text-white shadow-sm'
                            : 'text-[#9CA3AF] hover:text-[#E5E7EB] hover:bg-[#1F2937]'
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

                {/* Settings Link */}
                <button 
                  onClick={() => {
                    alert("⚙️ Mở bảng thiết lập & cài đặt hệ thống");
                  }}
                  className={`w-full flex items-center space-x-3 px-4 py-2 rounded-[12px] transition-all duration-150 cursor-pointer outline-none active:scale-[0.98] ${
                    isDarkMode 
                      ? 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
                      : 'text-[#9CA3AF] hover:text-white hover:bg-[#1F2937]/50'
                  }`}
                >
                  <span className="shrink-0">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </span>
                  <span className="text-[13px] font-semibold tracking-tight">Cài đặt (Settings)</span>
                </button>
              </div>

              {/* Footer: User status / Login */}
              <div className="p-3 border-t border-[#1F2937]/60">

                {isAuthenticated && user ? (
                  /* Enclosing border box for Logged In User */
                  <div className="border border-[#2D3748]/50 bg-[#1A202C] rounded-[12px] p-2.5 flex items-center justify-between shadow-sm animate-fadeIn text-[#E5E7EB]">
                    {/* User Profile Info */}
                    <div className="flex items-center space-x-2 text-left">
                      {/* Avatar frame */}
                      <div 
                        onClick={() => setActiveTab('profile')}
                        className="h-7.5 w-7.5 rounded-full border border-[#2D3748] bg-[#2D3748] hover:border-[#6D4AFF] flex items-center justify-center font-bold text-[11px] text-white cursor-pointer transition active:scale-95 shrink-0"
                        title="Xem trang cá nhân"
                      >
                        {user.username.slice(0, 2).toUpperCase()}
                      </div>
                      <div 
                        onClick={() => setActiveTab('profile')}
                        className="cursor-pointer hover:underline text-left"
                        title="Xem trang cá nhân"
                      >
                        <h4 className="font-bold text-[11px] truncate max-w-[90px] text-white leading-tight">{user.fullName || user.username}</h4>
                        <p className="text-[9px] uppercase font-semibold text-[#9CA3AF] mt-0.5">
                          {user.role === 'teacher' ? 'Giáo viên' : 'Học viên'}
                        </p>
                      </div>
                    </div>

                    {/* Icons row */}
                    <div className="flex items-center space-x-1">
                      {/* Notification icon */}
                      <button className="h-6 w-6 rounded-[6px] hover:bg-[#2D3748] text-[#9CA3AF] hover:text-white flex items-center justify-center relative cursor-pointer transition-colors group">
                        <span className="absolute top-0.5 right-0.5 h-1.5 w-1.5 bg-[#6D4AFF] rounded-full"></span>
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                        </svg>
                      </button>

                      {/* Log out icon */}
                      <button 
                        onClick={handleLogout}
                        title="Đăng xuất"
                        className="h-6 w-6 rounded-[6px] hover:bg-red-950/30 text-[#9CA3AF] hover:text-red-400 flex items-center justify-center cursor-pointer transition-colors group"
                      >
                        <svg className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform duration-150" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Unauthenticated / Guest state */
                  <div className="border border-[#2D3748]/50 bg-[#1A202C] rounded-[12px] p-2 flex items-center justify-between shadow-sm animate-fadeIn text-[#E5E7EB]">
                    <div className="flex items-center space-x-2 text-left">
                      <div className="h-7.5 w-7.5 rounded-full border border-[#2D3748] bg-[#2D3748] flex items-center justify-center font-bold text-[10px] text-white">
                        VQ
                      </div>
                      <div>
                        <h4 className="font-semibold text-[11px] text-white leading-tight">Chưa đăng nhập</h4>
                        <p className="text-[9px] text-[#9CA3AF] mt-0.5">Khách truy cập</p>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => navigate('/login')}
                      className="text-[10px] font-semibold bg-[#6D4AFF] hover:bg-[#5A3EE3] text-white px-2.5 py-1 rounded-[8px] cursor-pointer transition-all duration-150 shadow-sm active:scale-95"
                    >
                      Đăng nhập
                    </button>
                  </div>
                )}
              </div>
            </div>
          )
        )}
      </aside>
      )}

      {/* Main Content Area */}
      <div 
        className={`flex-1 flex flex-col relative overflow-hidden h-full transition-colors duration-300 ${
          isDarkMode ? 'bg-slate-950 text-slate-100' : 'bg-[#FAFAFB] text-[#4B5563]'
        }`}
      >
        
        {activeTab === 'home' ? (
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
                      <h3 className="text-[18px] font-semibold text-[#111827]">Sơ đồ lộ trình TOEIC</h3>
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
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className={`text-xs font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-300' : 'text-slate-800'}`}>Khóa học đề xuất</h3>
                    <button onClick={() => setActiveTab('courses')} className="text-[10px] text-purple-650 hover:text-purple-500 font-bold transition-colors cursor-pointer">Xem tất cả</button>
                  </div>

                  {/* Course Cards Row */}
                  <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
                    
                    {/* Course Card 1 */}
                    <div className="bg-white border border-[#E5E7EB] rounded-[20px] shadow-premium hover-lift overflow-hidden flex flex-col justify-between h-full group">
                      {/* Image / Gradient Banner Area */}
                      <div className="h-28 relative flex items-center justify-center overflow-hidden shrink-0 border-b border-[#E5E7EB]">
                        <img 
                          src="/toeic_600_cover.svg" 
                          alt="TOEIC 600+ Cover" 
                          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-slate-900/10"></div>
                        
                        {/* Overlay text */}
                        <div className="relative text-center z-10 p-3">
                          <span className="text-[10px] font-bold uppercase text-white bg-[#6D4AFF] px-2 py-0.5 rounded-[999px] shadow-sm">Foundation</span>
                        </div>
                      </div>

                      {/* Course Details Content */}
                      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                        <div className="space-y-3">
                          {/* Tags & Type badges */}
                          <div className="flex flex-wrap gap-1">
                            <span className="text-[10px] font-semibold text-[#6D4AFF] bg-[#6D4AFF]/8 border border-[#6D4AFF]/15 px-2.5 py-0.5 rounded-[999px]">FREE</span>
                            <span className="text-[10px] font-semibold text-[#4B5563] bg-slate-100 border border-slate-200 px-2.5 py-0.5 rounded-[999px]">Beginner</span>
                          </div>

                          {/* Title & Subtitle */}
                          <div className="space-y-0.5 text-left">
                            <h4 className="font-bold text-[16px] text-[#111827] group-hover:text-[#6D4AFF] transition-colors">TOEIC 600+ - Nền tảng</h4>
                            <p className="text-[13px] text-[#6B7280] leading-tight">Chinh phục TOEIC từ con số 0</p>
                          </div>

                          {/* Description */}
                          <p className="text-[13px] text-[#4B5563] leading-relaxed line-clamp-2 text-left">
                            Cung cấp bài học căn bản giúp học viên mất gốc xây dựng lại nền tảng tiếng Anh vững chắc trước khi bước vào các kỹ năng thi nâng cao.
                          </p>

                          {/* Objectives List */}
                          <div className="space-y-1 pt-3 border-t border-[#E5E7EB] text-[13px] text-left text-[#6B7280]">
                            <div className="flex items-center space-x-1.5">
                              <span className="text-[#6D4AFF] font-bold">✓</span>
                              <span>Nắm vững Part 1-7</span>
                            </div>
                            <div className="flex items-center space-x-1.5">
                              <span className="text-[#6D4AFF] font-bold">✓</span>
                              <span>Tăng tốc độ làm bài</span>
                            </div>
                          </div>

                          {/* Requirements */}
                          <div className="text-[11px] font-medium p-2 rounded-[12px] bg-slate-50 border border-slate-200 text-left text-[#4B5563]">
                            Yêu cầu: Không cần kiến thức trước
                          </div>
                        </div>

                        {/* Stats Row & Start Button */}
                        <div className="flex items-center justify-between pt-3 border-t border-[#E5E7EB] mt-3">
                          <div className="text-[13px] text-[#6B7280] space-x-1">
                            <span>⏱ <strong className="font-mono">40</strong> giờ</span>
                            <span>•</span>
                            <span className="text-[#6D4AFF] font-bold uppercase text-[11px]">Miễn phí</span>
                          </div>
                          
                          <button onClick={() => { setActiveTab('courses'); }} className="bg-[#6D4AFF] hover:bg-[#5A3EE3] text-white text-[13px] font-semibold px-4 py-2 rounded-[12px] cursor-pointer transition-all duration-150 shadow-sm active:scale-[0.98]">
                            Học Ngay
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Course Card 2 */}
                    <div className="bg-white border border-[#E5E7EB] rounded-[20px] shadow-premium hover-lift overflow-hidden flex flex-col justify-between h-full group">
                      {/* Image / Gradient Banner Area */}
                      <div className="h-28 relative flex items-center justify-center overflow-hidden shrink-0 border-b border-[#E5E7EB]">
                        <img 
                          src="/toeic_750_cover.svg" 
                          alt="TOEIC 750+ Cover" 
                          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-slate-900/10"></div>
                        
                        {/* Overlay text */}
                        <div className="relative text-center z-10 p-3">
                          <span className="text-[10px] font-bold uppercase text-white bg-[#6D4AFF] px-2 py-0.5 rounded-[999px] shadow-sm">Intermediate</span>
                        </div>
                      </div>

                      {/* Course Details Content */}
                      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                        <div className="space-y-3">
                          {/* Tags & Type badges */}
                          <div className="flex flex-wrap gap-1">
                            <span className="text-[10px] font-semibold text-[#6D4AFF] bg-[#6D4AFF]/8 border border-[#6D4AFF]/15 px-2.5 py-0.5 rounded-[999px]">FREE</span>
                            <span className="text-[10px] font-semibold text-[#4B5563] bg-slate-100 border border-slate-200 px-2.5 py-0.5 rounded-[999px]">Intermediate</span>
                          </div>

                          {/* Title & Subtitle */}
                          <div className="space-y-0.5 text-left">
                            <h4 className="font-bold text-[16px] text-[#111827] group-hover:text-[#6D4AFF] transition-colors">TOEIC 750+ - Tăng tốc</h4>
                            <p className="text-[13px] text-[#6B7280] leading-tight">Chinh phục Part 1-7 nâng cao</p>
                          </div>

                          {/* Description */}
                          <p className="text-[13px] text-[#4B5563] leading-relaxed line-clamp-2 text-left">
                            Phương pháp ôn luyện chuyên sâu và chiến thuật tối ưu thời gian làm bài thi thực tế để bứt phá lên mức điểm giỏi.
                          </p>

                          {/* Objectives List */}
                          <div className="space-y-1 pt-3 border-t border-[#E5E7EB] text-[13px] text-left text-[#6B7280]">
                            <div className="flex items-center space-x-1.5">
                              <span className="text-[#6D4AFF] font-bold">✓</span>
                              <span>Phục hồi & nâng cao toàn bộ kỹ năng</span>
                            </div>
                            <div className="flex items-center space-x-1.5">
                              <span className="text-[#6D4AFF] font-bold">✓</span>
                              <span>Chiến thuật đạt điểm số cao</span>
                            </div>
                          </div>

                          {/* Requirements */}
                          <div className="text-[11px] font-medium p-2 rounded-[12px] bg-slate-50 border border-slate-200 text-left text-[#4B5563]">
                            Yêu cầu: Có nền tảng TOEIC 500+
                          </div>
                        </div>

                        {/* Stats Row & Start Button */}
                        <div className="flex items-center justify-between pt-3 border-t border-[#E5E7EB] mt-3">
                          <div className="text-[13px] text-[#6B7280] space-x-1">
                            <span>⏱ <strong className="font-mono">50</strong> giờ</span>
                            <span>•</span>
                            <span className="text-[#6D4AFF] font-bold uppercase text-[11px]">Miễn phí</span>
                          </div>
                          
                          <button onClick={() => { setActiveTab('courses'); }} className="bg-[#6D4AFF] hover:bg-[#5A3EE3] text-white text-[13px] font-semibold px-4 py-2 rounded-[12px] cursor-pointer transition-all duration-150 shadow-sm active:scale-[0.98]">
                            Học Ngay
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Course Card 3 */}
                    <div className="bg-white border border-[#E5E7EB] rounded-[20px] shadow-premium hover-lift overflow-hidden flex flex-col justify-between h-full group">
                      {/* Image / Gradient Banner Area */}
                      <div className="h-28 relative flex items-center justify-center overflow-hidden shrink-0 border-b border-[#E5E7EB]">
                        <img 
                          src="/toeic_900_cover.svg" 
                          alt="TOEIC 900+ Cover" 
                          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-slate-900/10"></div>
                        
                        {/* Overlay text */}
                        <div className="relative text-center z-10 p-3">
                          <span className="text-[10px] font-bold uppercase text-white bg-[#6D4AFF] px-2 py-0.5 rounded-[999px] shadow-sm">Elite Master</span>
                        </div>
                      </div>

                      {/* Course Details Content */}
                      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                        <div className="space-y-3">
                          {/* Tags & Type badges */}
                          <div className="flex flex-wrap gap-1">
                            <span className="text-[10px] font-semibold text-[#6D4AFF] bg-[#6D4AFF]/8 border border-[#6D4AFF]/15 px-2.5 py-0.5 rounded-[999px]">FREE</span>
                            <span className="text-[10px] font-semibold text-[#4B5563] bg-slate-100 border border-slate-200 px-2.5 py-0.5 rounded-[999px]">Advanced</span>
                          </div>

                          {/* Title & Subtitle */}
                          <div className="space-y-0.5 text-left">
                            <h4 className="font-bold text-[16px] text-[#111827] group-hover:text-[#6D4AFF] transition-colors">TOEIC 900+ - Masterclass</h4>
                            <p className="text-[13px] text-[#6B7280] leading-tight">Chinh phục điểm thi xuất sắc</p>
                          </div>

                          {/* Description */}
                          <p className="text-[13px] text-[#4B5563] leading-relaxed line-clamp-2 text-left">
                            Khóa học cao cấp nhất tập trung vào các câu hỏi phân loại điểm 900+ cực khó, rèn luyện kỹ thuật tư duy và phản xạ nhanh.
                          </p>

                          {/* Objectives List */}
                          <div className="space-y-1 pt-3 border-t border-[#E5E7EB] text-[13px] text-left text-[#6B7280]">
                            <div className="flex items-center space-x-1.5">
                              <span className="text-[#6D4AFF] font-bold">✓</span>
                              <span>Làm chủ bẫy đề thi nâng cao</span>
                            </div>
                            <div className="flex items-center space-x-1.5">
                              <span className="text-[#6D4AFF] font-bold">✓</span>
                              <span>Đạt điểm số 900-990</span>
                            </div>
                          </div>

                          {/* Requirements */}
                          <div className="text-[11px] font-medium p-2 rounded-[12px] bg-slate-50 border border-slate-200 text-left text-[#4B5563]">
                            Yêu cầu: Có nền tảng TOEIC 750+
                          </div>
                        </div>

                        {/* Stats Row & Start Button */}
                        <div className="flex items-center justify-between pt-3 border-t border-[#E5E7EB] mt-3">
                          <div className="text-[13px] text-[#6B7280] space-x-1">
                            <span>⏱ <strong className="font-mono">60</strong> giờ</span>
                            <span>•</span>
                            <span className="text-[#6D4AFF] font-bold uppercase text-[11px]">Miễn phí</span>
                          </div>
                          
                          <button onClick={() => { setActiveTab('courses'); }} className="bg-[#6D4AFF] hover:bg-[#5A3EE3] text-white text-[13px] font-semibold px-4 py-2 rounded-[12px] cursor-pointer transition-all duration-150 shadow-sm active:scale-[0.98]">
                            Học Ngay
                          </button>
                        </div>
                      </div>
                    </div>

                  </div>
                </div>

              </div>

              {/* Right Column (Detailed Announcements) - col-span-1 */}
              <div className="space-y-6">
                
                {/* 4. NOTIFICATION DETAILS LIST */}
                <div className="space-y-4 animate-fadeIn text-left">
                  <h3 className="text-[14px] font-semibold text-[#111827] uppercase tracking-wider mb-2">Thông báo từ hệ thống</h3>
                  
                  <div className="space-y-3">
                    {/* Item 1 */}
                    <div className="p-4 rounded-[16px] bg-white border border-[#E5E7EB] border-l-4 border-l-[#6D4AFF] shadow-premium hover-lift transition-all duration-150 relative group">
                      <div className="space-y-1">
                        <h4 className="font-bold text-[14px] text-[#111827] group-hover:text-[#6D4AFF] transition-colors">Cập nhật ETS 2026 Test 3</h4>
                        <p className="text-[13px] text-[#4B5563] leading-relaxed">Đã cập nhật bài dịch và giải thích chi tiết Part 7.</p>
                        <span className="text-[11px] block text-[#9CA3AF] font-medium font-mono">1 giờ trước</span>
                      </div>
                    </div>

                    {/* Item 2 */}
                    <div className="p-4 rounded-[16px] bg-white border border-[#E5E7EB] border-l-4 border-l-[#3B82F6] shadow-premium hover-lift transition-all duration-150 relative group">
                      <div className="space-y-1">
                        <h4 className="font-bold text-[14px] text-[#111827] group-hover:text-[#3B82F6] transition-colors">Tính năng phát âm mới</h4>
                        <p className="text-[13px] text-[#4B5563] leading-relaxed">Đồng hành cùng trợ lý AI luyện phát âm trực quan.</p>
                        <span className="text-[11px] block text-[#9CA3AF] font-medium font-mono">Hôm qua</span>
                      </div>
                    </div>

                    {/* Item 3 */}
                    <div className="p-4 rounded-[16px] bg-white border border-[#E5E7EB] border-l-4 border-l-[#22C55E] shadow-premium hover-lift transition-all duration-150 relative group">
                      <div className="space-y-1">
                        <h4 className="font-bold text-[14px] text-[#111827] group-hover:text-[#22C55E] transition-colors">Sự kiện thi thử nhóm ETS</h4>
                        <p className="text-[13px] text-[#4B5563] leading-relaxed">Tham gia thi thử lúc 20:00 tối nay cùng 500+ học viên khác.</p>
                        <span className="text-[11px] block text-[#9CA3AF] font-medium font-mono">5 giờ trước</span>
                      </div>
                    </div>

                    {/* Item 4 */}
                    <div className="p-4 rounded-[16px] bg-white border border-[#E5E7EB] border-l-4 border-l-[#F59E0B] shadow-premium hover-lift transition-all duration-150 relative group">
                      <div className="space-y-1">
                        <h4 className="font-bold text-[14px] text-[#111827] group-hover:text-[#F59E0B] transition-colors">Phân tích điểm yếu Part 5</h4>
                        <p className="text-[13px] text-[#4B5563] leading-relaxed">Trợ lý AI vừa cập nhật báo cáo ngữ pháp tuần này của bạn.</p>
                        <span className="text-[11px] block text-[#9CA3AF] font-medium font-mono">2 ngày trước</span>
                      </div>
                    </div>
                  </div>
                </div>

              </div>

            </div>

          </div>
        ) : activeTab === 'courses' ? (
          <Course />
        ) : activeTab === 'manage-teacher' ? (
          <ManageTeacher />
        ) : activeTab === 'placement' ? (
          <Placement />
        ) : activeTab === 'profile' ? (
          <div className="flex-1 overflow-y-auto p-6 md:p-8 w-full h-full bg-slate-50/20 text-slate-700 font-sans">
            <UserProfileView />
          </div>
        ) : (
          <div className="flex-grow flex flex-col items-center justify-center relative">
            <div className="text-center space-y-3 z-10 max-w-md px-6">
              <div className="h-16 w-16 bg-gradient-to-tr from-purple-600/10 to-blue-500/10 border border-purple-500/20 rounded-2xl flex items-center justify-center font-bold text-2xl text-purple-400 mx-auto animate-pulse">
                ✨
              </div>
              <h2 className="text-slate-500 text-xs tracking-widest uppercase font-bold">Active Module</h2>
              <h3 className="text-3xl font-extrabold capitalize bg-gradient-to-r from-purple-400 via-indigo-200 to-blue-400 bg-clip-text text-transparent">
                {activeTab === 'social' && 'Mạng xã hội'}
                {(activeTab as string) === 'courses' && 'Khóa học'}
                {(activeTab as string) === 'placement' && 'Test đầu vào'}
                {activeTab === 'documents' && 'Tài liệu học tập'}
                {activeTab === 'translate' && 'Dịch thuật AI'}
                {activeTab === 'support' && 'Hỗ trợ'}
              </h3>
              <p className="text-slate-500 text-xs leading-relaxed">
                Khu vực nội dung của module này hiện đang được ẩn đi để tập trung tối đa vào thiết kế của thanh Sidebar bên trái.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Blurred background overlay for Auth Modals (Login/Register) */}
      {(showLogin || showRegister) && (
        <div 
          onClick={() => navigate('/')}
          className="absolute inset-0 bg-slate-950/20 backdrop-blur-[2px] z-50 flex items-center justify-center overflow-y-auto py-8 cursor-pointer"
        >
          <div onClick={(e) => e.stopPropagation()} className="cursor-default flex items-center justify-center w-full max-w-[440px]">
            {showLogin && <Login />}
            {showRegister && <Register />}
          </div>
        </div>
      )}

    </div>
  );
}
