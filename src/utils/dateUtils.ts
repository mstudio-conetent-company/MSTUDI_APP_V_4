import { useState, useEffect } from "react";

export function formatRelativeTime(dateInput: string | number | Date | undefined): string {
  if (!dateInput) return "Just now";

  let timestamp: number;
  if (typeof dateInput === "number") {
    timestamp = dateInput;
  } else if (dateInput instanceof Date) {
    timestamp = dateInput.getTime();
  } else {
    // If dateInput is a string like "Just now" or "2 hours ago" that doesn't parse to a date, return as-is
    const parsed = Date.parse(dateInput);
    if (isNaN(parsed)) {
      return dateInput;
    }
    timestamp = parsed;
  }

  const now = Date.now();
  const diffInSeconds = Math.max(0, Math.floor((now - timestamp) / 1000));

  if (diffInSeconds < 30) {
    return "Just now";
  }
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 1) {
    return "Just now";
  }
  if (diffInMinutes === 1) {
    return "1 min ago";
  }
  if (diffInMinutes < 60) {
    return `${diffInMinutes} mins ago`;
  }
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours === 1) {
    return "1 hr ago";
  }
  if (diffInHours < 24) {
    return `${diffInHours} hrs ago`;
  }
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays === 1) {
    return "1 day ago";
  }
  if (diffInDays < 30) {
    return `${diffInDays} days ago`;
  }
  return new Date(timestamp).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function useRelativeTime(dateInput: string | undefined): string {
  const [relativeText, setRelativeText] = useState(() => formatRelativeTime(dateInput));

  useEffect(() => {
    setRelativeText(formatRelativeTime(dateInput));

    const interval = setInterval(() => {
      setRelativeText(formatRelativeTime(dateInput));
    }, 10000); // refresh every 10 seconds

    return () => clearInterval(interval);
  }, [dateInput]);

  return relativeText;
}
