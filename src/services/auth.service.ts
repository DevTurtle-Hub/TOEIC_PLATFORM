import api from './axios';
import type { User } from '@/store/authStore';

// Common API Response interface
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface AuthResponseResult {
  accessToken: string;
  refreshToken: string;
  email: string;
  fullName: string;
  role: 'USER' | 'TEACHER' | 'user' | 'teacher';
  tokenType: string;
  teacherId?: number | null;
}

export interface CurrentUserResult {
  userId: number;
  email: string;
  fullName: string;
  phoneNumber: string;
  role: 'USER' | 'TEACHER';
  status: string;
  provider: string;
  lastLoginAt: string;
  teacherId?: number | null;
}

export const authService = {
  /**
   * Log in user using real Spring Boot backend API
   */
  async login(email: string, password: string): Promise<ApiResponse<{ accessToken: string; refreshToken: string; user: User }>> {
    try {
      const response = await api.post('/api/auth/login', { email, password });
      
      if (response.data?.code === '1000') {
        const result = response.data.result as AuthResponseResult;
        
        // Map login result to authStore User structure
        const user: User = {
          id: undefined,
          email: result.email,
          username: result.email.split('@')[0],
          role: result.role.toLowerCase() as any, // normalizes 'USER' / 'TEACHER' to lowercase for layout logic compatibility
          fullName: result.fullName,
          status: 'active',
          teacherId: result.teacherId
        };

        return {
          success: true,
          message: response.data.message || 'Success',
          data: {
            accessToken: result.accessToken,
            refreshToken: result.refreshToken,
            user
          }
        };
      } else {
        throw new Error(response.data?.message || 'Đăng nhập thất bại.');
      }
    } catch (error: any) {
      const msg = error.response?.data?.message || error.message || 'Kết nối máy chủ xác thực thất bại.';
      throw new Error(msg);
    }
  },

  /**
   * Register user using real Spring Boot backend API
   */
  async register(body: any): Promise<ApiResponse<any>> {
    try {
      const isTeacher = body.role === 'teacher' || body.role === 'TEACHER';
      
      if (isTeacher) {
        // Teacher registration uses teacher endpoint
        const teacherBody = {
          email: body.email,
          password: body.password,
          fullName: body.fullName || body.username || 'Teacher A',
          phoneNumber: body.phone || body.phoneNumber || '0900000000',
          bio: body.specialization || body.bio || 'TOEIC Teacher',
          experience: body.experience || '5 years',
          certificateUrl: body.degreeUrl || body.certificateUrl || 'https://res.cloudinary.com/default-cert.pdf'
        };
        
        const response = await api.post('/api/teachers/register', teacherBody);
        if (response.data?.code === '1000') {
          return {
            success: true,
            message: response.data.message,
            data: response.data.result
          };
        } else {
          throw new Error(response.data?.message || 'Đăng ký giáo viên thất bại.');
        }
      } else {
        // Student registration uses normal register endpoint
        const studentBody = {
          email: body.email,
          phoneNumber: body.phone || body.phoneNumber || '0900000000',
          password: body.password,
          fullName: body.fullName || body.username || 'Nguyen Van A'
        };
        
        const response = await api.post('/api/auth/register', studentBody);
        if (response.data?.code === '1000') {
          return {
            success: true,
            message: response.data.message,
            data: response.data.result
          };
        } else {
          throw new Error(response.data?.message || 'Đăng ký tài khoản thất bại.');
        }
      }
    } catch (error: any) {
      const msg = error.response?.data?.message || error.message || 'Kết nối máy chủ đăng ký thất bại.';
      throw new Error(msg);
    }
  },

  /**
   * Get Current User Details
   */
  async getCurrentUser(): Promise<ApiResponse<User>> {
    try {
      const response = await api.get('/api/auth/me');
      if (response.data?.code === '1000') {
        const result = response.data.result as CurrentUserResult;
        const user: User = {
          id: result.userId,
          userId: result.userId,
          email: result.email,
          username: result.email.split('@')[0],
          phoneNumber: result.phoneNumber,
          phone: result.phoneNumber,
          role: result.role.toLowerCase() as any,
          fullName: result.fullName,
          status: result.status.toLowerCase(),
          lastLoginAt: result.lastLoginAt,
          teacherId: result.teacherId
        };
        return {
          success: true,
          message: 'OK',
          data: user
        };
      } else {
        throw new Error(response.data?.message || 'Không thể tải thông tin người dùng.');
      }
    } catch (error: any) {
      const msg = error.response?.data?.message || error.message || 'Lỗi kết nối máy chủ.';
      throw new Error(msg);
    }
  },

  /**
   * Log out user
   */
  async logout(refreshToken?: string): Promise<ApiResponse<string>> {
    try {
      const response = await api.post('/api/auth/logout', { refreshToken });
      return {
        success: response.data?.code === '1000',
        message: response.data?.message || 'Đăng xuất thành công',
        data: 'Logout successful'
      };
    } catch (error: any) {
      console.warn('Logout API failed', error);
      return {
        success: true,
        message: 'Đăng xuất thành công',
        data: 'Logout fallback'
      };
    }
  },

  /**
   * Request password reset token
   */
  async forgotPassword(email: string): Promise<ApiResponse<any>> {
    try {
      const response = await api.post('/api/auth/forgot-password', { email });
      if (response.data?.code === '1000') {
        return {
          success: true,
          message: response.data.message,
          data: response.data.result
        };
      } else {
        throw new Error(response.data?.message || 'Gửi yêu cầu khôi phục mật khẩu thất bại.');
      }
    } catch (error: any) {
      const msg = error.response?.data?.message || error.message || 'Lỗi khi gửi yêu cầu khôi phục mật khẩu.';
      throw new Error(msg);
    }
  },

  /**
   * Reset password using token
   */
  async resetPassword(token: string, newPassword: string): Promise<ApiResponse<string>> {
    try {
      const response = await api.post('/api/auth/reset-password', { token, newPassword });
      if (response.data?.code === '1000') {
        return {
          success: true,
          message: response.data.message,
          data: response.data.message
        };
      } else {
        throw new Error(response.data?.message || 'Đổi mật khẩu thất bại.');
      }
    } catch (error: any) {
      const msg = error.response?.data?.message || error.message || 'Lỗi khi đặt lại mật khẩu.';
      throw new Error(msg);
    }
  },

  /**
   * Create email verification token
   */
  async sendVerificationToken(): Promise<ApiResponse<any>> {
    try {
      const response = await api.post('/api/auth/email-verification-token');
      if (response.data?.code === '1000') {
        return {
          success: true,
          message: response.data.message,
          data: response.data.result
        };
      } else {
        throw new Error(response.data?.message || 'Gửi token xác minh email thất bại.');
      }
    } catch (error: any) {
      const msg = error.response?.data?.message || error.message || 'Lỗi xác minh email.';
      throw new Error(msg);
    }
  },

  /**
   * Verify email verification token
   */
  async verifyEmail(token: string): Promise<ApiResponse<any>> {
    try {
      const response = await api.post('/api/auth/verify-email', { token });
      if (response.data?.code === '1000') {
        return {
          success: true,
          message: response.data.message,
          data: response.data.result
        };
      } else {
        throw new Error(response.data?.message || 'Xác minh tài khoản thất bại.');
      }
    } catch (error: any) {
      const msg = error.response?.data?.message || error.message || 'Lỗi xác minh tài khoản.';
      throw new Error(msg);
    }
  },

  /**
   * Upload image to server
   */
  async uploadImage(file: File): Promise<ApiResponse<any>> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      const response = await api.post('/api/uploads/images', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      if (response.data?.code === '1000') {
        return {
          success: true,
          message: response.data.message,
          data: response.data.result
        };
      } else {
        throw new Error(response.data?.message || 'Tải ảnh lên thất bại.');
      }
    } catch (error: any) {
      const msg = error.response?.data?.message || error.message || 'Lỗi tải ảnh lên server.';
      throw new Error(msg);
    }
  }
};
