import { notificationApi as api } from './axios';
import type { Notification } from '../types/notification.types';

interface BeResponse<T> {
  code: string;
  message: string;
  result: T;
}

interface PaginatedResult<T> {
  content?: T[];
  data?: T[];
  totalElements: number;
  totalPages: number;
  number?: number;
  size?: number;
}

export const notificationService = {
  /**
   * Get paginated notifications for the current user
   */
  async getNotifications(page = 0, size = 20): Promise<{ data: Notification[]; total: number }> {
    const response = await api.get<BeResponse<PaginatedResult<Notification> | Notification[]>>(
      '/api/notifications',
      { params: { page, size } }
    );
    if (response.data?.code === '1000') {
      const result = response.data.result;
      // Handle both paginated and array responses
      if (Array.isArray(result)) {
        return { data: result, total: result.length };
      }
      const data = result.data || result.content || [];
      return { data, total: result.totalElements };
    }
    throw new Error(response.data?.message || 'Không thể tải thông báo.');
  },

  /**
   * Get only unread notifications
   */
  async getUnreadNotifications(page = 0, size = 20): Promise<{ data: Notification[]; total: number }> {
    const response = await api.get<BeResponse<PaginatedResult<Notification> | Notification[]>>(
      '/api/notifications',
      { params: { unreadOnly: true, page, size } }
    );
    if (response.data?.code === '1000') {
      const result = response.data.result;
      if (Array.isArray(result)) {
        return { data: result, total: result.length };
      }
      const data = result.data || result.content || [];
      return { data, total: result.totalElements };
    }
    throw new Error(response.data?.message || 'Không thể tải thông báo chưa đọc.');
  },

  /**
   * Get the count of unread notifications
   */
  async getUnreadCount(): Promise<number> {
    const response = await api.get<BeResponse<number>>('/api/notifications/unread-count');
    if (response.data?.code === '1000') {
      return response.data.result;
    }
    return 0;
  },

  /**
   * Mark a single notification as read
   */
  async markAsRead(notificationId: number): Promise<void> {
    await api.patch(`/api/notifications/${notificationId}/read`);
  },

  /**
   * Mark all notifications as read
   */
  async markAllAsRead(): Promise<void> {
    await api.patch('/api/notifications/read-all');
  },

  /**
   * DELETE /api/notifications/{notificationId}
   * Deletes a single notification
   */
  async deleteNotification(notificationId: number): Promise<void> {
    await api.delete(`/api/notifications/${notificationId}`);
  },

  /**
   * DELETE /api/notifications
   * Deletes all notifications for current user
   */
  async deleteAllNotifications(): Promise<number> {
    const response = await api.delete<BeResponse<number>>('/api/notifications');
    if (response.data?.code === '1000') {
      return response.data.result;
    }
    return 0;
  },
};
