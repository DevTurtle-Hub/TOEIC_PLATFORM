import React from 'react';
import { X, Mail, Phone, MapPin, User, Sparkles } from 'lucide-react';
import { type UserProfileModalData, type FriendshipStatus, getUserStatusConfig } from '../types';
import { Avatar } from './Avatar';

interface UserProfileModalProps {
  profileUser: UserProfileModalData | null;
  friendshipStatus: FriendshipStatus | null;
  isFriendStatusLoading: boolean;
  onClose: () => void;
  onSendFriendRequest: (userId: number) => void;
  onAcceptFriendRequest: (friendshipId: number, targetUserId: number) => void;
  onRejectFriendRequest: (friendshipId: number, targetUserId: number) => void;
  onCancelFriendRequest: (friendshipId: number, targetUserId: number) => void;
  onUnfriend: (userId: number) => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  profileUser,
  friendshipStatus,
  isFriendStatusLoading,
  onClose,
  onSendFriendRequest,
  onAcceptFriendRequest,
  onRejectFriendRequest,
  onCancelFriendRequest,
  onUnfriend
}) => {
  if (!profileUser) return null;

  const statusConfig = getUserStatusConfig(profileUser.userStatus, profileUser.lastActiveAt);

  return (
    <div 
      onClick={onClose}
      className="fixed inset-0 bg-slate-900/60 backdrop-blur-[3px] z-[70] flex items-center justify-center p-4 animate-fadeIn"
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-6 text-slate-800 animate-scaleIn relative border border-slate-100/80 flex flex-col gap-5 text-left"
      >
        {/* Close Button */}
        <button 
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 hover:bg-slate-100/70 p-2 rounded-full transition cursor-pointer"
          title="Đóng"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header: Avatar on Left, Name & Role on Right */}
        <div className="flex items-center gap-4 border-b border-slate-100 pb-5 pr-8">
          {/* Avatar (Left) */}
          <div className="relative h-20 w-20 shrink-0">
            <div className="h-full w-full rounded-full overflow-hidden shadow-md">
              <Avatar src={profileUser.avatarUrl} name={profileUser.fullName} />
            </div>
            {/* Status Dot: Green = ONLINE, Red = STUDYING, Gray = OFFLINE */}
            <span 
              className={`h-4.5 w-4.5 ${statusConfig.dotClass} rounded-full border-2 border-white absolute bottom-0 right-0 z-10 shadow-sm`} 
              title={statusConfig.statusText} 
            />
          </div>

          {/* Name & Role Details (Right) */}
          <div className="flex-1 min-w-0">
            <h3 className="font-black text-[18px] text-slate-950 truncate leading-tight" title={profileUser.fullName}>
              {profileUser.fullName}
            </h3>
            
            {/* Status Text (e.g. Đang hoạt động / Đang trong lớp học / Hoạt động 15 phút trước) */}
            <p className="text-[11.5px] font-semibold text-slate-500 mt-0.5 truncate">
              {statusConfig.statusText}
            </p>

            <div className="flex items-center gap-2 mt-1.5 flex-wrap">
              <span className="px-3 py-0.5 bg-indigo-50 text-[#2F6CF6] text-[10px] font-extrabold rounded-full uppercase tracking-wider border border-indigo-100/60">
                {profileUser.role === 'TEACHER' || profileUser.role === 'teacher' ? 'Giáo viên' : 'Học sinh'}
              </span>
              {friendshipStatus?.friends && (
                <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-600 text-[10px] font-extrabold rounded-full flex items-center gap-1 border border-emerald-100">
                  ✓ Bạn bè
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Profile Information List (Clean, Borderless Style) */}
        <div className="flex flex-col gap-3.5 text-[13px]">
          {/* Email (Required) */}
          <div className="flex items-start gap-3 text-slate-700">
            <div className="h-8 w-8 rounded-full bg-indigo-50 flex items-center justify-center text-[#2F6CF6] shrink-0 mt-0.5">
              <Mail className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Email</span>
              <span className="font-semibold text-slate-800 truncate block mt-0.5" title={profileUser.email}>
                {profileUser.email || 'Chưa cập nhật'}
              </span>
            </div>
          </div>

          {/* Phone (Required) */}
          <div className="flex items-start gap-3 text-slate-700">
            <div className="h-8 w-8 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0 mt-0.5">
              <Phone className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Số điện thoại</span>
              <span className="font-semibold text-slate-800 block mt-0.5">
                {profileUser.phoneNumber || 'Chưa cập nhật'}
              </span>
            </div>
          </div>

          {/* Gender (Optional - only show if set) */}
          {profileUser.gender && (
            <div className="flex items-start gap-3 text-slate-700 animate-fadeIn">
              <div className="h-8 w-8 rounded-full bg-purple-50 flex items-center justify-center text-purple-600 shrink-0 mt-0.5">
                <User className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Giới tính</span>
                <span className="font-semibold text-slate-800 block mt-0.5">
                  {profileUser.gender === 'MALE' || profileUser.gender === 'NAM' || profileUser.gender === 'male' || profileUser.gender === 'Nam'
                    ? 'Nam'
                    : profileUser.gender === 'FEMALE' || profileUser.gender === 'NỮ' || profileUser.gender === 'female' || profileUser.gender === 'Nữ'
                    ? 'Nữ'
                    : profileUser.gender}
                </span>
              </div>
            </div>
          )}

          {/* Address (Optional - only show if set) */}
          {profileUser.address && (
            <div className="flex items-start gap-3 text-slate-700 animate-fadeIn">
              <div className="h-8 w-8 rounded-full bg-rose-50 flex items-center justify-center text-rose-500 shrink-0 mt-0.5">
                <MapPin className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Địa chỉ</span>
                <span className="font-semibold text-slate-800 leading-snug block mt-0.5">
                  {profileUser.address}
                </span>
              </div>
            </div>
          )}

          {/* Bio (Optional - only show if set) */}
          {profileUser.bio && (
            <div className="flex items-start gap-3 text-slate-700 animate-fadeIn">
              <div className="h-8 w-8 rounded-full bg-amber-50 flex items-center justify-center text-amber-500 shrink-0 mt-0.5">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Tiểu sử</span>
                <p className="font-medium text-slate-600 text-[12px] leading-relaxed mt-0.5 italic">
                  "{profileUser.bio}"
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Friendship Status Action Buttons */}
        <div className="w-full border-t border-slate-100 pt-4 mt-1 flex flex-col gap-2">
          {isFriendStatusLoading ? (
            <div className="py-2.5 text-center text-[12px] text-slate-400 font-medium animate-pulse">
              Đang kiểm tra trạng thái bạn bè...
            </div>
          ) : friendshipStatus ? (
            <>
              {/* Case 1: Already Friends */}
              {friendshipStatus.friends && (
                <button
                  type="button"
                  onClick={() => onUnfriend(profileUser.userId)}
                  className="w-full py-2.5 border border-red-200 text-red-500 hover:bg-red-50 rounded-2xl text-[12px] font-bold transition cursor-pointer active:scale-95"
                >
                  Hủy kết bạn
                </button>
              )}

              {/* Case 2: Outgoing Request Pending */}
              {friendshipStatus.pending && friendshipStatus.outgoing && (
                <button
                  type="button"
                  onClick={() => onCancelFriendRequest(friendshipStatus.friendshipId!, profileUser.userId)}
                  className="w-full py-2.5 border border-red-200 text-red-500 hover:bg-red-50 rounded-2xl text-[12px] font-bold transition cursor-pointer active:scale-95"
                >
                  Hủy lời mời kết bạn
                </button>
              )}

              {/* Case 3: Incoming Request Pending */}
              {friendshipStatus.pending && friendshipStatus.incoming && (
                <div className="flex gap-2.5 w-full">
                  <button
                    type="button"
                    onClick={() => onAcceptFriendRequest(friendshipStatus.friendshipId!, profileUser.userId)}
                    className="flex-1 py-2.5 bg-[#2F6CF6] hover:bg-[#1E56D3] text-white rounded-2xl text-[12px] font-bold transition cursor-pointer active:scale-95 shadow-md shadow-blue-500/10"
                  >
                    Chấp nhận lời mời
                  </button>
                  <button
                    type="button"
                    onClick={() => onRejectFriendRequest(friendshipStatus.friendshipId!, profileUser.userId)}
                    className="flex-1 py-2.5 border border-slate-200 text-slate-600 hover:bg-slate-100 rounded-2xl text-[12px] font-bold transition cursor-pointer active:scale-95"
                  >
                    Từ chối
                  </button>
                </div>
              )}

              {/* Case 4: No connection */}
              {!friendshipStatus.friends && !friendshipStatus.pending && (
                <button
                  type="button"
                  onClick={() => onSendFriendRequest(profileUser.userId)}
                  className="w-full py-2.5 bg-[#2F6CF6] hover:bg-[#1E56D3] text-white rounded-2xl text-[12.5px] font-bold transition cursor-pointer active:scale-95 shadow-md shadow-blue-500/15"
                >
                  Thêm bạn bè
                </button>
              )}
            </>
          ) : (
            <button
              type="button"
              onClick={() => onSendFriendRequest(profileUser.userId)}
              className="w-full py-2.5 bg-[#2F6CF6] hover:bg-[#1E56D3] text-white rounded-2xl text-[12.5px] font-bold transition cursor-pointer shadow-md shadow-blue-500/15"
            >
              Thêm bạn bè
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
