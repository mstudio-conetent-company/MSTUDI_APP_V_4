import React from "react";
import { ThemeConfig, NewsCategory, MenuCategoryItem } from "../types";
import { PALETTES } from "../utils/theme";
import { Film, Smartphone } from "lucide-react";

interface Props {
  themeConfig: ThemeConfig;
  selectedCategory?: NewsCategory;
  onSelectCategory?: (category: NewsCategory) => void;
  activeCategories?: MenuCategoryItem[];
  onResetFeed?: () => void;
  onToggleDeviceFrame?: () => void;
}

export const MaterialTopAppBar: React.FC<Props> = ({
  themeConfig,
  onResetFeed,
  onToggleDeviceFrame,
}) => {
  return (
    <header
      id="material-top-app-bar"
      className={`w-full transition-colors duration-300 border-b ${
        themeConfig.darkMode
          ? "bg-zinc-950/95 border-zinc-900 text-white"
          : "bg-white/95 border-zinc-200/80 text-zinc-900"
      } backdrop-blur-md sticky top-0 z-40`}
    >
      {/* Top Header Bar */}
      <div className="py-2.5 px-3.5 flex items-center justify-between">
        <div className="flex items-center space-x-2.5">
          <button
            onClick={() => {
              if (onResetFeed) onResetFeed();
            }}
            className="flex items-center space-x-2 text-left cursor-pointer"
          >
            <div className="p-1.5 rounded-xl shadow-md bg-[#00BBA7] text-black font-extrabold">
              <Film className="w-4 h-4 text-black stroke-[2.5]" />
            </div>
            <span className="text-sm font-extrabold tracking-tight font-['Google_Sans','Plus_Jakarta_Sans',sans-serif]">
              FlickPulse
            </span>
          </button>
        </div>

        {/* Quick Action Controls */}
        <div className="flex items-center space-x-2">
          {onToggleDeviceFrame && (
            <button
              onClick={onToggleDeviceFrame}
              title={themeConfig.useDeviceFrame ? "Switch to Full View" : "Enable Mobile Frame Emulator"}
              className={`p-1.5 rounded-xl border transition-all flex items-center space-x-1.5 text-xs font-bold cursor-pointer ${
                themeConfig.useDeviceFrame
                  ? "bg-rose-500/20 text-rose-400 border-rose-500/40"
                  : "bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:bg-zinc-200 dark:hover:bg-zinc-700"
              }`}
            >
              <Smartphone className="w-4 h-4" />
              <span className="text-[11px] font-google-sans">
                {themeConfig.useDeviceFrame ? "Frame On" : "Frame Off"}
              </span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};




