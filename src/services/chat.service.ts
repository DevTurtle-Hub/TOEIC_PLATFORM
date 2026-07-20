import { notificationApi } from './axios';

export interface ChatMessageResponse {
  messageId: number;
  conversationId: number;
  senderId: number;
  senderName: string;
  receiverId: number;
  text: string | null;
  imageUrl: string | null;
  status: 'SENT' | 'READ';
  readAt: string | null;
  createdAt: string;
  mine: boolean;
}

export interface ConversationResponse {
  conversationId: number;
  participantUserId: number;
  participantName: string;
  participantAvatar: string | null;
  lastMessageText: string | null;
  lastMessageTime: string | null;
  unreadCount: number;
}

export const chatService = {
  /**
   * Upload an image to the chat upload service.
   * Exposes POST /api/chat/upload-image
   */
  async uploadImage(file: File): Promise<string> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await notificationApi.post('/api/chat/upload-image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    if (response.data?.code === '1000') {
      return response.data.result.imageUrl;
    }
    throw new Error(response.data?.message || 'Không thể tải ảnh lên');
  },

  /**
   * Create or fetch a 1-1 conversation.
   * Exposes POST /api/chat/conversations
   */
  async getOrCreateConversation(participantUserId: number): Promise<ConversationResponse> {
    const response = await notificationApi.post('/api/chat/conversations', {
      participantUserId,
    });

    if (response.data?.code === '1000') {
      const conv = response.data.result;
      return {
        ...conv,
        participantName: conv.groupName || conv.participantName || 'Trò chuyện',
        participantAvatar: conv.groupAvatarUrl || conv.participantAvatar || null,
        lastMessageText: conv.lastMessage || conv.lastMessageText,
        lastMessageTime: conv.lastMessageAt || conv.lastMessageTime
      };
    }
    throw new Error(response.data?.message || 'Không thể tạo cuộc trò chuyện');
  },

  /**
   * Get a paginated list of conversations.
   * Exposes GET /api/chat/conversations
   */
  async getConversations(page = 0, size = 20): Promise<ConversationResponse[]> {
    const response = await notificationApi.get('/api/chat/conversations', {
      params: { page, size },
    });

    if (response.data?.code === '1000') {
      const res = response.data.result;
      let list: any[] = [];
      if (res && Array.isArray(res)) list = res;
      else if (res && res.data && Array.isArray(res.data)) list = res.data;
      else if (res && res.content && Array.isArray(res.content)) list = res.content;

      return list.map((conv: any) => ({
        ...conv,
        participantName: conv.groupName || conv.participantName || 'Trò chuyện',
        participantAvatar: conv.groupAvatarUrl || conv.participantAvatar || null,
        lastMessageText: conv.lastMessage || conv.lastMessageText,
        lastMessageTime: conv.lastMessageAt || conv.lastMessageTime
      }));
    }
    return [];
  },

  /**
   * Get messages for a given conversation.
   * Exposes GET /api/chat/conversations/{conversationId}/messages
   */
  async getMessages(conversationId: number, page = 0, size = 30): Promise<ChatMessageResponse[]> {
    const response = await notificationApi.get(`/api/chat/conversations/${conversationId}/messages`, {
      params: { page, size },
    });

    if (response.data?.code === '1000') {
      const res = response.data.result;
      if (res && Array.isArray(res)) return res;
      if (res && res.data && Array.isArray(res.data)) return res.data;
      if (res && res.content && Array.isArray(res.content)) return res.content;
      return [];
    }
    return [];
  },

  /**
   * Mark all unread messages from counterparty in a conversation as read.
   * Exposes PATCH /api/chat/conversations/{conversationId}/read
   */
  async markAsRead(conversationId: number): Promise<any> {
    const response = await notificationApi.patch(`/api/chat/conversations/${conversationId}/read`);
    if (response.data?.code === '1000') {
      return response.data.result;
    }
    throw new Error(response.data?.message || 'Không thể đánh dấu tin nhắn đã đọc');
  },

  /**
   * Create a group chat.
   * Exposes POST /api/chat/groups
   */
  async createGroup(groupName: string, groupAvatarUrl: string | null, memberUserIds: number[]): Promise<ConversationResponse> {
    const response = await notificationApi.post('/api/chat/groups', {
      groupName,
      groupAvatarUrl,
      memberUserIds
    });
    if (response.data?.code === '1000') {
      const conv = response.data.result;
      return {
        ...conv,
        participantName: conv.groupName || conv.participantName || 'Trò chuyện',
        participantAvatar: conv.groupAvatarUrl || conv.participantAvatar || null,
        lastMessageText: conv.lastMessage || conv.lastMessageText,
        lastMessageTime: conv.lastMessageAt || conv.lastMessageTime
      };
    }
    throw new Error(response.data?.message || 'Không thể tạo nhóm');
  },

  /**
   * Update group chat info.
   * Exposes PUT /api/chat/groups/{conversationId}
   */
  async updateGroup(conversationId: number, groupName: string, groupAvatarUrl: string | null): Promise<ConversationResponse> {
    const response = await notificationApi.put(`/api/chat/groups/${conversationId}`, {
      groupName,
      groupAvatarUrl
    });
    if (response.data?.code === '1000') {
      return response.data.result;
    }
    throw new Error(response.data?.message || 'Không thể cập nhật thông tin nhóm');
  },

  /**
   * Add members to group.
   * Exposes POST /api/chat/groups/{conversationId}/members
   */
  async addGroupMembers(conversationId: number, memberUserIds: number[]): Promise<any> {
    const response = await notificationApi.post(`/api/chat/groups/${conversationId}/members`, {
      memberUserIds
    });
    if (response.data?.code === '1000') {
      return response.data.result;
    }
    throw new Error(response.data?.message || 'Không thể thêm thành viên');
  },

  /**
   * Leave a group chat (regular members only).
   * Exposes DELETE /api/chat/groups/{conversationId}/leave
   */
  async leaveGroup(conversationId: number): Promise<any> {
    const response = await notificationApi.delete(`/api/chat/groups/${conversationId}/leave`);
    if (response.data?.code === '1000') {
      return response.data;
    }
    throw new Error(response.data?.message || 'Rời nhóm thất bại');
  },

  /**
   * Delete group chat (owner only).
   * Exposes DELETE /api/chat/groups/{conversationId}
   */
  async deleteGroup(conversationId: number): Promise<any> {
    const response = await notificationApi.delete(`/api/chat/groups/${conversationId}`);
    if (response.data?.code === '1000') {
      return response.data;
    }
    throw new Error(response.data?.message || 'Xóa nhóm thất bại');
  },

  /**
   * Kick/remove member from group (owner only).
   * Exposes DELETE /api/chat/groups/{conversationId}/members/{memberUserId}
   */
  async removeGroupMember(conversationId: number, memberUserId: number): Promise<any> {
    const response = await notificationApi.delete(`/api/chat/groups/${conversationId}/members/${memberUserId}`);
    if (response.data?.code === '1000') {
      return response.data.result || response.data;
    }
    throw new Error(response.data?.message || 'Không thể xóa thành viên');
  },

  /**
   * Get single conversation details.
   * Exposes GET /api/chat/conversations/{conversationId}
   */
  async getConversationDetail(conversationId: number): Promise<ConversationResponse> {
    const response = await notificationApi.get(`/api/chat/conversations/${conversationId}`);
    if (response.data?.code === '1000') {
      const conv = response.data.result;
      return {
        ...conv,
        participantName: conv.groupName || conv.participantName || 'Trò chuyện',
        participantAvatar: conv.groupAvatarUrl || conv.participantAvatar || null,
        lastMessageText: conv.lastMessage || conv.lastMessageText,
        lastMessageTime: conv.lastMessageAt || conv.lastMessageTime
      };
    }
    throw new Error(response.data?.message || 'Không thể lấy thông tin cuộc trò chuyện');
  },

  // --- FRIENDSHIP ENDPOINTS ---

  /**
   * Send friend request.
   * Exposes POST /api/friends/requests
   */
  async sendFriendRequest(recipientUserId: number): Promise<any> {
    const response = await notificationApi.post('/api/friends/requests', {
      recipientUserId
    });
    if (response.data?.code === '1000') {
      return response.data.result;
    }
    throw new Error(response.data?.message || 'Không thể gửi lời mời kết bạn');
  },

  /**
   * Accept friend request.
   * Exposes PATCH /api/friends/requests/{friendshipId}/accept
   */
  async acceptFriendRequest(friendshipId: number): Promise<any> {
    const response = await notificationApi.patch(`/api/friends/requests/${friendshipId}/accept`);
    if (response.data?.code === '1000') {
      return response.data.result;
    }
    throw new Error(response.data?.message || 'Không thể chấp nhận lời mời kết bạn');
  },

  /**
   * Reject friend request.
   * Exposes PATCH /api/friends/requests/{friendshipId}/reject
   */
  async rejectFriendRequest(friendshipId: number): Promise<any> {
    const response = await notificationApi.patch(`/api/friends/requests/${friendshipId}/reject`);
    if (response.data?.code === '1000') {
      return response.data.result;
    }
    throw new Error(response.data?.message || 'Không thể từ chối lời mời kết bạn');
  },

  /**
   * Cancel sent friend request.
   * Exposes DELETE /api/friends/requests/{friendshipId}
   */
  async cancelFriendRequest(friendshipId: number): Promise<any> {
    const response = await notificationApi.delete(`/api/friends/requests/${friendshipId}`);
    if (response.data?.code === '1000') {
      return response.data.result;
    }
    throw new Error(response.data?.message || 'Không thể hủy lời mời kết bạn');
  },

  /**
   * Unfriend.
   * Exposes DELETE /api/friends/{friendUserId}
   */
  async unfriend(friendUserId: number): Promise<any> {
    const response = await notificationApi.delete(`/api/friends/${friendUserId}`);
    if (response.data?.code === '1000') {
      return response.data.result;
    }
    throw new Error(response.data?.message || 'Không thể hủy kết bạn');
  },

  /**
   * Get friends list.
   * Exposes GET /api/friends
   */
  async getFriends(page = 0, size = 20): Promise<any[]> {
    const response = await notificationApi.get('/api/friends', {
      params: { page, size }
    });
    if (response.data?.code === '1000') {
      const res = response.data.result;
      if (res && Array.isArray(res)) return res;
      if (res && res.data && Array.isArray(res.data)) return res.data;
      if (res && res.content && Array.isArray(res.content)) return res.content;
      return [];
    }
    return [];
  },

  /**
   * Get incoming requests.
   * Exposes GET /api/friends/requests/incoming
   */
  async getIncomingRequests(page = 0, size = 20): Promise<any[]> {
    const response = await notificationApi.get('/api/friends/requests/incoming', {
      params: { page, size }
    });
    if (response.data?.code === '1000') {
      const res = response.data.result;
      if (res && Array.isArray(res)) return res;
      if (res && res.data && Array.isArray(res.data)) return res.data;
      if (res && res.content && Array.isArray(res.content)) return res.content;
      return [];
    }
    return [];
  },

  /**
   * Get outgoing requests.
   * Exposes GET /api/friends/requests/outgoing
   */
  async getOutgoingRequests(page = 0, size = 20): Promise<any[]> {
    const response = await notificationApi.get('/api/friends/requests/outgoing', {
      params: { page, size }
    });
    if (response.data?.code === '1000') {
      const res = response.data.result;
      if (res && Array.isArray(res)) return res;
      if (res && res.data && Array.isArray(res.data)) return res.data;
      if (res && res.content && Array.isArray(res.content)) return res.content;
      return [];
    }
    return [];
  },

  /**
   * Get friendship status with target user.
   * Exposes GET /api/friends/status/{targetUserId}
   */
  async getFriendshipStatus(targetUserId: number): Promise<any> {
    const response = await notificationApi.get(`/api/friends/status/${targetUserId}`);
    if (response.data?.code === '1000') {
      return response.data.result;
    }
    throw new Error(response.data?.message || 'Không thể kiểm tra trạng thái bạn bè');
  }
};
