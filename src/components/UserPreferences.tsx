import React, { useState, useEffect } from "react";

interface MenuItem {
  id: string;
  title: string;
  category: string;
}

export function UserPreferences() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [userTopics, setUserTopics] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("flickmeter_user_preferred_topics");
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return ["Movies & TV Shows", "Mollywood"];
  });

  // 1. ബാക്കെൻഡിൽ നിന്ന് നിലവിലെ മെനു ടോപ്പിക്കുകൾ ലോഡ് ചെയ്യുന്നു
  const fetchMenuItems = async () => {
    try {
      const res = await fetch("/api/menu");
      const data = await res.json();
      if (data.status === "success") {
        setMenuItems(data.items || []);
      }
    } catch (err) {
      console.error("Failed to fetch menu items", err);
    }
  };

  useEffect(() => {
    fetchMenuItems();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("flickmeter_user_preferred_topics", JSON.stringify(userTopics));
    } catch (e) {}
  }, [userTopics]);

  useEffect(() => {
    const handlePrefUpdate = () => {
      try {
        const saved = localStorage.getItem("flickmeter_user_preferred_topics");
        if (saved) {
          setUserTopics(JSON.parse(saved));
        }
      } catch (e) {}
      fetchMenuItems();
    };

    window.addEventListener("menu_preference_updated", handlePrefUpdate);
    return () => window.removeEventListener("menu_preference_updated", handlePrefUpdate);
  }, []);

  // 2. യൂസർ പ്രിഫറൻസ് ടോഗിൾ ചെയ്യാനുള്ള ഫങ്ക്ഷൻ
  const toggleTopic = (topic: string) => {
    setUserTopics((prev) =>
      prev.includes(topic)
        ? prev.filter((t) => t !== topic)
        : [...prev, topic]
    );
  };

  // യൂണീക് ആയ കാറ്റഗറികൾ (Topics) ലിസ്റ്റ് എടുക്കുന്നു
  const availableTopics: string[] = Array.from(new Set<string>(menuItems.map((m) => m.category || "")));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {availableTopics.filter(Boolean).map((topic) => {
          const isSelected = userTopics.includes(topic);
          return (
            <button
              key={topic}
              type="button"
              onClick={() => toggleTopic(topic)}
              className={`px-3 py-1 rounded-full border text-xs font-semibold cursor-pointer transition-all ${
                isSelected
                  ? "bg-emerald-600 text-white border-emerald-600 shadow-2xs"
                  : "bg-zinc-100 text-zinc-700 border-zinc-300 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700 hover:bg-zinc-200"
              }`}
            >
              {topic} {isSelected ? "✓" : "+"}
            </button>
          );
        })}
      </div>
    </div>
  );
}
