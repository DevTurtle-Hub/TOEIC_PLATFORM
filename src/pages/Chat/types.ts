import type { ConversationResponse, ChatMessageResponse } from '@/services/chat.service';

export interface ChatMessage {
  sender: 'student' | 'teacher';
  text: string;
  image?: string;
  time: string;
  status?: 'sent' | 'read';
  messageId?: number;
}

export interface UserProfileModalData {
  userId: number;
  fullName: string;
  email?: string;
  phoneNumber?: string;
  role?: string;
  avatarUrl?: string | null;
  gender?: string | null;
  address?: string | null;
  bio?: string | null;
  userStatus?: 'ONLINE' | 'STUDYING' | 'OFFLINE' | string;
  lastActiveAt?: string | null;
}

export interface FriendshipStatus {
  friends?: boolean;
  pending?: boolean;
  incoming?: boolean;
  outgoing?: boolean;
  friendshipId?: number;
}

export interface GroupDetailData {
  conversationId: number;
  groupName: string;
  groupAvatarUrl?: string | null;
  memberCount?: number;
  createdAt?: string;
  members?: Array<{
    userId: number;
    fullName: string;
    email?: string;
    userRole?: string;
    memberRole?: string;
    userStatus?: string;
    lastActiveAt?: string | null;
  }>;
}

export interface ConversationResponseWithStatus extends ConversationResponse {
  userStatus?: 'ONLINE' | 'STUDYING' | 'OFFLINE' | string;
  lastActiveAt?: string | null;
}

export type { ConversationResponse, ChatMessageResponse };

/**
 * Helper to compute dot color class, status label, and relative active time string
 */
export function getUserStatusConfig(status?: string | null, lastActiveAt?: string | null): {
  dotClass: string;
  statusText: string;
  statusLabel: string;
  badgeClass: string;
} {
  const norm = (status || 'OFFLINE').toUpperCase();

  if (norm === 'ONLINE' || norm === 'ACTIVE') {
    return {
      dotClass: 'bg-[#42B72A]',
      statusText: 'Đang hoạt động',
      statusLabel: 'Trực tuyến',
      badgeClass: 'bg-emerald-50 text-emerald-600 border-emerald-200'
    };
  }

  if (norm === 'STUDYING' || norm === 'LEARNING' || norm === 'ONLINE_LEARNING' || norm === 'BUSY') {
    return {
      dotClass: 'bg-[#FF3B30]',
      statusText: 'Đang trong lớp học',
      statusLabel: 'Đang học',
      badgeClass: 'bg-red-50 text-red-600 border-red-200'
    };
  }

  // Offline / Default status calculation
  let activeTimeString = 'Hoạt động 15 phút trước';
  if (lastActiveAt) {
    const diffMs = Date.now() - new Date(lastActiveAt).getTime();
    const diffMin = Math.floor(diffMs / 60000);
    const diffHour = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHour / 24);

    if (diffMin < 1) {
      activeTimeString = 'Hoạt động vừa xong';
    } else if (diffMin < 60) {
      activeTimeString = `Hoạt động ${diffMin} phút trước`;
    } else if (diffHour < 24) {
      activeTimeString = `Hoạt động ${diffHour} giờ trước`;
    } else {
      activeTimeString = `Hoạt động ${diffDay} ngày trước`;
    }
  }

  return {
    dotClass: 'bg-slate-400',
    statusText: activeTimeString,
    statusLabel: activeTimeString,
    badgeClass: 'bg-slate-100 text-slate-500 border-slate-200'
  };
}
