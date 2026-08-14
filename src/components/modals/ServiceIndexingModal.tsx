import React, { useEffect, useState } from 'react';
import { IPluginProvider } from '../../services/ServiceConnectionManager';

interface ServiceIndexingModalProps {
  isOpen: boolean;
  provider: IPluginProvider | null;
  onClose: () => void;
  onFinished?: () => void;
}

export const ServiceIndexingModal: React.FC<ServiceIndexingModalProps> = ({
  isOpen,
  provider,
  onClose,
  onFinished,
}) => {
  const [progress, setProgress] = useState(0);
  const [foundSummary, setFoundSummary] = useState<string>('Initializing scan...');
  const [counters, setCounters] = useState<{
    pdfs: number;
    documents: number;
    images: number;
    folders: number;
    emails: number;
    events: number;
  }>({ pdfs: 0, documents: 0, images: 0, folders: 0, emails: 0, events: 0 });

  useEffect(() => {
    if (!isOpen || !provider) {
      setProgress(0);
      return;
    }

    setProgress(10);
    setFoundSummary(`Scanning ${provider.name}...`);

    let realResult: { summaryText: string; counters?: { pdfs?: number; documents?: number; images?: number; folders?: number; emails?: number; events?: number } } | null = null;

    // Asynchronously call provider.sync() to get real counters
    provider.sync().then((res) => {
      realResult = res;
      console.log('realResult',realResult)
    }).catch((err) => {
      console.warn('Indexing sync error:', err);
    });

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          if (onFinished) onFinished();
          return 100;
        }

        const next = prev + 15;

        if (realResult) {
          setFoundSummary(realResult.summaryText);
          setCounters({
            pdfs: realResult.counters?.pdfs || 0,
            documents: realResult.counters?.documents || 0,
            images: realResult.counters?.images || 0,
            folders: realResult.counters?.folders || 0,
            emails: realResult.counters?.emails || 0,
            events: realResult.counters?.events || 0,
          });
        } else if (next >= 40) {
          setFoundSummary(`Scanning and indexing ${provider.name} files...`);
        }

        return next;
      });
    }, 400);

    return () => clearInterval(interval);
  }, [isOpen, provider, onFinished]);

  if (!isOpen || !provider) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#1a1c22] rounded-[32px] p-6 sm:p-8 max-w-md w-full shadow-2xl border border-[#e1e3e4] dark:border-[#2a2d36] space-y-6">
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-[#e1e3e4] dark:border-[#2a2d36] pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-[#d5dffd] dark:bg-[#3f51b5]/30 text-[#24389c] dark:text-[#bac3ff]">
              <span className="material-symbols-outlined text-[24px]">
                {provider.iconName}
              </span>
            </div>
            <div>
              <h3 className="font-extrabold text-base text-[#191c1d] dark:text-[#e1e3e4]">
                Scanning {provider.name}...
              </h3>
              <p className="text-xs text-[#757684]">
                Generating on-device search index
              </p>
            </div>
          </div>

          <span className="text-sm font-extrabold text-[#24389c] dark:text-[#bac3ff] bg-[#f8f9fa] dark:bg-[#252832] px-3 py-1 rounded-full border border-[#e1e3e4] dark:border-[#2a2d36]">
            {progress}%
          </span>
        </div>

        {/* Animated Progress Bar */}
        <div className="space-y-2">
          <div className="w-full h-3 rounded-full bg-[#f3f4f5] dark:bg-[#252832] overflow-hidden p-0.5">
            <div
              className="h-full bg-gradient-to-r from-[#24389c] to-[#3f51b5] dark:from-[#3f51b5] dark:to-[#bac3ff] rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>

          <p className="text-xs font-semibold text-[#191c1d] dark:text-[#e1e3e4] text-center">
            {foundSummary}
          </p>
        </div>

        {/* Found Artifacts Grid */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          {counters.pdfs > 0 && (
            <div className="p-3 rounded-2xl bg-[#f8f9fa] dark:bg-[#252832] border border-[#e1e3e4]/60 dark:border-[#2a2d36] flex items-center justify-between">
              <span className="text-xs text-[#757684]">PDFs</span>
              <strong className="text-sm font-bold text-[#191c1d] dark:text-[#e1e3e4]">
                {counters.pdfs}
              </strong>
            </div>
          )}

          {counters.documents > 0 && (
            <div className="p-3 rounded-2xl bg-[#f8f9fa] dark:bg-[#252832] border border-[#e1e3e4]/60 dark:border-[#2a2d36] flex items-center justify-between">
              <span className="text-xs text-[#757684]">Word Docs</span>
              <strong className="text-sm font-bold text-[#191c1d] dark:text-[#e1e3e4]">
                {counters.documents}
              </strong>
            </div>
          )}

          {counters.images > 0 && (
            <div className="p-3 rounded-2xl bg-[#f8f9fa] dark:bg-[#252832] border border-[#e1e3e4]/60 dark:border-[#2a2d36] flex items-center justify-between">
              <span className="text-xs text-[#757684]">Images</span>
              <strong className="text-sm font-bold text-[#191c1d] dark:text-[#e1e3e4]">
                {counters.images}
              </strong>
            </div>
          )}

          {counters.folders > 0 && (
            <div className="p-3 rounded-2xl bg-[#f8f9fa] dark:bg-[#252832] border border-[#e1e3e4]/60 dark:border-[#2a2d36] flex items-center justify-between">
              <span className="text-xs text-[#757684]">Folders</span>
              <strong className="text-sm font-bold text-[#191c1d] dark:text-[#e1e3e4]">
                {counters.folders}
              </strong>
            </div>
          )}

          {counters.emails > 0 && (
            <div className="p-3 rounded-2xl bg-[#f8f9fa] dark:bg-[#252832] border border-[#e1e3e4]/60 dark:border-[#2a2d36] flex items-center justify-between">
              <span className="text-xs text-[#757684]">Emails</span>
              <strong className="text-sm font-bold text-[#191c1d] dark:text-[#e1e3e4]">
                {counters.emails}
              </strong>
            </div>
          )}

          {counters.events > 0 && (
            <div className="p-3 rounded-2xl bg-[#f8f9fa] dark:bg-[#252832] border border-[#e1e3e4]/60 dark:border-[#2a2d36] flex items-center justify-between">
              <span className="text-xs text-[#757684]">Events</span>
              <strong className="text-sm font-bold text-[#191c1d] dark:text-[#e1e3e4]">
                {counters.events}
              </strong>
            </div>
          )}
        </div>

        <div className="p-3 rounded-2xl bg-[#f3f4f5] dark:bg-[#252832] text-xs text-[#757684] text-center">
          Indexing runs in the background. You can close this screen anytime.
        </div>

        {/* Continue in Background Action */}
        <div className="pt-2 flex justify-end">
          <button
            onClick={onClose}
            className="w-full py-3 px-6 rounded-full bg-[#24389c] text-white text-xs font-semibold hover:bg-[#3f51b5] transition-all shadow-md"
          >
            {progress < 100 ? 'Continue in Background' : 'Done'}
          </button>
        </div>
      </div>
    </div>
  );
};