import api from './axios';
import type { Gender } from '@/pages/Course/types';

export interface UserProfileData {
  userId?: number;
  fullName: string;
  email: string;
  phone: string;
  hobbies?: string;
  bio?: string;
  address?: string;
  school?: string;
  avatarUrl: string;
  coverUrl: string;
  socialLink: string;
  targetScore: number;
  baseLevel: string;
  examDate: string;
  priorityListening: boolean;
  priorityReading: boolean;
  priorityGrammar: boolean;
  notifyStudyDaily: boolean;
  notifyNewCourses: boolean;
  settings: string;
}

export interface TeacherProfileData {
  [x: string]: any;
  teacherId?: number;
  userId?: number;
  email?: string;
  phoneNumber?: string;
  fullName?: string;
  name?: string;
  avatar?: string | null;
  degree?: string | null;
  major?: string | null;
  university?: string | null;
  experienceYears?: number | null;
  experience?: string | null;
  certifications?: string[];
  bio?: string;
  rating?: number;
  totalStudents?: number;
  verificationStatus?: string;
  verificationNote?: string | null;
  verifiedAt?: string | null;
  certificateUrl?: string | null;
  gender?: Gender | null;
  address?: string | null;
}

export const profileService = {
  /**
   * GET /api/user-profiles/{userId}
   */
  async getUserProfile(userId: number): Promise<UserProfileData> {
    const response = await api.get(`/api/user-profiles/${userId}`);
    if (response.data?.code === '1000') {
      return response.data.result;
    }
    throw new Error(response.data?.message || 'Failed to fetch user profile');
  },

  /**
   * PUT /api/user-profiles/{userId}
   */
  async updateUserProfile(userId: number, data: UserProfileData): Promise<UserProfileData> {
    const response = await api.put(`/api/user-profiles/${userId}`, data);
    if (response.data?.code === '1000') {
      return response.data.result;
    }
    throw new Error(response.data?.message || 'Failed to update user profile');
  },

  /**
   * GET /api/teachers/{teacherId}
   */
  async getTeacherProfile(teacherId: number): Promise<TeacherProfileData> {
    const response = await api.get(`/api/teachers/${teacherId}`);
    if (response.data?.code === '1000') {
      return response.data.result;
    }
    throw new Error(response.data?.message || 'Failed to fetch teacher profile');
  },

  /**
   * PUT /api/teachers/{teacherId}
   */
  async updateTeacherProfile(teacherId: number, data: Partial<TeacherProfileData>): Promise<TeacherProfileData> {
    const response = await api.put(`/api/teachers/${teacherId}`, data);
    if (response.data?.code === '1000') {
      return response.data.result;
    }
    throw new Error(response.data?.message || 'Failed to update teacher profile');
  }
};
