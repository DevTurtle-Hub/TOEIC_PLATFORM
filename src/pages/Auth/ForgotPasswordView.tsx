import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'sonner';
import { authService } from '@/services/auth.service';
import { ArrowLeft, Mail } from 'lucide-react';

export default function ForgotPasswordView() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error('Vui lòng nhập địa chỉ email.');
      return;
    }

    setLoading(true);
    try {
      const res = await authService.forgotPassword(email);
      if (res.success) {
        setSent(true);
        toast.success('Đã gửi liên kết khôi phục mật khẩu tới email của bạn!');
      }
    } catch (err: any) {
      toast.error(err.message || 'Lỗi gửi yêu cầu khôi phục mật khẩu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 font-sans text-slate-700 text-left">
      <div className="max-w-md w-full bg-white border border-slate-200 rounded-[20px] p-8 shadow-sm space-y-6 relative overflow-hidden">
        
        <div className="flex items-center gap-2">
          <button 
            onClick={() => navigate('/login')}
            className="p-1.5 rounded-lg bg-slate-100 border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-200 transition cursor-pointer flex items-center justify-center outline-none"
            title="Quay lại đăng nhập"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <span className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider">Quên mật khẩu</span>
        </div>

        {!sent ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <h3 className="text-[16px] font-black text-slate-900 leading-snug">Khôi phục mật khẩu</h3>
              <p className="text-[11px] text-slate-500">
                Nhập địa chỉ email của bạn, chúng tôi sẽ gửi liên kết để đặt lại mật khẩu mới.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-[9px] text-slate-400 font-bold uppercase block">Địa chỉ Email</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-[13px] text-slate-800 focus:bg-white focus:border-[#6D4AFF] outline-none transition"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#6D4AFF] hover:bg-[#5A3EE3] text-white text-[12px] font-extrabold py-2 px-4 rounded-xl cursor-pointer shadow-sm transition active:scale-95 flex items-center justify-center gap-1.5"
            >
              {loading ? 'Đang gửi...' : 'Gửi liên kết khôi phục'}
            </button>
          </form>
        ) : (
          <div className="space-y-4 text-center py-4">
            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-xl">
              ✉️
            </div>
            <div className="space-y-1">
              <h4 className="text-[14px] font-black text-slate-900">Kiểm tra hộp thư điện tử</h4>
              <p className="text-[11px] text-slate-500 max-w-xs mx-auto">
                Chúng tôi đã gửi link đặt lại mật khẩu về hòm thư <strong className="text-slate-800">{email}</strong>. Vui lòng bấm vào link để tiếp tục.
              </p>
            </div>
            <button
              onClick={() => setSent(false)}
              className="text-[11px] font-bold text-[#6D4AFF] hover:underline"
            >
              Nhập email khác
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
