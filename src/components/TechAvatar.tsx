import React, { useState } from 'react';
import { Technician } from '../types';

interface TechAvatarProps {
  tech: Technician;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES = {
  sm: 'w-9 h-9 text-xs',
  md: 'w-12 h-12 text-sm',
  lg: 'w-14 h-14 text-base',
};

export const TechAvatar: React.FC<TechAvatarProps> = ({ tech, size = 'md' }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (!tech.avatarUrl || imgFailed) {
    return (
      <div
        aria-label={tech.name}
        className={`${SIZE_CLASSES[size]} rounded-sm bg-light-surface-container-high border border-light-outline-variant text-light-primary font-headline font-bold flex items-center justify-center shrink-0 select-none`}
      >
        {tech.initials}
      </div>
    );
  }

  return (
    <img
      src={tech.avatarUrl}
      alt={tech.name}
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={`${SIZE_CLASSES[size]} rounded-sm object-cover border border-light-outline-variant shrink-0 bg-light-surface-container-low`}
    />
  );
};
