import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/authStore';
import { authService } from '@/services/auth.service';

type Role = 'user' | 'teacher';

export default function Register() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);

  const [role, setRole] = useState<Role>('user');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  
  // Teacher-specific states
  const [specialization, setSpecialization] = useState('');
  const [experience, setExperience] = useState('');
  const [degreeUrl, setDegreeUrl] = useState('');
  
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !username || !password) {
      toast.error('Vui lòng nhập đầy đủ các thông tin bắt buộc');
      return;
    }
    if (password.length < 6) {
      toast.error('Mật khẩu phải tối thiểu 6 ký tự');
      return;
    }

    // Teacher validations
    if (role === 'teacher') {
      if (!specialization || !experience || !degreeUrl) {
        toast.error('Vui lòng hoàn thành tất cả thông tin chuyên môn của giáo viên');
        return;
      }
    }

    setLoading(true);
    try {
      const registerBody: Record<string, string | undefined> = {
        email,
        username, // maps to fullName in authService mapper
        fullName: username,
        password,
        phone,
        role,
        specialization,
        experience,
        degreeUrl,
      };

      const response = await authService.register(registerBody);
      if (response.success) {
        if (role === 'teacher') {
          toast.success('Đăng ký tài khoản giáo viên thành công. Vui lòng chờ Admin phê duyệt!');
        } else {
          toast.success('Đăng ký tài khoản học viên thành công! Vui lòng đăng nhập.');
        }
        navigate('/login');
      }
    } catch (error: unknown) {
      const err = error as { message?: string };
      toast.error(err.message || 'Đăng ký thất bại. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-[420px] h-[580px] p-8 bg-white border border-[#E5E7EB] rounded-[24px] shadow-premium flex flex-col justify-between mx-4 text-[#4B5563] font-sans relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-[#6D4AFF]/5 rounded-full blur-2xl pointer-events-none"></div>
        
        {/* Header */}
        <div className="flex items-center justify-center space-x-2 shrink-0 py-1 border-b border-[#E5E7EB] pb-2">
          <span className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider leading-none">
            Đăng ký
          </span>
          
          <div className="relative w-8 h-8 flex items-center justify-center shrink-0">
            {/* Main sphere base */}
            <div className="absolute inset-0 bg-[#6D4AFF]/10 rounded-full border border-[#6D4AFF]/20"></div>

            {/* Glowing core SVG illustration */}
            <svg className="w-4.5 h-4.5 text-[#6D4AFF] relative z-10" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" fill="url(#header-hero-gradient)" stroke="#6D4AFF" strokeWidth="1.5" />
              <path d="M12 7l6 3.2-6 3.2-6-3.2L12 7z" stroke="#6D4AFF" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" fill="rgba(109, 74, 255, 0.15)" />
              <path d="M7 11.2v3.3c0 .8 1 1.5 2.5 1.5M17 11.2v3.3c0 .8-1 1.5-2.5 1.5" stroke="#6D4AFF" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M10.5 13.5h3M12 13.5v-3.5" stroke="#6D4AFF" strokeWidth="2.2" strokeLinecap="round" />
              <defs>
                <linearGradient id="header-hero-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#6D4AFF" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#6D4AFF" stopOpacity="0.1" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          
          <h2 className="text-[18px] font-bold text-[#111827] tracking-tight leading-none">
            TOEIC Hero
          </h2>
        </div>

        {/* Role Switcher Pill */}
        <div className="bg-slate-100/60 p-0.5 rounded-[12px] border border-[#E5E7EB] flex relative max-w-[280px] mx-auto w-full my-2 shrink-0">
          <button
            type="button"
            onClick={() => setRole('user')}
            className={`flex-grow flex items-center justify-center py-1.5 rounded-[8px] text-[12px] font-semibold transition-all duration-150 cursor-pointer ${
              role === 'user'
                ? 'bg-white text-[#6D4AFF] border border-[#E5E7EB]/50 shadow-sm'
                : 'text-[#6B7280] hover:text-[#111827]'
            }`}
          >
            <svg className="w-3.5 h-3.5 mr-1.5 text-current" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
            </svg>
            Học Viên
          </button>
          <button
            type="button"
            onClick={() => setRole('teacher')}
            className={`flex-grow flex items-center justify-center py-1.5 rounded-[8px] text-[12px] font-semibold transition-all duration-150 cursor-pointer ${
              role === 'teacher'
                ? 'bg-white text-[#6D4AFF] border border-[#E5E7EB]/50 shadow-sm'
                : 'text-[#6B7280] hover:text-[#111827]'
            }`}
          >
            <svg className="w-3.5 h-3.5 mr-1.5 text-current" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253" />
            </svg>
            Giáo Viên
          </button>
        </div>

        {/* Input Form with scrollable wrapper */}
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col justify-between my-2 overflow-hidden text-left">
          
          {/* Scrollable Fields Container */}
          <div className="flex-1 overflow-y-auto pr-1.5 space-y-3.5 mb-3.5 scrollbar-thin">
            
            <div className="space-y-1 text-left">
              <label className="text-[11px] font-bold text-[#6B7280] tracking-wider uppercase px-1">Họ và Tên *</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="vd: Nguyễn Văn A"
                required
                className="w-full bg-white border border-[#E5E7EB] focus:border-[#6D4AFF] focus:ring-1 focus:ring-[#6D4AFF] rounded-[12px] px-3.5 py-2 text-[14px] transition-all outline-none text-[#111827] placeholder-[#9CA3AF]"
              />
            </div>
            
            <div className="space-y-1 text-left">
              <label className="text-[11px] font-bold text-[#6B7280] tracking-wider uppercase px-1">Email *</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vd: student@gmail.com"
                required
                className="w-full bg-white border border-[#E5E7EB] focus:border-[#6D4AFF] focus:ring-1 focus:ring-[#6D4AFF] rounded-[12px] px-3.5 py-2 text-[14px] transition-all outline-none text-[#111827] placeholder-[#9CA3AF]"
              />
            </div>

            <div className="space-y-1 text-left">
              <label className="text-[11px] font-bold text-[#6B7280] tracking-wider uppercase px-1">Mật khẩu *</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Tối thiểu 6 ký tự"
                required
                className="w-full bg-white border border-[#E5E7EB] focus:border-[#6D4AFF] focus:ring-1 focus:ring-[#6D4AFF] rounded-[12px] px-3.5 py-2 text-[14px] transition-all outline-none text-[#111827] placeholder-[#9CA3AF]"
              />
            </div>

            <div className="space-y-1 text-left">
              <label className="text-[11px] font-bold text-[#6B7280] tracking-wider uppercase px-1">Số điện thoại</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="vd: 0987654321"
                className="w-full bg-white border border-[#E5E7EB] focus:border-[#6D4AFF] focus:ring-1 focus:ring-[#6D4AFF] rounded-[12px] px-3.5 py-2 text-[14px] transition-all outline-none text-[#111827] placeholder-[#9CA3AF]"
              />
            </div>

            {/* Teacher Specific Fields Section */}
            {role === 'teacher' && (
              <div className="pt-3 border-t border-[#E5E7EB] space-y-3 animate-fadeIn">
                <div className="text-[10px] font-bold text-[#6D4AFF] uppercase tracking-wider px-1">Thông tin hồ sơ giáo viên</div>
                
                <div className="space-y-1 text-left">
                  <label className="text-[11px] font-bold text-[#6B7280] tracking-wider uppercase px-1">Chuyên môn giảng dạy *</label>
                  <input
                    type="text"
                    value={specialization}
                    onChange={(e) => setSpecialization(e.target.value)}
                    placeholder="vd: TOEIC Listening &amp; Reading"
                    required
                    className="w-full bg-white border border-[#E5E7EB] focus:border-[#6D4AFF] focus:ring-1 focus:ring-[#6D4AFF] rounded-[12px] px-3.5 py-2 text-[14px] transition-all outline-none text-[#111827] placeholder-[#9CA3AF]"
                  />
                </div>

                <div className="space-y-1 text-left">
                  <label className="text-[11px] font-bold text-[#6B7280] tracking-wider uppercase px-1">Kinh nghiệm giảng dạy *</label>
                  <textarea
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    placeholder="vd: 5 năm kinh nghiệm giảng dạy TOEIC tại trung tâm"
                    rows={2}
                    required
                    className="w-full bg-white border border-[#E5E7EB] focus:border-[#6D4AFF] focus:ring-1 focus:ring-[#6D4AFF] rounded-[12px] px-3.5 py-2 text-[14px] transition-all outline-none text-[#111827] placeholder-[#9CA3AF] resize-none"
                  />
                </div>

                <div className="space-y-1 text-left">
                  <label className="text-[11px] font-bold text-[#6B7280] tracking-wider uppercase px-1">Link bằng cấp / Chứng chỉ *</label>
                  <input
                    type="url"
                    value={degreeUrl}
                    onChange={(e) => setDegreeUrl(e.target.value)}
                    placeholder="vd: https://example.com/toeic-certificate.pdf"
                    required
                    className="w-full bg-white border border-[#E5E7EB] focus:border-[#6D4AFF] focus:ring-1 focus:ring-[#6D4AFF] rounded-[12px] px-3.5 py-2 text-[14px] transition-all outline-none text-[#111827] placeholder-[#9CA3AF]"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#6D4AFF] hover:bg-[#5A3EE3] text-white font-semibold py-2.5 rounded-[12px] shadow-sm cursor-pointer active:scale-[0.98] transition-all duration-150 flex items-center justify-center space-x-2 text-[14px] shrink-0"
          >
            {loading ? (
              <span>Đang xử lý...</span>
            ) : (
              <span>Đăng Ký Tài Khoản</span>
            )}
          </button>
        </form>

        {/* Footer info */}
        <div className="text-center text-[13px] text-[#6B7280] pt-2 border-t border-[#E5E7EB] shrink-0">
          Đã có tài khoản?{' '}
          <Link to="/login" className="text-[#6D4AFF] hover:text-[#5A3EE3] font-semibold transition-colors">
            Đăng nhập ngay
          </Link>
        </div>

    </div>
  );
}
