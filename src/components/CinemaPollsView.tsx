import React, { useState, useEffect } from "react";
import { ThemeConfig } from "../types";
import { Vote, Check, Sparkles, TrendingUp, BarChart2, Award, Film, Flame } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface PollOption {
  id: string;
  text: string;
  votes: number;
}

interface CinemaPoll {
  id: string;
  question: string;
  category: "Box Office" | "Oscars & Awards" | "Fan Battles" | "Casting";
  totalVotes: number;
  options: PollOption[];
  userVotedOptionId?: string;
  badge?: string;
}

interface Props {
  themeConfig: ThemeConfig;
  onVoteCast?: (pollId: string, question: string, optionText: string) => void;
}

const INITIAL_POLLS: CinemaPoll[] = [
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

const getSyncedPolls = (): CinemaPoll[] => {
  let delSet = new Set<string>();
  try {
    const savedDel = localStorage.getItem("flickpulse_deleted_poll_ids");
    if (savedDel) {
      const parsedDel = JSON.parse(savedDel);
      if (Array.isArray(parsedDel)) delSet = new Set(parsedDel);
    }
  } catch (e) {}

  let basePolls = INITIAL_POLLS;
  try {
    const saved = localStorage.getItem("flickpulse_polls");
    if (saved !== null) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        basePolls = parsed;
      }
    }
  } catch (e) {
    console.warn("Could not parse saved polls:", e);
  }

  return basePolls.filter((p) => !delSet.has(p.id));
};

export const CinemaPollsView: React.FC<Props> = ({ themeConfig, onVoteCast }) => {
  const [polls, setPolls] = useState<CinemaPoll[]>(() => getSyncedPolls());
  const [activeCategory, setActiveCategory] = useState<string>("All");

  useEffect(() => {
    const handlePollsUpdated = () => {
      setPolls(getSyncedPolls());
    };

    window.addEventListener("flickpulse_polls_updated", handlePollsUpdated);
    window.addEventListener("storage", handlePollsUpdated);
    return () => {
      window.removeEventListener("flickpulse_polls_updated", handlePollsUpdated);
      window.removeEventListener("storage", handlePollsUpdated);
    };
  }, []);

  const handleVote = (pollId: string, optionId: string) => {
    const targetPoll = polls.find((p) => p.id === pollId);
    if (!targetPoll || targetPoll.userVotedOptionId) return;

    const chosenOption = targetPoll.options.find((o) => o.id === optionId);
    if (onVoteCast && chosenOption) {
      onVoteCast(pollId, targetPoll.question, chosenOption.text);
    }

    const updatedPolls = polls.map((poll) => {
      if (poll.id !== pollId) return poll;
      const updatedOptions = poll.options.map((opt) =>
        opt.id === optionId ? { ...opt, votes: opt.votes + 1 } : opt
      );
      return {
        ...poll,
        options: updatedOptions,
        totalVotes: poll.totalVotes + 1,
        userVotedOptionId: optionId
      };
    });

    setPolls(updatedPolls);
    try {
      localStorage.setItem("flickpulse_polls", JSON.stringify(updatedPolls));
      window.dispatchEvent(new Event("flickpulse_polls_updated"));
    } catch (e) {
      console.warn("Could not save updated polls:", e);
    }
  };

  const categories = ["All", "Box Office", "Oscars & Awards", "Casting", "Fan Battles"];

  const filteredPolls =
    activeCategory === "All"
      ? polls
      : polls.filter((p) => p.category === activeCategory);

  return (
    <div className="space-y-4">
      {/* Category Radio Button Tabs */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-1 no-scrollbar" role="radiogroup" aria-label="Poll Category Filter">
        {categories.map((cat) => {
          const isChecked = activeCategory === cat;
          return (
            <label
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center space-x-1.5 border ${
                isChecked
                  ? "bg-[#00BBA7] text-black border-[#00BBA7] shadow-md scale-105"
                  : themeConfig.darkMode
                  ? "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white"
                  : "bg-white border-zinc-200 text-zinc-600 hover:text-black"
              }`}
            >
              <span
                className={`w-3 h-3 rounded-full border flex items-center justify-center shrink-0 transition-all ${
                  isChecked ? "border-black bg-black" : "border-zinc-400 bg-transparent"
                }`}
              >
                {isChecked && <span className="w-1 h-1 rounded-full bg-[#00BBA7]" />}
              </span>
              <span>{cat}</span>
            </label>
          );
        })}
      </div>

      {/* Poll Cards Stack */}
      <div className="space-y-4">
        {filteredPolls.map((poll) => {
          const hasVoted = Boolean(poll.userVotedOptionId);

          return (
            <motion.div
              key={poll.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-4 rounded-none border-0 border-b transition-all shadow-none ${
                themeConfig.darkMode
                  ? "bg-transparent border-zinc-800 text-zinc-100"
                  : "bg-transparent border-zinc-200 text-zinc-900"
              }`}
            >
              {/* Poll Header */}
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-1.5">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider border ${
                    themeConfig.darkMode
                      ? "bg-[#00BBA7]/20 text-white border-[#00BBA7]/40"
                      : "bg-[#00BBA7]/20 text-[#00BBA7] border-[#00BBA7]/30"
                  }`}>
                    {poll.badge || poll.category}
                  </span>
                  {hasVoted && (
                    <span className="text-[10px] font-bold text-emerald-500 flex items-center space-x-0.5">
                      <Check className="w-3 h-3" />
                      <span>Voted</span>
                    </span>
                  )}
                </div>

                <div className={`flex items-center space-x-1 text-[11px] font-semibold ${
                  themeConfig.darkMode ? "text-white" : "text-zinc-600"
                }`}>
                  <Vote className="w-3.5 h-3.5 text-[#00BBA7]" />
                  <span>{poll.totalVotes.toLocaleString()} votes</span>
                </div>
              </div>

              {/* Poll Question */}
              <h3 className={`text-sm font-bold leading-snug mb-3 ${
                themeConfig.darkMode ? "text-white" : "text-zinc-900"
              }`}>{poll.question}</h3>

              {/* Options */}
              <div className="space-y-2">
                {poll.options.map((option) => {
                  const percentage =
                    poll.totalVotes > 0
                      ? Math.round((option.votes / poll.totalVotes) * 100)
                      : 0;
                  const isSelected = poll.userVotedOptionId === option.id;

                  return (
                    <button
                      key={option.id}
                      onClick={() => handleVote(poll.id, option.id)}
                      disabled={hasVoted}
                      className={`relative w-full p-3 rounded-xl border text-left overflow-hidden transition-all ${
                        isSelected
                          ? "border-[#00BBA7] ring-1 ring-[#00BBA7]/50 bg-[#00BBA7]/10"
                          : hasVoted
                          ? "border-zinc-200 dark:border-zinc-800 opacity-90 cursor-default"
                          : "border-zinc-200 dark:border-zinc-800 hover:border-[#00BBA7]/60 hover:bg-[#00BBA7]/5 active:scale-[0.99]"
                      }`}
                    >
                      {/* Animated Progress Bar Fill */}
                      {hasVoted && (
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${percentage}%` }}
                          transition={{ duration: 0.6, ease: "easeOut" }}
                          className={`absolute left-0 top-0 bottom-0 z-0 ${
                            isSelected
                              ? "bg-[#00BBA7]/25 dark:bg-[#00BBA7]/30"
                              : "bg-zinc-200/80 dark:bg-zinc-800/80"
                          }`}
                        />
                      )}

                      {/* Content */}
                      <div className="relative z-10 flex items-center justify-between text-xs font-semibold">
                        <div className="flex items-center space-x-2 pr-2">
                          <div
                            className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                              isSelected
                                ? "bg-[#00BBA7] border-[#00BBA7] text-black ring-2 ring-[#00BBA7]/30"
                                : "border-zinc-400 dark:border-zinc-600 bg-transparent"
                            }`}
                          >
                            {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-black" />}
                          </div>
                          <span
                            className={
                              isSelected
                                ? "text-[#00BBA7] font-extrabold"
                                : themeConfig.darkMode
                                ? "text-white"
                                : "text-zinc-800"
                            }
                          >
                            {option.text}
                          </span>
                        </div>

                        {hasVoted && (
                          <span
                            className={`font-extrabold shrink-0 ml-2 ${
                              isSelected ? "text-[#00BBA7]" : themeConfig.darkMode ? "text-white" : "text-zinc-400"
                            }`}
                          >
                            {percentage}%
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
