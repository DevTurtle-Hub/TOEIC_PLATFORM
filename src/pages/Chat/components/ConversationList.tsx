import React from 'react';
import { MessageSquare } from 'lucide-react';
import { type ConversationResponse, getUserStatusConfig } from '../types';
import { Avatar } from './Avatar';

interface ConversationListProps {
  conversations: ConversationResponse[];
  selectedConversation: ConversationResponse | null;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  onSelectConversation: (conv: ConversationResponse) => void;
  onOpenCreateGroupModal: () => void;
  onOpenUserProfile: (userId: number, fullName: string, avatarUrl?: string | null, email?: string, role?: string) => void;
}

export const ConversationList: React.FC<ConversationListProps> = ({
  conversations,
  selectedConversation,
  searchQuery,
  onSearchQueryChange,
  onSelectConversation,
  onOpenCreateGroupModal,
  onOpenUserProfile,
}) => {
  const filteredConversations = conversations.filter((conv) => {
    if (!searchQuery.trim()) return true;
    const name = conv.participantName || '';
    return name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="w-80 border-r border-slate-100 flex flex-col bg-white shrink-0">
      {/* Sidebar Header */}
      <div className="p-4 bg-white flex items-center justify-between pb-2 shrink-0">
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-full bg-indigo-50 flex items-center justify-center shrink-0">
            <img src="/favicon.svg" alt="TOEIC Hero Logo" className="w-5 h-5 object-contain" />
          </div>
          <div className="text-left">
            <h4 className="font-extrabold text-[15px] text-indigo-650 leading-none">TOEIC Hero</h4>
            <span className="text-[10px] text-slate-400 font-bold tracking-wide mt-0.5 inline-block">Messenger</span>
          </div>
        </div>
        
        <div className="flex items-center gap-1.5">
          <button 
            onClick={onOpenCreateGroupModal}
            className="h-7.5 w-7.5 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg flex items-center justify-center transition cursor-pointer" 
            title="Tạo nhóm/Cuộc trò chuyện"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="px-4 py-2 shrink-0">
        <div className="relative bg-slate-100 rounded-full px-3 py-1.5 flex items-center gap-2 border border-transparent focus-within:border-slate-200 transition">
          <svg className="w-4 h-4 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            placeholder="Search conversations"
            className="bg-transparent border-none outline-none w-full text-slate-700 text-[12px] placeholder-slate-400"
          />
        </div>
      </div>
      
      {/* Conversations List */}
      <div className="flex-grow overflow-y-auto px-2 py-1 space-y-1 scrollbar-thin">
        {filteredConversations.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <MessageSquare className="w-8 h-8 mx-auto opacity-30 mb-2" />
            <p className="text-[11.5px] font-semibold">No conversations found</p>
          </div>
        ) : (
          filteredConversations.map((conv) => {
            const isSelected = selectedConversation?.conversationId === conv.conversationId;
            const hasUnread = conv.unreadCount > 0;
            const statusConfig = getUserStatusConfig((conv as any).userStatus, (conv as any).lastActiveAt);

            return (
              <div
                key={conv.conversationId}
                onClick={() => onSelectConversation(conv)}
                className={`px-3 py-2.5 rounded-xl cursor-pointer transition flex items-center gap-3 border text-left ${
                  isSelected 
                    ? 'bg-slate-100/70 border-transparent' 
                    : 'bg-white hover:bg-slate-50 border-transparent'
                }`}
              >
                {/* Avatar with dynamic status dot indicator */}
                <div 
                  onClick={(e) => {
                    e.stopPropagation();
                    if (conv.participantUserId) {
                      onOpenUserProfile(conv.participantUserId, conv.participantName, conv.participantAvatar);
                    }
                  }}
                  className="h-10 w-10 shrink-0 relative hover:scale-105 transition cursor-pointer"
                  title="Xem thông tin chi tiết"
                >
                  <div className="h-full w-full rounded-full overflow-hidden">
                    <Avatar src={conv.participantAvatar} name={conv.participantName} />
                  </div>
                  <span className={`h-2.5 w-2.5 ${statusConfig.dotClass} rounded-full border-2 border-white absolute bottom-0 right-0 z-10`} title={statusConfig.statusText} />
                </div>

                {/* Info snippet */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h6 className={`text-[12.5px] truncate ${hasUnread ? 'font-bold text-slate-900' : 'font-semibold text-slate-700'}`}>
                      {conv.participantName}
                    </h6>
                    <span className="text-[8.5px] text-slate-400 font-mono">
                      {conv.lastMessageTime ? new Date(conv.lastMessageTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                    </span>
                  </div>
                  <p className={`text-[11px] truncate mt-0.5 ${hasUnread ? 'font-bold text-slate-800' : 'text-slate-400'}`}>
                    {conv.lastMessageText || ''}
                  </p>
                </div>
                
                {/* Unread count badge */}
                {hasUnread && (
                  <span className="h-5 w-5 rounded-full bg-red-500 text-white font-extrabold text-[10px] flex items-center justify-center shrink-0 shadow-sm">
                    {conv.unreadCount}
                  </span>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
