import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { toast } from 'sonner';
import { X, Bell, Trash2, FileCheck, Clock, AlertTriangle, ExternalLink, Sparkles, Award } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useAppStore } from '@/store/useAppStore';
import { useNotificationStore, useHomeNotifications } from '@/store/notificationStore';
import { NOTIFICATION_TYPE_COLORS, NOTIFICATION_TYPE_LABELS } from '@/types/notification.types';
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
  const setActiveTab = useAppStore((s) => s.setActiveTab);
  const setSelectedCourse = useAppStore((s) => s.setSelectedCourse);
  const notifications = useHomeNotifications();
  const setNotifications = useNotificationStore((s) => s.setNotifications);
  const deleteNotificationStore = useNotificationStore((s) => s.deleteNotification);
  const deleteAllNotificationsStore = useNotificationStore((s) => s.deleteAllNotifications);

  // Popup Modal State for Notification Details
  const [selectedNotifForModal, setSelectedNotifForModal] = useState<any | null>(null);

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
      if (selectedNotifForModal?.notificationId === notificationId) {
        setSelectedNotifForModal(null);
      }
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
      setSelectedNotifForModal(null);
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

  const handleNotificationClick = (notif: any) => {
    if (notif.type === 'EXAM_SUBMITTED' || notif.type === 'EXAM_EXPIRED' || notif.type === 'EXAM_ATTEMPT_LIMIT_REACHED') {
      setActiveTab('courses');
      if (notif.courseId) {
        setSelectedCourse(notif.courseId);
      }
    } else if (notif.linkUrl) {
      if (notif.linkUrl.includes('/exams') || notif.linkUrl.includes('/exam-attempts')) {
        setActiveTab('courses');
        if (notif.courseId) setSelectedCourse(notif.courseId);
      }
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
            const isExamNotif = notif.type === 'EXAM_SUBMITTED' || notif.type === 'EXAM_EXPIRED' || notif.type === 'EXAM_ATTEMPT_LIMIT_REACHED';
            const typeLabel = NOTIFICATION_TYPE_LABELS[notif.type] || 'Thông báo';

            // Local timezone formatting for nextAttemptAllowedAt
            let formattedMessage = notif.message;
            if (notif.type === 'EXAM_ATTEMPT_LIMIT_REACHED' && notif.nextAttemptAllowedAt) {
              const localTime = new Date(notif.nextAttemptAllowedAt).toLocaleString('vi-VN');
              if (!formattedMessage.includes(localTime)) {
                formattedMessage = `Bạn đã dùng hết lượt làm bài trong 24 giờ. Vui lòng thử lại sau ${localTime}.`;
              }
            }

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
                  {/* Badge & Title */}
                  <div className="flex items-center gap-2 flex-wrap">
                    {isExamNotif && (
                      <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md border flex items-center gap-1 ${
                        notif.type === 'EXAM_SUBMITTED'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : notif.type === 'EXAM_EXPIRED'
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : 'bg-rose-50 text-rose-700 border-rose-200'
                      }`}>
                        {notif.type === 'EXAM_SUBMITTED' ? <FileCheck className="w-3 h-3 text-emerald-600" /> : notif.type === 'EXAM_EXPIRED' ? <Clock className="w-3 h-3 text-amber-600" /> : <AlertTriangle className="w-3 h-3 text-rose-600" />}
                        {typeLabel}
                      </span>
                    )}
                    <h4 className="font-bold text-[14px] text-[#111827] group-hover:text-[#6D4AFF] transition-colors leading-snug">
                      {notif.title}
                    </h4>
                  </div>

                  <p className="text-[13px] text-[#4B5563] leading-relaxed">
                    {formattedMessage}
                  </p>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] text-[#9CA3AF] font-medium font-mono">
                      ⏱ {formatRelativeTime(notif.createdAt)}
                    </span>

                    {/* "Chi tiết" Button opens Popup Modal */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedNotifForModal(notif);
                      }}
                      className="text-[11.5px] font-extrabold text-[#6D4AFF] hover:text-[#5B3BE0] flex items-center gap-1 hover:underline cursor-pointer transition"
                    >
                      <span>Chi tiết</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>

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

      {/* ── NOTIFICATION DETAIL POPUP MODAL (PORTAL TO DOCUMENT.BODY AT FULL-SCREEN CENTER) ── */}
      {selectedNotifForModal && createPortal(
        <div className="fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn select-none">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 text-left space-y-5 border border-slate-200/90 relative animate-scaleIn">
            
            {/* Header: Badge, Title & Close Button */}
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3.5">
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200 inline-block font-mono">
                    {NOTIFICATION_TYPE_LABELS[selectedNotifForModal.type as keyof typeof NOTIFICATION_TYPE_LABELS] || 'Thông báo'}
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono font-medium">
                    {new Date(selectedNotifForModal.createdAt).toLocaleString('vi-VN')}
                  </span>
                </div>
                <h3 className="text-[16.5px] font-black text-slate-900 leading-snug">
                  {selectedNotifForModal.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setSelectedNotifForModal(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition cursor-pointer shrink-0"
                title="Đóng cửa sổ"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content Message */}
            <div className="bg-slate-50/80 border border-slate-200/70 p-3.5 rounded-xl text-[13px] text-slate-700 leading-relaxed font-normal">
              {selectedNotifForModal.message || "Không có mô tả bổ sung."}
            </div>

            {/* Simple Clean Stats Grid (if Exam or Course metadata exists) */}
            {(selectedNotifForModal.examTitle || selectedNotifForModal.score !== undefined || selectedNotifForModal.toeicScore !== undefined || selectedNotifForModal.nextAttemptAllowedAt) && (
              <div className="space-y-2 bg-slate-50 border border-slate-200/80 p-3.5 rounded-xl text-[12px] text-slate-700">
                <div className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider pb-1 border-b border-slate-200/60">
                  Thông số chi tiết
                </div>

                {selectedNotifForModal.examTitle && (
                  <div className="flex items-center justify-between py-1 border-b border-slate-200/40">
                    <span className="text-slate-500 font-medium">Đề thi:</span>
                    <span className="font-bold text-slate-900 truncate max-w-[200px]">{selectedNotifForModal.examTitle}</span>
                  </div>
                )}

                {selectedNotifForModal.score !== undefined && (
                  <div className="flex items-center justify-between py-1 border-b border-slate-200/40">
                    <span className="text-slate-500 font-medium">Điểm số (%):</span>
                    <span className="font-mono font-bold text-indigo-600">{selectedNotifForModal.score}%</span>
                  </div>
                )}

                {selectedNotifForModal.toeicScore !== undefined && selectedNotifForModal.toeicScore !== null && (
                  <div className="flex items-center justify-between py-1 border-b border-slate-200/40">
                    <span className="text-slate-500 font-medium">Điểm TOEIC:</span>
                    <span className="font-mono font-bold text-purple-600">
                      {selectedNotifForModal.toeicScore} / {selectedNotifForModal.toeicScoreMax || 495} pts
                    </span>
                  </div>
                )}

                {selectedNotifForModal.correctCount !== undefined && (
                  <div className="flex items-center justify-between py-1 border-b border-slate-200/40">
                    <span className="text-slate-500 font-medium">Số câu làm đúng:</span>
                    <span className="font-mono font-bold text-emerald-600">
                      {selectedNotifForModal.correctCount} / {selectedNotifForModal.totalQuestions || '?'} câu
                    </span>
                  </div>
                )}

                {selectedNotifForModal.nextAttemptAllowedAt && (
                  <div className="flex items-center justify-between py-1 pt-1.5 text-amber-700">
                    <span className="font-medium">Làm lại sau:</span>
                    <span className="font-mono font-bold">
                      {new Date(selectedNotifForModal.nextAttemptAllowedAt).toLocaleString('vi-VN')}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Modal Footer Buttons */}
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setSelectedNotifForModal(null)}
                className="py-2.5 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-[12.5px] font-bold transition cursor-pointer active:scale-95 shadow-sm"
              >
                Đóng
              </button>

              {(selectedNotifForModal.linkUrl || selectedNotifForModal.type?.startsWith('EXAM_')) && (
                <button
                  type="button"
                  onClick={() => {
                    const notif = selectedNotifForModal;
                    setSelectedNotifForModal(null);
                    handleNotificationClick(notif);
                  }}
                  className="py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12.5px] font-bold transition shadow-sm cursor-pointer active:scale-95 flex items-center justify-center gap-1.5"
                >
                  <span>Chuyển tới nội dung</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
