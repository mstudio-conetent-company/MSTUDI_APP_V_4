import React from "react";
import { motion } from "motion/react";
import { Film } from "lucide-react";

interface SplashScreenProps {
  onFinish?: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-zinc-950 text-white"
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col items-center gap-4"
      >
        <div className="p-4 rounded-2xl bg-gradient-to-tr from-rose-600 to-amber-500 shadow-xl shadow-rose-500/20">
          <Film className="w-12 h-12 text-white" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-white">FlickPulse</h1>
        <p className="text-xs text-zinc-400 font-medium">Cinema, News & Entertainment</p>
      </motion.div>
    </motion.div>
  );
};
