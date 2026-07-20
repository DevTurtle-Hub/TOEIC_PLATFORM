import React, { useEffect } from 'react';
import { toast } from 'sonner';
import { X, Bell, Trash2 } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useNotificationStore, useHomeNotifications } from '@/store/notificationStore';
import { NOTIFICATION_TYPE_COLORS } from '@/types/notification.types';
import { notificationService } from '@/services/notification.service';
import { chatService } from '@/services/chat.service';

interface NotificationWidgetProps {
  maxItems?: number;
  showTitle?: boolean;
}

export const NotificationWidget: React.FC<NotificationWidgetProps> = ({
  maxItems = 8,
  showTitle = true,
}) => {
  const { isAuthenticated } = useAuthStore();
  const notifications = useHomeNotifications();
  const setNotifications = useNotificationStore((s) => s.setNotifications);
  const deleteNotificationStore = useNotificationStore((s) => s.deleteNotification);
  const deleteAllNotificationsStore = useNotificationStore((s) => s.deleteAllNotifications);

  useEffect(() => {
    if (!isAuthenticated) return;
    const loadNotifications = async () => {
      try {
        const res = await notificationService.getNotifications();
        const items = Array.isArray(res) ? res : (res.data || []);
        setNotifications(items);
      } catch (err) {
        console.warn('Could not load notifications:', err);
      }
    };
    loadNotifications();
  }, [isAuthenticated, setNotifications]);

  const handleDeleteSingleNotification = async (notificationId: number) => {
    try {
      await notificationService.deleteNotification(notificationId);
      deleteNotificationStore(notificationId);
      toast.info('Đã xóa thông báo');
    } catch (err: any) {
      toast.error(err.message || 'Không thể xóa thông báo');
    }
  };

  const handleDeleteAllNotifications = async () => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa tất cả thông báo?')) return;
    try {
      await notificationService.deleteAllNotifications();
      deleteAllNotificationsStore();
      toast.info('Đã xóa tất cả thông báo');
    } catch (err: any) {
      toast.error(err.message || 'Không thể xóa tất cả thông báo');
    }
  };

  const handleAcceptFriendRequestFromNotif = async (notif: any) => {
    try {
      if (notif.actorUserId) {
        const incoming = await chatService.getIncomingRequests();
        const match = incoming.find((req: any) => 
          Number(req.requester?.userId) === Number(notif.actorUserId) || 
          Number(req.requester?.id) === Number(notif.actorUserId) || 
          Number(req.id) === Number(notif.actorUserId)
        );
        const targetId = match ? (match.id || match.friendshipId) : notif.actorUserId;
        await chatService.acceptFriendRequest(targetId);
        toast.success(`Đã chấp nhận lời mời kết bạn từ ${notif.actorName || 'người dùng'}`);
      }
      await notificationService.deleteNotification(notif.notificationId);
      deleteNotificationStore(notif.notificationId);
    } catch (err: any) {
      toast.error(err.message || 'Không thể chấp nhận lời mời');
    }
  };

  const handleRejectFriendRequestFromNotif = async (notif: any) => {
    try {
      if (notif.actorUserId) {
        const incoming = await chatService.getIncomingRequests();
        const match = incoming.find((req: any) => 
          Number(req.requester?.userId) === Number(notif.actorUserId) || 
          Number(req.requester?.id) === Number(notif.actorUserId) || 
          Number(req.id) === Number(notif.actorUserId)
        );
        const targetId = match ? (match.id || match.friendshipId) : notif.actorUserId;
        await chatService.rejectFriendRequest(targetId);
        toast.info(`Đã từ chối lời mời kết bạn từ ${notif.actorName || 'người dùng'}`);
      }
      await notificationService.deleteNotification(notif.notificationId);
      deleteNotificationStore(notif.notificationId);
    } catch (err: any) {
      toast.error(err.message || 'Không thể từ chối lời mời');
    }
  };

  const formatRelativeTime = (dateStr?: string) => {
    if (!dateStr) return 'Vừa xong';
    const now = new Date();
    const date = new Date(dateStr);
    const diffMs = now.getTime() - date.getTime();
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 1) return 'Vừa xong';
    if (diffMin < 60) return `${diffMin} phút trước`;
    const diffHour = Math.floor(diffMin / 60);
    if (diffHour < 24) return `${diffHour} giờ trước`;
    const diffDay = Math.floor(diffHour / 24);
    return `${diffDay} ngày trước`;
  };

  const displayList = notifications.slice(0, maxItems);

  return (
    <div className="space-y-4 animate-fadeIn text-left">
      {showTitle && (
        <div className="flex items-center justify-between pb-1 gap-2 border-b border-slate-100">
          <div className="flex items-center gap-2 min-w-0">
            <div className="h-7 w-7 rounded-lg bg-[#6D4AFF]/10 flex items-center justify-center shrink-0">
              <Bell className="w-4 h-4 text-[#6D4AFF]" />
            </div>
            <h3 className="text-[13px] font-bold text-[#111827] uppercase tracking-wider truncate">
              Thông báo hệ thống
            </h3>
          </div>
          {notifications.length > 0 && (
            <button
              type="button"
              onClick={handleDeleteAllNotifications}
              className="text-[11px] font-bold text-red-500 hover:text-red-600 hover:bg-red-50 px-2.5 py-1 rounded-lg transition cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap border border-transparent hover:border-red-100"
              title="Xóa tất cả thông báo"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Xóa tất cả</span>
            </button>
          )}
        </div>
      )}

      <div className="space-y-3">
        {displayList.length === 0 ? (
          <div className="p-6 rounded-[18px] bg-white border border-[#E5E7EB] text-center text-slate-400 text-[12px] font-medium shadow-sm">
            Chưa có thông báo mới từ hệ thống.
          </div>
        ) : (
          displayList.map((notif) => {
            const accentColor = NOTIFICATION_TYPE_COLORS[notif.type] || '#6D4AFF';
            const isFriendRequest = notif.type === 'FRIEND_REQUEST_RECEIVED';

            return (
              <div 
                key={notif.notificationId}
                className="p-4 rounded-[18px] bg-white border border-[#E5E7EB] shadow-sm hover:shadow-md transition-all duration-200 relative group text-left overflow-hidden"
              >
                {/* Left accent bar */}
                <div 
                  className="absolute left-0 top-0 bottom-0 w-1.5 rounded-l-[18px]" 
                  style={{ backgroundColor: accentColor }}
                />

                {/* Delete single notification button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteSingleNotification(notif.notificationId);
                  }}
                  className="absolute top-3 right-3 text-slate-300 hover:text-red-500 hover:bg-red-50 p-1.5 rounded-full transition cursor-pointer opacity-0 group-hover:opacity-100"
                  title="Xóa thông báo này"
                >
                  <X className="w-3.5 h-3.5" />
                </button>

                <div className="pl-1 space-y-1.5 pr-6">
                  <h4 className="font-bold text-[14px] text-[#111827] group-hover:text-[#6D4AFF] transition-colors leading-snug">
                    {notif.title}
                  </h4>
                  <p className="text-[13px] text-[#4B5563] leading-relaxed">
                    {notif.message}
                  </p>
                  <span className="text-[11px] inline-block text-[#9CA3AF] font-medium font-mono pt-1">
                    ⏱ {formatRelativeTime(notif.createdAt)}
                  </span>

                  {/* Action buttons for Friend Request */}
                  {isFriendRequest && (
                    <div className="flex items-center gap-2.5 mt-3 pt-2.5 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAcceptFriendRequestFromNotif(notif);
                        }}
                        className="px-3.5 py-1.5 bg-[#2F6CF6] hover:bg-[#1E56D3] text-white text-[11px] font-bold rounded-lg transition active:scale-95 shadow-sm cursor-pointer"
                      >
                        Chấp nhận
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRejectFriendRequestFromNotif(notif);
                        }}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold rounded-lg transition active:scale-95 cursor-pointer"
                      >
                        Từ chối
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
