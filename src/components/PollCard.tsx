import React, { useState } from "react";
import { ThemeConfig } from "../types";
import { Vote, CheckCircle2, Share2, Sparkles, BarChart2, Radio, Check } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export interface DevPollItem {
  id: string;
  question: string;
  category: string;
  badge?: string;
  totalVotes?: number;
  options: {
    id: string;
    text: string;
    votes: number;
  }[];
  userVotedOptionId?: string;
}

interface PollCardProps {
  poll: DevPollItem;
  userId?: string;
  userVotedOptionId?: string;
  themeConfig?: ThemeConfig;
  onOpenShare?: (poll: DevPollItem) => void;
  isActive?: boolean;
}

export const PollCard: React.FC<PollCardProps> = ({
  poll,
  userId = "guest_user",
  userVotedOptionId,
  themeConfig,
  onOpenShare,
  isActive = true
}) => {
  const isDark = themeConfig ? themeConfig.darkMode : true;
  const [localVotedId, setLocalVotedId] = useState<string | undefined>(
    userVotedOptionId || poll.userVotedOptionId
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [votedNotice, setVotedNotice] = useState(false);

  // Derive total votes and option breakdown
  const currentVotedId = userVotedOptionId || localVotedId;
  const totalVotes = poll.totalVotes || poll.options.reduce((sum, o) => sum + o.votes, 0);

  const handleVote = async (optionId: string) => {
    if (isSubmitting) return;
    setLocalVotedId(optionId);
    setVotedNotice(true);
    setTimeout(() => setVotedNotice(false), 2500);
  };

  return (
    <div
      id={`poll-card-${poll.id}`}
      className="w-full h-full max-w-md mx-auto rounded-3xl bg-gradient-to-b from-zinc-800/90 via-zinc-900/95 to-black border border-white/10 shadow-2xl overflow-hidden flex flex-col justify-between p-6 sm:p-7 relative select-none"
    >
      {/* ---------------- TOP MINIMAL HEADER & CATEGORY / SHARE ---------------- */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-4">
          <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-white/10 text-white/90 border border-white/10 backdrop-blur-md">
            Poll
          </span>

          <div className="flex items-center space-x-2">
            <span className="flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>LIVE</span>
            </span>
            {onOpenShare && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenShare(poll);
                }}
                className="p-1.5 rounded-full hover:bg-white/10 text-white/80 hover:text-white transition-colors"
                title="Share Poll"
              >
                <Share2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* ---------------- CENTERED POLL QUESTION ---------------- */}
        <div className="my-3 sm:my-5">
          <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-white text-center leading-snug tracking-tight">
            {poll.question}
          </h2>
        </div>

        {/* ---------------- PILL OPTIONS LIST ---------------- */}
        <div className="space-y-3 sm:space-y-3.5 my-4">
          {poll.options.map((option) => {
            const isSelected = currentVotedId === option.id;
            const votesCount = option.votes + (isSelected && !poll.options.find(o => o.id === option.id && o.votes > 0) ? 1 : 0);
            const displayTotal = totalVotes + (currentVotedId && !poll.userVotedOptionId ? 1 : 0);
            const percentage = displayTotal > 0 ? Math.round((votesCount / displayTotal) * 100) : 0;

            return (
              <button
                key={option.id}
                onClick={(e) => {
                  e.stopPropagation();
                  handleVote(option.id);
                }}
                disabled={isSubmitting}
                className={`relative w-full h-12 sm:h-13 px-4 sm:px-5 rounded-2xl text-left overflow-hidden border transition-all duration-200 flex items-center justify-between group active:scale-[0.99] cursor-pointer ${
                  isSelected
                    ? "bg-white/20 border-white/40 ring-1 ring-white/50 text-white"
                    : "bg-white/10 hover:bg-white/15 border-white/10 text-white"
                }`}
              >
                {/* Smooth Animated Vote Percentage Fill */}
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${percentage}%` }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                  className={`absolute inset-y-0 left-0 pointer-events-none rounded-2xl ${
                    isSelected ? "bg-white/30" : "bg-white/15"
                  }`}
                />

                {/* Option Text */}
                <div className="relative z-10 flex items-center space-x-2.5 min-w-0 pr-2">
                  <span className="truncate text-sm sm:text-base font-medium text-white tracking-wide">
                    {option.text}
                  </span>
                </div>

                {/* Option Percentage */}
                <div className="relative z-10 flex items-center space-x-1.5 shrink-0 ml-2">
                  <span className="text-sm sm:text-base font-semibold text-white tracking-wide">
                    {percentage}%
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ---------------- FOOTER: ACTIVE POLL & TOTAL VOTES ---------------- */}
      <div className="pt-4 border-t border-white/10 mt-2">
        <AnimatePresence>
          {votedNotice && (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="mb-3 px-3.5 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 text-xs font-semibold flex items-center space-x-2"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Vote recorded live</span>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center justify-between text-sm sm:text-base font-normal text-white/80">
          <span>Active poll</span>
          <span>{totalVotes.toLocaleString()} votes</span>
        </div>
      </div>
    </div>
  );
};
