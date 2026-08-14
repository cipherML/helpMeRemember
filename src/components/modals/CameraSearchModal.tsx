import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';

export const CameraSearchModal: React.FC = () => {
  const { isCameraModalOpen, setCameraModalOpen, executeSearch } = useApp();
  const [isScanning, setIsScanning] = useState(false);
  const [scannedText, setScannedText] = useState<string | null>(null);

  if (!isCameraModalOpen) return null;

  const handleCapture = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      setScannedText('PAN Card - Tax Document');
    }, 1800);
  };

  const handleSearchScanned = (query: string) => {
    executeSearch(query);
    setCameraModalOpen(false);
    setScannedText(null);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#1a1c22] rounded-[32px] overflow-hidden max-w-md w-full shadow-2xl border border-[#e1e3e4] dark:border-[#2a2d36] text-center space-y-4 p-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <span className="text-xs font-semibold tracking-wider text-[#757684] uppercase">
            Camera & Document Lens
          </span>
          <button 
            onClick={() => {
              setCameraModalOpen(false);
              setScannedText(null);
            }}
            className="p-1.5 rounded-full hover:bg-[#f3f4f5] dark:hover:bg-[#252832] text-[#757684]"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Viewfinder View */}
        <div className="relative aspect-video rounded-2xl overflow-hidden bg-slate-950 flex flex-col items-center justify-center border-2 border-dashed border-[#3f51b5]">
          <img 
            src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=800&auto=format&fit=crop" 
            alt="Camera Preview Document" 
            className="w-full h-full object-cover opacity-60"
          />
          
          {/* Scanning Reticle Frame */}
          <div className="absolute inset-6 border-2 border-[#bac3ff] rounded-xl pointer-events-none flex flex-col justify-between p-2">
            <div className="flex justify-between text-[#bac3ff]">
              <span className="material-symbols-outlined text-sm">crop_free</span>
              <span className="material-symbols-outlined text-sm">crop_free</span>
            </div>
            <div className="flex justify-between text-[#bac3ff]">
              <span className="material-symbols-outlined text-sm">crop_free</span>
              <span className="material-symbols-outlined text-sm">crop_free</span>
            </div>
          </div>

          {/* Laser Scanner animation */}
          {isScanning && (
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#3f51b5]/40 to-transparent h-12 animate-bounce"></div>
          )}

          {!isScanning && !scannedText && (
            <div className="absolute bg-black/60 px-3 py-1.5 rounded-full text-white text-xs font-medium backdrop-blur-md">
              Point camera at receipt, invoice, or ID
            </div>
          )}
        </div>

        {/* OCR Result or Capture Trigger */}
        {scannedText ? (
          <div className="bg-[#d5dffd] dark:bg-[#3f51b5]/30 p-4 rounded-2xl text-left space-y-2 animate-in zoom-in-95">
            <div className="text-xs font-semibold text-[#24389c] dark:text-[#bac3ff] uppercase flex items-center gap-1">
              <span className="material-symbols-outlined text-sm">auto_awesome</span>
              Text Extracted
            </div>
            <p className="font-semibold text-[#191c1d] dark:text-[#e1e3e4] text-base">
              "{scannedText}"
            </p>
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => handleSearchScanned('PAN Card')}
                className="w-full py-2.5 px-4 rounded-full bg-[#24389c] text-white text-xs font-semibold hover:bg-[#3f51b5]"
              >
                Search Extracted "PAN Card"
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3 pt-2">
            <button
              onClick={handleCapture}
              disabled={isScanning}
              className="w-full py-3.5 px-6 rounded-full bg-[#24389c] text-white text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#3f51b5] transition-colors shadow-md disabled:opacity-50"
            >
              <span className="material-symbols-outlined">photo_camera</span>
              {isScanning ? 'Scanning Text...' : 'Scan & Extract Text'}
            </button>

            <div className="flex justify-center gap-2 text-xs text-[#757684]">
              <span>Sample shortcuts:</span>
              <button 
                onClick={() => handleSearchScanned('Laptop Invoice')} 
                className="underline hover:text-[#24389c] dark:hover:text-[#bac3ff]"
              >
                Invoice
              </button>
              •
              <button 
                onClick={() => handleSearchScanned('Aadhaar')} 
                className="underline hover:text-[#24389c] dark:hover:text-[#bac3ff]"
              >
                Aadhaar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
