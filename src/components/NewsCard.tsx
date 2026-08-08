import React, { useState, useRef, useEffect } from "react";
import { Article, ThemeConfig, Poll } from "../types";
import { PALETTES } from "../utils/theme";
import { useRelativeTime } from "../utils/dateUtils";
import { Bookmark, Share2, Play, Pause, Film, Volume2, VolumeX, BarChart2, Images, Star, Clapperboard, Globe, Sparkles, Plus } from "lucide-react";
import { PollWidget } from "./PollWidget";
import { PollCard } from "./PollCard";
import { CardPersonalizationWidget } from "./CardPersonalizationWidget";

const EMBEDDED_CARD_POLLS: Poll[] = [];

interface Props {
  article: Article;
  onExpandArticle: (article: Article) => void;
  onToggleBookmark: (article: Article) => void;
  onOpenShare: (article: Article) => void;
  onTapBodyText?: () => void;
  themeConfig: ThemeConfig;
  isActive?: boolean;
  onInterestFeedback?: (articleId: string, preference: "interested" | "not_interested" | null) => void;
}

export const NewsCard: React.FC<Props> = ({
  article,
  onExpandArticle,
  onToggleBookmark,
  onOpenShare,
  onTapBodyText,
  themeConfig,
  isActive = true,
  onInterestFeedback
}) => {
  const activePalette = PALETTES[themeConfig.palette][themeConfig.darkMode ? "dark" : "light"];
  const relativeTimeText = useRelativeTime(article.publishedAt || article.date);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [showGalleryActions, setShowGalleryActions] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Reset gallery carousel index when changing articles
  useEffect(() => {
    setGalleryIndex(0);
  }, [article.id]);

  const galleryImages = article.galleryImages && article.galleryImages.length > 0 ? article.galleryImages : [article.imageUrl];
  const galleryCaptions = article.galleryCaptions || [];
  const safeGalleryIndex = Math.max(0, Math.min(galleryIndex, galleryImages.length - 1));

  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
      } else {
        videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
      }
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleNextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setGalleryIndex((prev) => (prev < galleryImages.length - 1 ? prev + 1 : 0));
  };

  const handlePrevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setGalleryIndex((prev) => (prev > 0 ? prev - 1 : galleryImages.length - 1));
  };

  const isMovieCard = article.cardType === "movie" || !!article.movieDetails;
  const isVideoCard = article.cardType === "video" || !!article.videoUrl;
  const isPollCard = article.cardType === "poll" && !!article.poll;
  const isGalleryCard = article.cardType === "gallery" || galleryImages.length > 1;

  return (
    <div
      id={`news-card-${article.id}`}
      className={`w-full h-full max-w-md mx-auto rounded-none overflow-hidden transition-all duration-300 border-0 border-b ${
        isGalleryCard
          ? "border-zinc-800 shadow-none bg-black text-white"
          : themeConfig.darkMode
          ? "bg-transparent border-zinc-800/90 text-zinc-100 shadow-none"
          : "bg-white border-zinc-200 text-zinc-900 shadow-none"
      } flex flex-col justify-between`}
    >
      {isGalleryCard ? (
        /* ----------------- 1. GALLERY CARD TYPE ----------------- */
        <div
          className="relative w-full h-full flex flex-col justify-between overflow-hidden bg-black text-white select-none group"
          onClick={() => {
            if (onTapBodyText) onTapBodyText();
          }}
          onTouchStart={(e) => {
            (window as any)._touchStartX = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            const startX = (window as any)._touchStartX;
            if (startX !== undefined) {
              const diffX = e.changedTouches[0].clientX - startX;
              if (diffX < -40) {
                setGalleryIndex((prev) => (prev < galleryImages.length - 1 ? prev + 1 : 0));
              } else if (diffX > 40) {
                setGalleryIndex((prev) => (prev > 0 ? prev - 1 : galleryImages.length - 1));
              }
            }
          }}
        >
          {/* Ambient Blurred Background Layer */}
          <div
            className="absolute inset-0 bg-cover bg-center blur-2xl opacity-55 scale-110 transition-all duration-700 pointer-events-none"
            style={{ backgroundImage: `url(${galleryImages[safeGalleryIndex]})` }}
          />
          {/* Dark Gradient Overlay for optimal contrast */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/30 to-black/60 pointer-events-none z-10" />

          {/* Foreground Main Image Stage (Strictly bounded between top bar and bottom title section) */}
          <div className="absolute inset-0 z-10 flex items-center justify-center pt-16 pb-48 px-4 sm:px-8 pointer-events-none">
            <img
              src={galleryImages[safeGalleryIndex]}
              alt={article.title}
              className="max-w-full max-h-full object-contain rounded-2xl drop-shadow-2xl transition-all duration-500 pointer-events-auto"
            />
          </div>

          {/* Top Header Overlay (Always Visible) */}
          <div className="absolute top-0 left-0 right-0 z-30 p-4 sm:p-5 flex items-center justify-between bg-gradient-to-b from-black/90 via-black/50 to-transparent">
            <div className="px-3 py-1 rounded-full bg-black/85 backdrop-blur-md border border-[#CCFF00]/50 shadow-lg flex items-center space-x-1.5">
              <img src="/snap_and_scoop.svg" alt="SNAP & SCOOP" className="h-4 sm:h-4.5 w-auto object-contain" />
            </div>
          </div>



          {/* Bottom Content & Navigation Overlay (Fixed at bottom to prevent shift) */}
          <div className="absolute bottom-0 left-0 right-0 z-20 p-4 sm:p-5 flex flex-col space-y-3 bg-gradient-to-t from-black via-black/90 to-transparent pt-10">
            {/* Centered Gallery Title & Photo Specific Caption on Movement */}
            <div className="text-center px-2 space-y-1">
              <h2 className="font-bold text-sm sm:text-base text-white drop-shadow-md line-clamp-2 leading-snug">
                {article.title}
              </h2>
              {galleryCaptions[safeGalleryIndex] ? (
                <p className="text-xs font-semibold text-[#00BBA7] drop-shadow line-clamp-2 transition-all duration-300 font-google-sans">
                  {galleryCaptions[safeGalleryIndex]}
                </p>
              ) : (
                article.subtitle && (
                  <p className="text-xs text-zinc-300 drop-shadow line-clamp-2">
                    {article.subtitle}
                  </p>
                )
              )}
            </div>

            {/* Dot Navigation Bar (Centered, No border) */}
            {galleryImages.length > 1 && (
              <div className="flex items-center justify-center space-x-1.5 self-center px-4 py-1.5 rounded-full bg-black/50 backdrop-blur-md shadow-md">
                {galleryImages.slice(0, 10).map((_, idx) => (
                  <button
                    key={idx}
                    onClick={(e) => {
                      e.stopPropagation();
                      setGalleryIndex(idx);
                    }}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === safeGalleryIndex
                        ? "w-5 bg-[#00BBA7] shadow-sm shadow-[#00BBA7]/80"
                        : "w-1.5 bg-white/40 hover:bg-white/80"
                    }`}
                    title={`Go to photo ${idx + 1}`}
                  />
                ))}
              </div>
            )}

            {/* Bottom Actions Bar */}
            <div className="flex items-center justify-between pt-2 border-t border-white/15">
              {/* Share & Bookmark buttons */}
              <div className="flex items-center space-x-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleBookmark(article);
                  }}
                  className={`p-2 rounded-full backdrop-blur-md transition-all ${
                    article.isBookmarked
                      ? "bg-[#00BBA7] text-black shadow-lg shadow-[#00BBA7]/40"
                      : "bg-black/50 text-white hover:bg-black/70"
                  }`}
                  title="Bookmark gallery"
                >
                  <Bookmark className={`w-4 h-4 ${article.isBookmarked ? "fill-black" : ""}`} />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenShare(article);
                  }}
                  className="p-2 rounded-full bg-black/50 text-white hover:bg-black/70 transition-all backdrop-blur-md"
                  title="Share gallery"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : isMovieCard ? (
        /* ----------------- MOVIE REVIEW CARD TYPE ----------------- */
        <div className={`flex-1 flex flex-col justify-between overflow-hidden ${
          themeConfig.darkMode ? "bg-transparent text-white" : "bg-white text-zinc-900"
        }`}>
          {/* Poster Header */}
          <div
            className="relative w-full h-[40%] shrink-0 bg-black overflow-hidden group cursor-pointer"
            onClick={() => onExpandArticle(article)}
          >
            <img
              src={article.movieDetails?.posterUrl || article.imageUrl}
              alt={article.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 opacity-90"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-black/40 to-black/60 pointer-events-none" />

            {/* Top Gold Badge & Rating */}
            <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-10">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500 text-black flex items-center space-x-1 shadow-lg border border-amber-300">
                <Clapperboard className="w-3 h-3 fill-black" />
                <span>Movie Review</span>
              </span>
              <div className="flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-black/80 backdrop-blur-md text-amber-400 border border-amber-500/40 text-[11px] font-black shadow-xl">
                <Star className="w-3 h-3 fill-amber-400" />
                <span>{article.movieDetails?.rating || 8.9} / 10</span>
              </div>
            </div>

            {/* Director & Year Badge */}
            <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between z-10 text-xs">
              <div className="flex items-center space-x-1 px-2 py-0.5 rounded-full bg-black/70 backdrop-blur-md text-zinc-200 border border-white/20 text-[10px] font-semibold">
                <span>Dir: {article.movieDetails?.director || article.author.name}</span>
              </div>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                {article.movieDetails?.releaseYear || "2025"} • {article.movieDetails?.duration || "2h 30m"}
              </span>
            </div>
          </div>

          {/* Body Content */}
          <div className="p-3.5 sm:p-4 flex-1 min-h-0 flex flex-col justify-between overflow-hidden">
            <div className="space-y-1">
              <h2
                onClick={() => onExpandArticle(article)}
                className={`text-sm sm:text-base font-black tracking-tight leading-snug cursor-pointer hover:text-amber-500 transition-colors line-clamp-2 ${
                  themeConfig.darkMode ? "text-white" : "text-zinc-900"
                }`}
              >
                {article.title}
              </h2>

              {/* Genres */}
              {article.movieDetails?.genres && (
                <div className="flex flex-wrap gap-1">
                  {article.movieDetails.genres.slice(0, 3).map((g) => (
                    <span
                      key={g}
                      className={`px-1.5 py-0.5 rounded text-[9px] font-bold border ${
                        themeConfig.darkMode
                          ? "bg-zinc-800 text-amber-300 border-zinc-700"
                          : "bg-amber-50 text-amber-800 border-amber-200"
                      }`}
                    >
                      {g}
                    </span>
                  ))}
                </div>
              )}

              {/* Director */}
              {(article.movieDetails?.director || article.director) && (
                <div className="text-[10px] sm:text-[11px] font-semibold flex flex-wrap items-center gap-x-2.5 text-zinc-400">
                  <div>
                    <span className="text-zinc-500">Director: </span>
                    <span className={themeConfig.darkMode ? "text-zinc-200 font-bold" : "text-zinc-800 font-bold"}>
                      {article.movieDetails?.director || article.director}
                    </span>
                  </div>
                </div>
              )}

              {/* Upfront Movie Synopsis & Summary Box */}
              <div className={`p-2 rounded-xl border ${
                themeConfig.darkMode
                  ? "bg-zinc-900/90 border-zinc-800/80 text-zinc-200"
                  : "bg-amber-50/60 border-amber-200/80 text-zinc-800"
              }`}>
                <div className="flex items-center space-x-1 mb-0.5">
                  <Sparkles className="w-3 h-3 text-amber-500" />
                  <span className={`text-[9px] font-black uppercase tracking-wider ${
                    themeConfig.darkMode ? "text-amber-400" : "text-amber-800"
                  }`}>
                    Synopsis & Overview
                  </span>
                </div>
                <p
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onTapBodyText) onTapBodyText();
                  }}
                  className={`text-[11px] cursor-pointer leading-snug line-clamp-2 sm:line-clamp-3 break-words ${
                    themeConfig.darkMode ? "text-zinc-300" : "text-zinc-700"
                  }`}
                >
                  {article.movieDetails?.synopsis || article.summary || article.subtitle || ""}
                </p>
              </div>
            </div>

            {/* CTA Button to Open FlickMeter & Full Review */}
            <div className={`space-y-1.5 pt-1.5 border-t ${
              themeConfig.darkMode ? "border-zinc-800" : "border-zinc-200"
            }`}>
              <button
                onClick={() => onExpandArticle(article)}
                className="w-full py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black text-xs flex items-center justify-center space-x-2 transition-all shadow-md shadow-amber-500/20 cursor-pointer active:scale-95"
              >
                <Star className="w-3.5 h-3.5 fill-black" />
                <span>View Full Movie Review & Rate</span>
              </button>

              <div className={`flex items-center justify-between text-[10px] px-1 ${
                themeConfig.darkMode ? "text-zinc-400" : "text-zinc-500"
              }`}>
                <span>{article.movieDetails?.voteCount || "250K"} votes logged</span>
                <div className="flex items-center space-x-1.5">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleBookmark(article);
                    }}
                    className={`p-1 rounded-full ${
                      themeConfig.darkMode ? "hover:bg-zinc-800 text-zinc-400 hover:text-white" : "hover:bg-zinc-100 text-zinc-600"
                    }`}
                  >
                    <Bookmark className={`w-3.5 h-3.5 ${article.isBookmarked ? "fill-amber-500 text-amber-500" : ""}`} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenShare(article);
                    }}
                    className={`p-1 rounded-full ${
                      themeConfig.darkMode ? "hover:bg-zinc-800 text-zinc-400 hover:text-white" : "hover:bg-zinc-100 text-zinc-600"
                    }`}
                  >
                    <Share2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : isVideoCard ? (
        <div className="flex-1 flex flex-col justify-between overflow-hidden">
          {/* Video Container */}
          <div className="relative w-full h-[52%] bg-black shrink-0 overflow-hidden group">
            <video
              ref={videoRef}
              src={article.videoUrl || "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4"}
              poster={article.imageUrl}
              playsInline
              loop
              className="w-full h-full object-cover"
              onEnded={() => setIsPlaying(false)}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 pointer-events-none" />

            {/* Video Header Category Badge */}
            <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between z-10">
              <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-[#00BBA7] text-black flex items-center space-x-1 shadow">
                <Film className="w-3 h-3" />
                <span>Video Story</span>
              </span>
              {article.videoDuration && (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-black/60 backdrop-blur-md text-zinc-200 border border-white/20">
                  {article.videoDuration}
                </span>
              )}
            </div>

            {/* Play/Pause Overlay Button */}
            <button
              onClick={togglePlay}
              className="absolute inset-0 m-auto w-14 h-14 rounded-full bg-[#00BBA7] text-black flex items-center justify-center shadow-2xl transition-transform active:scale-90 hover:scale-110 z-20"
              title={isPlaying ? "Pause Video" : "Play Video"}
            >
              {isPlaying ? <Pause className="w-6 h-6 fill-black" /> : <Play className="w-6 h-6 fill-black ml-1" />}
            </button>

            {/* Bottom Mute & Publisher Badge Bar */}
            <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between z-10">
              <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md text-white border border-white/20 text-[11px] font-semibold">
                <Film className="w-3 h-3 text-[#00BBA7] shrink-0" />
                <span className="truncate max-w-[150px]">{article.publisher || "FlickPulse Cinema"}</span>
              </div>

              <button
                onClick={toggleMute}
                className="p-2 rounded-full bg-black/60 text-white hover:bg-black/80 backdrop-blur-md border border-white/20"
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Video Text Content */}
          <div className="p-3.5 sm:p-4 flex-1 min-h-0 flex flex-col justify-between overflow-hidden">
            <div>
              <h2
                onClick={() => onExpandArticle(article)}
                className="text-base sm:text-lg font-bold tracking-tight leading-snug cursor-pointer hover:text-[#00BBA7] transition-colors mb-2"
              >
                {article.title}
              </h2>
              <p
                onClick={(e) => {
                  e.stopPropagation();
                  if (onTapBodyText) onTapBodyText();
                }}
                className={`text-xs sm:text-sm line-clamp-3 mb-2 cursor-pointer ${
                  themeConfig.darkMode ? "text-white" : "text-zinc-600"
                }`}
              >
                {(article.subtitle || article.summary || "").slice(0, 300)}
              </p>
            </div>

            {/* Card Footer Actions */}
            <div className="flex items-center justify-between pt-2 border-t border-zinc-200/40 dark:border-zinc-800/60 mt-1">
              <div className="flex items-center space-x-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleBookmark(article);
                  }}
                  className={`p-2 rounded-full transition-all ${
                    article.isBookmarked
                      ? "bg-[#00BBA7]/20 text-white"
                      : themeConfig.darkMode
                      ? "hover:bg-zinc-800 text-white"
                      : "hover:bg-zinc-100 text-zinc-600"
                  }`}
                >
                  <Bookmark className={`w-4 h-4 ${article.isBookmarked ? "fill-[#00BBA7]" : ""}`} />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenShare(article);
                  }}
                  className={`p-2 rounded-full transition-all ${
                    themeConfig.darkMode ? "hover:bg-zinc-800 text-white" : "hover:bg-zinc-100 text-zinc-600"
                  }`}
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
              <span className={`text-[10px] ${themeConfig.darkMode ? "text-white" : "text-zinc-400"}`}>{article.publishedAt}</span>
            </div>
          </div>
        </div>
      ) : isPollCard ? (
        /* ----------------- 2. INDEPENDENT POLL CARD TYPE ----------------- */
        <div className="w-full h-full bg-transparent flex flex-col justify-center">
          <PollCard
            poll={{
              id: article.poll?.id || article.id,
              question: article.poll?.question || article.title,
              category: article.poll?.category || article.category,
              badge: article.poll?.badge || "Live Vote",
              totalVotes: article.poll?.totalVotes || 0,
              options: article.poll?.options || [],
              userVotedOptionId: article.poll?.userVotedOptionId
            }}
            themeConfig={themeConfig}
            onOpenShare={() => onOpenShare(article)}
            isActive={isActive}
          />
        </div>
      ) : (
        /* ----------------- 3. STANDARD NEWS ARTICLE CARD ----------------- */
        <div className="flex-1 flex flex-col justify-between overflow-hidden">
          {/* Cover Image Container */}
          <div className="relative w-full h-[44%] max-h-60 shrink-0 overflow-hidden group cursor-pointer" onClick={() => onExpandArticle(article)}>
            <img
              src={article.imageUrl}
              alt={article.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

            {/* Top Alert Badge if Breaking */}
            {((article.title || "").toLowerCase().includes("alert") || (article.title || "").toLowerCase().includes("breaking")) && (
              <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between z-10">
                <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-rose-600 text-white border border-rose-400 animate-pulse shadow-md">
                  Entertainment Alert
                </span>
              </div>
            )}

            {/* Publisher Badge & Date */}
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between z-10 text-white">
              <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md text-white border border-white/20 text-[11px] font-semibold shadow">
                <Film className="w-3 h-3 text-[#00BBA7] shrink-0" />
                <span className="truncate max-w-[170px]">{article.publisher || "FlickPulse News"}</span>
              </div>
              <span className="text-[11px] text-white font-light">{article.publishedAt}</span>
            </div>
          </div>

          {/* Card Body (Non-scrollable clean layout) */}
          <div className="p-3.5 sm:p-4 flex-1 min-h-0 flex flex-col justify-between">
            <div>
              <h2
                onClick={() => onExpandArticle(article)}
                className={`text-sm sm:text-base font-extrabold tracking-tight leading-snug cursor-pointer transition-colors line-clamp-4 mb-1 ${
                  themeConfig.darkMode ? "text-white hover:text-white" : "text-zinc-900 hover:text-[#00BBA7]"
                }`}
              >
                {article.title}
              </h2>

              {/* Article Summary with Posted Time */}
              {(() => {
                const summaryText = (article.excerpt || article.shortSummary || article.summary || article.subtitle || "").slice(0, 300);
                const timeText = article.publishedAt || article.date || "Just now";
                return (
                  <div className="mt-2">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#00BBA7] font-google-sans">
                        Posted {relativeTimeText}
                      </span>
                    </div>
                    <p
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onTapBodyText) onTapBodyText();
                      }}
                      className={`text-xs sm:text-sm leading-relaxed cursor-pointer break-words line-clamp-8 ${
                        themeConfig.darkMode ? "text-zinc-200" : "text-zinc-800"
                      }`}
                      title="Tap text to toggle navigation bar"
                    >
                      {summaryText}
                    </p>
                  </div>
                );
              })()}
            </div>

            {/* Card Footer Actions */}
            <div className="flex items-center justify-between pt-2.5 border-t border-zinc-200/50 dark:border-zinc-800/80 mt-2 shrink-0">
              <div className="flex items-center space-x-2">
                <button
                  id={`bookmark-btn-${article.id}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleBookmark(article);
                  }}
                  className={`p-2 rounded-full transition-all ${
                    article.isBookmarked
                      ? "bg-[#00BBA7]/20 text-white"
                      : themeConfig.darkMode
                      ? "hover:bg-zinc-800 text-white"
                      : "hover:bg-zinc-100 text-zinc-600"
                  }`}
                  title={article.isBookmarked ? "Remove Bookmark" : "Save Article"}
                >
                  <Bookmark className={`w-4 h-4 ${article.isBookmarked ? "fill-[#00BBA7]" : ""}`} />
                </button>

                <button
                  id={`share-btn-${article.id}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenShare(article);
                  }}
                  className={`p-2 rounded-full transition-all ${
                    themeConfig.darkMode ? "hover:bg-zinc-800 text-white" : "hover:bg-zinc-100 text-zinc-600"
                  }`}
                  title="Share Story"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>

              <span className={`text-[10px] font-semibold ${themeConfig.darkMode ? "text-white" : "text-zinc-600"}`}>{article.readTime}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
