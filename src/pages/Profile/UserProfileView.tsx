import React, { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useAppStore } from '@/store/useAppStore';
import { 
  User, Mail, Globe, Award, Sparkles, Bell, 
  ArrowLeft, Camera, Save, Activity, Target, 
  BookOpen, FileText, Clock, Headphones, PenTool, Loader2, Edit3
} from 'lucide-react';
import { toast } from 'sonner';
import { profileService } from '@/services/profile.service';
import { authService } from '@/services/auth.service';

export default function UserProfileView() {
  const { user, setAuth, accessToken, refreshToken, isAuthenticated } = useAuthStore();
  const { setActiveTab } = useAppStore();

  const isTeacher = user?.role === 'teacher' || user?.role === 'TEACHER';
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  
  // Toggle Mode State
  const [isEditing, setIsEditing] = useState(false);
  const [originalProfile, setOriginalProfile] = useState<any>(null);

  const avatarInputRef = React.useRef<HTMLInputElement>(null);
  const coverInputRef = React.useRef<HTMLInputElement>(null);

  // Load or initialize Profile data matching Java Entity
  const [profile, setProfile] = useState<any>(() => {
    return {
      fullName: user?.fullName || 'Account Name',
      avatarUrl: user?.avatarUrl || '',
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
      settings: '{}',
      email: user?.email || '',
      phone: user?.phone || user?.phoneNumber || '',
      hobbies: '',
      bio: '',
      address: '',
      school: '',
      // Teacher fields
      degree: '',
      major: '',
      university: '',
      experienceYears: 0,
      experience: '',
      certifications: [],
      certificationsInput: '',
      certificateUrl: '',
      rating: 5.0,
      totalStudents: 0,
      verificationStatus: 'PENDING',
      gender: ''
    };
  });

  // Fetch real profile from Spring Boot Backend
  useEffect(() => {
    if (!isAuthenticated) return;
    
    const loadProfile = async () => {
      setLoading(true);
      try {
        // Refresh account details to get latest phoneNumber, teacherId, etc.
        let currentUser = user;
        try {
          const meRes = await authService.getCurrentUser();
          if (meRes.success && meRes.data) {
            currentUser = meRes.data;
            if (accessToken && refreshToken) {
              setAuth(currentUser, accessToken, refreshToken);
            }
          }
        } catch (meErr) {
          console.warn("Could not refresh account session details", meErr);
        }

        if (isTeacher) {
          if (!currentUser.teacherId) {
            console.warn("teacherId is not set on the user session object.");
            setLoading(false);
            return;
          }
          const data = await profileService.getTeacherProfile(currentUser.teacherId);
          const newProfile = {
            fullName: data.fullName || data.name || currentUser.fullName || '',
            email: data.email || currentUser.email || '',
            phone: data.phoneNumber || currentUser.phone || currentUser.phoneNumber || '',
            avatarUrl: data.avatar || currentUser.avatarUrl || '',
            degree: data.degree || '',
            major: data.major || '',
            university: data.university || '',
            experienceYears: data.experienceYears || 0,
            experience: data.experience || '',
            certifications: data.certifications || [],
            certificationsInput: (data.certifications || []).join(', '),
            bio: data.bio || '',
            certificateUrl: data.certificateUrl || '',
            rating: data.rating || 5.0,
            totalStudents: data.totalStudents || 0,
            verificationStatus: data.verificationStatus || 'PENDING',
            gender: data.gender || '',
            address: data.address || '',
            coverUrl: data.coverUrl || data.cover || ''
          };
          setProfile(prev => ({ ...prev, ...newProfile }));
          setOriginalProfile({ ...profile, ...newProfile });
          setAuth({
            ...currentUser,
            fullName: newProfile.fullName,
            avatarUrl: newProfile.avatarUrl
          }, accessToken || '', refreshToken || '');
        } else {
          const data = await profileService.getUserProfile(currentUser.id);
          const newProfile = {
            ...data,
            fullName: data.fullName || currentUser.fullName || '',
            email: data.email || currentUser.email || '',
            phone: data.phone || currentUser.phone || currentUser.phoneNumber || '',
            avatarUrl: data.avatarUrl || currentUser.avatarUrl || ''
          };
          setProfile(prev => ({ ...prev, ...newProfile }));
          setOriginalProfile({ ...profile, ...newProfile });
          setAuth({
            ...currentUser,
            fullName: newProfile.fullName,
            avatarUrl: newProfile.avatarUrl
          }, accessToken || '', refreshToken || '');
        }
      } catch (err: any) {
        console.error("Could not load backend profile details:", err);
        toast.error("Không thể tải thông tin hồ sơ từ máy chủ: " + (err.message || "Lỗi kết nối"));
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [user?.id, user?.userId, user?.teacherId, isTeacher]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const activeUserId = user?.id || user?.userId;
    if (!activeUserId) {
      toast.error('Bạn cần đăng nhập để lưu hồ sơ!');
      return;
    }

    setSaving(true);
    try {
      if (isTeacher) {
        const certList = profile.certificationsInput 
          ? profile.certificationsInput.split(',').map((s: string) => s.trim()).filter(Boolean)
          : (profile.certifications || []);
          
        const payload = {
          fullName: profile.fullName,
          avatar: profile.avatarUrl || null,
          degree: profile.degree || null,
          major: profile.major || null,
          university: profile.university || null,
          experienceYears: parseInt(profile.experienceYears as any) || 0,
          experience: profile.experience || null,
          certifications: certList,
          bio: profile.bio || null,
          certificateUrl: profile.certificateUrl || null,
          gender: profile.gender || null,
          address: profile.address || null,
          email: profile.email || null,
          phoneNumber: profile.phone || null,
          coverUrl: profile.coverUrl || null
        };
        
        if (!user?.teacherId) {
          toast.error('Mã giáo viên của bạn không tồn tại!');
          setSaving(false);
          return;
        }
        const data = await profileService.updateTeacherProfile(user.teacherId, payload);
        const finalProfile = {
          ...profile,
          degree: data.degree || '',
          major: data.major || '',
          university: data.university || '',
          experienceYears: data.experienceYears || 0,
          experience: data.experience || '',
          certifications: data.certifications || [],
          certificationsInput: (data.certifications || []).join(', '),
          bio: data.bio || '',
          certificateUrl: data.certificateUrl || '',
          rating: data.rating || 5.0,
          totalStudents: data.totalStudents || 0,
          verificationStatus: data.verificationStatus || 'PENDING',
          gender: data.gender || '',
          address: data.address || '',
          email: data.email || profile.email || '',
          phone: data.phoneNumber || profile.phone || ''
        };
        
        setProfile(finalProfile);
        setOriginalProfile(finalProfile);
        
        const key = `user_profile_${user.id}`;
        localStorage.setItem(key, JSON.stringify(finalProfile));
        
        toast.success('Cập nhật thông tin hồ sơ Giảng viên thành công!');
        setIsEditing(false);
      } else {
        const payload = {
          fullName: profile.fullName,
          email: profile.email,
          phone: profile.phone,
          hobbies: profile.hobbies || '',
          bio: profile.bio || '',
          address: profile.address || '',
          school: profile.school || '',
          avatarUrl: profile.avatarUrl || '',
          coverUrl: profile.coverUrl || '',
          socialLink: profile.socialLink || '',
          targetScore: parseInt(profile.targetScore as any) || 850,
          baseLevel: profile.baseLevel || 'Sơ cấp (300 - 450)',
          examDate: profile.examDate || '',
          priorityListening: !!profile.priorityListening,
          priorityReading: !!profile.priorityReading,
          priorityGrammar: !!profile.priorityGrammar,
          notifyStudyDaily: !!profile.notifyStudyDaily,
          notifyNewCourses: !!profile.notifyNewCourses,
          settings: profile.settings || '{}'
        };
        
        const data = await profileService.updateUserProfile(activeUserId, payload);
        const finalProfile = {
          ...profile,
          ...data
        };
        
        setProfile(finalProfile);
        setOriginalProfile(finalProfile);
        
        const key = `user_profile_${activeUserId}`;
        localStorage.setItem(key, JSON.stringify(finalProfile));
        
        toast.success('Cập nhật thông tin hồ sơ Học viên thành công!');
        setIsEditing(false);
      }
    } catch (err: any) {
      toast.error('Lỗi khi lưu cấu hình: ' + (err.message || 'Không thể kết nối máy chủ.'));
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (originalProfile) {
      setProfile(originalProfile);
    }
    setIsEditing(false);
  };

  const handleToggle = (field: keyof typeof profile) => {
    if (!isEditing) return; // Toggle changes allowed only in Edit Mode
    setProfile((prev: any) => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  const handleAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    try {
      const uploadToastId = toast.loading("Đang tải ảnh đại diện lên máy chủ...");
      const res = await authService.uploadImage(file);
      toast.dismiss(uploadToastId);
      
      if (res.success && res.data) {
        const url = typeof res.data === 'string' ? res.data : res.data.secureUrl || res.data.url || res.data.fileUrl;
        if (url) {
          setProfile((prev: any) => ({ ...prev, avatarUrl: url }));
          toast.success("Tải ảnh đại diện thành công!");
        } else {
          throw new Error("Không nhận được URL ảnh từ máy chủ");
        }
      } else {
        throw new Error(res.message || "Tải ảnh lên thất bại");
      }
    } catch (err: any) {
      toast.error("Lỗi tải ảnh đại diện: " + (err.message || err));
    } finally {
      setLoading(false);
    }
  };

  const handleCoverFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    try {
      const uploadToastId = toast.loading("Đang tải ảnh bìa lên máy chủ...");
      const res = await authService.uploadImage(file);
      toast.dismiss(uploadToastId);
      
      if (res.success && res.data) {
        const url = typeof res.data === 'string' ? res.data : res.data.secureUrl || res.data.url || res.data.fileUrl;
        if (url) {
          setProfile((prev: any) => ({ ...prev, coverUrl: url }));
          toast.success("Tải ảnh bìa thành công!");
        } else {
          throw new Error("Không nhận được URL ảnh từ máy chủ");
        }
      } else {
        throw new Error(res.message || "Tải ảnh lên thất bại");
      }
    } catch (err: any) {
      toast.error("Lỗi tải ảnh bìa: " + (err.message || err));
    } finally {
      setLoading(false);
    }
  };

  // Safe Empty Field Renderer
  const renderFieldVal = (val: any) => {
    if (val === null || val === undefined || String(val).trim() === '') {
      return <span className="text-slate-400 italic font-medium">Chờ cập nhật</span>;
    }
    return val;
  };

  // Mock placement test results, active courses, and exam logs for Students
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

      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[350px] bg-white border border-slate-200 rounded-[12px] gap-3">
          <Loader2 className="w-7 h-7 text-[#6D4AFF] animate-spin" />
          <p className="text-[12px] text-slate-500 font-semibold">Đang tải hồ sơ từ máy chủ...</p>
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-4">
          
          {/* Cover and Avatar Card - Full Width Compact */}
          <div className="bg-white border border-slate-200 rounded-[12px] overflow-hidden shadow-sm relative w-full">
            {/* Cover Photo */}
            <div className={`h-32 w-full relative transition flex items-center justify-center ${
              !profile.coverUrl ? 'bg-slate-200/80 backdrop-blur-sm border-b border-slate-200' : ''
            }`}>
              {profile.coverUrl ? (
                <img 
                  src={profile.coverUrl} 
                  alt="Cover" 
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="absolute inset-0 bg-slate-100/90 flex flex-col items-center justify-center select-none text-slate-400 gap-1.5 backdrop-blur-[1.5px]">
                  <FileText className="w-5 h-5 opacity-40 shrink-0" />
                  <span className="text-[11px] font-bold uppercase tracking-wider italic">Chờ cập nhật ảnh bìa</span>
                </div>
              )}
              
              {isEditing && (
                <>
                  <input 
                    type="file" 
                    ref={coverInputRef} 
                    onChange={handleCoverFileChange} 
                    accept="image/*" 
                    className="hidden" 
                  />
                  <button 
                    type="button"
                    onClick={() => coverInputRef.current?.click()}
                    className="absolute bottom-2.5 right-2.5 bg-black/60 hover:bg-black/85 text-white text-[10px] font-extrabold px-3 py-1.5 rounded-[6px] flex items-center gap-1.5 border border-white/20 transition backdrop-blur-sm cursor-pointer shadow-md select-none active:scale-95 outline-none"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    Đổi ảnh bìa (Từ máy tính)
                  </button>
                </>
              )}
            </div>

            {/* Avatar and Main Info */}
            <div className="px-4 pb-4 pt-10 sm:pt-4 relative flex flex-col sm:flex-row items-center sm:items-end justify-between gap-3">
              
              {/* Avatar Frame (Overlapping) */}
              <div 
                onClick={() => isEditing && avatarInputRef.current?.click()}
                className={`absolute -top-10 left-4 sm:left-6 h-20 w-20 rounded-full border-4 border-white bg-slate-100 shadow-md relative overflow-hidden group ${
                  isEditing ? 'cursor-pointer hover:border-[#6D4AFF] transition active:scale-[0.98]' : 'select-none'
                }`}
              >
                {profile.avatarUrl ? (
                  <img 
                    src={profile.avatarUrl} 
                    alt="Avatar" 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-[#6D4AFF] flex items-center justify-center text-white font-black text-xl font-mono">
                    {profile.fullName.slice(0, 2).toUpperCase()}
                  </div>
                )}
                
                {isEditing && (
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white transition-opacity duration-150">
                    <Camera className="w-5 h-5 stroke-[2.5]" />
                    <span className="text-[7.5px] font-bold uppercase mt-0.5 tracking-wider">Đổi ảnh</span>
                  </div>
                )}
                
                <input 
                  type="file" 
                  ref={avatarInputRef} 
                  onChange={handleAvatarFileChange} 
                  accept="image/*" 
                  className="hidden" 
                />
              </div>

              {/* Title / Name details */}
              <div className="text-center sm:text-left flex-1 pl-0 sm:pl-20">
                <h4 className="text-[14px] font-extrabold text-slate-900 leading-snug">{profile.fullName}</h4>
                <div className="text-[10px] text-slate-500 font-semibold mt-0.5 flex items-center justify-center sm:justify-start gap-1">
                  <span>@{user?.username || 'user'}</span>
                  <span className="w-1 h-1 bg-slate-300 rounded-full" />
                  <span className="text-[#6D4AFF] bg-[#6D4AFF]/10 border border-[#6D4AFF]/15 px-1.5 py-0.2 rounded font-bold text-[8px] uppercase tracking-wide">
                    {isTeacher ? 'Giáo viên' : 'Học viên'}
                  </span>
                </div>
              </div>

              {/* Header Actions - Read Mode Edit / Edit Mode Save-Cancel Toggle */}
              <div className="shrink-0">
                {!isEditing ? (
                  <button
                    type="button"
                    onClick={() => {
                      setOriginalProfile({ ...profile });
                      setIsEditing(true);
                    }}
                    className="bg-[#6D4AFF] hover:bg-[#5A3EE3] text-white text-[11.5px] font-extrabold px-3.5 py-1.5 rounded-[8px] cursor-pointer shadow-sm transition active:scale-95 flex items-center gap-1.5"
                  >
                    <Edit3 className="w-3.5 h-3.5 stroke-[2.5]" />
                    Chỉnh sửa hồ sơ
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleCancel}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-600 text-[11.5px] font-extrabold px-3.5 py-1.5 border border-slate-200 rounded-[8px] cursor-pointer transition active:scale-95"
                    >
                      Hủy
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="bg-[#6D4AFF] hover:bg-[#5A3EE3] disabled:bg-purple-300 text-white text-[11.5px] font-extrabold px-3.5 py-1.5 rounded-[8px] cursor-pointer shadow-sm transition active:scale-95 flex items-center gap-1.5"
                    >
                      {saving ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          Đang lưu...
                        </>
                      ) : (
                        <>
                          <Save className="w-3.5 h-3.5" />
                          Lưu cấu hình
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>

            </div>
          </div>

          {/* Info Grid - Full Width Dashboard Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start w-full">
            
            {/* Left Columns (Basic, Goals, and Learning Results or Teacher Academics) - span 2 */}
            <div className="lg:col-span-2 space-y-4">
              
              {isTeacher ? (
                <>
                  {/* Teacher Profile / Contact Info */}
                  <div className="bg-white border border-slate-200 rounded-[12px] p-4 space-y-3 shadow-sm text-left">
                    <h4 className="text-[11px] font-bold text-slate-700 uppercase tracking-wider pb-2 border-b border-slate-100 flex items-center gap-1.5 select-none">
                      <User className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>Thông tin liên hệ Giảng viên</span>
                    </h4>

                    {isEditing ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {/* Full name */}
                        <div className="space-y-1">
                          <label className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Họ &amp; Tên giảng viên *</label>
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
                          <label className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Địa chỉ Email *</label>
                          <input
                            type="email"
                            value={profile.email}
                            onChange={(e) => setProfile(prev => ({ ...prev, email: e.target.value }))}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-[12px] text-slate-800 focus:bg-white focus:border-[#6D4AFF] outline-none font-semibold transition"
                            required
                          />
                        </div>

                        {/* Phone */}
                        <div className="space-y-1">
                          <label className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Số điện thoại *</label>
                          <input
                            type="text"
                            value={profile.phone}
                            onChange={(e) => setProfile(prev => ({ ...prev, phone: e.target.value }))}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-[12px] text-slate-800 focus:bg-white focus:border-[#6D4AFF] outline-none font-semibold transition"
                            required
                          />
                        </div>

                        {/* Gender */}
                        <div className="space-y-1">
                          <label className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Giới tính *</label>
                          <select
                            value={profile.gender || ''}
                            onChange={(e) => setProfile(prev => ({ ...prev, gender: e.target.value }))}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-[12px] text-slate-800 focus:bg-white focus:border-[#6D4AFF] outline-none font-bold transition cursor-pointer"
                            required
                          >
                            <option value="">-- Chọn giới tính --</option>
                            <option value="MALE">Nam</option>
                            <option value="FEMALE">Nữ</option>
                            <option value="OTHER">Khác</option>
                          </select>
                        </div>

                        {/* Address */}
                        <div className="space-y-1 sm:col-span-2">
                          <label className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Địa chỉ hiện tại (Tùy chọn)</label>
                          <input
                            type="text"
                            value={profile.address}
                            onChange={(e) => setProfile(prev => ({ ...prev, address: e.target.value }))}
                            placeholder="Ví dụ: Quận 1, TP. HCM"
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-[12px] text-slate-800 focus:bg-white focus:border-[#6D4AFF] outline-none transition"
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <span className="text-[10px] text-slate-450 font-bold uppercase tracking-wider block">Họ &amp; Tên giảng viên</span>
                          <span className="text-[13px] text-slate-855 font-bold block mt-1">{renderFieldVal(profile.fullName)}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-450 font-bold uppercase tracking-wider block">Địa chỉ Email</span>
                          <span className="text-[13px] text-slate-800 font-semibold block mt-1">{renderFieldVal(profile.email)}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-450 font-bold uppercase tracking-wider block">Số điện thoại</span>
                          <span className="text-[13px] text-slate-800 font-semibold block mt-1">{renderFieldVal(profile.phone)}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-450 font-bold uppercase tracking-wider block">Giới tính</span>
                          <span className="text-[13px] text-slate-800 font-semibold block mt-1">
                            {profile.gender === 'MALE' ? 'Nam' : profile.gender === 'FEMALE' ? 'Nữ' : profile.gender === 'OTHER' ? 'Khác' : renderFieldVal(profile.gender)}
                          </span>
                        </div>
                        <div className="sm:col-span-2">
                          <span className="text-[10px] text-slate-455 font-bold uppercase tracking-wider block">Địa chỉ hiện tại</span>
                          <span className="text-[13px] text-slate-800 font-semibold block mt-1">{renderFieldVal(profile.address)}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Academic Credentials Card */}
                  <div className="bg-white border border-slate-200 rounded-[12px] p-4 space-y-3 shadow-sm text-left">
                    <h4 className="text-[11px] font-bold text-slate-700 uppercase tracking-wider pb-2 border-b border-slate-100 flex items-center gap-1.5 select-none">
                      <Award className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>Trình độ học vấn &amp; Kinh nghiệm</span>
                    </h4>

                    {isEditing ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {/* Degree */}
                        <div className="space-y-1">
                          <label className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Học vị (Degree) *</label>
                          <input
                            type="text"
                            value={profile.degree}
                            onChange={(e) => setProfile(prev => ({ ...prev, degree: e.target.value }))}
                            placeholder="Ví dụ: Thạc sĩ Ngôn ngữ Anh"
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-[12px] text-slate-800 focus:bg-white focus:border-[#6D4AFF] outline-none font-semibold transition"
                            required
                          />
                        </div>

                        {/* Major */}
                        <div className="space-y-1">
                          <label className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Chuyên ngành (Major) *</label>
                          <input
                            type="text"
                            value={profile.major}
                            onChange={(e) => setProfile(prev => ({ ...prev, major: e.target.value }))}
                            placeholder="Ví dụ: Phương pháp giảng dạy tiếng Anh"
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-[12px] text-slate-800 focus:bg-white focus:border-[#6D4AFF] outline-none font-semibold transition"
                            required
                          />
                        </div>

                        {/* University */}
                        <div className="space-y-1">
                          <label className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Trường đại học công tác *</label>
                          <input
                            type="text"
                            value={profile.university}
                            onChange={(e) => setProfile(prev => ({ ...prev, university: e.target.value }))}
                            placeholder="Ví dụ: Đại học Sư phạm Ngoại ngữ"
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-[12px] text-slate-800 focus:bg-white focus:border-[#6D4AFF] outline-none font-semibold transition"
                            required
                          />
                        </div>

                        {/* Experience Years */}
                        <div className="space-y-1">
                          <label className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Số năm kinh nghiệm *</label>
                          <input
                            type="number"
                            min={0}
                            value={profile.experienceYears}
                            onChange={(e) => setProfile(prev => ({ ...prev, experienceYears: parseInt(e.target.value) || 0 }))}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-[12px] text-slate-800 focus:bg-white focus:border-[#6D4AFF] outline-none font-semibold transition"
                            required
                          />
                        </div>

                        {/* Experience Summary */}
                        <div className="space-y-1 sm:col-span-2">
                          <label className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Tóm tắt kinh nghiệm giảng dạy *</label>
                          <input
                            type="text"
                            value={profile.experience}
                            onChange={(e) => setProfile(prev => ({ ...prev, experience: e.target.value }))}
                            placeholder="Ví dụ: 5+ năm giảng dạy tại các trung tâm IELTS/TOEIC lớn..."
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-[12px] text-slate-800 focus:bg-white focus:border-[#6D4AFF] outline-none font-semibold transition"
                            required
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <span className="text-[10px] text-slate-450 font-bold uppercase tracking-wider block">Học vị (Degree)</span>
                          <span className="text-[13px] text-slate-855 font-bold block mt-1">{renderFieldVal(profile.degree)}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-450 font-bold uppercase tracking-wider block">Chuyên ngành (Major)</span>
                          <span className="text-[13px] text-slate-800 font-semibold block mt-1">{renderFieldVal(profile.major)}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-450 font-bold uppercase tracking-wider block">Trường đại học công tác</span>
                          <span className="text-[13px] text-slate-800 font-semibold block mt-1">{renderFieldVal(profile.university)}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-450 font-bold uppercase tracking-wider block">Số năm kinh nghiệm</span>
                          <span className="text-[13px] text-slate-800 font-bold block mt-1 font-mono">{profile.experienceYears} năm</span>
                        </div>
                        <div className="sm:col-span-2">
                          <span className="text-[10px] text-slate-450 font-bold uppercase tracking-wider block">Tóm tắt kinh nghiệm giảng dạy</span>
                          <span className="text-[13px] text-slate-700 block mt-1 leading-relaxed">{renderFieldVal(profile.experience)}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Certifications and Bio Card */}
                  <div className="bg-white border border-slate-200 rounded-[12px] p-4 space-y-3 shadow-sm text-left">
                    <h4 className="text-[11px] font-bold text-slate-700 uppercase tracking-wider pb-2 border-b border-slate-100 flex items-center gap-1.5 select-none">
                      <Sparkles className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>Chứng chỉ &amp; Tiểu sử Giảng viên</span>
                    </h4>

                    {isEditing ? (
                      <div className="space-y-3">
                        {/* Certifications - Comma Separated */}
                        <div className="space-y-1">
                          <label className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Chứng chỉ chuyên môn (Cách nhau bằng dấu phẩy) *</label>
                          <input
                            type="text"
                            value={profile.certificationsInput !== undefined ? profile.certificationsInput : (profile.certifications || []).join(', ')}
                            onChange={(e) => setProfile(prev => ({ ...prev, certificationsInput: e.target.value }))}
                            placeholder="Ví dụ: TOEIC 990, TESOL Certified, IELTS 8.5"
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-[12px] text-slate-800 focus:bg-white focus:border-[#6D4AFF] outline-none font-semibold transition"
                            required
                          />
                        </div>

                        {/* Certificate URL */}
                        <div className="space-y-1">
                          <label className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Đường dẫn ảnh/file chứng chỉ (Certificate URL) *</label>
                          <input
                            type="text"
                            value={profile.certificateUrl}
                            onChange={(e) => setProfile(prev => ({ ...prev, certificateUrl: e.target.value }))}
                            placeholder="https://example.com/certs/my-toeic-certificate.pdf"
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-[12px] text-slate-800 focus:bg-white focus:border-[#6D4AFF] outline-none font-semibold transition"
                            required
                          />
                        </div>

                        {/* Biography */}
                        <div className="space-y-1">
                          <label className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Tiểu sử cá nhân giảng viên *</label>
                          <textarea
                            value={profile.bio}
                            onChange={(e) => setProfile(prev => ({ ...prev, bio: e.target.value }))}
                            placeholder="Mô tả chi tiết kỹ năng, thế mạnh giảng dạy và lời nhắn gửi đến học viên..."
                            rows={4}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-[12px] text-slate-800 focus:bg-white focus:border-[#6D4AFF] outline-none transition resize-none font-medium"
                            required
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div>
                          <span className="text-[10px] text-slate-450 font-bold uppercase tracking-wider block">Chứng chỉ chuyên môn</span>
                          <div className="flex flex-wrap gap-1.5 mt-1.5">
                            {(profile.certifications && profile.certifications.length > 0) ? (
                              profile.certifications.map((cert: string, idx: number) => (
                                <span key={idx} className="text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-200 bg-emerald-50 text-emerald-600 shadow-sm">
                                  ★ {cert}
                                </span>
                              ))
                            ) : (
                              <span className="text-[13px] text-slate-400 italic font-medium">Chờ cập nhật</span>
                            )}
                          </div>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-450 font-bold uppercase tracking-wider block">Đường dẫn ảnh/file chứng chỉ (Certificate URL)</span>
                          {profile.certificateUrl ? (
                            <a href={profile.certificateUrl} target="_blank" rel="noopener noreferrer" className="text-[13px] text-[#6D4AFF] font-semibold hover:underline block mt-1 truncate">
                              {profile.certificateUrl}
                            </a>
                          ) : (
                            <span className="text-[13px] text-slate-400 italic font-medium block mt-1">Chờ cập nhật</span>
                          )}
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-450 font-bold uppercase tracking-wider block">Tiểu sử cá nhân giảng viên</span>
                          <span className="text-[13px] text-slate-700 block mt-1 leading-relaxed whitespace-pre-line">{renderFieldVal(profile.bio)}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <>
                  {/* Student Profile / Contact Info */}
                  <div className="bg-white border border-slate-200 rounded-[12px] p-4 space-y-3 shadow-sm text-left">
                    <h4 className="text-[11px] font-bold text-slate-700 uppercase tracking-wider pb-2 border-b border-slate-100 flex items-center gap-1.5 select-none">
                      <User className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>Thông tin cá nhân &amp; Liên hệ</span>
                    </h4>

                    {isEditing ? (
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
                          <label className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Địa chỉ Email *</label>
                          <input
                            type="email"
                            value={profile.email}
                            onChange={(e) => setProfile(prev => ({ ...prev, email: e.target.value }))}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-[12px] text-slate-800 focus:bg-white focus:border-[#6D4AFF] outline-none font-semibold transition"
                            required
                          />
                        </div>

                        {/* Phone */}
                        <div className="space-y-1">
                          <label className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Số điện thoại *</label>
                          <input
                            type="text"
                            value={profile.phone}
                            onChange={(e) => setProfile(prev => ({ ...prev, phone: e.target.value }))}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-[12px] text-slate-800 focus:bg-white focus:border-[#6D4AFF] outline-none font-semibold transition"
                            required
                          />
                        </div>

                        {/* School */}
                        <div className="space-y-1">
                          <label className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Trường đang học (Tùy chọn)</label>
                          <input
                            type="text"
                            value={profile.school}
                            onChange={(e) => setProfile(prev => ({ ...prev, school: e.target.value }))}
                            placeholder="Ví dụ: Đại học Bách Khoa"
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-[12px] text-slate-800 focus:bg-white focus:border-[#6D4AFF] outline-none transition"
                          />
                        </div>

                        {/* Address */}
                        <div className="space-y-1">
                          <label className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Địa chỉ hiện tại (Tùy chọn)</label>
                          <input
                            type="text"
                            value={profile.address}
                            onChange={(e) => setProfile(prev => ({ ...prev, address: e.target.value }))}
                            placeholder="Ví dụ: Quận 1, TP. HCM"
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-[12px] text-slate-800 focus:bg-white focus:border-[#6D4AFF] outline-none transition"
                          />
                        </div>

                        {/* Hobbies */}
                        <div className="space-y-1">
                          <label className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Sở thích (Tùy chọn)</label>
                          <input
                            type="text"
                            value={profile.hobbies}
                            onChange={(e) => setProfile(prev => ({ ...prev, hobbies: e.target.value }))}
                            placeholder="Ví dụ: Đọc sách, Nghe nhạc"
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-[12px] text-slate-800 focus:bg-white focus:border-[#6D4AFF] outline-none transition"
                          />
                        </div>

                        {/* Bio */}
                        <div className="space-y-1 sm:col-span-2">
                          <label className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Tiểu sử bản thân (Tùy chọn)</label>
                          <textarea
                            value={profile.bio}
                            onChange={(e) => setProfile(prev => ({ ...prev, bio: e.target.value }))}
                            placeholder="Giới thiệu bản thân và mục tiêu học tiếng Anh của bạn..."
                            rows={3}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-[12px] text-slate-800 focus:bg-white focus:border-[#6D4AFF] outline-none transition resize-none"
                          />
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
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Full name */}
                        <div>
                          <span className="text-[10px] text-slate-455 font-bold uppercase tracking-wider block">Họ &amp; Tên đầy đủ</span>
                          <span className="text-[13px] text-slate-800 font-bold block mt-1">{renderFieldVal(profile.fullName)}</span>
                        </div>

                        {/* Email */}
                        <div>
                          <span className="text-[10px] text-slate-455 font-bold uppercase tracking-wider block">Địa chỉ Email</span>
                          <span className="text-[13px] text-slate-800 font-semibold block mt-1">{renderFieldVal(profile.email)}</span>
                        </div>

                        {/* Phone */}
                        <div>
                          <span className="text-[10px] text-slate-455 font-bold uppercase tracking-wider block">Số điện thoại</span>
                          <span className="text-[13px] text-slate-800 font-semibold block mt-1">{renderFieldVal(profile.phone)}</span>
                        </div>

                        {/* School */}
                        <div>
                          <span className="text-[10px] text-slate-455 font-bold uppercase tracking-wider block">Trường đang học</span>
                          <span className="text-[13px] text-slate-800 font-semibold block mt-1">{renderFieldVal(profile.school)}</span>
                        </div>

                        {/* Address */}
                        <div>
                          <span className="text-[10px] text-slate-455 font-bold uppercase tracking-wider block">Địa chỉ hiện tại</span>
                          <span className="text-[13px] text-slate-800 font-semibold block mt-1">{renderFieldVal(profile.address)}</span>
                        </div>

                        {/* Hobbies */}
                        <div>
                          <span className="text-[10px] text-slate-455 font-bold uppercase tracking-wider block">Sở thích</span>
                          <span className="text-[13px] text-slate-800 font-semibold block mt-1">{renderFieldVal(profile.hobbies)}</span>
                        </div>

                        {/* Bio */}
                        <div className="sm:col-span-2">
                          <span className="text-[10px] text-slate-455 font-bold uppercase tracking-wider block">Tiểu sử bản thân</span>
                          <span className="text-[13px] text-slate-700 block mt-1 leading-relaxed whitespace-pre-line">{renderFieldVal(profile.bio)}</span>
                        </div>

                        {/* Social Link */}
                        <div className="sm:col-span-2">
                          <span className="text-[10px] text-slate-455 font-bold uppercase tracking-wider block">Liên kết mạng xã hội</span>
                          {profile.socialLink ? (
                            <a href={profile.socialLink} target="_blank" rel="noopener noreferrer" className="text-[13px] text-[#6D4AFF] font-semibold hover:underline block mt-1 truncate">
                              {profile.socialLink}
                            </a>
                          ) : (
                            <span className="text-[13px] text-slate-400 italic font-medium block mt-1">Chờ cập nhật</span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Target & Level Goal */}
                  <div className="bg-white border border-slate-200 rounded-[12px] p-4 space-y-3 shadow-sm text-left">
                    <h4 className="text-[11px] font-bold text-slate-700 uppercase tracking-wider pb-2 border-b border-slate-100 flex items-center gap-1.5 select-none">
                      <Award className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>Mục tiêu học tập &amp; Trình độ</span>
                    </h4>

                    {isEditing ? (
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
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <span className="text-[10px] text-slate-455 font-bold uppercase tracking-wider block">Mục tiêu TOEIC</span>
                          <span className="text-[14px] text-[#6D4AFF] font-black block mt-1 font-mono">{profile.targetScore} điểm</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-455 font-bold uppercase tracking-wider block">Trình độ gốc</span>
                          <span className="text-[13px] text-slate-800 font-bold block mt-1">{profile.baseLevel}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-455 font-bold uppercase tracking-wider block">Ngày thi dự kiến</span>
                          <span className="text-[13px] text-slate-800 font-semibold block mt-1">{renderFieldVal(profile.examDate)}</span>
                        </div>
                      </div>
                    )}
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
                                  <Clock className="w-3.5 h-3.5 text-slate-400" />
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
                                  : 'text-amber-700 bg-amber-50 border-amber-200 animate-pulse'
                              }`}>
                                {ex.statusLabel}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Right Column (Skills/Notifications or Teacher Stats) - span 1 */}
            <div className="lg:col-span-1 space-y-4">
              
              {isTeacher ? (
                <>
                  {/* Account Status / Verification for Teachers */}
                  <div className="bg-white border border-slate-200 rounded-[12px] p-4 space-y-3 shadow-sm text-left">
                    <h4 className="text-[11px] font-bold text-slate-700 uppercase tracking-wider pb-2 border-b border-slate-100 flex items-center gap-1.5 select-none">
                      <Activity className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>Trạng thái chuyên môn</span>
                    </h4>

                    <div className="space-y-3">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-400 font-semibold">Đánh giá trung bình:</span>
                        <span className="font-extrabold text-amber-500 font-mono flex items-center gap-1">★ {profile.rating || 5.0}</span>
                      </div>
                      <div className="flex justify-between items-center text-xs pt-2 border-t border-slate-100">
                        <span className="text-slate-400 font-semibold">Số học viên đã dạy:</span>
                        <span className="font-extrabold text-slate-800 font-mono">{profile.totalStudents || 0} học viên</span>
                      </div>
                      <div className="flex justify-between items-center text-xs pt-2 border-t border-slate-100">
                        <span className="text-slate-400 font-semibold">Trạng thái phê duyệt:</span>
                        <span className={`font-black px-2 py-0.5 rounded text-[10px] uppercase border ${
                          profile.verificationStatus === 'APPROVED' 
                            ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                            : profile.verificationStatus === 'REJECTED'
                            ? 'text-rose-700 bg-rose-50 border-rose-200'
                            : 'text-amber-700 bg-amber-50 border-amber-200 animate-pulse'
                        }`}>
                          {profile.verificationStatus === 'APPROVED' ? 'Đã duyệt' : profile.verificationStatus === 'REJECTED' ? 'Từ chối' : 'Chờ duyệt'}
                        </span>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {/* Priority Skills for Students */}
                  <div className="bg-white border border-slate-200 rounded-[12px] p-4 space-y-3 shadow-sm text-left">
                    <h4 className="text-[11px] font-bold text-slate-700 uppercase tracking-wider pb-2 border-b border-slate-100 flex items-center gap-1.5 select-none">
                      <Sparkles className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>Kỹ năng ưu tiên</span>
                    </h4>

                    <div className="space-y-2 pt-0.5">
                      {/* Listening */}
                      <div 
                        onClick={() => handleToggle('priorityListening')}
                        className={`flex items-center justify-between p-2.5 border rounded-lg transition select-none ${
                          isEditing ? 'cursor-pointer' : 'cursor-default'
                        } ${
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
                        className={`flex items-center justify-between p-2.5 border rounded-lg transition select-none ${
                          isEditing ? 'cursor-pointer' : 'cursor-default'
                        } ${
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
                        className={`flex items-center justify-between p-2.5 border rounded-lg transition select-none ${
                          isEditing ? 'cursor-pointer' : 'cursor-default'
                        } ${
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

                  {/* Notification Settings for Students */}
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
                          disabled={!isEditing}
                          className={`w-7.5 h-4.5 rounded-full flex items-center p-0.5 shrink-0 transition-colors duration-200 outline-none ${
                            isEditing ? 'cursor-pointer' : 'cursor-default'
                          } ${profile.notifyStudyDaily ? 'bg-emerald-500 justify-end' : 'bg-slate-200 justify-start'}`}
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
                          disabled={!isEditing}
                          className={`w-7.5 h-4.5 rounded-full flex items-center p-0.5 shrink-0 transition-colors duration-200 outline-none ${
                            isEditing ? 'cursor-pointer' : 'cursor-default'
                          } ${profile.notifyNewCourses ? 'bg-emerald-500 justify-end' : 'bg-slate-200 justify-start'}`}
                        >
                          <span className="w-3.5 h-3.5 bg-white rounded-full shadow-sm" />
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

          </div>

        </form>
      )}

    </div>
  );
}
