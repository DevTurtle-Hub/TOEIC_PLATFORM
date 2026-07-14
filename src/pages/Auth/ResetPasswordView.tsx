import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { authService } from '@/services/auth.service';
import { Lock, Eye, EyeOff } from 'lucide-react';

export default function ResetPasswordView() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token) {
      toast.error('Token đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.');
      navigate('/login');
    }
  }, [token, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) {
      toast.error('Vui lòng nhập mật khẩu mới.');
      return;
    }
    if (password.length < 6) {
      toast.error('Mật khẩu phải tối thiểu 6 ký tự.');
      return;
    }
    if (password !== confirmPassword) {
      toast.error('Mật khẩu xác nhận không trùng khớp.');
      return;
    }

    setLoading(true);
    try {
      const res = await authService.resetPassword(token || '', password);
      if (res.success) {
        toast.success('Đặt lại mật khẩu thành công! Vui lòng đăng nhập bằng mật khẩu mới.');
        navigate('/login');
      }
    } catch (err: any) {
      toast.error(err.message || 'Lỗi đặt lại mật khẩu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 font-sans text-slate-700 text-left">
      <div className="max-w-md w-full bg-white border border-slate-200 rounded-[20px] p-8 shadow-sm space-y-6">
        
        <div className="space-y-1 text-center">
          <span className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider">Đặt lại mật khẩu</span>
          <h3 className="text-[16px] font-black text-slate-900 leading-snug">Nhập mật khẩu mới</h3>
          <p className="text-[11px] text-slate-500">
            Đặt mật khẩu an toàn mới cho tài khoản của bạn
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* New Password */}
          <div className="space-y-1.5">
            <label className="text-[9px] text-slate-400 font-bold uppercase block">Mật khẩu mới</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Tối thiểu 6 ký tự"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-10 py-2 text-[13px] text-slate-800 focus:bg-white focus:border-[#6D4AFF] outline-none transition"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 outline-none"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div className="space-y-1.5">
            <label className="text-[9px] text-slate-400 font-bold uppercase block">Xác nhận mật khẩu</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Nhập lại mật khẩu mới"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-10 py-2 text-[13px] text-slate-800 focus:bg-white focus:border-[#6D4AFF] outline-none transition"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#6D4AFF] hover:bg-[#5A3EE3] text-white text-[12px] font-extrabold py-2 px-4 rounded-xl cursor-pointer shadow-sm transition active:scale-95 flex items-center justify-center gap-1.5"
          >
            {loading ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
          </button>

        </form>
      </div>
    </div>
  );
}
