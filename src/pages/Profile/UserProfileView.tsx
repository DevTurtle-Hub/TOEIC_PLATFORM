import React, { useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useAppStore } from '@/store/useAppStore';
import { 
  User, Mail, Globe, Award, Sparkles, Bell, 
  ArrowLeft, Camera, Save, Activity, Target, 
  BookOpen, FileText, Clock, Headphones, PenTool
} from 'lucide-react';
import { toast } from 'sonner';

export default function UserProfileView() {
  const { user } = useAuthStore();
  const { setActiveTab } = useAppStore();

  // Load or initialize Profile data matching Java Entity
  const [profile, setProfile] = useState(() => {
    const key = user ? `user_profile_${user.id}` : 'user_profile_guest';
    const saved = localStorage.getItem(key);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse profile data", e);
      }
    }
    
    return {
      fullName: user?.fullName || 'Teacher Account',
      avatarUrl: '',
      coverUrl: '',
      socialLink: 'https://github.com/toeic-app',
      targetScore: 850,
      baseLevel: 'Sơ cấp (300 - 450)',
      examDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      priorityListening: true,
      priorityReading: false,
      priorityGrammar: true,
      notifyStudyDaily: true,
      notifyNewCourses: true,
      settings: '{}'
    };
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const key = user ? `user_profile_${user.id}` : 'user_profile_guest';
    localStorage.setItem(key, JSON.stringify(profile));
    toast.success('Đã lưu cấu hình tài khoản trang cá nhân thành công!');
  };

  const handleToggle = (field: keyof typeof profile) => {
    setProfile((prev: any) => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  const handleCoverUpload = () => {
    const url = window.prompt("Nhập link ảnh bìa mới của bạn (cover image URL):", profile.coverUrl);
    if (url !== null) {
      setProfile((prev: any) => ({ ...prev, coverUrl: url }));
      toast.success("Đã cập nhật ảnh bìa!");
    }
  };

  const handleAvatarUpload = () => {
    const url = window.prompt("Nhập link ảnh đại diện mới của bạn (avatar image URL):", profile.avatarUrl);
    if (url !== null) {
      setProfile((prev: any) => ({ ...prev, avatarUrl: url }));
      toast.success("Đã cập nhật ảnh đại diện!");
    }
  };

  // Mock placement test results, active courses, and exam logs
  const placementTest = {
    score: 580,
    listening: 310,
    reading: 270,
    date: '12/07/2026',
    status: 'Đã hoàn thành',
    bandDetail: 'Intermediate (350-550)'
  };

  const activeCourses = [
    { id: 1, title: 'TOEIC Vocabulary 450+ - Nền tảng từ vựng chuyên sâu', progress: 68, lessonsLeft: 5, banner: '/toeic_350_cover.svg' },
    { id: 2, title: 'TOEIC 750+ - Tăng tốc phản xạ và chiến thuật bài thi', progress: 35, lessonsLeft: 14, banner: '/toeic_750_cover.svg' }
  ];

  const examHistory = [
    { id: 'ex-1', title: 'ETS 2026 - Practice Test 1', score: '745/990', date: '10/07/2026', duration: '120 phút', status: 'COMPLETED', statusLabel: 'Đã hoàn thành' },
    { id: 'ex-2', title: 'Mini Test - Vocabulary Part 5', score: '18/30 câu', date: 'Hôm nay', duration: '15 phút', status: 'IN_PROGRESS', statusLabel: 'Đang làm dở' }
  ];

  return (
    <div className="space-y-4 w-full animate-fadeIn text-slate-700 text-left font-sans">
      
      {/* Header */}
      <div className="flex items-center gap-2">
        <button 
          onClick={() => setActiveTab('home')}
          className="p-1.5 rounded-lg bg-slate-100 border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-200 transition cursor-pointer active:scale-95 flex items-center justify-center outline-none"
          title="Quay lại"
          type="button"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
        </button>
        <div>
          <h3 className="text-[16px] font-black text-slate-900 tracking-tight">Trang cá nhân</h3>
          <p className="text-[11px] text-slate-500 leading-tight">Xem và cấu hình thông tin hồ sơ của bạn</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-4">
        
        {/* Cover and Avatar Card - Full Width Compact */}
        <div className="bg-white border border-slate-200 rounded-[12px] overflow-hidden shadow-sm relative w-full">
          {/* Cover Photo */}
          <div className="h-28 w-full relative bg-gradient-to-r from-[#6D4AFF] via-[#8B5CF6] to-[#A78BFA] flex items-center justify-center">
            {profile.coverUrl ? (
              <img 
                src={profile.coverUrl} 
                alt="Cover" 
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:12px_12px]" />
            )}
            
            <button 
              type="button"
              onClick={handleCoverUpload}
              className="absolute bottom-2 right-2 bg-black/40 hover:bg-black/60 text-white text-[9.5px] font-bold px-2 py-1 rounded-[6px] flex items-center gap-1 border border-white/10 transition backdrop-blur-sm cursor-pointer"
            >
              <Camera className="w-3 h-3" />
              Đổi ảnh bìa
            </button>
          </div>

          {/* Avatar and Main Info */}
          <div className="px-4 pb-4 pt-10 sm:pt-4 relative flex flex-col sm:flex-row items-center sm:items-end justify-between gap-3">
            
            {/* Avatar Frame (Overlapping) */}
            <div className="absolute -top-8 left-4 sm:left-6 h-16 w-16 rounded-full border-2 border-white bg-slate-100 shadow-sm relative overflow-hidden group">
              {profile.avatarUrl ? (
                <img 
                  src={profile.avatarUrl} 
                  alt="Avatar" 
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-[#6D4AFF] flex items-center justify-center text-white font-black text-lg font-mono">
                  {profile.fullName.slice(0, 2).toUpperCase()}
                </div>
              )}
              
              <button
                type="button"
                onClick={handleAvatarUpload}
                className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity duration-150 cursor-pointer"
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>

            {/* Title / Name details */}
            <div className="text-center sm:text-left flex-1 pl-0 sm:pl-20">
              <h4 className="text-[14px] font-extrabold text-slate-900 leading-snug">{profile.fullName}</h4>
              <div className="text-[10px] text-slate-500 font-semibold mt-0.5 flex items-center justify-center sm:justify-start gap-1">
                <span>@{user?.username || 'user'}</span>
                <span className="w-1 h-1 bg-slate-300 rounded-full" />
                <span className="text-[#6D4AFF] bg-[#6D4AFF]/10 border border-[#6D4AFF]/15 px-1.5 py-0.2 rounded font-bold text-[8px] uppercase tracking-wide">
                  {user?.role === 'teacher' ? 'Giáo viên' : 'Học viên'}
                </span>
              </div>
            </div>

            {/* Save Button */}
            <div className="shrink-0">
              <button
                type="submit"
                className="bg-[#6D4AFF] hover:bg-[#5A3EE3] text-white text-[11px] font-extrabold px-3 py-1.5 rounded-[8px] cursor-pointer shadow-sm transition active:scale-95 flex items-center gap-1"
              >
                <Save className="w-3.5 h-3.5" />
                Lưu cấu hình
              </button>
            </div>

          </div>
        </div>

        {/* Info Grid - Full Width Dashboard Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start w-full">
          
          {/* Left Columns (Basic, Goals, and Learning Results) - span 2 */}
          <div className="lg:col-span-2 space-y-4">
            
            {/* Basic Information */}
            <div className="bg-white border border-slate-200 rounded-[12px] p-4 space-y-3 shadow-sm text-left">
              <h4 className="text-[11px] font-bold text-slate-700 uppercase tracking-wider pb-2 border-b border-slate-100 flex items-center gap-1.5 select-none">
                <User className="w-4 h-4 text-slate-400 shrink-0" />
                <span>Thông tin cơ bản</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Full name */}
                <div className="space-y-1">
                  <label className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Họ &amp; Tên đầy đủ *</label>
                  <input
                    type="text"
                    value={profile.fullName}
                    onChange={(e) => setProfile(prev => ({ ...prev, fullName: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-[12px] text-slate-800 focus:bg-white focus:border-[#6D4AFF] outline-none font-semibold transition"
                    required
                  />
                </div>

                {/* Email */}
                <div className="space-y-1">
                  <label className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Địa chỉ Email</label>
                  <div className="w-full bg-slate-100 border border-slate-200 rounded-lg px-2.5 py-1.5 text-[12px] text-slate-500 font-semibold flex items-center gap-1.5 select-none">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{user?.email || 'Chưa liên kết'}</span>
                  </div>
                </div>

                {/* Social network link */}
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Liên kết mạng xã hội (Tùy chọn)</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-2.5 text-slate-400">
                      <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    </span>
                    <input
                      type="url"
                      value={profile.socialLink}
                      onChange={(e) => setProfile(prev => ({ ...prev, socialLink: e.target.value }))}
                      placeholder="https://example.com/username"
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-8 pr-2.5 py-1.5 text-[12px] text-slate-800 focus:bg-white focus:border-[#6D4AFF] outline-none transition"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Target & Level Goal */}
            <div className="bg-white border border-slate-200 rounded-[12px] p-4 space-y-3 shadow-sm text-left">
              <h4 className="text-[11px] font-bold text-slate-700 uppercase tracking-wider pb-2 border-b border-slate-100 flex items-center gap-1.5 select-none">
                <Award className="w-4 h-4 text-slate-400 shrink-0" />
                <span>Mục tiêu học tập &amp; Trình độ</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Target score */}
                <div className="space-y-0.5">
                  <label className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Mục tiêu TOEIC *</label>
                  <input
                    type="number"
                    min={200}
                    max={990}
                    value={profile.targetScore}
                    onChange={(e) => setProfile(prev => ({ ...prev, targetScore: Math.min(990, Math.max(200, parseInt(e.target.value) || 0)) }))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-[12px] text-slate-800 focus:bg-white focus:border-[#6D4AFF] outline-none font-bold transition font-mono"
                    required
                  />
                </div>

                {/* Base Level */}
                <div className="space-y-0.5">
                  <label className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Trình độ gốc *</label>
                  <select
                    value={profile.baseLevel}
                    onChange={(e) => setProfile(prev => ({ ...prev, baseLevel: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-[12px] text-slate-800 focus:bg-white focus:border-[#6D4AFF] outline-none font-bold transition cursor-pointer"
                  >
                    <option value="Mất gốc (0 - 300)">Mất gốc (0 - 300)</option>
                    <option value="Sơ cấp (300 - 450)">Sơ cấp (300 - 450)</option>
                    <option value="Trung cấp (450 - 650)">Trung cấp (450 - 650)</option>
                    <option value="Khá (650 - 800)">Khá (650 - 800)</option>
                    <option value="Cao cấp (800 - 990)">Cao cấp (800 - 990)</option>
                  </select>
                </div>

                {/* Exam Date */}
                <div className="space-y-0.5">
                  <label className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Ngày thi dự kiến *</label>
                  <input
                    type="date"
                    value={profile.examDate}
                    onChange={(e) => setProfile(prev => ({ ...prev, examDate: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-[12px] text-slate-800 focus:bg-white focus:border-[#6D4AFF] outline-none font-semibold transition"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Learning Progress & Results Dashboard */}
            <div className="bg-white border border-slate-200 rounded-[12px] p-4 space-y-4 shadow-sm text-left">
              <h4 className="text-[11px] font-bold text-slate-700 uppercase tracking-wider pb-2 border-b border-slate-100 flex items-center gap-1.5 select-none">
                <Activity className="w-4 h-4 text-slate-400 shrink-0" />
                <span>Tiến trình &amp; Kết quả học tập</span>
              </h4>

              {/* 1. Placement Test Result */}
              <div className="space-y-2">
                <h5 className="text-[11px] font-bold text-slate-650 uppercase tracking-wide flex items-center gap-1.5 select-none">
                  <Target className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>Kết quả đánh giá năng lực đầu vào</span>
                </h5>
                <div className="p-3 bg-indigo-50/40 border border-indigo-100 rounded-lg grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
                  <div>
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Điểm thi test</span>
                    <span className="text-[14px] font-black text-[#6D4AFF] block mt-0.5 font-mono">{placementTest.score} <span className="text-[10px] text-slate-400 font-bold font-sans">/ 990</span></span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Điểm kỹ năng</span>
                    <span className="text-[11px] text-slate-600 block mt-0.5 font-semibold font-mono">
                      Nghe: {placementTest.listening} | Đọc: {placementTest.reading}
                    </span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Ngày thi &amp; Xếp lớp</span>
                    <span className="text-[11px] text-slate-600 block mt-0.5 font-semibold">
                      {placementTest.date} • <strong className="text-indigo-755 font-black">{placementTest.bandDetail}</strong>
                    </span>
                  </div>
                </div>
              </div>

              {/* 2. Enrolled Courses */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <h5 className="text-[11px] font-bold text-slate-650 uppercase tracking-wide flex items-center gap-1.5 select-none">
                  <BookOpen className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>Khóa học đang tham gia ({activeCourses.length})</span>
                </h5>
                <div className="space-y-2">
                  {activeCourses.map((c) => (
                    <div key={c.id} className="flex items-center gap-3 p-2 border border-slate-100 rounded-lg hover:bg-slate-50/50 transition">
                      <div className="w-10 h-7 rounded bg-indigo-100 overflow-hidden shrink-0 border border-slate-200 flex items-center justify-center">
                        <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                      </div>
                      <div className="flex-1 min-w-0 text-left">
                        <h5 className="text-[12px] font-bold text-slate-800 truncate">{c.title}</h5>
                        <p className="text-[10px] text-slate-400 leading-none mt-0.5">Còn {c.lessonsLeft} bài học chưa hoàn thành</p>
                      </div>
                      <div className="shrink-0 flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-slate-100 border border-slate-200/50 rounded-full overflow-hidden">
                          <div className="h-full bg-[#6D4AFF] rounded-full" style={{ width: `${c.progress}%` }} />
                        </div>
                        <span className="font-mono text-[10px] font-black text-slate-600 w-7 text-right">{c.progress}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3. Completed & In-Progress Exams */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <h5 className="text-[11px] font-bold text-slate-650 uppercase tracking-wide flex items-center gap-1.5 select-none">
                  <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>Nhật ký bài thi (Đã làm &amp; Đang làm)</span>
                </h5>
                <div className="space-y-2">
                  {examHistory.map((ex) => (
                    <div key={ex.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 border border-slate-100 rounded-lg hover:bg-slate-50/50 transition">
                      <div className="text-left space-y-0.5">
                        <h5 className="text-[12px] font-bold text-slate-800 leading-snug">{ex.title}</h5>
                        <div className="flex items-center gap-2 text-[10px] text-slate-400 flex-wrap leading-none">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-slate-400" />
                            {ex.duration}
                          </span>
                          <span>•</span>
                          <span>Thực hiện: {ex.date}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 justify-end shrink-0">
                        <span className="text-[10.5px] font-black text-slate-800 font-mono bg-slate-100 px-2 py-0.5 rounded border border-slate-200">{ex.score}</span>
                        <span className={`text-[8.5px] font-black px-1.5 py-0.5 rounded-[5px] border uppercase tracking-wider ${
                          ex.status === 'COMPLETED' 
                            ? 'text-emerald-700 bg-emerald-50 border-emerald-200' 
                            : 'text-amber-700 bg-amber-50 border-amber-250 animate-pulse'
                        }`}>
                          {ex.statusLabel}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>

          {/* Right Column (Skills & Notifications) - span 1 */}
          <div className="lg:col-span-1 space-y-4">
            
            {/* Priority Skills */}
            <div className="bg-white border border-slate-200 rounded-[12px] p-4 space-y-3 shadow-sm text-left">
              <h4 className="text-[11px] font-bold text-slate-700 uppercase tracking-wider pb-2 border-b border-slate-100 flex items-center gap-1.5 select-none">
                <Sparkles className="w-4 h-4 text-slate-400 shrink-0" />
                <span>Kỹ năng ưu tiên</span>
              </h4>

              <div className="space-y-2 pt-0.5">
                {/* Listening */}
                <div 
                  onClick={() => handleToggle('priorityListening')}
                  className={`flex items-center justify-between p-2.5 border rounded-lg cursor-pointer transition select-none ${
                    profile.priorityListening 
                      ? 'bg-purple-50/40 border-purple-200 text-purple-950 font-bold' 
                      : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <Headphones className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="text-[11px]">Listening</span>
                  </div>
                  <div className={`w-7 h-4 rounded-full flex items-center p-0.5 transition-colors duration-200 ${profile.priorityListening ? 'bg-[#6D4AFF] justify-end' : 'bg-slate-200 justify-start'}`}>
                    <span className="w-3 h-3 bg-white rounded-full shadow-sm" />
                  </div>
                </div>

                {/* Reading */}
                <div 
                  onClick={() => handleToggle('priorityReading')}
                  className={`flex items-center justify-between p-2.5 border rounded-lg cursor-pointer transition select-none ${
                    profile.priorityReading 
                      ? 'bg-purple-50/40 border-purple-200 text-purple-950 font-bold' 
                      : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="text-[11px]">Reading</span>
                  </div>
                  <div className={`w-7 h-4 rounded-full flex items-center p-0.5 transition-colors duration-200 ${profile.priorityReading ? 'bg-[#6D4AFF] justify-end' : 'bg-slate-200 justify-start'}`}>
                    <span className="w-3 h-3 bg-white rounded-full shadow-sm" />
                  </div>
                </div>

                {/* Grammar */}
                <div 
                  onClick={() => handleToggle('priorityGrammar')}
                  className={`flex items-center justify-between p-2.5 border rounded-lg cursor-pointer transition select-none ${
                    profile.priorityGrammar 
                      ? 'bg-purple-50/40 border-purple-200 text-purple-950 font-bold' 
                      : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <PenTool className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="text-[11px]">Grammar</span>
                  </div>
                  <div className={`w-7 h-4 rounded-full flex items-center p-0.5 transition-colors duration-200 ${profile.priorityGrammar ? 'bg-[#6D4AFF] justify-end' : 'bg-slate-200 justify-start'}`}>
                    <span className="w-3 h-3 bg-white rounded-full shadow-sm" />
                  </div>
                </div>
              </div>
            </div>

            {/* Notification Settings */}
            <div className="bg-white border border-slate-200 rounded-[12px] p-4 space-y-3 shadow-sm text-left">
              <h4 className="text-[11px] font-bold text-slate-700 uppercase tracking-wider pb-2 border-b border-slate-100 flex items-center gap-1.5 select-none">
                <Bell className="w-4 h-4 text-slate-400 shrink-0" />
                <span>Cài đặt thông báo</span>
              </h4>

              <div className="space-y-3 pt-0.5">
                {/* Notify study daily */}
                <div className="flex items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <span className="text-[11px] font-bold text-slate-800 block">Nhắc nhở học tập</span>
                    <span className="text-[9px] text-slate-400 block leading-tight">Nhắc nhở hàng ngày qua mail.</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggle('notifyStudyDaily')}
                    className={`w-7.5 h-4.5 rounded-full flex items-center p-0.5 shrink-0 transition-colors duration-200 cursor-pointer outline-none ${profile.notifyStudyDaily ? 'bg-emerald-500 justify-end' : 'bg-slate-200 justify-start'}`}
                  >
                    <span className="w-3.5 h-3.5 bg-white rounded-full shadow-sm" />
                  </button>
                </div>

                {/* Notify new courses */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <div className="space-y-0.5">
                    <span className="text-[11px] font-bold text-slate-800 block">Cập nhật khóa học</span>
                    <span className="text-[9px] text-slate-400 block leading-tight">Nhận tin khi có khóa học mới.</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggle('notifyNewCourses')}
                    className={`w-7.5 h-4.5 rounded-full flex items-center p-0.5 shrink-0 transition-colors duration-200 cursor-pointer outline-none ${profile.notifyNewCourses ? 'bg-emerald-500 justify-end' : 'bg-slate-200 justify-start'}`}
                  >
                    <span className="w-3.5 h-3.5 bg-white rounded-full shadow-sm" />
                  </button>
                </div>
              </div>
            </div>

          </div>

        </div>

      </form>

    </div>
  );
}
