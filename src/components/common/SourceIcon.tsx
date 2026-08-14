import React from 'react';
import { SourceType } from '../../types';

interface SourceIconProps {
  source: SourceType;
  className?: string;
  showLabel?: boolean;
  size?: number;
}

export const SourceIcon: React.FC<SourceIconProps> = ({ 
  source, 
  className = '', 
  showLabel = true,
  size = 20 
}) => {
  const getSourceDetails = () => {
    switch (source) {
      case 'gmail':
        return { icon: 'mail', label: 'Gmail', color: 'text-red-600 dark:text-red-400' };
      case 'drive':
        return { icon: 'folder_open', label: 'Google Drive', color: 'text-amber-600 dark:text-amber-400' };
      case 'photos':
        return { icon: 'photo_library', label: 'Google Photos', color: 'text-blue-600 dark:text-blue-400' };
      case 'calendar':
        return { icon: 'calendar_month', label: 'Google Calendar', color: 'text-indigo-600 dark:text-indigo-400' };
      case 'files':
        return { icon: 'picture_as_pdf', label: 'Files', color: 'text-red-700 dark:text-red-400' };
      case 'notes':
        return { icon: 'edit_note', label: 'Notes', color: 'text-emerald-600 dark:text-emerald-400' };
      case 'whatsapp':
        return { icon: 'chat', label: 'WhatsApp', color: 'text-emerald-600 dark:text-emerald-400' };
      case 'slack':
        return { icon: 'forum', label: 'Slack', color: 'text-purple-600 dark:text-purple-400' };
      default:
        return { icon: 'description', label: 'Document', color: 'text-slate-600 dark:text-slate-400' };
    }
  };

  const details = getSourceDetails();

  return (
    <div className={`inline-flex items-center gap-1.5 ${className}`}>
      <span 
        className={`material-symbols-outlined ${details.color}`} 
        style={{ fontSize: `${size}px` }}
      >
        {details.icon}
      </span>
      {showLabel && (
        <span className="font-medium text-xs text-[#454652] dark:text-[#c5c5d4]">
          {details.label}
        </span>
      )}
    </div>
  );
};
