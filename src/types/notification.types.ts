// ============================================
// Notification Types & Constants
// ============================================

export interface Notification {
  notificationId: number;
  recipientUserId: number;
  recipientRole: string;
  type: NotificationType;
  title: string;
  message: string;
  linkUrl?: string;
  courseId?: number;
  actorUserId?: number;
  actorName?: string;
  read: boolean;
  createdAt: string;
}

export type NotificationType =
  | "PROFILE_UPDATED"
  | "FREE_COURSE_ENROLLED"
  | "PAID_COURSE_PURCHASED"
  | "COURSE_CREATED"
  | "COURSE_UPDATED"
  | "COURSE_DELETED"
  | "STUDENT_ENROLLED"
  | "FRIEND_REQUEST_RECEIVED"
  | "FRIEND_REQUEST_ACCEPTED"
  | "FRIEND_REQUEST_REJECTED"
  | "EXAM_SUBMITTED"
  | "EXAM_EXPIRED"
  | "EXAM_ATTEMPT_LIMIT_REACHED";

// Types to show on the Home activity feed
export const HOME_NOTIFICATION_TYPES: NotificationType[] = [
  "PROFILE_UPDATED",
  "FREE_COURSE_ENROLLED",
  "PAID_COURSE_PURCHASED",
  "COURSE_CREATED",
  "COURSE_UPDATED",
  "COURSE_DELETED",
  "STUDENT_ENROLLED",
  "FRIEND_REQUEST_RECEIVED",
  "FRIEND_REQUEST_ACCEPTED",
  "FRIEND_REQUEST_REJECTED",
  "EXAM_SUBMITTED",
  "EXAM_EXPIRED",
  "EXAM_ATTEMPT_LIMIT_REACHED",
];

// Types to show in the Teacher Management dashboard
export const TEACHER_MANAGEMENT_NOTIFICATION_TYPES: NotificationType[] = [
  "COURSE_CREATED",
  "COURSE_UPDATED",
  "COURSE_DELETED",
  "STUDENT_ENROLLED",
];

// Color mapping for notification type border accents
export const NOTIFICATION_TYPE_COLORS: Record<NotificationType, string> = {
  PROFILE_UPDATED: "#6D4AFF",
  FREE_COURSE_ENROLLED: "#22C55E",
  PAID_COURSE_PURCHASED: "#22C55E",
  COURSE_CREATED: "#3B82F6",
  COURSE_UPDATED: "#F59E0B",
  COURSE_DELETED: "#EF4444",
  STUDENT_ENROLLED: "#22C55E",
  FRIEND_REQUEST_RECEIVED: "#4F46E5",
  FRIEND_REQUEST_ACCEPTED: "#10B981",
  FRIEND_REQUEST_REJECTED: "#EF4444",
  EXAM_SUBMITTED: "#10B981",
  EXAM_EXPIRED: "#F59E0B",
  EXAM_ATTEMPT_LIMIT_REACHED: "#EF4444",
};

// Icon labels for notification types (Vietnamese)
export const NOTIFICATION_TYPE_LABELS: Record<NotificationType, string> = {
  PROFILE_UPDATED: "Hồ sơ",
  FREE_COURSE_ENROLLED: "Đăng ký",
  PAID_COURSE_PURCHASED: "Mua khóa",
  COURSE_CREATED: "Tạo khóa",
  COURSE_UPDATED: "Cập nhật",
  COURSE_DELETED: "Xóa khóa",
  STUDENT_ENROLLED: "Học viên mới",
  FRIEND_REQUEST_RECEIVED: "Yêu cầu kết bạn",
  FRIEND_REQUEST_ACCEPTED: "Đã chấp nhận",
  FRIEND_REQUEST_REJECTED: "Từ chối kết bạn",
  EXAM_SUBMITTED: "Nộp bài thi",
  EXAM_EXPIRED: "Hết giờ bài thi",
  EXAM_ATTEMPT_LIMIT_REACHED: "Hết lượt thi",
};
