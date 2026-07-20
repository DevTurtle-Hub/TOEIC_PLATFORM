import React from 'react';
import { X } from 'lucide-react';

interface CreateGroupModalProps {
  isOpen: boolean;
  groupName: string;
  groupAvatarFile: File | null;
  selectedFriendsForGroup: number[];
  friendsList: any[];
  onClose: () => void;
  onGroupNameChange: (name: string) => void;
  onGroupAvatarFileChange: (file: File | null) => void;
  onToggleSelectFriend: (userId: number) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const CreateGroupModal: React.FC<CreateGroupModalProps> = ({
  isOpen,
  groupName,
  groupAvatarFile,
  selectedFriendsForGroup,
  friendsList,
  onClose,
  onGroupNameChange,
  onGroupAvatarFileChange,
  onToggleSelectFriend,
  onSubmit
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-[2px] z-[60] flex items-center justify-center p-4 animate-fadeIn">
      <form 
        onSubmit={onSubmit}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 text-slate-800 animate-scaleIn relative border border-slate-100 flex flex-col gap-4 text-left"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h4 className="font-extrabold text-[16px] text-slate-900">Tạo nhóm chat mới</h4>
          <button 
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-650 hover:bg-slate-50 p-1 rounded-lg transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] font-bold text-slate-700">Tên nhóm</label>
          <input 
            type="text" 
            value={groupName}
            onChange={(e) => onGroupNameChange(e.target.value)}
            placeholder="Nhập tên nhóm chat..."
            required
            className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-[12.5px] outline-none focus:border-[#2F6CF6] transition"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] font-bold text-slate-700">Ảnh đại diện nhóm (Tùy chọn)</label>
          <div className="flex items-center gap-3">
            <input 
              type="file" 
              id="group-avatar-upload" 
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  onGroupAvatarFileChange(file);
                }
              }}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => document.getElementById('group-avatar-upload')?.click()}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl text-[12px] font-semibold text-slate-700 transition cursor-pointer flex items-center gap-1.5 active:scale-95"
            >
              <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              Chọn ảnh từ PC
            </button>
            {groupAvatarFile && (
              <div className="flex items-center gap-2 bg-indigo-50 border border-indigo-100 rounded-xl px-3 py-1.5 max-w-[200px]">
                <span className="text-[11.5px] text-[#2F6CF6] font-semibold truncate" title={groupAvatarFile.name}>
                  {groupAvatarFile.name}
                </span>
                <button
                  type="button"
                  onClick={() => onGroupAvatarFileChange(null)}
                  className="text-slate-400 hover:text-slate-600 p-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] font-bold text-slate-700">Chọn thành viên ({selectedFriendsForGroup.length})</label>
          <div className="max-h-48 overflow-y-auto border border-slate-200 rounded-xl p-2 space-y-1.5 bg-slate-50/50">
            {friendsList.length === 0 ? (
              <div className="py-6 text-center text-[11.5px] text-slate-400">
                Bạn chưa có bạn bè nào để thêm vào nhóm.
              </div>
            ) : (
              friendsList.map((friend) => {
                const isChecked = selectedFriendsForGroup.includes(friend.userId);
                return (
                  <label 
                    key={friend.userId} 
                    className="flex items-center justify-between p-2 rounded-lg hover:bg-white border border-transparent hover:border-slate-100 cursor-pointer transition"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="h-7 w-7 rounded-full bg-purple-100 text-[#6D4AFF] font-bold flex items-center justify-center text-[10px] uppercase shrink-0">
                        {friend.fullName ? friend.fullName.slice(0, 2).toUpperCase() : 'UI'}
                      </div>
                      <span className="text-[12px] font-semibold text-slate-800 truncate">{friend.fullName}</span>
                    </div>
                    <input 
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => onToggleSelectFriend(friend.userId)}
                      className="h-4 w-4 text-[#2F6CF6] rounded border-slate-300 focus:ring-[#2F6CF6] cursor-pointer"
                    />
                  </label>
                );
              })
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 border-t border-slate-100 pt-4 mt-2">
          <button 
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2.5 border border-slate-200 text-slate-500 hover:bg-slate-50 rounded-xl text-[12px] font-bold transition cursor-pointer"
          >
            Hủy
          </button>
          <button 
            type="submit"
            disabled={!groupName.trim() || selectedFriendsForGroup.length === 0}
            className="flex-1 px-4 py-2.5 bg-[#2F6CF6] hover:bg-[#1E56D3] text-white rounded-xl text-[12px] font-bold transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-blue-500/10"
          >
            Tạo nhóm
          </button>
        </div>
      </form>
    </div>
  );
};
