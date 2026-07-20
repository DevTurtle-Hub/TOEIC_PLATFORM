import React, { useRef, useEffect, useState } from 'react';
import { Smile, Send, X, Paperclip, Image as ImageIcon } from 'lucide-react';
import { type ConversationResponse, type ChatMessage, getUserStatusConfig } from '../types';
import { Avatar } from './Avatar';

const EMOJI_CATEGORIES = [
  {
    name: 'Cảm xúc & Biểu cảm',
    emojis: ['😊', '😂', '😍', '🥳', '😎', '😮', '😢', '😭', '😡', '🤔', '😴', '😇', '🤗', '🤪']
  },
  {
    name: 'Tương tác & Thả tim',
    emojis: ['👍', '👎', '👏', '🙏', '❤️', '💖', '🔥', '🎉', '💯', '⭐', '🎯', '🚀', '🎁', '💪']
  },
  {
    name: 'Học tập & TOEIC',
    emojis: ['📚', '✍️', '💡', '🎓', '💻', '📝', '📖', '💬', '🏆', '📌', '⏱️', '✅']
  }
];

interface ChatRoomProps {
  selectedConversation: ConversationResponse | null;
  popupMessages: ChatMessage[];
  popupInput: string;
  popupTyping: boolean;
  onCloseChat: () => void;
  onOpenUserProfile: (userId: number, fullName: string, avatarUrl?: string | null, email?: string, role?: string) => void;
  onOpenGroupDetail: (conversationId: number) => void;
  onTypingChange: (val: string) => void;
  onSendMessage: (e: React.FormEvent) => void;
  onImageChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const ChatRoom: React.FC<ChatRoomProps> = ({
  selectedConversation,
  popupMessages,
  popupInput,
  popupTyping,
  onCloseChat,
  onOpenUserProfile,
  onOpenGroupDetail,
  onTypingChange,
  onSendMessage,
  onImageChange,
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const emojiPickerRef = useRef<HTMLDivElement>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [popupMessages, popupTyping]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(e.target as Node)) {
        setShowEmojiPicker(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectEmoji = (emoji: string) => {
    onTypingChange(popupInput + emoji);
  };

  if (!selectedConversation) {
    return (
      <div className="flex-grow flex flex-col items-center justify-center text-center p-8 bg-slate-50/10 relative">
        <button 
          onClick={onCloseChat}
          className="absolute top-4 right-4 h-7 w-7 text-slate-400 hover:text-slate-650 hover:bg-slate-100 rounded-lg flex items-center justify-center transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="h-14 w-14 bg-indigo-50 rounded-2xl flex items-center justify-center mb-3 border border-indigo-100/50">
          <img src="/favicon.svg" alt="TOEIC Hero Logo" className="w-8 h-8 object-contain animate-bounce" />
        </div>
        <h4 className="font-extrabold text-[14.5px] text-slate-800">TOEIC Hero Messenger</h4>
        <p className="text-[11.5px] text-slate-400 mt-1 max-w-[280px] leading-relaxed">
          Hãy chọn một cuộc hội thoại từ danh sách bên trái để gửi tin nhắn, nhận tài liệu học tập, hoặc trao đổi với đối tác trong thời gian thực.
        </p>
      </div>
    );
  }

  const statusConfig = getUserStatusConfig(
    (selectedConversation as any).userStatus,
    (selectedConversation as any).lastActiveAt
  );

  return (
    <div className="flex-1 flex min-w-0">
      <div className="flex-1 flex flex-col min-w-0">
        <div className="p-3 border-b border-slate-100 flex items-center justify-between bg-white shrink-0">
          <div 
            onClick={() => {
              if (selectedConversation.participantUserId) {
                onOpenUserProfile(
                  selectedConversation.participantUserId, 
                  selectedConversation.participantName, 
                  selectedConversation.participantAvatar
                );
              } else {
                onOpenGroupDetail(selectedConversation.conversationId);
              }
            }}
            className="flex items-center gap-3 text-left cursor-pointer hover:opacity-85 transition group"
            title="Xem thông tin chi tiết"
          >
            <div className="h-9 w-9 shrink-0 relative">
              <div className="h-full w-full rounded-full overflow-hidden group-hover:scale-105 transition">
                <Avatar src={selectedConversation.participantAvatar} name={selectedConversation.participantName} />
              </div>
              <span className={`h-2.5 w-2.5 ${statusConfig.dotClass} rounded-full border-2 border-white absolute bottom-0 right-0 z-10`} title={statusConfig.statusText} />
            </div>

            <div>
              <h5 className="font-extrabold text-[13.5px] text-slate-900 leading-tight">
                {selectedConversation.participantName}
              </h5>
              <span className="text-[10px] text-slate-500 font-medium">{statusConfig.statusText}</span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button 
              onClick={onCloseChat}
              className="h-8 w-8 text-slate-400 hover:text-slate-650 hover:bg-slate-100 rounded-lg flex items-center justify-center transition cursor-pointer"
              title="Đóng chat"
            >
              <X className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F8F9FB] scrollbar-thin">
          {popupMessages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 py-10">
              <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center mb-2">
                <Smile className="w-6 h-6 text-slate-300" />
              </div>
              <p className="text-[12px] font-bold text-slate-600">Bắt đầu cuộc trò chuyện!</p>
              <p className="text-[10.5px] text-slate-400 mt-0.5">Gửi tin nhắn chào hỏi để trao đổi trực tiếp.</p>
            </div>
          ) : (
            popupMessages.map((msg, index) => {
              const isMine = msg.sender === 'student';
              return (
                <div 
                  key={msg.messageId || index} 
                  className={`flex items-end gap-2 text-left ${isMine ? 'justify-end' : 'justify-start'}`}
                >
                  {!isMine && (
                    <div className="h-7 w-7 rounded-full overflow-hidden shrink-0 mb-0.5">
                      <Avatar src={selectedConversation.participantAvatar} name={selectedConversation.participantName} />
                    </div>
                  )}

                  <div className={`max-w-[75%] flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                    <div 
                      className={`px-3.5 py-2 rounded-2xl text-[12.5px] shadow-sm leading-relaxed ${
                        isMine 
                          ? 'bg-[#2F6CF6] text-white rounded-br-xs font-medium' 
                          : 'bg-white text-slate-800 border border-slate-200/60 rounded-bl-xs'
                      }`}
                    >
                      {msg.image && (
                        <img 
                          src={msg.image} 
                          alt="Đính kèm" 
                          className="max-w-xs max-h-60 rounded-lg mb-1 object-cover cursor-pointer hover:opacity-95 transition"
                          onClick={() => window.open(msg.image, '_blank')}
                        />
                      )}
                      {msg.text && <div>{msg.text}</div>}
                    </div>

                    <div className="flex items-center gap-1 mt-1 px-1">
                      <span className="text-[8.5px] text-slate-400 font-mono">{msg.time}</span>
                      {isMine && (
                        <span className="text-[8.5px] font-bold text-[#2F6CF6]">
                          {msg.status === 'read' ? '✓✓ Đã đọc' : '✓ Đã gửi'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}

          {popupTyping && (
            <div className="flex items-center gap-2 max-w-[85%] animate-pulse">
              <div className="h-6 w-6 rounded-full overflow-hidden shrink-0">
                <Avatar src={selectedConversation.participantAvatar} name={selectedConversation.participantName} />
              </div>
              <div className="bg-[#EBF0F5] rounded-2xl rounded-tl-none p-2 shadow-sm flex flex-col gap-1 text-left">
                <span className="text-[8px] text-slate-500 font-bold select-none uppercase tracking-wider">Đang soạn tin...</span>
                <div className="flex items-center gap-1 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#6D4AFF] animate-bounce duration-300" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#6D4AFF] animate-bounce duration-300" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#6D4AFF] animate-bounce duration-300" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <div className="p-3 border-t border-slate-100 bg-white shrink-0 relative">
          
          {showEmojiPicker && (
            <div 
              ref={emojiPickerRef}
              className="absolute bottom-16 right-12 bg-white rounded-2xl shadow-2xl border border-slate-200/80 p-3.5 w-72 z-50 animate-scaleIn flex flex-col gap-2.5 text-left"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                <span className="text-[11.5px] font-extrabold text-slate-700">Biểu tượng & Emoji</span>
                <button 
                  type="button"
                  onClick={() => setShowEmojiPicker(false)}
                  className="text-slate-400 hover:text-slate-600 p-0.5 rounded-full"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="max-h-52 overflow-y-auto scrollbar-thin space-y-2 pr-0.5">
                {EMOJI_CATEGORIES.map((cat) => (
                  <div key={cat.name}>
                    <span className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                      {cat.name}
                    </span>
                    <div className="grid grid-cols-7 gap-1">
                      {cat.emojis.map((emoji) => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => handleSelectEmoji(emoji)}
                          className="h-7 w-7 flex items-center justify-center text-[16px] hover:bg-slate-100 rounded-lg transition active:scale-125 cursor-pointer"
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <form onSubmit={onSendMessage} className="bg-slate-100/80 border border-slate-200/60 rounded-full px-3.5 py-1.5 flex items-center gap-2 focus-within:border-[#2F6CF6]/60 focus-within:bg-white focus-within:ring-2 focus-within:ring-[#2F6CF6]/10 transition duration-150">
            
            <input 
              type="text" 
              value={popupInput}
              onChange={(e) => onTypingChange(e.target.value)}
              placeholder={`Nhập tin nhắn tới ${selectedConversation.participantName}...`}
              className="flex-1 bg-transparent border-none outline-none text-[12.5px] text-slate-800 placeholder-slate-400"
            />

            <div className="flex items-center gap-1 shrink-0">
              <button 
                type="button"
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                className={`h-8 w-8 flex items-center justify-center rounded-full transition cursor-pointer active:scale-95 ${
                  showEmojiPicker ? 'text-amber-500 bg-amber-50' : 'text-slate-500 hover:text-amber-500 hover:bg-slate-200/60'
                }`}
                title="Bảng biểu tượng Emoji"
              >
                <Smile className="w-4.5 h-4.5 stroke-[2]" />
              </button>

              <input 
                type="file" 
                id="popup-chat-image-input" 
                accept="image/*" 
                onChange={onImageChange} 
                className="hidden" 
              />
              <button 
                type="button"
                onClick={() => document.getElementById('popup-chat-image-input')?.click()}
                className="h-8 w-8 text-slate-500 hover:text-[#2F6CF6] hover:bg-slate-2-[#2F6CF6]/10 flex items-center justify-center rounded-full transition cursor-pointer active:scale-95"
                title="Gửi hình ảnh"
              >
                <ImageIcon className="w-4.5 h-4.5 stroke-[2]" />
              </button>

              <button 
                type="submit"
                disabled={!popupInput.trim()}
                className="h-8 w-8 bg-[#2F6CF6] hover:bg-[#1E56D3] disabled:opacity-40 text-white flex items-center justify-center rounded-full transition cursor-pointer shrink-0 shadow-md shadow-blue-500/20 active:scale-95 ml-1"
                title="Gửi tin nhắn"
              >
                <Send className="w-3.5 h-3.5 stroke-[2.2]" />
              </button>
            </div>
          </form>
          
          <div className="text-[9px] text-slate-400 mt-1.5 text-center select-none font-medium">
            Enter để gửi • Shift + Enter để xuống dòng
          </div>
        </div>
      </div>
    </div>
  );
};
