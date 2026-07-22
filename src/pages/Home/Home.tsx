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
import ChatWidget from '../Chat';
import { courseService } from '@/services/course.service';
import type { CourseItem } from '../Course/types';
import { Sidebar, type Tab } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';

const TAB_LABELS: Record<Tab, string> = {
  home: 'Trang chủ',
  courses: 'Khóa học',
  placement: 'Test đầu vào',
  documents: 'Tài liệu học tập',
  social: 'Mạng xã hội',
  translate: 'Dịch thuật AI',
  support: 'Trung tâm Hỗ trợ',
  'manage-teacher': 'Hệ thống Giáo viên',
  profile: 'Trang cá nhân',
};

export default function Home() {
  const navigate = useNavigate();
  const location = useLocation();
  const { activeTab, setActiveTab, isDarkMode, hideSidebar, hideChat, teacherManagerView, setTeacherManagerView, setSelectedCourse } = useAppStore();
  const { user, isAuthenticated, clearAuth } = useAuthStore();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [coursePage, setCoursePage] = useState(1);
  const [recommendedCourses, setRecommendedCourses] = useState<CourseItem[]>([]);
  const [isCoursesLoading, setIsCoursesLoading] = useState<boolean>(false);

  useEffect(() => {
    const fetchRecommended = async () => {
      setIsCoursesLoading(true);
      try {
        const res = await courseService.getCourses({ page: 0, size: 20 });
        setRecommendedCourses(res.data || []);
      } catch (err) {
        console.warn('Failed to load recommended courses:', err);
      } finally {
        setIsCoursesLoading(false);
      }
    };
    fetchRecommended();
  }, []);

  const showLogin = location.pathname === '/login';
  const showRegister = location.pathname === '/register';

  const isTeacherTab = activeTab === 'manage-teacher';

  useEffect(() => {
    if (isTeacherTab && (!isAuthenticated || user?.role !== 'teacher')) {
      setActiveTab('home');
      toast.error('Bạn không có quyền truy cập trang quản trị này.');
    }
  }, [activeTab, isAuthenticated, user, isTeacherTab, setActiveTab]);

  const allowedTabs = (['home', 'social', 'courses', 'placement', 'documents', 'translate', 'support', 'manage-teacher', 'profile'] as Tab[]).filter(tab => {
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

  const renderMainContent = () => {
    switch (activeTab) {
      case 'home':
        return (
          <DashboardView
            user={user}
            recommendedCourses={recommendedCourses}
            isCoursesLoading={isCoursesLoading}
            coursePage={coursePage}
            setCoursePage={setCoursePage}
            setSelectedCourse={setSelectedCourse}
            setActiveTab={setActiveTab}
            isDarkMode={isDarkMode}
          />
        );
      case 'courses':
        return <Course />;
      case 'manage-teacher':
        return <ManageTeacher />;
      case 'placement':
        return <Placement />;
      case 'profile':
        return (
          <div className="flex-1 overflow-y-auto p-6 md:p-8 w-full h-full bg-slate-50/20 text-slate-700 font-sans">
            <UserProfileView />
          </div>
        );
      default:
        return (
          <div className="flex-grow flex flex-col items-center justify-center relative">
            <div className="text-center space-y-3 z-10 max-w-md px-6">
              <div className="h-16 w-16 bg-gradient-to-tr from-purple-600/10 to-blue-500/10 border border-purple-500/20 rounded-2xl flex items-center justify-center font-bold text-2xl text-purple-400 mx-auto animate-pulse">
                ✨
              </div>
              <h2 className="text-slate-500 text-xs tracking-widest uppercase font-bold">Active Module</h2>
              <h3 className="text-3xl font-extrabold capitalize bg-gradient-to-r from-purple-400 via-indigo-200 to-blue-400 bg-clip-text text-transparent">
                {TAB_LABELS[activeTab] || 'Module'}
              </h3>
              <p className="text-slate-500 text-xs leading-relaxed">
                Khu vực nội dung của module này hiện đang được ẩn đi để tập trung tối đa vào thiết kế của thanh Sidebar bên trái.
              </p>
            </div>
          </div>
        );
    }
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
        <Sidebar
          user={user}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          isDarkMode={isDarkMode}
          isSidebarCollapsed={isSidebarCollapsed}
          setIsSidebarCollapsed={setIsSidebarCollapsed}
          teacherManagerView={teacherManagerView}
          setTeacherManagerView={setTeacherManagerView}
          handleLogout={handleLogout}
          allowedTabs={allowedTabs}
        />
      )}

      {/* Main Content Area */}
      <div 
        className={`flex-1 flex flex-col relative overflow-hidden h-full transition-colors duration-300 ${
          isDarkMode ? 'bg-slate-950 text-slate-100' : 'bg-[#FAFAFB] text-[#4B5563]'
        }`}
      >
        {renderMainContent()}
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

      {/* Modular Chat Messenger Widget */}
      {!hideChat && <ChatWidget />}
    </div>
  );
}
