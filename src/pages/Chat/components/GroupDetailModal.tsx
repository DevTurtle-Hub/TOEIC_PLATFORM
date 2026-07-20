import React from 'react';
import { X, UserMinus, Trash2, LogOut } from 'lucide-react';
import type { GroupDetailData } from '../types';
import { Avatar } from './Avatar';

interface GroupDetailModalProps {
  groupDetail: GroupDetailData | null;
  isLoading: boolean;
  currentUserId?: number;
  onClose: () => void;
  onOpenUserProfile: (userId: number, fullName: string, avatarUrl?: string | null, email?: string, role?: string) => void;
  onLeaveGroup?: (conversationId: number) => void;
  onDeleteGroup?: (conversationId: number) => void;
  onKickMember?: (conversationId: number, memberUserId: number) => void;
}

export const GroupDetailModal: React.FC<GroupDetailModalProps> = ({
  groupDetail,
  isLoading,
  currentUserId,
  onClose,
  onOpenUserProfile,
  onLeaveGroup,
  onDeleteGroup,
  onKickMember,
}) => {
  if (!groupDetail) return null;

  const ownerMember = groupDetail.members?.find((m) => m.memberRole === 'OWNER');
  const isOwner = (groupDetail as any).ownerUserId 
    ? Number((groupDetail as any).ownerUserId) === Number(currentUserId) 
    : ownerMember 
      ? Number(ownerMember.userId) === Number(currentUserId)
      : false;

  return (
    <div 
      onClick={onClose}
      className="fixed inset-0 bg-slate-900/60 backdrop-blur-[2px] z-[60] flex items-center justify-center p-4 animate-fadeIn"
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 text-slate-800 animate-scaleIn relative border border-slate-100 text-center flex flex-col items-center gap-4"
      >
        {/* Close Button */}
        <button 
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-650 hover:bg-slate-50 p-1.5 rounded-lg transition cursor-pointer"
          title="Đóng chi tiết nhóm"
        >
          <X className="w-4.5 h-4.5" />
        </button>

        {/* Big Group Avatar */}
        <div className="h-16 w-16 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center font-black text-[#2F6CF6] text-[22px] uppercase overflow-hidden relative shadow-inner mt-2">
          {groupDetail.groupAvatarUrl ? (
            <img src={groupDetail.groupAvatarUrl} alt={groupDetail.groupName} className="w-full h-full object-cover" />
          ) : (
            (groupDetail.groupName || 'Nhóm').slice(0, 2).toUpperCase()
          )}
        </div>

        {/* Group Name & Member count */}
        <div>
          <h3 className="font-extrabold text-[15px] text-slate-900 line-clamp-1">{groupDetail.groupName}</h3>
          <span className="px-2.5 py-0.5 bg-indigo-50 text-[#2F6CF6] text-[9.5px] font-bold rounded-full mt-1.5 inline-block uppercase tracking-wide">
            Nhóm • {groupDetail.memberCount || groupDetail.members?.length || 0} thành viên
          </span>
        </div>

        {/* Info section: Creator and creation time */}
        <div className="w-full border-t border-slate-100 pt-4 flex flex-col gap-2 text-left text-[11px]">
          {ownerMember && (
            <div className="flex items-center justify-between bg-slate-50/50 p-2 rounded-xl border border-slate-100/50">
              <span className="font-bold text-slate-400 uppercase tracking-wider text-[8px]">Trưởng nhóm</span>
              <span className="font-semibold text-slate-700">{ownerMember.fullName}</span>
            </div>
          )}

          {groupDetail.createdAt && (
            <div className="flex items-center justify-between bg-slate-50/50 p-2 rounded-xl border border-slate-100/50">
              <span className="font-bold text-slate-400 uppercase tracking-wider text-[8px]">Ngày tạo</span>
              <span className="font-semibold text-slate-700 font-mono text-[10px]">
                {new Date(groupDetail.createdAt).toLocaleDateString('vi-VN')}
              </span>
            </div>
          )}
        </div>

        {/* Members List Section */}
        <div className="w-full border-t border-slate-100 pt-4 text-left flex flex-col min-h-0">
          <span className="font-bold text-slate-400 uppercase tracking-wider text-[8px] mb-2 block">Thành viên nhóm</span>
          
          {isLoading ? (
            <div className="py-6 text-center text-[11px] text-slate-400 font-medium animate-pulse">
              Đang tải danh sách...
            </div>
          ) : (
            <div className="max-h-40 overflow-y-auto space-y-1.5 scrollbar-thin pr-0.5 w-full">
              {groupDetail.members?.map((member) => {
                const isMemberOwner = member.memberRole === 'OWNER';
                const isMe = Number(member.userId) === Number(currentUserId);
                const canKick = isOwner && !isMemberOwner && !isMe;

                return (
                  <div 
                    key={member.userId}
                    onClick={() => {
                      if (!isMe) {
                        onClose();
                        onOpenUserProfile(member.userId, member.fullName, null, member.email, member.userRole);
                      }
                    }}
                    className={`flex items-center justify-between p-1.5 rounded-lg border border-transparent transition ${
                      !isMe ? 'hover:bg-slate-50 hover:border-slate-100 cursor-pointer' : 'opacity-85'
                    }`}
                    title={!isMe ? "Xem thông tin thành viên" : "Bạn"}
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <div className="h-6.5 w-6.5 rounded-full overflow-hidden shrink-0">
                        <Avatar name={member.fullName} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11.5px] font-semibold text-slate-800 truncate leading-none">
                          {member.fullName}
                          {isMe && <span className="text-[8.5px] text-[#2F6CF6] font-bold ml-1">(Bạn)</span>}
                        </p>
                        <span className="text-[8px] text-slate-400 font-semibold uppercase mt-0.5 inline-block">
                          {member.userRole === 'TEACHER' ? 'Giáo viên' : 'Học sinh'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded ${
                        isMemberOwner 
                          ? 'bg-amber-50 text-amber-600 border border-amber-200/50' 
                          : 'bg-slate-100 text-slate-500'
                      }`}>
                        {isMemberOwner ? 'Trưởng nhóm' : 'Thành viên'}
                      </span>

                      {/* Owner Kick button */}
                      {canKick && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (onKickMember) onKickMember(groupDetail.conversationId, member.userId);
                          }}
                          className="p-1 hover:bg-red-50 text-red-400 hover:text-red-600 rounded-lg transition cursor-pointer ml-0.5"
                          title={`Xóa ${member.fullName} khỏi nhóm`}
                        >
                          <UserMinus className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Action Button: Delete Group (Owner) OR Leave Group (Member) */}
        <div className="w-full border-t border-slate-100 pt-3 mt-1">
          {isOwner ? (
            <button
              type="button"
              onClick={() => onDeleteGroup && onDeleteGroup(groupDetail.conversationId)}
              className="w-full py-2.5 bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 rounded-xl text-[12px] font-bold transition cursor-pointer active:scale-95 flex items-center justify-center gap-1.5"
            >
              <Trash2 className="w-4 h-4" />
              Xóa nhóm
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onLeaveGroup && onLeaveGroup(groupDetail.conversationId)}
              className="w-full py-2.5 bg-slate-50 hover:bg-red-50 border border-slate-200 hover:border-red-200 text-slate-700 hover:text-red-600 rounded-xl text-[12px] font-bold transition cursor-pointer active:scale-95 flex items-center justify-center gap-1.5"
            >
              <LogOut className="w-4 h-4" />
              Rời nhóm
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
