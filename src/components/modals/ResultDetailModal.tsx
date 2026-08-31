import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SourceIcon } from '../common/SourceIcon';
import { gmailIndexer } from '../../services/GmailIndexer';
import { googleAuthRepository } from '../../services/GoogleAuthRepository';

export const ResultDetailModal: React.FC = () => {
  const { selectedResultItem, closeResultDetail } = useApp();
  const [isDownloadingAttachment, setIsDownloadingAttachment] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  if (!selectedResultItem) return null;

  const item = selectedResultItem;
  const meta = item.metadata;
  const isGmail = item.source === 'gmail';

  const handleOpenInSource = () => {
    if (meta?.url) {
      window.open(meta.url, '_blank', 'noopener,noreferrer');
    } else if (isGmail) {
      window.open('https://mail.google.com/', '_blank', 'noopener,noreferrer');
    } else {
      window.open('#', '_blank');
    }
  };

  const handleDownloadAttachment = async (att: {
    id: string;
    filename: string;
    mimeType: string;
    size?: string;
  }) => {
    const token = googleAuthRepository.getGmailAccessToken();
    if (!token) {
      setDownloadError('Gmail authorization required to download attachment.');
      return;
    }

    const messageId = item.id.replace('gmail-real-', '').replace('gmail-', '');
    setIsDownloadingAttachment(att.filename);
    setDownloadError(null);

    try {
      await gmailIndexer.downloadAttachment(
        token,
        messageId,
        att.id,
        att.mimeType,
        att.filename
      );
    } catch (e: any) {
      console.error('Failed to download attachment:', e);
      setDownloadError('Could not download attachment. Please verify Gmail connection.');
    } finally {
      setIsDownloadingAttachment(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#1a1c22] rounded-[32px] p-6 sm:p-7 max-w-xl w-full shadow-2xl border border-[#e1e3e4] dark:border-[#2a2d36] space-y-5 max-h-[90vh] overflow-y-auto no-scrollbar">
        {/* Header Bar */}
        <div className="flex justify-between items-center border-b border-[#e1e3e4] dark:border-[#2a2d36] pb-3">
          <div className="flex items-center gap-2">
            <SourceIcon source={item.source} size={22} showLabel={true} />
            {isGmail && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20">
                Email Message
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#757684]">{item.date}</span>
            <button
              onClick={closeResultDetail}
              className="p-1 rounded-full hover:bg-[#f3f4f5] dark:hover:bg-[#252832] text-[#757684] transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>
        </div>

        {/* Title / Subject */}
        <h2 className="text-xl font-bold text-[#191c1d] dark:text-[#e1e3e4] leading-snug">
          {item.title}
        </h2>

        {/* Email Headers Card */}
        {isGmail ? (
          <div className="p-4 rounded-2xl bg-[#f8f9fa] dark:bg-[#252832] border border-[#e1e3e4]/60 dark:border-[#2a2d36] space-y-2.5 text-xs">
            {meta?.sender && (
              <div className="flex items-start gap-2">
                <span className="text-[#757684] font-medium w-16 shrink-0">From:</span>
                <span className="font-semibold text-[#191c1d] dark:text-[#e1e3e4] break-all">
                  {meta.sender}
                </span>
              </div>
            )}

            {meta?.recipients && meta.recipients.length > 0 && (
              <div className="flex items-start gap-2">
                <span className="text-[#757684] font-medium w-16 shrink-0">To:</span>
                <span className="text-[#454652] dark:text-[#c5c5d4] break-all">
                  {meta.recipients.join(', ')}
                </span>
              </div>
            )}

            <div className="flex items-start gap-2">
              <span className="text-[#757684] font-medium w-16 shrink-0">Date:</span>
              <span className="text-[#454652] dark:text-[#c5c5d4]">{item.date}</span>
            </div>

            {meta?.bookingRef && (
              <div className="flex items-start gap-2 pt-1 border-t border-[#e1e3e4]/40 dark:border-[#2a2d36]">
                <span className="text-[#757684] font-medium w-16 shrink-0">Reference:</span>
                <span className="font-bold text-[#24389c] dark:text-[#bac3ff]">
                  {meta.bookingRef}
                </span>
              </div>
            )}

            {meta?.price && (
              <div className="flex items-start gap-2">
                <span className="text-[#757684] font-medium w-16 shrink-0">Amount:</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  {meta.price}
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2 text-xs">
            {meta?.sender && (
              <div className="p-2.5 rounded-xl bg-[#f8f9fa] dark:bg-[#252832] border border-[#e1e3e4]/60 dark:border-[#2a2d36]">
                <span className="text-[#757684] block font-medium">Sender</span>
                <span className="font-semibold text-[#191c1d] dark:text-[#e1e3e4] truncate block">
                  {meta.sender}
                </span>
              </div>
            )}
            {meta?.bookingRef && (
              <div className="p-2.5 rounded-xl bg-[#f8f9fa] dark:bg-[#252832] border border-[#e1e3e4]/60 dark:border-[#2a2d36]">
                <span className="text-[#757684] block font-medium">Reference ID</span>
                <span className="font-semibold text-[#191c1d] dark:text-[#e1e3e4] block">
                  {meta.bookingRef}
                </span>
              </div>
            )}
            {meta?.price && (
              <div className="p-2.5 rounded-xl bg-[#f8f9fa] dark:bg-[#252832] border border-[#e1e3e4]/60 dark:border-[#2a2d36]">
                <span className="text-[#757684] block font-medium">Amount</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400 block">
                  {meta.price}
                </span>
              </div>
            )}
            {meta?.fileSize && (
              <div className="p-2.5 rounded-xl bg-[#f8f9fa] dark:bg-[#252832] border border-[#e1e3e4]/60 dark:border-[#2a2d36]">
                <span className="text-[#757684] block font-medium">File Size</span>
                <span className="font-semibold text-[#191c1d] dark:text-[#e1e3e4] block">
                  {meta.fileSize}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Attachments Section */}
        {meta?.attachments && meta.attachments.length > 0 && (
          <div className="space-y-2">
            <span className="text-xs font-semibold text-[#757684] uppercase tracking-wider flex items-center gap-1">
              <span className="material-symbols-outlined text-sm">attachment</span>
              Attachments ({meta.attachments.length})
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {meta.attachments.map((att, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-[#f8f9fa] dark:bg-[#252832] border border-[#e1e3e4] dark:border-[#2a2d36] text-xs"
                >
                  <div className="flex items-center gap-2 overflow-hidden">
                    <span className="material-symbols-outlined text-base text-[#24389c] dark:text-[#bac3ff] shrink-0">
                      {att.mimeType.includes('pdf')
                        ? 'picture_as_pdf'
                        : att.mimeType.includes('image')
                        ? 'image'
                        : 'description'}
                    </span>
                    <div className="overflow-hidden">
                      <div className="font-medium text-[#191c1d] dark:text-[#e1e3e4] truncate">
                        {att.filename}
                      </div>
                      {att.size && (
                        <div className="text-[10px] text-[#757684]">{att.size}</div>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => handleDownloadAttachment(att)}
                    disabled={isDownloadingAttachment === att.filename}
                    className="p-1.5 rounded-lg hover:bg-[#e1e3e4] dark:hover:bg-[#323644] text-[#24389c] dark:text-[#bac3ff] transition-colors shrink-0 disabled:opacity-50"
                    title="Download attachment"
                  >
                    {isDownloadingAttachment === att.filename ? (
                      <span className="material-symbols-outlined text-base animate-spin">sync</span>
                    ) : (
                      <span className="material-symbols-outlined text-base">download</span>
                    )}
                  </button>
                </div>
              ))}
            </div>

            {downloadError && (
              <div className="text-xs text-red-600 dark:text-red-400 p-2 rounded-lg bg-red-500/10 border border-red-500/20">
                {downloadError}
              </div>
            )}
          </div>
        )}

        {/* Full Email Body */}
        <div className="space-y-1.5">
          <span className="text-xs font-semibold text-[#757684] uppercase tracking-wider">
            {isGmail ? 'Email Body' : 'Record Content'}
          </span>
          <div className="p-4 rounded-2xl bg-[#f3f4f5] dark:bg-[#252832] text-xs sm:text-sm text-[#191c1d] dark:text-[#e1e3e4] whitespace-pre-line leading-relaxed max-h-60 overflow-y-auto border border-[#e1e3e4]/60 dark:border-[#2a2d36]">
            {meta?.contentFull || item.preview}
          </div>
        </div>

        {/* Tags */}
        {meta?.tags && meta.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {meta.tags.map((tag, idx) => (
              <span
                key={idx}
                className="px-2.5 py-1 rounded-md bg-[#d5dffd] dark:bg-[#3f51b5]/30 text-[#24389c] dark:text-[#bac3ff] text-xs font-medium"
              >
                {tag.startsWith('📎') ? tag : `#${tag}`}
              </span>
            ))}
          </div>
        )}

        {/* Action Button: Open in Gmail */}
        <div className="pt-2 space-y-2">
          <button
            onClick={handleOpenInSource}
            className="w-full py-3.5 rounded-full bg-[#24389c] text-white text-xs sm:text-sm font-semibold hover:bg-[#3f51b5] transition-colors flex items-center justify-center gap-2 shadow-sm"
          >
            <span className="material-symbols-outlined text-[18px]">open_in_new</span>
            Open in {isGmail ? 'Gmail' : item.source.toUpperCase()}
          </button>

          {isGmail && (
            <p className="text-[11px] text-center text-[#757684]">
              Remember is a fast search layer for your emails. Opening an email redirects you to the official Gmail web interface.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
