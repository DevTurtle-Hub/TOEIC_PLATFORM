import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { authService } from '@/services/auth.service';

export default function VerifyEmailView() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [status, setStatus] = useState<'verifying' | 'success' | 'failed'>('verifying');
  const [message, setMessage] = useState('Đang kích hoạt tài khoản của bạn...');

  useEffect(() => {
    if (!token) {
      setStatus('failed');
      setMessage('Không tìm thấy mã xác thực kích hoạt tài khoản.');
      return;
    }

    authService.verifyEmail(token)
      .then((res) => {
        if (res.success) {
          setStatus('success');
          setMessage(res.message || 'Tài khoản của bạn đã được kích hoạt thành công!');
          toast.success('Tài khoản đã được kích hoạt!');
        } else {
          setStatus('failed');
          setMessage(res.message || 'Xác thực tài khoản thất bại.');
        }
      })
      .catch((err) => {
        setStatus('failed');
        setMessage(err.message || 'Mã xác nhận không hợp lệ hoặc đã hết hạn.');
      });
  }, [token]);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 font-sans text-slate-700 text-left">
      <div className="max-w-md w-full bg-white border border-slate-200 rounded-[20px] p-8 shadow-sm space-y-6 text-center">
        
        <div className="space-y-1">
          <span className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider block">Kích hoạt tài khoản</span>
          
          {status === 'verifying' && (
            <div className="py-6 space-y-4">
              <div className="w-10 h-10 rounded-full border-4 border-t-purple-600 border-slate-200 animate-spin mx-auto"></div>
              <p className="text-[12px] font-bold text-slate-600">{message}</p>
            </div>
          )}

          {status === 'success' && (
            <div className="py-6 space-y-4">
              <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-xl border border-emerald-250">
                ✓
              </div>
              <div className="space-y-1">
                <h4 className="text-[14px] font-black text-slate-900">Kích hoạt thành công!</h4>
                <p className="text-[11px] text-slate-500 max-w-xs mx-auto leading-relaxed">
                  {message} Bây giờ bạn đã có thể truy cập đầy đủ các chức năng trên hệ thống học tập TOEIC.
                </p>
              </div>
              <button
                onClick={() => navigate('/login')}
                className="w-full bg-[#6D4AFF] hover:bg-[#5A3EE3] text-white text-[12px] font-extrabold py-2 px-4 rounded-xl cursor-pointer shadow-sm transition active:scale-95 flex items-center justify-center"
              >
                Đăng nhập ngay
              </button>
            </div>
          )}

          {status === 'failed' && (
            <div className="py-6 space-y-4">
              <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto text-xl border border-rose-250 font-bold">
                ✕
              </div>
              <div className="space-y-1">
                <h4 className="text-[14px] font-black text-slate-900">Kích hoạt thất bại</h4>
                <p className="text-[11px] text-rose-500 max-w-xs mx-auto leading-relaxed">
                  {message}
                </p>
              </div>
              <button
                onClick={() => navigate('/login')}
                className="w-full bg-slate-100 border border-slate-200 text-slate-700 text-[12px] font-extrabold py-2 px-4 rounded-xl cursor-pointer transition active:scale-95 flex items-center justify-center hover:bg-slate-200"
              >
                Quay lại trang đăng nhập
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
