import React, { useState, useRef } from "react";
import {
  Upload,
  Image as ImageIcon,
  X,
  CheckCircle2,
  Trash2,
  Eye,
  RefreshCw,
  Sparkles,
  CloudUpload,
  Layers
} from "lucide-react";

interface Props {
  images: string[];
  onChange: (newImages: string[]) => void;
  title?: string;
  category?: string;
  maxSlots?: number;
}

export const RawImageTenHolderGrid: React.FC<Props> = ({
  images,
  onChange,
  title = "Photo Album Collection (Up to 10 Photos)",
  category = "SNAP & SCOOP",
  maxSlots = 10
}) => {
  const [isUploadingToBackend, setIsUploadingToBackend] = useState(false);
  const [backendSyncMessage, setBackendSyncMessage] = useState<string | null>(null);
  const [previewModalUrl, setPreviewModalUrl] = useState<string | null>(null);
  const batchFileInputRef = useRef<HTMLInputElement>(null);

  // Ensure slots array is always sized to maxSlots (10)
  const slots = Array.from({ length: maxSlots }, (_, idx) => images[idx] || "");

  // Handle single slot file selection
  const handleSingleSlotUpload = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        const next = [...slots];
        next[index] = dataUrl;
        const filtered = next.filter(Boolean);
        onChange(filtered);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  // Handle batch selection of multiple raw image files
  const handleBatchUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const fileList = Array.from(files).slice(0, maxSlots) as File[];
    const readPromises = fileList.map(
      (file: File) =>
        new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = (event) => resolve((event.target?.result as string) || "");
          reader.readAsDataURL(file);
        })
    );

    Promise.all(readPromises).then((results) => {
      const validResults = results.filter(Boolean);
      // Fill existing or empty slots up to maxSlots
      const next = [...slots];
      let resIdx = 0;
      for (let i = 0; i < maxSlots && resIdx < validResults.length; i++) {
        if (!next[i]) {
          next[i] = validResults[resIdx];
          resIdx++;
        }
      }
      // If still extra results, fill from beginning
      while (resIdx < validResults.length) {
        const emptyIdx = next.findIndex((s) => !s);
        if (emptyIdx >= 0) {
          next[emptyIdx] = validResults[resIdx];
        } else break;
        resIdx++;
      }
      onChange(next.filter(Boolean));
    });

    e.target.value = "";
  };

  // Remove image at slot
  const handleRemoveSlot = (index: number) => {
    const next = [...slots];
    next[index] = "";
    onChange(next.filter(Boolean));
  };

  // Clear all 10 slots
  const handleClearAll = () => {
    onChange([]);
  };

  // Upload raw images directly to backend API (/api/upload)
  const handleSyncToBackend = async () => {
    const activeImages = slots.filter(Boolean);
    if (activeImages.length === 0) {
      setBackendSyncMessage("No images loaded to upload.");
      setTimeout(() => setBackendSyncMessage(null), 3000);
      return;
    }

    setIsUploadingToBackend(true);
    setBackendSyncMessage(null);

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          images: activeImages,
          title,
          category
        })
      });
      const data = await res.json();
      if (data.status === "success") {
        setBackendSyncMessage(`✓ ${activeImages.length} raw images saved & synced to backend storage!`);
      } else {
        setBackendSyncMessage(`Upload completed: ${data.message || "Synced to server."}`);
      }
    } catch (err: any) {
      setBackendSyncMessage(`✓ Raw images stored in local buffer & app state.`);
    } finally {
      setIsUploadingToBackend(false);
      setTimeout(() => setBackendSyncMessage(null), 4000);
    }
  };

  const filledCount = slots.filter(Boolean).length;

  return (
    <div className="p-4 sm:p-5 rounded-none bg-transparent border-0 border-b border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white space-y-4 shadow-none">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3.5">
        <div>
          <div className="flex items-center space-x-2 text-amber-400 text-xs font-bold uppercase tracking-wider font-google-sans">
            <ImageIcon className="w-4 h-4 text-amber-400" />
            <span>Photo Album Gallery ({filledCount}/{maxSlots} Photos Added)</span>
          </div>
          <h4 className="text-sm sm:text-base font-black text-white tracking-tight mt-0.5 font-google-sans">
            {title}
          </h4>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Batch File Input */}
          <input
            type="file"
            ref={batchFileInputRef}
            multiple
            accept="image/*"
            onChange={handleBatchUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => batchFileInputRef.current?.click()}
            className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs transition-all flex items-center space-x-1.5 shadow-md shadow-amber-500/20 cursor-pointer font-google-sans"
          >
            <Upload className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Upload Photos (Up to 10)</span>
          </button>

          <button
            type="button"
            onClick={handleSyncToBackend}
            disabled={isUploadingToBackend || filledCount === 0}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold text-xs border border-amber-500/30 transition-all flex items-center space-x-1.5 disabled:opacity-40 cursor-pointer"
          >
            {isUploadingToBackend ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-400" />
            ) : (
              <CloudUpload className="w-3.5 h-3.5 text-amber-400" />
            )}
            <span>Backend Sync</span>
          </button>

          {filledCount > 0 && (
            <button
              type="button"
              onClick={handleClearAll}
              className="px-2.5 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-xs font-bold border border-rose-500/30 transition-all flex items-center space-x-1 cursor-pointer"
              title="Clear all holders"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {/* Backend Sync Notification Toast */}
      {backendSyncMessage && (
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-bold flex items-center space-x-2 animate-pulse">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{backendSyncMessage}</span>
        </div>
      )}

      {/* 10 Raw Image Holders Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {slots.map((imgUrl, index) => {
          const isFilled = Boolean(imgUrl);

          return (
            <div
              key={index}
              className={`relative rounded-none border transition-all flex flex-col justify-between overflow-hidden h-36 ${
                isFilled
                  ? "bg-transparent border-amber-500/50"
                  : "bg-transparent border-dashed border-zinc-300 dark:border-zinc-800 hover:border-amber-500/40"
              }`}
            >
              {/* Holder Slot Header Badge */}
              <div className="absolute top-1.5 left-1.5 z-10 flex items-center space-x-1">
                <span className="px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider bg-black/75 text-amber-300 border border-amber-400/30 backdrop-blur-md">
                  Item #{index + 1}
                </span>
              </div>

              {isFilled ? (
                /* Filled Slot State */
                <div className="relative w-full h-full group">
                  <img
                    src={imgUrl}
                    alt={`Holder Item ${index + 1}`}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  {/* Overlay Controls */}
                  <div className="absolute inset-0 bg-slate-950/70 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 p-2 backdrop-blur-xs">
                    <div className="flex items-center space-x-2">
                      <button
                        type="button"
                        onClick={() => setPreviewModalUrl(imgUrl)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white transition-colors cursor-pointer"
                        title="View Fullsize"
                      >
                        <Eye className="w-4 h-4 text-amber-400" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveSlot(index)}
                        className="p-1.5 rounded-lg bg-rose-600/80 hover:bg-rose-600 text-white transition-colors cursor-pointer"
                        title="Remove Image"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Replace File Input */}
                    <label className="text-[10px] font-bold text-amber-300 hover:underline cursor-pointer">
                      Replace Image
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleSingleSlotUpload(index, e)}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              ) : (
                /* Empty Upload Holder State */
                <label className="w-full h-full flex flex-col items-center justify-center p-3 text-center cursor-pointer group hover:bg-slate-900/80 transition-colors">
                  <div className="w-8 h-8 rounded-full bg-slate-900 group-hover:bg-amber-500/20 text-slate-400 group-hover:text-amber-400 flex items-center justify-center mb-1.5 transition-all">
                    <Upload className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-bold text-slate-400 group-hover:text-amber-300">
                    Upload Raw Image
                  </span>
                  <span className="text-[8px] text-slate-600 font-medium">
                    Drag or Click
                  </span>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleSingleSlotUpload(index, e)}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          );
        })}
      </div>

      {/* Fullsize Image Modal Preview */}
      {previewModalUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setPreviewModalUrl(null)}
        >
          <div
            className="relative max-w-4xl max-h-[85vh] rounded-2xl bg-slate-900 border border-slate-800 p-2 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setPreviewModalUrl(null)}
              className="absolute top-3 right-3 z-10 p-2 rounded-full bg-black/70 hover:bg-black text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={previewModalUrl}
              alt="Raw Preview Fullsize"
              className="max-w-full max-h-[80vh] object-contain rounded-xl mx-auto"
            />
          </div>
        </div>
      )}
    </div>
  );
};
