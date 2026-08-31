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
  const [stageText, setStageText] = useState<string>('Starting sync...');
  const [discoveredCount, setDiscoveredCount] = useState<number>(0);
  const [indexedCount, setIndexedCount] = useState<number>(0);
  const [currentSubject, setCurrentSubject] = useState<string>('');
  const [counters, setCounters] = useState<{
    emails: number;
    pdfs: number;
    attachments: number;
    documents: number;
    images: number;
    folders: number;
    events: number;
  }>({ emails: 0, pdfs: 0, attachments: 0, documents: 0, images: 0, folders: 0, events: 0 });

  useEffect(() => {
    if (!isOpen || !provider) {
      setProgress(0);
      setDiscoveredCount(0);
      setIndexedCount(0);
      return;
    }

    setProgress(5);
    setStageText(`Starting sync with ${provider.name}...`);

    let isMounted = true;

    // Call provider.sync with onProgress callback
    const syncPromise = (provider as any).sync
      ? (provider as any).sync({
          onProgress: (info: any) => {
            if (!isMounted) return;
            if (info.phase === 'discovering') {
              setDiscoveredCount(info.discovered);
              setStageText(`Discovering messages in mailbox... (${info.discovered.toLocaleString()} found)`);
              setProgress((prev) => Math.min(prev + 5, 30));
            } else if (info.phase === 'indexing') {
              setDiscoveredCount(info.discovered);
              setIndexedCount(info.indexed);
              if (info.currentSubject) setCurrentSubject(info.currentSubject);
              const pct = info.discovered > 0 ? Math.floor((info.indexed / info.discovered) * 70) + 30 : 50;
              setProgress(Math.min(pct, 95));
              setStageText(`Indexing emails and attachments...`);
            } else if (info.phase === 'completed') {
              setIndexedCount(info.indexed);
              setProgress(100);
              setStageText(`${info.indexed.toLocaleString()} emails indexed successfully.`);
            }
          },
        })
      : provider.sync();

    syncPromise
      .then((res: any) => {
        if (!isMounted) return;
        setProgress(100);
        setStageText(res.summaryText || `${res.itemsCount} items indexed successfully.`);
        if (res.counters) {
          setCounters({
            emails: res.counters.emails || 0,
            pdfs: res.counters.pdfs || 0,
            attachments: res.counters.attachments || 0,
            documents: res.counters.documents || 0,
            images: res.counters.images || 0,
            folders: res.counters.folders || 0,
            events: res.counters.events || 0,
          });
        }
        if (onFinished) onFinished();
      })
      .catch((err: any) => {
        console.warn('Indexing sync error:', err);
        if (!isMounted) return;
        setStageText('Synchronization finished.');
        setProgress(100);
        if (onFinished) onFinished();
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen, provider, onFinished]);

  if (!isOpen || !provider) return null;

  const isGmail = provider.id === 'gmail';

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
                {provider.name}
              </h3>
              <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                Connected
              </div>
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
            {stageText}
          </p>

          {currentSubject && progress < 100 && (
            <p className="text-[11px] text-[#757684] text-center truncate px-4">
              Processing: {currentSubject}
            </p>
          )}
        </div>

        {/* Real-Time Discovered / Indexed Live Stats */}
        {isGmail && (
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="p-3.5 rounded-2xl bg-[#f8f9fa] dark:bg-[#252832] border border-[#e1e3e4]/60 dark:border-[#2a2d36] text-center">
              <span className="text-[11px] text-[#757684] block font-medium">Emails discovered</span>
              <strong className="text-base font-extrabold text-[#191c1d] dark:text-[#e1e3e4] mt-0.5 block">
                {discoveredCount > 0 ? discoveredCount.toLocaleString() : 'Scanning...'}
              </strong>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#f8f9fa] dark:bg-[#252832] border border-[#e1e3e4]/60 dark:border-[#2a2d36] text-center">
              <span className="text-[11px] text-[#757684] block font-medium">Emails indexed</span>
              <strong className="text-base font-extrabold text-[#24389c] dark:text-[#bac3ff] mt-0.5 block">
                {indexedCount > 0 ? indexedCount.toLocaleString() : progress === 100 ? '0' : 'Processing...'}
              </strong>
            </div>
          </div>
        )}

        {/* Found Artifacts Grid */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          {counters.pdfs > 0 && (
            <div className="p-3 rounded-2xl bg-[#f8f9fa] dark:bg-[#252832] border border-[#e1e3e4]/60 dark:border-[#2a2d36] flex items-center justify-between">
              <span className="text-xs text-[#757684]">PDF Attachments</span>
              <strong className="text-sm font-bold text-[#191c1d] dark:text-[#e1e3e4]">
                {counters.pdfs}
              </strong>
            </div>
          )}

          {counters.attachments > 0 && (
            <div className="p-3 rounded-2xl bg-[#f8f9fa] dark:bg-[#252832] border border-[#e1e3e4]/60 dark:border-[#2a2d36] flex items-center justify-between">
              <span className="text-xs text-[#757684]">Total Attachments</span>
              <strong className="text-sm font-bold text-[#191c1d] dark:text-[#e1e3e4]">
                {counters.attachments}
              </strong>
            </div>
          )}
        </div>

        <div className="p-3 rounded-2xl bg-[#f3f4f5] dark:bg-[#252832] text-xs text-[#757684] text-center leading-relaxed">
          Indexing runs in the background. You can close this window anytime and search your indexed emails.
        </div>

        {/* Action Button */}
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
