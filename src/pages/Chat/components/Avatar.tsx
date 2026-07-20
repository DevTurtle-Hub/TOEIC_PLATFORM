import React from 'react';

interface AvatarProps {
  src?: string | null;
  name?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export const Avatar: React.FC<AvatarProps> = ({
  src,
  name = 'User',
  className = '',
}) => {
  if (src && src.trim()) {
    return (
      <img
        src={src}
        alt={name}
        className={`w-full h-full object-cover rounded-full ${className}`}
        onError={(e) => {
          // Fallback to default avatar if image fails to load
          e.currentTarget.style.display = 'none';
          if (e.currentTarget.parentElement) {
            e.currentTarget.parentElement.innerHTML = `<svg class="w-full h-full text-slate-400 bg-slate-100 p-1 rounded-full" fill="currentColor" viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>`;
          }
        }}
      />
    );
  }

  // Default Facebook-style Silhouette Avatar
  return (
    <div className={`w-full h-full rounded-full bg-slate-200 flex items-center justify-center overflow-hidden border border-slate-200/60 ${className}`}>
      <svg className="w-[85%] h-[85%] text-slate-400 translate-y-1" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
      </svg>
    </div>
  );
};

export default Avatar;
