import React, { useState, useEffect } from "react";
import { NewsCategory, ThemeConfig, MenuCategoryItem, INITIAL_MENU_CATEGORIES } from "../types";
import {
  X,
  Vote,
  Check,
  ChevronLeft,
  ChevronRight,
  Share2,
  Sparkles,
  Flame,
  BarChart2,
  Search,
  Grid,
  TrendingUp,
  Bookmark,
  RefreshCw,
  SlidersHorizontal,
  Compass,
  Film
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface Props {
  selectedCategory: NewsCategory;
  onSelectCategory: (category: NewsCategory) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onOpenSavedModal: () => void;
  onOpenThemeModal: () => void;
  onOpenGeminiModal: () => void;
  onResetFeed: () => void;
  onCloseExplore: () => void;
  themeConfig: ThemeConfig;
  savedCount: number;
}

interface PollOption {
  id: string;
  text: string;
  votes: number;
}

interface CinemaPoll {
  id: string;
  question: string;
  category: string;
  badge: string;
  totalVotes: number;
  options: PollOption[];
  userVotedOptionId?: string;
}

const LIVE_FAN_POLLS: CinemaPoll[] = [
  {
    id: "poll-1",
    question: "Which 2026 Pan-India release are you most excited for?",
    category: "Fan Battles",
    badge: "Trending Poll",
    totalVotes: 3420,
    options: [
      { id: "opt-1", text: "Empuraan (L2)", votes: 1540 },
      { id: "opt-2", text: "Coolie (Rajinikanth)", votes: 1120 },
      { id: "opt-3", text: "Spirit (Prabhas)", votes: 760 }
    ]
  },
  {
    id: "poll-2",
    question: "Will L2: Empuraan breach the ₹200 Crore club globally?",
    category: "Box Office",
    badge: "Box Office Prediction",
    totalVotes: 2890,
    options: [
      { id: "opt-4", text: "Yes, easily in week 1", votes: 1980 },
      { id: "opt-5", text: "No, ₹150Cr lifetime max", votes: 910 }
    ]
  }
];

const CATEGORIES: NewsCategory[] = [
  "All",
  "Movie Reviews",
  "Mollywood",
  "Movies & TV Shows",
  "Hollywood",
  "Bollywood",
  "Kollywood",
  "Tollywood",
  "OTT Releases",
  "Box Office",
  "Cinema News",
  "Pan-India",
  "Music & Podcasts",
  "Gaming & Live Streaming",
  "Celebrity & Pop Culture",
  "Football",
  "Red Carpet",
  "Fashion"
];

const TRENDING_HASHTAGS = [
  "#Empuraan",
  "#Barroz",
  "#MalayalamCinema",
  "#Aavesham",
  "#Mollywood",
  "#Premalu2",
  "#GTA6"
];

const getExploreSyncedPolls = (): CinemaPoll[] => {
  let delSet = new Set<string>();
  try {
    const savedDel = localStorage.getItem("flickpulse_deleted_poll_ids");
    if (savedDel) {
      const parsedDel = JSON.parse(savedDel);
      if (Array.isArray(parsedDel)) delSet = new Set(parsedDel);
    }
  } catch (e) {}

  let basePolls = LIVE_FAN_POLLS;
  try {
    const saved = localStorage.getItem("flickpulse_polls");
    if (saved !== null) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        basePolls = parsed;
      }
    }
  } catch (e) {
    console.warn("Could not load stored polls:", e);
  }

  return basePolls.filter((p) => !delSet.has(p.id));
};

export const ExploreView: React.FC<Props> = ({
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  onOpenSavedModal,
  onResetFeed,
  onCloseExplore,
  themeConfig,
  savedCount
}) => {
  const [polls, setPolls] = useState<CinemaPoll[]>(() => getExploreSyncedPolls());

  useEffect(() => {
    const handlePollsUpdated = () => {
      setPolls(getExploreSyncedPolls());
    };

    window.addEventListener("flickpulse_polls_updated", handlePollsUpdated);
    window.addEventListener("storage", handlePollsUpdated);
    return () => {
      window.removeEventListener("flickpulse_polls_updated", handlePollsUpdated);
      window.removeEventListener("storage", handlePollsUpdated);
    };
  }, []);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [direction, setDirection] = useState<number>(1);
  const [copiedShare, setCopiedShare] = useState<boolean>(false);

  // Menu Categories
  const [dynamicCategories, setDynamicCategories] = useState<MenuCategoryItem[]>(INITIAL_MENU_CATEGORIES);

  const currentPoll = polls[currentIndex] || polls[0];
  const hasVoted = Boolean(currentPoll?.userVotedOptionId);

  const handleVote = (pollId: string, optionId: string) => {
    if (hasVoted) return;

    setPolls((prevPolls) =>
      prevPolls.map((poll) => {
        if (poll.id !== pollId) return poll;
        if (poll.userVotedOptionId) return poll;

        const updatedOptions = poll.options.map((opt) =>
          opt.id === optionId ? { ...opt, votes: opt.votes + 1 } : opt
        );

        return {
          ...poll,
          totalVotes: poll.totalVotes + 1,
          userVotedOptionId: optionId,
          options: updatedOptions
        };
      })
    );
  };

  const handleNext = () => {
    if (currentIndex < polls.length - 1) {
      setDirection(1);
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setDirection(-1);
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2000);
  };

  const slideVariants = {
    enter: (dir: number) => ({
      x: dir > 0 ? 220 : -220,
      opacity: 0,
      scale: 0.95
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1
    },
    exit: (dir: number) => ({
      x: dir < 0 ? 220 : -220,
      opacity: 0,
      scale: 0.95
    })
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 15 }}
      className={`absolute inset-0 z-30 flex flex-col p-4 sm:p-6 overflow-y-auto pb-20 ${
        themeConfig.darkMode ? "bg-zinc-950 text-white" : "bg-zinc-50 text-zinc-900"
      }`}
    >
      {/* Top Navigation Header */}
      <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800 mb-4 shrink-0">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 rounded-xl bg-[#00BBA7] text-black font-extrabold shadow-sm">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-black tracking-tight">Explore & Discover</h2>
            <p className={`text-xs ${themeConfig.darkMode ? "text-zinc-400" : "text-zinc-600 font-medium"}`}>Live fan polls, cinema categories & trending topics</p>
          </div>
        </div>
        <button
          onClick={onCloseExplore}
          className="p-2 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
          title="Close Explore"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-5 max-w-xl mx-auto w-full">
        {/* BOX 1: LIVE FAN POLLS BOX */}
        <div
          className={`p-4 sm:p-5 rounded-3xl border shadow-sm transition-all ${
            themeConfig.darkMode
              ? "bg-zinc-900/70 border-zinc-800"
              : "bg-white border-zinc-200"
          }`}
        >
          {/* Box Title */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 rounded-lg bg-[#00BBA7]/20 text-[#00BBA7]">
                <Vote className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-black uppercase tracking-wide text-[#00BBA7]">
                Live Fan Polls Box
              </h3>
            </div>
            <span className="px-2 py-0.5 text-[10px] font-black uppercase rounded-md bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center space-x-1 animate-pulse">
              <Flame className="w-2.5 h-2.5" />
              <span>LIVE</span>
            </span>
          </div>

          {/* Poll Card Pagination Header */}
          {currentPoll && (
            <div className={`flex items-center justify-between mb-2 text-xs font-bold ${
              themeConfig.darkMode ? "text-white" : "text-zinc-400"
            }`}>
              <span className="flex items-center space-x-1 text-[#00BBA7]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Poll {currentIndex + 1} of {polls.length}</span>
              </span>

              {/* Pagination Dots */}
              <div className="flex items-center space-x-1">
                {polls.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setDirection(idx > currentIndex ? 1 : -1);
                      setCurrentIndex(idx);
                    }}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === currentIndex
                        ? "w-4 bg-[#00BBA7]"
                        : "w-1.5 bg-zinc-300 dark:bg-zinc-700 hover:bg-zinc-400"
                    }`}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Animated Poll Card */}
          <div className="relative min-h-[220px] flex items-center justify-center">
            {!currentPoll ? (
              <div className="w-full p-8 text-center rounded-2xl border border-dashed border-zinc-700/50 bg-zinc-900/30">
                <Vote className="w-8 h-8 text-[#00BBA7] mx-auto mb-2 opacity-60" />
                <p className="text-xs font-bold text-zinc-300">No active fan polls available</p>
                <p className="text-[10px] text-zinc-500 mt-1">Create and publish polls from the Editorial Dashboard to feature them here.</p>
              </div>
            ) : (
              <AnimatePresence custom={direction} mode="wait">
                <motion.div
                  key={currentPoll.id}
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.2, ease: "easeInOut" }}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.2}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -50) handleNext();
                    else if (info.offset.x > 50) handlePrev();
                  }}
                  className={`w-full p-4 sm:p-5 rounded-2xl border flex flex-col justify-between select-none cursor-grab active:cursor-grabbing ${
                    themeConfig.darkMode
                      ? "bg-zinc-950/80 border-zinc-800 text-zinc-100"
                      : "bg-zinc-50 border-zinc-200 text-zinc-900"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-[#00BBA7]/15 text-[#00BBA7] border border-[#00BBA7]/30">
                        {currentPoll.category || "Fan Poll"} • {currentPoll.badge || "Poll"}
                      </span>
                      <div className="flex items-center space-x-1 text-xs font-bold text-zinc-400 shrink-0">
                        <BarChart2 className="w-3.5 h-3.5 text-[#00BBA7]" />
                        <span>{(currentPoll.totalVotes || 0).toLocaleString()} Votes</span>
                      </div>
                    </div>

                    {/* Poll Question */}
                    <h4 className="text-sm sm:text-base font-extrabold leading-snug tracking-tight mb-4">
                      {currentPoll.question}
                    </h4>

                    {/* Options */}
                    <div className="space-y-2 mb-3">
                      {(currentPoll.options || []).map((option) => {
                        const isChosen = currentPoll.userVotedOptionId === option.id;
                        const percent =
                          currentPoll.totalVotes > 0
                            ? Math.round((option.votes / currentPoll.totalVotes) * 100)
                            : 0;

                        return (
                          <button
                            key={option.id}
                            disabled={hasVoted}
                            onClick={() => handleVote(currentPoll.id, option.id)}
                            className={`w-full relative overflow-hidden rounded-xl p-3 text-left border transition-all text-xs font-extrabold flex items-center justify-between group ${
                              hasVoted
                                ? isChosen
                                  ? "border-[#00BBA7] bg-[#00BBA7]/10 text-white"
                                  : themeConfig.darkMode
                                  ? "border-zinc-800 bg-zinc-900/40 text-zinc-400"
                                  : "border-zinc-200 bg-white text-zinc-600"
                                : themeConfig.darkMode
                                ? "border-zinc-800 bg-zinc-900 hover:border-[#00BBA7] hover:bg-zinc-800 text-zinc-200"
                                : "border-zinc-200 bg-white hover:border-[#00BBA7] hover:bg-teal-50/50 text-zinc-800"
                            }`}
                          >
                            {hasVoted && (
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${percent}%` }}
                                transition={{ duration: 0.5, ease: "easeOut" }}
                                className={`absolute inset-y-0 left-0 opacity-20 ${
                                  isChosen ? "bg-[#00BBA7]" : "bg-zinc-500"
                                }`}
                              />
                            )}
                            <span className="relative z-10">{option.text}</span>
                            {hasVoted ? (
                              <span className="relative z-10 font-bold ml-2 shrink-0">{percent}%</span>
                            ) : (
                              <span className="relative z-10 text-[10px] font-black uppercase text-[#00BBA7] opacity-0 group-hover:opacity-100 transition-opacity shrink-0 ml-2">
                                Vote
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Card Footer Actions */}
                    <div className="flex items-center justify-between pt-2.5 border-t border-zinc-200 dark:border-zinc-800/80">
                      <span className="text-[10px] font-bold text-zinc-400 italic">
                        {hasVoted ? "✓ Vote recorded" : "Tap an option to submit vote"}
                      </span>
                      <button
                        onClick={handleShare}
                        className="flex items-center space-x-1 text-xs font-bold text-zinc-400 hover:text-[#00BBA7] transition-colors"
                        title="Share Poll"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>{copiedShare ? "Copied!" : "Share"}</span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            )}
          </div>

          {/* Swipe Controls */}
          <div className="flex items-center justify-between mt-3 px-1">
            <button
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className={`px-3 py-2 rounded-xl text-xs font-extrabold flex items-center space-x-1 border transition-all ${
                currentIndex === 0
                  ? "opacity-30 cursor-not-allowed border-transparent text-zinc-500"
                  : themeConfig.darkMode
                  ? "bg-zinc-800 border-zinc-700 text-zinc-200 hover:bg-zinc-700"
                  : "bg-zinc-100 border-zinc-300 text-zinc-800 hover:bg-zinc-200"
              }`}
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Prev</span>
            </button>

            <span className="text-[11px] font-bold text-zinc-400">
              Swipe or Tap
            </span>

            <button
              onClick={handleNext}
              disabled={currentIndex === polls.length - 1}
              className={`px-3 py-2 rounded-xl text-xs font-extrabold flex items-center space-x-1 border transition-all ${
                currentIndex === polls.length - 1
                  ? "opacity-30 cursor-not-allowed border-transparent text-zinc-500"
                  : "bg-[#00BBA7] text-black border-[#00BBA7] hover:bg-[#00cbb5] shadow-sm"
              }`}
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* BOX 3: SEARCH & TRENDING TOPICS BOX */}
        <div
          className={`p-4 sm:p-5 rounded-3xl border shadow-sm transition-all ${
            themeConfig.darkMode
              ? "bg-zinc-900/70 border-zinc-800"
              : "bg-white border-zinc-200"
          }`}
        >
          <div className="flex items-center space-x-2 mb-3">
            <div className="p-1.5 rounded-lg bg-[#00BBA7]/20 text-[#00BBA7]">
              <Search className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-black uppercase tracking-wide text-[#00BBA7]">
              Search & Trending Hashtags Box
            </h3>
          </div>

          {/* Search Input Bar */}
          <div className="mb-3.5">
            <div className="flex items-center px-3.5 py-2.5 rounded-2xl bg-zinc-100 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs">
              <Search className="w-4 h-4 mr-2.5 text-zinc-400 shrink-0" />
              <input
                type="text"
                placeholder="Search movies, Malayalam cinema, actors, trailers..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full bg-transparent border-none outline-none text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 font-medium"
              />
              {searchQuery && (
                <button onClick={() => onSearchChange("")} className="p-1 text-zinc-400 hover:text-zinc-200">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Trending Hashtags */}
          <div>
            <div className="flex items-center space-x-1.5 text-[10px] font-black uppercase tracking-wider text-zinc-400 mb-2">
              <TrendingUp className="w-3.5 h-3.5 text-[#00BBA7]" />
              <span>Trending Cinema Hashtags</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {TRENDING_HASHTAGS.map((tag) => (
                <button
                  key={tag}
                  onClick={() => {
                    onSearchChange(tag.replace("#", ""));
                    onCloseExplore();
                  }}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border transition-all ${
                    themeConfig.darkMode
                      ? "bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-[#00BBA7]"
                      : "bg-zinc-50 border-zinc-200 text-zinc-700 hover:border-[#00BBA7]"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* BOX 4: QUICK FEED CONTROLS & SAVED BOX */}
        <div
          className={`p-4 sm:p-5 rounded-3xl border shadow-sm transition-all flex items-center justify-between gap-3 ${
            themeConfig.darkMode
              ? "bg-zinc-900/70 border-zinc-800"
              : "bg-white border-zinc-200"
          }`}
        >
          <div className="flex items-center space-x-2">
            <button
              onClick={onOpenSavedModal}
              className="p-2.5 rounded-2xl bg-[#00BBA7]/15 text-[#00BBA7] border border-[#00BBA7]/30 flex items-center space-x-2 hover:bg-[#00BBA7]/25 transition-all text-xs font-extrabold"
            >
              <Bookmark className="w-4 h-4" />
              <span>Saved Articles ({savedCount})</span>
            </button>
          </div>

          <button
            onClick={() => {
              onResetFeed();
              onCloseExplore();
            }}
            className="px-3.5 py-2.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 flex items-center space-x-1.5 text-xs font-extrabold text-zinc-400 hover:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset Feed</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
};



