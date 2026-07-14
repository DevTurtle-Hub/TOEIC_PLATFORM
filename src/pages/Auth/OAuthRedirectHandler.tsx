import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { authService } from '@/services/auth.service';
import { toast } from 'sonner';

export default function OAuthRedirectHandler() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const setAuth = useAuthStore((state) => state.setAuth);

  useEffect(() => {
    const error = searchParams.get('error');
    if (error) {
      toast.error('Đăng nhập bên thứ ba thất bại: ' + error);
      navigate('/login');
      return;
    }

    const accessToken = searchParams.get('accessToken');
    const refreshToken = searchParams.get('refreshToken');
    const tokenType = searchParams.get('tokenType') || 'Bearer';
    const email = searchParams.get('email') || '';
    const fullName = searchParams.get('fullName') || '';
    const role = searchParams.get('role') || 'USER';

    if (accessToken && refreshToken) {
      const user = {
        email,
        fullName,
        username: email.split('@')[0] || 'oauth_user',
        role: role.toLowerCase() as any,
        status: 'active'
      };

      // Set mock layout user first
      setAuth(user, accessToken, refreshToken, tokenType);
      
      // Load actual full user info from backend /api/auth/me
      authService.getCurrentUser()
        .then((res) => {
          if (res.success) {
            setAuth(res.data, accessToken, refreshToken, tokenType);
          }
        })
        .catch((err) => {
          console.warn('Failed to fetch full profile after oauth redirect', err);
        })
        .finally(() => {
          toast.success('Đăng nhập liên kết thành công!');
          navigate('/');
        });
    } else {
      toast.error('Không tìm thấy mã truy cập liên kết.');
      navigate('/login');
    }
  }, [searchParams, navigate, setAuth]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 font-sans text-slate-700">
      <div className="w-10 h-10 rounded-full border-4 border-t-purple-600 border-slate-200 animate-spin"></div>
      <p className="mt-4 text-xs font-semibold">Đang xử lý đăng nhập liên kết...</p>
    </div>
  );
}
