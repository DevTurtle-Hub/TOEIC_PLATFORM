import React, { useState, useEffect } from 'react';
import { MessageSquare } from 'lucide-react';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/authStore';
import { chatService } from '@/services/chat.service';
import { profileService } from '@/services/profile.service';
import { websocketService } from '@/services/websocket.service';

import type {
  ConversationResponse,
  ChatMessage,
  UserProfileModalData,
  FriendshipStatus,
  GroupDetailData
} from './types';

import { ConversationList } from './components/ConversationList';
import { ChatRoom } from './components/ChatRoom';
import { UserProfileModal } from './components/UserProfileModal';
import { GroupDetailModal } from './components/GroupDetailModal';
import { CreateGroupModal } from './components/CreateGroupModal';

export const ChatWidget: React.FC = () => {
  const { user, isAuthenticated, accessToken } = useAuthStore();

  // Floating Chat Widget States
  const [showFloatingChat, setShowFloatingChat] = useState(false);
  const [conversations, setConversations] = useState<ConversationResponse[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<ConversationResponse | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [popupMessages, setPopupMessages] = useState<ChatMessage[]>([]);
  const [popupInput, setPopupInput] = useState('');
  const [popupTyping, setPopupTyping] = useState(false);
  const [popupLastTypingSent, setPopupLastTypingSent] = useState(0);

  // Group chat creation states
  const [showCreateGroupModal, setShowCreateGroupModal] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [groupAvatarUrl, setGroupAvatarUrl] = useState('');
  const [groupAvatarFile, setGroupAvatarFile] = useState<File | null>(null);
  const [selectedFriendsForGroup, setSelectedFriendsForGroup] = useState<number[]>([]);
  const [friendsList, setFriendsList] = useState<any[]>([]);
  const [incomingRequests, setIncomingRequests] = useState<any[]>([]);
  const [outgoingRequests, setOutgoingRequests] = useState<any[]>([]);
  const [selectedGroupDetail, setSelectedGroupDetail] = useState<GroupDetailData | null>(null);
  const [isGroupDetailLoading, setIsGroupDetailLoading] = useState(false);

  // Profile modal states
  const [profileModalUser, setProfileModalUser] = useState<UserProfileModalData | null>(null);
  const [friendshipStatus, setFriendshipStatus] = useState<FriendshipStatus | null>(null);
  const [isFriendStatusLoading, setIsFriendStatusLoading] = useState(false);

  // Calculate total unread messages across all conversations
  const totalUnreadMessages = conversations.reduce((acc, c) => acc + (c.unreadCount || 0), 0);

  const fetchConversations = async () => {
    try {
      const list = await chatService.getConversations(0, 50);
      setConversations(list);
    } catch (err) {
      console.warn('[Floating Chat] Failed to fetch conversations:', err);
    }
  };

  const fetchFriendsList = async () => {
    try {
      const list = await chatService.getFriends();
      setFriendsList(list);
    } catch (err) {
      console.warn('Failed to fetch friends list:', err);
    }
  };

  const fetchIncomingRequests = async () => {
    try {
      const list = await chatService.getIncomingRequests();
      setIncomingRequests(list);
    } catch (err) {
      console.warn('Failed to fetch incoming requests:', err);
    }
  };

  const fetchOutgoingRequests = async () => {
    try {
      const list = await chatService.getOutgoingRequests();
      setOutgoingRequests(list);
    } catch (err) {
      console.warn('Failed to fetch outgoing requests:', err);
    }
  };

  const selectConversation = async (conv: ConversationResponse) => {
    setSelectedConversation(conv);
    setConversations(prev =>
      prev.map(c =>
        c.conversationId === conv.conversationId
          ? { ...c, unreadCount: 0 }
          : c
      )
    );
    try {
      const msgs = await chatService.getMessages(conv.conversationId);
      const reversed = [...msgs].reverse();
      setPopupMessages(reversed.map(msg => ({
        sender: msg.mine ? 'student' : 'teacher',
        text: msg.text || '',
        image: msg.imageUrl || undefined,
        time: new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: msg.status === 'READ' ? 'read' : 'sent',
        messageId: msg.messageId
      })));
      await chatService.markAsRead(conv.conversationId);
    } catch (err) {
      console.warn('[Floating Chat] Failed to load messages:', err);
    }
  };

  const handleOpenUserProfile = async (userId: number, fullName: string, avatarUrl: string | null = null, email?: string, role?: string) => {
    setSelectedGroupDetail(null);
    setProfileModalUser({ userId, fullName, avatarUrl, email, role });
    setIsFriendStatusLoading(true);
    try {
      const [status, fullProfile] = await Promise.all([
        chatService.getFriendshipStatus(userId).catch(() => null),
        profileService.getUserProfile(userId).catch(() => null)
      ]);
      if (status) setFriendshipStatus(status);
      
      if (fullProfile) {
        setProfileModalUser(prev => prev ? {
          ...prev,
          fullName: fullProfile.fullName || prev.fullName,
          avatarUrl: fullProfile.avatarUrl || prev.avatarUrl,
          email: fullProfile.email || prev.email,
          phoneNumber: fullProfile.phone || (fullProfile as any).phoneNumber || prev.phoneNumber,
          gender: (fullProfile as any).gender,
          address: fullProfile.address,
          bio: fullProfile.bio,
          userStatus: (fullProfile as any).userStatus || (fullProfile as any).status || (status?.friends ? 'ONLINE' : 'OFFLINE'),
          lastActiveAt: (fullProfile as any).lastActiveAt || (fullProfile as any).updatedAt || null
        } : null);
      }

      if (status?.friends) {
        const list = await chatService.getFriends();
        const found = list.find(f => f.userId === userId);
        if (found) {
          setProfileModalUser(prev => prev ? {
            ...prev,
            phoneNumber: found.phoneNumber || prev.phoneNumber,
            email: found.email || prev.email,
            role: found.role || prev.role
          } : null);
        }
      }
    } catch (err) {
      console.warn('Failed to load friendship status:', err);
    } finally {
      setIsFriendStatusLoading(false);
    }
  };

  const handleOpenGroupDetail = async (conversationId: number) => {
    setProfileModalUser(null);
    setSelectedGroupDetail({ conversationId, groupName: selectedConversation?.participantName || 'Nhóm' });
    setIsGroupDetailLoading(true);
    try {
      const detail = await chatService.getConversationDetail(conversationId);
      setSelectedGroupDetail(detail);
    } catch (err) {
      console.warn('Failed to load group details:', err);
    } finally {
      setIsGroupDetailLoading(false);
    }
  };

  const handleSendFriendRequest = async (targetUserId: number) => {
    try {
      await chatService.sendFriendRequest(targetUserId);
      toast.success('Đã gửi lời mời kết bạn');
      const status = await chatService.getFriendshipStatus(targetUserId);
      setFriendshipStatus(status);
      fetchOutgoingRequests();
    } catch (err: any) {
      toast.error(err.message || 'Không thể gửi lời mời kết bạn');
    }
  };

  const handleAcceptFriendRequest = async (friendshipId: number, targetUserId: number) => {
    try {
      await chatService.acceptFriendRequest(friendshipId);
      toast.success('Đã chấp nhận lời mời kết bạn');
      const status = await chatService.getFriendshipStatus(targetUserId);
      setFriendshipStatus(status);
      fetchFriendsList();
      fetchIncomingRequests();
    } catch (err: any) {
      toast.error(err.message || 'Không thể chấp nhận lời mời');
    }
  };

  const handleRejectFriendRequest = async (friendshipId: number, targetUserId: number) => {
    try {
      await chatService.rejectFriendRequest(friendshipId);
      toast.info('Đã từ chối lời mời kết bạn');
      const status = await chatService.getFriendshipStatus(targetUserId);
      setFriendshipStatus(status);
      fetchIncomingRequests();
    } catch (err: any) {
      toast.error(err.message || 'Không thể từ chối lời mời');
    }
  };

  const handleCancelFriendRequest = async (friendshipId: number, targetUserId: number) => {
    try {
      await chatService.cancelFriendRequest(friendshipId);
      toast.info('Đã hủy lời mời kết bạn');
      const status = await chatService.getFriendshipStatus(targetUserId);
      setFriendshipStatus(status);
      fetchOutgoingRequests();
    } catch (err: any) {
      toast.error(err.message || 'Không thể hủy lời mời');
    }
  };

  const handleUnfriend = async (friendUserId: number) => {
    try {
      await chatService.unfriend(friendUserId);
      toast.info('Đã hủy kết bạn');
      const status = await chatService.getFriendshipStatus(friendUserId);
      setFriendshipStatus(status);
      fetchFriendsList();
    } catch (err: any) {
      toast.error(err.message || 'Không thể hủy kết bạn');
    }
  };

  const handleLeaveGroup = async (conversationId: number) => {
    if (!window.confirm('Bạn có chắc chắn muốn rời nhóm này?')) return;
    try {
      const res = await chatService.leaveGroup(conversationId);
      toast.success(res?.message || 'Rời nhóm thành công.');
      setConversations(prev => prev.filter(c => c.conversationId !== conversationId));
      if (selectedConversation?.conversationId === conversationId) {
        setSelectedConversation(null);
      }
      setSelectedGroupDetail(null);
    } catch (err: any) {
      toast.error(err.message || 'Rời nhóm thất bại');
    }
  };

  const handleDeleteGroup = async (conversationId: number) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa nhóm này? Tất cả tin nhắn nhóm sẽ bị xóa.')) return;
    try {
      const res = await chatService.deleteGroup(conversationId);
      toast.success(res?.message || 'Xóa nhóm thành công.');
      setConversations(prev => prev.filter(c => c.conversationId !== conversationId));
      if (selectedConversation?.conversationId === conversationId) {
        setSelectedConversation(null);
      }
      setSelectedGroupDetail(null);
    } catch (err: any) {
      toast.error(err.message || 'Xóa nhóm thất bại');
    }
  };

  const handleKickGroupMember = async (conversationId: number, memberUserId: number) => {
    const targetMember = selectedGroupDetail?.members?.find(m => m.userId === memberUserId);
    if (!window.confirm(`Bạn có chắc chắn muốn xóa ${targetMember?.fullName || 'thành viên này'} khỏi nhóm?`)) return;
    try {
      await chatService.removeGroupMember(conversationId, memberUserId);
      toast.success(`Đã xóa ${targetMember?.fullName || 'thành viên'} khỏi nhóm.`);
      const updatedDetail = await chatService.getConversationDetail(conversationId);
      setSelectedGroupDetail(updatedDetail);
    } catch (err: any) {
      toast.error(err.message || 'Không thể xóa thành viên khỏi nhóm');
    }
  };

  const handleToggleSelectFriend = (userId: number) => {
    setSelectedFriendsForGroup(prev =>
      prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
    );
  };

  const handleCreateGroupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim() || selectedFriendsForGroup.length === 0) return;

    try {
      let finalAvatarUrl = groupAvatarUrl;
      if (groupAvatarFile) {
        finalAvatarUrl = await chatService.uploadImage(groupAvatarFile);
      }

      const newConv = await chatService.createGroup(
        groupName.trim(),
        finalAvatarUrl || null,
        selectedFriendsForGroup
      );

      toast.success(`Đã tạo nhóm "${groupName}" thành công!`);
      setGroupName('');
      setGroupAvatarUrl('');
      setGroupAvatarFile(null);
      setSelectedFriendsForGroup([]);
      setShowCreateGroupModal(false);
      await fetchConversations();
      selectConversation(newConv);
    } catch (err: any) {
      toast.error(err.message || 'Lỗi khi tạo nhóm');
    }
  };

  // Setup WebSocket connection and listeners
  useEffect(() => {
    if (!isAuthenticated || !accessToken) return;

    fetchConversations();
    fetchFriendsList();
    fetchIncomingRequests();
    fetchOutgoingRequests();

    let unsubChat: (() => void) | null = null;
    let unsubTyping: (() => void) | null = null;
    let unsubStatus: (() => void) | null = null;

    if (isAuthenticated && accessToken) {
      websocketService.connect(
        accessToken,
        undefined,
        () => {},
        () => {}
      );

      unsubChat = websocketService.addChatListener((msg: any) => {
        const currentUserId = user?.id || user?.userId;
        const isMine = msg.mine !== undefined 
          ? msg.mine 
          : (msg.senderId && currentUserId && Number(msg.senderId) === Number(currentUserId));
        const isNotMe = !isMine;
        
        if (selectedConversation && msg.conversationId === selectedConversation.conversationId) {
          setPopupMessages(prev => {
            if (prev.some(m => m.messageId === msg.messageId)) return prev;

            const tempIdx = prev.findIndex(m => 
              m.messageId && m.messageId < 0 && 
              (msg.imageUrl ? m.image !== undefined : m.text === msg.text)
            );

            const mapped: ChatMessage = {
              sender: isMine ? 'student' : 'teacher',
              text: msg.text || '',
              image: msg.imageUrl || undefined,
              time: new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              status: msg.status === 'READ' ? 'read' : 'sent',
              messageId: msg.messageId
            };

            if (tempIdx > -1) {
              const updated = [...prev];
              updated[tempIdx] = mapped;
              return updated;
            }

            return [...prev, mapped];
          });

          chatService.markAsRead(msg.conversationId).catch(() => {});
        }

        if (isNotMe && (!selectedConversation || msg.conversationId !== selectedConversation.conversationId)) {
          toast.info(`Tin nhắn mới từ ${msg.senderName || 'Người dùng'}`, {
            description: msg.imageUrl ? '📷 [Hình ảnh]' : msg.text,
            action: {
              label: 'Xem',
              onClick: () => {
                setShowFloatingChat(true);
                selectConversation({
                  conversationId: msg.conversationId,
                  participantUserId: msg.senderId,
                  participantName: msg.senderName,
                  participantAvatar: null,
                  lastMessageText: msg.text,
                  lastMessageTime: msg.createdAt,
                  unreadCount: 0
                });
              }
            },
            duration: 5000
          });
        }

        setConversations(prev => {
          const idx = prev.findIndex(c => c.conversationId === msg.conversationId);
          if (idx > -1) {
            const list = [...prev];
            list[idx] = {
              ...list[idx],
              lastMessageText: msg.text || '📷 [Hình ảnh]',
              lastMessageTime: msg.createdAt,
              unreadCount: (isMine || (selectedConversation && msg.conversationId === selectedConversation.conversationId)) 
                ? 0 
                : (list[idx].unreadCount || 0) + 1
            };
            return [list[idx], ...list.filter((_, i) => i !== idx)];
          } else {
            fetchConversations();
            return prev;
          }
        });
      });

      unsubTyping = websocketService.addTypingListener((event: any) => {
        if (selectedConversation && event.conversationId === selectedConversation.conversationId && event.senderId !== user?.id) {
          setPopupTyping(event.isTyping);
        }
      });

      unsubStatus = websocketService.addStatusListener((event: any) => {
        if (selectedConversation && event.conversationId === selectedConversation.conversationId) {
          setPopupMessages(prev =>
            prev.map(m =>
              m.sender === 'student'
                ? { ...m, status: event.status === 'READ' ? 'read' : 'sent' }
                : m
            )
          );
        }
      });
    }

    return () => {
      if (unsubChat) unsubChat();
      if (unsubTyping) unsubTyping();
      if (unsubStatus) unsubStatus();
    };
  }, [isAuthenticated, accessToken, selectedConversation, user?.id]);

  useEffect(() => {
    if (showFloatingChat && isAuthenticated) {
      fetchConversations();
      fetchFriendsList();
    }
  }, [showFloatingChat, isAuthenticated]);

  const handlePopupSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!popupInput.trim() || !selectedConversation) return;

    const tempId = -Date.now();
    const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const tempMsg: ChatMessage = {
      sender: 'student',
      text: popupInput,
      time: currentTime,
      status: 'sent',
      messageId: tempId
    };
    setPopupMessages(prev => [...prev, tempMsg]);

    websocketService.send('/app/chat/send', {
      conversationId: selectedConversation.conversationId,
      text: popupInput,
      imageUrl: null
    });

    setPopupInput('');
  };

  const handlePopupTypingChange = (val: string) => {
    setPopupInput(val);
    if (!selectedConversation) return;
    const now = Date.now();
    if (now - popupLastTypingSent > 1500) {
      setPopupLastTypingSent(now);
      websocketService.send('/app/chat/typing', {
        conversationId: selectedConversation.conversationId,
        isTyping: true
      });
    }
  };

  const handlePopupImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedConversation) return;

    const tempId = -Date.now();
    const tempUrl = URL.createObjectURL(file);
    const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const tempMsg: ChatMessage = {
      sender: 'student',
      text: '',
      image: tempUrl,
      time: currentTime,
      status: 'sent',
      messageId: tempId
    };
    setPopupMessages(prev => [...prev, tempMsg]);

    try {
      const imageUrl = await chatService.uploadImage(file);
      websocketService.send('/app/chat/send', {
        conversationId: selectedConversation.conversationId,
        text: '',
        imageUrl
      });
    } catch (err: any) {
      toast.error('Gửi ảnh thất bại: ' + err.message);
      setPopupMessages(prev => prev.filter(m => m.messageId !== tempId));
    }
    e.target.value = '';
  };

  if (!isAuthenticated) return null;

  return (
    <>
      {/* Floating Messenger Trigger Button */}
      <button
        onClick={() => {
          setShowFloatingChat(!showFloatingChat);
          setSelectedConversation(null);
        }}
        className="h-12 w-12 bg-[#2F6CF6] hover:bg-[#1E56D3] text-white flex items-center justify-center rounded-full shadow-lg transition duration-200 hover:scale-105 active:scale-95 cursor-pointer fixed bottom-6 right-6 z-40 border border-blue-400/10"
        title="Mở hộp thư chat Messenger"
      >
        <MessageSquare className="w-5 h-5 stroke-[2]" />
        {totalUnreadMessages > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 bg-[#FF3B30] rounded-full border border-white flex items-center justify-center text-[8.5px] font-extrabold text-white shadow-sm animate-pulse">
            {totalUnreadMessages >= 10 ? '99+' : totalUnreadMessages}
          </span>
        )}
      </button>

      {/* Main Centered Floating Chat Dialog */}
      {showFloatingChat && (
        <div 
          onClick={() => {
            setShowFloatingChat(false);
            setSelectedConversation(null);
          }}
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2.5px] z-50 flex items-center justify-center p-4"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl h-[720px] max-h-[88vh] flex overflow-hidden text-slate-850 animate-scaleIn relative border border-slate-100"
          >
            {/* Left panel: Conversations Sidebar */}
            <ConversationList
              conversations={conversations}
              selectedConversation={selectedConversation}
              searchQuery={searchQuery}
              onSearchQueryChange={setSearchQuery}
              onSelectConversation={selectConversation}
              onOpenCreateGroupModal={() => setShowCreateGroupModal(true)}
              onOpenUserProfile={handleOpenUserProfile}
            />

            {/* Right panel: Active Chat Room */}
            <ChatRoom
              selectedConversation={selectedConversation}
              popupMessages={popupMessages}
              popupInput={popupInput}
              popupTyping={popupTyping}
              onCloseChat={() => setShowFloatingChat(false)}
              onOpenUserProfile={handleOpenUserProfile}
              onOpenGroupDetail={handleOpenGroupDetail}
              onTypingChange={handlePopupTypingChange}
              onSendMessage={handlePopupSend}
              onImageChange={handlePopupImageChange}
            />
          </div>
        </div>
      )}

      {/* Create Group Chat Modal */}
      <CreateGroupModal
        isOpen={showCreateGroupModal}
        groupName={groupName}
        groupAvatarFile={groupAvatarFile}
        selectedFriendsForGroup={selectedFriendsForGroup}
        friendsList={friendsList}
        onClose={() => {
          setShowCreateGroupModal(false);
          setGroupName('');
          setGroupAvatarUrl('');
          setGroupAvatarFile(null);
          setSelectedFriendsForGroup([]);
        }}
        onGroupNameChange={setGroupName}
        onGroupAvatarFileChange={setGroupAvatarFile}
        onToggleSelectFriend={handleToggleSelectFriend}
        onSubmit={handleCreateGroupSubmit}
      />

      {/* Group Details Popup Modal */}
      <GroupDetailModal
        groupDetail={selectedGroupDetail}
        isLoading={isGroupDetailLoading}
        currentUserId={user?.id || user?.userId}
        onClose={() => setSelectedGroupDetail(null)}
        onOpenUserProfile={handleOpenUserProfile}
        onLeaveGroup={handleLeaveGroup}
        onDeleteGroup={handleDeleteGroup}
        onKickMember={handleKickGroupMember}
      />

      {/* User Profile Details Popup Modal (Avatar Left & Borderless Clean Info) */}
      <UserProfileModal
        profileUser={profileModalUser}
        friendshipStatus={friendshipStatus}
        isFriendStatusLoading={isFriendStatusLoading}
        onClose={() => setProfileModalUser(null)}
        onSendFriendRequest={handleSendFriendRequest}
        onAcceptFriendRequest={handleAcceptFriendRequest}
        onRejectFriendRequest={handleRejectFriendRequest}
        onCancelFriendRequest={handleCancelFriendRequest}
        onUnfriend={handleUnfriend}
      />
    </>
  );
};

export default ChatWidget;
