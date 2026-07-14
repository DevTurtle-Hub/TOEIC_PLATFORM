import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/authStore';
import { authService } from '@/services/auth.service';

export default function Login() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Vui lòng nhập đầy đủ email và mật khẩu');
      return;
    }

    setLoading(true);
    try {
      const response = await authService.login(email, password);
      if (response.success) {
        const { accessToken, refreshToken, user: fallbackUser } = response.data;
        
        // Cache the credentials first so interceptor works for the /me request
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', refreshToken);

        try {
          const profileRes = await authService.getCurrentUser();
          if (profileRes.success) {
            setAuth(profileRes.data, accessToken, refreshToken);
            toast.success(`Chào mừng trở lại, ${profileRes.data.fullName || profileRes.data.username}!`);
          } else {
            setAuth(fallbackUser, accessToken, refreshToken);
            toast.success('Đăng nhập thành công!');
          }
        } catch (meError) {
          console.warn('Failed to retrieve full user details, logging in with payload', meError);
          setAuth(fallbackUser, accessToken, refreshToken);
          toast.success('Đăng nhập thành công!');
        }
        
        navigate('/');
      }
    } catch (error: unknown) {
      const err = error as { message?: string };
      toast.error(err.message || 'Đăng nhập thất bại. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const handleOAuthLogin = (provider: 'Google' | 'Facebook') => {
    toast.info(`Đang chuyển hướng sang trang đăng nhập ${provider}...`);
    if (provider === 'Google') {
      window.location.href = 'http://localhost:8080/oauth2/authorization/google';
    } else {
      window.location.href = 'http://localhost:8080/oauth2/authorization/facebook';
    }
  };

  return (
    <div className="w-full max-w-[420px] min-h-[580px] h-auto p-8 pb-6 bg-white border border-[#E5E7EB] rounded-[24px] shadow-premium flex flex-col justify-between mx-4 text-[#4B5563] font-sans relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-[#6D4AFF]/5 rounded-full blur-2xl pointer-events-none"></div>
        
        {/* Logo and Header */}
        <div className="text-center flex flex-col space-y-2 shrink-0">
          <div className="flex items-center justify-center space-x-2 py-1 border-b border-[#E5E7EB] pb-2">
            <span className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider leading-none">
              Đăng nhập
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

          <p className="text-[12px] text-[#6B7280] font-medium">
            Học tập thông minh cùng trợ lý Trí tuệ Nhân tạo AI
          </p>
        </div>

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col justify-center space-y-4 my-4 text-left">
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-[#6B7280] tracking-wider uppercase px-1">Email</label>
            <div className="relative">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vd: student@gmail.com"
                className="w-full bg-white border border-[#E5E7EB] focus:border-[#6D4AFF] focus:ring-1 focus:ring-[#6D4AFF] rounded-[12px] px-3.5 py-2.5 text-[14px] transition-all outline-none text-[#111827] placeholder-[#9CA3AF]"
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between items-center px-1">
              <label className="text-[11px] font-bold text-[#6B7280] tracking-wider uppercase">Mật khẩu</label>
              <Link to="/forgot-password" className="text-[11px] font-semibold text-[#6D4AFF] hover:text-[#5A3EE3] transition-colors">Quên mật khẩu?</Link>
            </div>
            <div className="relative">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                className="w-full bg-white border border-[#E5E7EB] focus:border-[#6D4AFF] focus:ring-1 focus:ring-[#6D4AFF] rounded-[12px] px-3.5 py-2.5 text-[14px] transition-all outline-none text-[#111827] placeholder-[#9CA3AF]"
              />
            </div>
          </div>

          {/* Remember password checkbox */}
          <div className="flex items-center justify-start px-1 py-1 select-none">
            <label className="flex items-center space-x-1.5 cursor-pointer text-[#6B7280] hover:text-[#111827] transition-colors">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-[#E5E7EB] bg-white text-[#6D4AFF] focus:ring-0 focus:ring-offset-0 accent-[#6D4AFF] h-3.5 w-3.5 cursor-pointer"
              />
              <span className="text-[11px] font-semibold uppercase tracking-wider">Nhớ mật khẩu</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 bg-[#6D4AFF] hover:bg-[#5A3EE3] text-white font-semibold py-2.5 rounded-[12px] shadow-sm cursor-pointer active:scale-[0.98] transition-all duration-150 flex items-center justify-center space-x-2 text-[14px]"
          >
            {loading ? (
              <span>Đang kết nối...</span>
            ) : (
              <span>Đăng Nhập</span>
            )}
          </button>
        </form>

        {/* Bottom Social Options and Navigation Link */}
        <div className="space-y-4">
          <div className="flex items-center space-x-3">
            <div className="flex-1 h-[1px] bg-[#E5E7EB]"></div>
            <span className="text-[10px] text-[#9CA3AF] uppercase tracking-wider font-semibold">Hoặc đăng nhập bằng</span>
            <div className="flex-1 h-[1px] bg-[#E5E7EB]"></div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Google Button */}
            <button
              onClick={() => handleOAuthLogin('Google')}
              className="flex items-center justify-center space-x-2 py-2 px-3 bg-white border border-[#E5E7EB] hover:bg-slate-50 rounded-[12px] cursor-pointer transition-all active:scale-[0.98] text-[13px] font-semibold text-[#4B5563]"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
              </svg>
              <span className="text-[11px] font-semibold text-[#4B5563]">Google</span>
            </button>

            {/* Facebook Button */}
            <button
              onClick={() => handleOAuthLogin('Facebook')}
              className="flex items-center justify-center space-x-2 py-2 px-3 bg-white border border-[#E5E7EB] hover:bg-slate-50 rounded-[12px] cursor-pointer transition-all active:scale-[0.98] text-[13px] font-semibold text-[#4B5563]"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" fill="#1877F2" />
              </svg>
              <span className="text-[11px] font-semibold text-[#4B5563]">Facebook</span>
            </button>
          </div>

          <div className="text-center text-[13px] text-[#6B7280] pt-2 border-t border-[#E5E7EB]">
            Chưa có tài khoản?{' '}
            <Link to="/register" className="text-[#6D4AFF] hover:text-[#5A3EE3] font-semibold transition-colors">
              Đăng ký ngay
            </Link>
          </div>

          <div className="flex flex-col items-center gap-1.5 pt-2 border-t border-[#E5E7EB]">
            <span className="text-[10px] text-[#9CA3AF] uppercase tracking-wider font-bold">Đăng nhập nhanh (Test):</span>
            <div className="flex gap-2">
              <button 
                type="button"
                onClick={() => {
                  setEmail('user@gmail.com');
                  setPassword('123456');
                }}
                className="text-[11px] font-bold text-[#6B7280] bg-slate-100 hover:bg-[#6D4AFF]/10 hover:text-[#6D4AFF] px-2.5 py-1 rounded-[8px] border border-slate-200 transition cursor-pointer"
              >
                Học viên (Student)
              </button>
              <button 
                type="button"
                onClick={() => {
                  setEmail('teacher@gmail.com');
                  setPassword('123456');
                }}
                className="text-[11px] font-bold text-[#6D4AFF] bg-[#6D4AFF]/5 hover:bg-[#6D4AFF]/10 px-2.5 py-1 rounded-[8px] border border-[#6D4AFF]/20 transition cursor-pointer"
              >
                Giáo viên (Teacher)
              </button>
            </div>
          </div>
        </div>

    </div>
  );
}
