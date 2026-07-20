import { create } from 'zustand';
import type { Notification } from '../types/notification.types';
import {
  HOME_NOTIFICATION_TYPES,
  TEACHER_MANAGEMENT_NOTIFICATION_TYPES,
} from '../types/notification.types';

interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
  isConnected: boolean;
  selectedNotificationForView: Notification | null;

  // Actions
  addNotification: (notification: Notification) => void;
  setNotifications: (notifications: Notification[]) => void;
  markRead: (notificationId: number) => void;
  markAllRead: () => void;
  setUnreadCount: (count: number) => void;
  setConnected: (connected: boolean) => void;
  selectNotificationForView: (notification: Notification | null) => void;
  deleteNotification: (notificationId: number) => void;
  deleteAllNotifications: () => void;
}

export const useNotificationStore = create<NotificationState>((set) => ({
  notifications: [],
  unreadCount: 0,
  isConnected: false,
  selectedNotificationForView: null,

  addNotification: (notification) =>
    set((state) => ({
      notifications: [notification, ...state.notifications],
      unreadCount: notification.read ? state.unreadCount : state.unreadCount + 1,
    })),

  setNotifications: (items) => set({ 
    notifications: Array.isArray(items) ? items : (Array.isArray((items as any)?.data) ? (items as any).data : []) 
  }),

  markRead: (notificationId) =>
    set((state) => {
      const list = Array.isArray(state.notifications) ? state.notifications : [];
      return {
        notifications: list.map((n) =>
          n.notificationId === notificationId ? { ...n, read: true } : n
        ),
        unreadCount: Math.max(0, state.unreadCount - 1),
      };
    }),

  markAllRead: () =>
    set((state) => {
      const list = Array.isArray(state.notifications) ? state.notifications : [];
      return {
        notifications: list.map((n) => ({ ...n, read: true })),
        unreadCount: 0,
      };
    }),

  setUnreadCount: (count) => set({ unreadCount: count }),

  setConnected: (connected) => set({ isConnected: connected }),

  selectNotificationForView: (notification) => set({ selectedNotificationForView: notification }),

  deleteNotification: (notificationId) =>
    set((state) => {
      const list = Array.isArray(state.notifications) ? state.notifications : [];
      const target = list.find((n) => n.notificationId === notificationId);
      const isUnread = target ? !target.read : false;
      return {
        notifications: list.filter((n) => n.notificationId !== notificationId),
        unreadCount: isUnread ? Math.max(0, state.unreadCount - 1) : state.unreadCount,
      };
    }),

  deleteAllNotifications: () =>
    set({
      notifications: [],
      unreadCount: 0,
      selectedNotificationForView: null,
    }),
}));

// ============================================
// Selector hooks for filtered notification lists
// ============================================

export const useHomeNotifications = () => {
  const notifications = useNotificationStore((state) => state.notifications);
  const list = Array.isArray(notifications)
    ? notifications
    : (Array.isArray((notifications as any)?.data) ? (notifications as any).data : []);
  return list.filter((n) => n && HOME_NOTIFICATION_TYPES.includes(n.type));
};

export const useTeacherNotifications = () => {
  const notifications = useNotificationStore((state) => state.notifications);
  const list = Array.isArray(notifications)
    ? notifications
    : (Array.isArray((notifications as any)?.data) ? (notifications as any).data : []);
  return list.filter((n) => n && TEACHER_MANAGEMENT_NOTIFICATION_TYPES.includes(n.type));
};
