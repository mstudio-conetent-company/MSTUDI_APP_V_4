import { useState, useEffect, useCallback } from "react";
import { MedicalArticle } from "../types";

export interface PriorityStory extends MedicalArticle {
  isPinned: boolean;
  pinnedPosition: number | null; // 1 to 20
  pushStatus?: "idle" | "countdown" | "sent";
  pushCountdown?: number; // seconds remaining (e.g. 300 for 5 min)
  pushCountdownActive?: boolean;
}

export interface MetricSummary {
  period: "today" | "month" | "all";
  totalViews: number;
  totalLikes: number;
  totalComments: number;
  avgEngagementRate: number; // percentage e.g. 8.4
}

/**
 * Reorders unpinned feed items while keeping locked pinned slot positions strictly frozen in place.
 */
export function reorderFeedWithLockedSlots<T extends { isPinned: boolean; pinnedPosition?: number | null }>(
  items: T[],
  sourceIndex: number,
  destinationIndex: number
): T[] {
  if (sourceIndex < 0 || sourceIndex >= items.length) return items;
  if (destinationIndex < 0 || destinationIndex >= items.length) return items;
  if (sourceIndex === destinationIndex) return items;

  // Do not allow dragging a pinned item
  if (items[sourceIndex]?.isPinned) return items;

  // Extract all unpinned items
  const unpinnedItems: T[] = [];
  const unpinnedIndicesMap: number[] = [];

  items.forEach((item, index) => {
    if (!item.isPinned) {
      unpinnedItems.push(item);
      unpinnedIndicesMap.push(index);
    }
  });

  const sourceItem = items[sourceIndex];
  const unpinnedSourceIdx = unpinnedItems.findIndex((item) => item === sourceItem);
  if (unpinnedSourceIdx === -1) return items;

  // Determine target index in unpinned array based on destinationIndex slot
  let unpinnedTargetIdx = 0;
  for (let i = 0; i < unpinnedIndicesMap.length; i++) {
    if (unpinnedIndicesMap[i] <= destinationIndex) {
      unpinnedTargetIdx = i;
    }
  }

  // Remove source from unpinnedItems
  const [moved] = unpinnedItems.splice(unpinnedSourceIdx, 1);
  // Insert at target index
  unpinnedItems.splice(unpinnedTargetIdx, 0, moved);

  // Reconstruct slots array preserving locked positions
  const result: T[] = new Array(items.length);

  // 1. Lock pinned items in their exact slots
  items.forEach((item, index) => {
    if (item.isPinned) {
      result[index] = item;
    }
  });

  // 2. Fill remaining empty slots with reordered unpinned items
  let unpinnedPointer = 0;
  for (let i = 0; i < items.length; i++) {
    if (!result[i]) {
      if (unpinnedPointer < unpinnedItems.length) {
        result[i] = unpinnedItems[unpinnedPointer];
        unpinnedPointer++;
      }
    }
  }

  return result.filter(Boolean);
}

const FALLBACK_CATEGORIES = ["Technology", "Entertainment", "Health & Science", "Finance", "AI & Cloud", "Global Cinema"];
const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=800",
  "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&q=80&w=800",
  "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&q=80&w=800",
  "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&q=80&w=800",
  "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&q=80&w=800",
  "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&q=80&w=800"
];

export function buildTenStories(articles: MedicalArticle[]): PriorityStory[] {
  return (articles || []).slice(0, 10).map((art) => ({
    ...art,
    isPinned: art.pinPosition ? art.pinPosition > 0 : false,
    pinnedPosition: art.pinPosition && art.pinPosition > 0 ? art.pinPosition : null,
    pushStatus: "idle",
    pushCountdown: 0,
    pushCountdownActive: false
  }));
}

export function usePriorityFeed(initialArticles: MedicalArticle[]) {
  // Convert standard articles into PriorityStory items with pin & push status (max 10)
  const [priorityStories, setPriorityStories] = useState<PriorityStory[]>(() => {
    return buildTenStories(initialArticles);
  });

  // Keep synced if initialArticles changes
  useEffect(() => {
    setPriorityStories(buildTenStories(initialArticles));
  }, [initialArticles]);

  // Timer Effect for 5-Minute Push Countdown
  useEffect(() => {
    const interval = setInterval(() => {
      setPriorityStories((prev) =>
        prev.map((story) => {
          if (story.pushCountdownActive && (story.pushCountdown ?? 0) > 0) {
            const nextVal = (story.pushCountdown ?? 0) - 1;
            if (nextVal === 0) {
              // Timer expired: Trigger push automatically!
              return {
                ...story,
                pushCountdown: 0,
                pushCountdownActive: false,
                pushStatus: "sent"
              };
            }
            return {
              ...story,
              pushCountdown: nextVal
            };
          }
          return story;
        })
      );
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Slot map: slot (1..10) -> PriorityStory or null
  const getOrderedSlots = useCallback(() => {
    const slots: (PriorityStory | null)[] = Array(10).fill(null);

    // Place pinned items first into their exact locked slot (1-indexed -> 0-indexed array)
    priorityStories.forEach((story) => {
      if (story.isPinned && story.pinnedPosition && story.pinnedPosition >= 1 && story.pinnedPosition <= 10) {
        slots[story.pinnedPosition - 1] = story;
      }
    });

    // Unpinned stories fill the remaining empty slots in sequence
    const unpinnedStories = priorityStories.filter((s) => !s.isPinned || !s.pinnedPosition);
    let unpinnedIdx = 0;

    for (let i = 0; i < 10; i++) {
      if (slots[i] === null && unpinnedIdx < unpinnedStories.length) {
        slots[i] = unpinnedStories[unpinnedIdx];
        unpinnedIdx++;
      }
    }

    // Filter out nulls for active list rendering
    return slots.filter((item): item is PriorityStory => item !== null);
  }, [priorityStories]);

  // Pin a story to a specific slot (1 to 20)
  const pinStoryToSlot = useCallback((storyId: string, slotNumber: number) => {
    setPriorityStories((prev) => {
      // Check if slot is already occupied by another pinned story
      const occupant = prev.find((s) => s.isPinned && s.pinnedPosition === slotNumber && s.id !== storyId);
      if (occupant) {
        console.warn(`Slot ${slotNumber} is already locked by "${occupant.title}"`);
        return prev;
      }

      return prev.map((s) => {
        if (s.id === storyId) {
          return {
            ...s,
            isPinned: true,
            pinnedPosition: slotNumber
          };
        }
        return s;
      });
    });
  }, []);

  // Unpin a story
  const unpinStory = useCallback((storyId: string) => {
    setPriorityStories((prev) =>
      prev.map((s) => {
        if (s.id === storyId) {
          return {
            ...s,
            isPinned: false,
            pinnedPosition: null
          };
        }
        return s;
      })
    );
  }, []);

  // Reorder unpinned stories
  const moveUnpinnedStory = useCallback((storyId: string, direction: "up" | "down") => {
    setPriorityStories((prev) => {
      const list = [...prev];
      const index = list.findIndex((s) => s.id === storyId);
      if (index === -1) return prev;

      // Find adjacent unpinned item in that direction
      const targetIndex = direction === "up" ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= list.length) return prev;

      // Swap items
      const temp = list[index];
      list[index] = list[targetIndex];
      list[targetIndex] = temp;

      return list;
    });
  }, []);

  // Trigger Instant Push
  const triggerInstantPush = useCallback((storyId: string) => {
    setPriorityStories((prev) =>
      prev.map((s) => {
        if (s.id === storyId) {
          return {
            ...s,
            pushStatus: "sent",
            pushCountdownActive: false,
            pushCountdown: 0
          };
        }
        return s;
      })
    );
  }, []);

  // Start 5-Minute Push Countdown (300 seconds)
  const start5MinCountdown = useCallback((storyId: string) => {
    setPriorityStories((prev) =>
      prev.map((s) => {
        if (s.id === storyId) {
          return {
            ...s,
            pushStatus: "countdown",
            pushCountdown: 300, // 5 minutes
            pushCountdownActive: true
          };
        }
        return s;
      })
    );
  }, []);

  // Cancel Push Countdown
  const cancelPushCountdown = useCallback((storyId: string) => {
    setPriorityStories((prev) =>
      prev.map((s) => {
        if (s.id === storyId) {
          return {
            ...s,
            pushStatus: "idle",
            pushCountdown: 0,
            pushCountdownActive: false
          };
        }
        return s;
      })
    );
  }, []);

  // Delete story from queue
  const deleteStory = useCallback((storyId: string) => {
    setPriorityStories((prev) => prev.filter((s) => s.id !== storyId));
  }, []);

  // Reorder slots via drag and drop using reorderFeedWithLockedSlots
  const reorderSlots = useCallback((sourceIndex: number, destinationIndex: number) => {
    setPriorityStories((prev) => {
      const currentOrdered = getOrderedSlots();
      const reordered = reorderFeedWithLockedSlots(currentOrdered, sourceIndex, destinationIndex);
      return reordered;
    });
  }, [getOrderedSlots]);

  return {
    priorityStories,
    setPriorityStories,
    orderedSlots: getOrderedSlots(),
    pinStoryToSlot,
    unpinStory,
    moveUnpinnedStory,
    reorderSlots,
    deleteStory,
    triggerInstantPush,
    start5MinCountdown,
    cancelPushCountdown
  };
}
