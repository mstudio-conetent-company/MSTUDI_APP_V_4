import React, { useState, useEffect, useRef, useCallback } from "react";
import { NewsCategory, Article, TextHighlight, ThemeConfig } from "./types";
import { MOCK_ARTICLES } from "./data/mockNews";
import { MaterialTopAppBar } from "./components/MaterialTopAppBar";
import { NewsCardDeck } from "./components/NewsCardDeck";
import { ArticleReaderView } from "./components/ArticleReaderView";
import { MovieDetailView } from "./components/MovieDetailView";
import { FloatingBottomActionBar } from "./components/FloatingBottomActionBar";
import { AndroidStatusBar } from "./components/AndroidStatusBar";
import { AndroidNavigationBar } from "./components/AndroidNavigationBar";
import { GeminiSummaryModal } from "./components/GeminiSummaryModal";
import { ShareSheetModal } from "./components/ShareSheetModal";
import { ThemeSelectorModal } from "./components/ThemeSelectorModal";
import { SavedHighlightsModal } from "./components/SavedHighlightsModal";
import { AuthLoginModal, UserSession } from "./components/AuthLoginModal";
import { BottomNavBar, NavTab } from "./components/BottomNavBar";
import { ExploreView } from "./components/ExploreView";
import { ProfileView } from "./components/ProfileView";
import { AdminDashboardView } from "./components/AdminDashboardView";
import { SavedView } from "./components/SavedView";
import { NewsReelsView } from "./components/NewsReelsView";
import { SplashScreen } from "./components/SplashScreen";
import { AnimatePresence, motion } from "motion/react";
import { MenuCategoryItem, INITIAL_MENU_CATEGORIES } from "./types";

export default function App() {
  const [showSplash, setShowSplash] = useState(false);
  // Application State
  const [articles, setArticles] = useState<Article[]>(MOCK_ARTICLES);
  const [activeCategories, setActiveCategories] = useState<MenuCategoryItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<NewsCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoadingFeed, setIsLoadingFeed] = useState(true);

  // Navigation State & Auto-Hiding Control Menu Timer (3-second timeout)
  const [activeTab, setActiveTab] = useState<NavTab>("home");
  const [isNavVisible, setIsNavVisible] = useState(true);
  const hideTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Resets or starts the 3-second auto-hide timer for top & bottom menus
  const resetAutoHideTimer = useCallback(() => {
    setIsNavVisible(true);
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
    }
    hideTimerRef.current = setTimeout(() => {
      setIsNavVisible(false);
    }, 3000); // 3 seconds
  }, []);

  const userInteractedRef = useRef(false);
  const [hasNewPublishedStory, setHasNewPublishedStory] = useState(false);

  // Screen touch trigger: reveals menus instantly or resets 3s timer on active touch
  const handleScreenTouch = useCallback(() => {
    userInteractedRef.current = true;
    resetAutoHideTimer();
  }, [resetAutoHideTimer]);

  // Start 3-second auto-hide timer on mount & activeTab changes
  useEffect(() => {
    resetAutoHideTimer();
    return () => {
      if (hideTimerRef.current) {
        clearTimeout(hideTimerRef.current);
      }
    };
  }, [activeTab, resetAutoHideTimer]);
  
  // User Auth Session State
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<"login" | "staff">("login");
  const [isAdminDashboardOpen, setIsAdminDashboardOpen] = useState(false);
  const [userSession, setUserSession] = useState<UserSession>(() => {
    try {
      const saved = localStorage.getItem("flickmeter_user_session");
      if (saved) return JSON.parse(saved);
    } catch (e) {
      // ignore
    }
    return {
      isLoggedIn: false,
      name: "Cinema Fan",
      email: "member@flickpulse.app",
      provider: "guest"
    };
  });

  const handleLogout = async () => {
    setUserSession({
      isLoggedIn: false,
      name: "Cinema Fan",
      email: "member@flickpulse.app",
      provider: "guest"
    });
    try {
      localStorage.removeItem("flickmeter_user_session");
    } catch (e) {
      console.error(e);
    }
    setAuthModalMode("login");
    setAuthModalOpen(false);
  };

  useEffect(() => {
    try {
      localStorage.setItem("flickmeter_user_session", JSON.stringify(userSession));
    } catch (e) {
      // ignore
    }
  }, [userSession]);

  const sanitizeArticleForFrontend = (a: Article): Article => ({
    ...a,
    title: a.title ? a.title.slice(0, 300) : "",
    excerpt: a.excerpt ? a.excerpt.slice(0, 300) : (a.summary ? a.summary.slice(0, 300) : ""),
    summary: a.summary ? a.summary.slice(0, 300) : (a.excerpt ? a.excerpt.slice(0, 300) : ""),
    subtitle: a.subtitle ? a.subtitle.slice(0, 300) : undefined,
    shortSummary: a.shortSummary ? a.shortSummary.slice(0, 300) : undefined,
    publisher: a.publisher || (a as any).authorName || (a.author && a.author.name) || "Photo Desk",
    author: a.author || {
      name: (a as any).authorName || a.publisher || "Photo Desk",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
      role: "Photo Journalist"
    },
    publishedAt: a.publishedAt || (a as any).date || "Just now",
    galleryImages: a.galleryImages && a.galleryImages.length > 0 ? a.galleryImages : (a.imageUrl ? [a.imageUrl] : []),
    galleryCaptions: a.galleryCaptions || [],
  });

  const syncArticlesFeed = useCallback(() => {
    try {
      let custom: Article[] = [];
      let deletedIds: string[] = [];

      const savedDeleted = localStorage.getItem("flickpulse_deleted_article_ids");
      if (savedDeleted) {
        const parsedDel = JSON.parse(savedDeleted);
        if (Array.isArray(parsedDel)) deletedIds = parsedDel;
      }

      const savedCustom = localStorage.getItem("flickpulse_published_articles");
      if (savedCustom) {
        const parsedCustom = JSON.parse(savedCustom);
        if (Array.isArray(parsedCustom)) custom = parsedCustom;
      }

      const delSet = new Set(deletedIds);
      const customIds = new Set(custom.map((a: Article) => a.id));

      const remainingMock = MOCK_ARTICLES.filter((m) => !customIds.has(m.id) && !delSet.has(m.id));
      const activeCustom = custom.filter((a: Article) => !delSet.has(a.id));

      const combined = [...activeCustom, ...remainingMock];
      setArticles(combined.map(sanitizeArticleForFrontend));
      return;
    } catch (e) {
      console.warn("Could not parse local articles:", e);
    }
    setArticles(MOCK_ARTICLES.map(sanitizeArticleForFrontend));
  }, []);

  useEffect(() => {
    setIsLoadingFeed(true);
    syncArticlesFeed();
    const timer = setTimeout(() => {
      setIsLoadingFeed(false);
    }, 400);

    // If user opens the app and takes no action for 6 seconds, show the drag & load message for new stories
    const idlePromptTimer = setTimeout(() => {
      if (!userInteractedRef.current) {
        setHasNewPublishedStory(true);
      }
    }, 6000);

    const handleArticlesUpdate = () => {
      setHasNewPublishedStory(true);
    };

    window.addEventListener("flickpulse_articles_updated", handleArticlesUpdate);
    window.addEventListener("storage", handleArticlesUpdate);

    return () => {
      clearTimeout(timer);
      clearTimeout(idlePromptTimer);
      window.removeEventListener("flickpulse_articles_updated", handleArticlesUpdate);
      window.removeEventListener("storage", handleArticlesUpdate);
    };
  }, [syncArticlesFeed]);

  // Theme & Layout Settings
  const [themeConfig, setThemeConfig] = useState<ThemeConfig>({
    palette: "teal",
    darkMode: true,
    useDeviceFrame: true,
    deviceModel: "pixel"
  });

  // Keep dark class synced on HTML element for Tailwind dark mode
  useEffect(() => {
    if (themeConfig.darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [themeConfig.darkMode]);

  // Modal Views & Detailed Article State
  const [expandedArticle, setExpandedArticle] = useState<Article | null>(null);
  const [selectedText, setSelectedText] = useState<string | null>(null);
  const [paragraphIndex, setParagraphIndex] = useState<number | null>(null);
  const [highlights, setHighlights] = useState<TextHighlight[]>([]);

  // Dialog Modals State
  const [geminiModalOpen, setGeminiModalOpen] = useState(false);
  const [geminiMode, setGeminiMode] = useState<"bullet_points" | "ask_ai">("bullet_points");
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [activeShareArticle, setActiveShareArticle] = useState<Article | null>(null);
  const [themeModalOpen, setThemeModalOpen] = useState(false);
  const [savedModalOpen, setSavedModalOpen] = useState(false);

  // Filter Articles dynamically according to selected category and search query
  const filteredArticles = articles.filter((article) => {
    if (!article) return false;

    // 1. Selected Category Tab Filter (if not 'All')
    if (selectedCategory && selectedCategory !== "All") {
      const target = selectedCategory.toLowerCase().trim();
      const artCat = (article.category || "").toLowerCase().trim();
      const artSlug = (article.categorySlug || "").toLowerCase().trim();
      
      const matchesCategory =
        artCat === target ||
        artSlug === target ||
        artCat.includes(target) ||
        target.includes(artCat);

      if (!matchesCategory) return false;
    }

    // 2. Search Query Filter
    const matchesSearch =
      searchQuery.trim() === "" ||
      (article.title || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (article.summary || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (article.category || "").toLowerCase().includes(searchQuery.toLowerCase());

    return matchesSearch;
  });

  // Console Debugging output for verification
  useEffect(() => {
    console.log(`[Filter Logic] Active Selected Category: "${selectedCategory}", Search Query: "${searchQuery}", Filtered Articles Count: ${filteredArticles.length}/${articles.length}`);
  }, [selectedCategory, searchQuery, filteredArticles.length, articles.length]);

  // Bookmarking Handlers
  const handleToggleBookmark = (articleToToggle: Article) => {
    const isCurrentlyBookmarked = !!articleToToggle.isBookmarked;
    const newBookmarkedState = !isCurrentlyBookmarked;

    setArticles((prev) =>
      prev.map((art) =>
        art.id === articleToToggle.id ? { ...art, isBookmarked: newBookmarkedState } : art
      )
    );
    if (expandedArticle && expandedArticle.id === articleToToggle.id) {
      setExpandedArticle((prev) => (prev ? { ...prev, isBookmarked: newBookmarkedState } : null));
    }
  };

  const savedArticles = articles.filter((art) => art.isBookmarked);

  // Share Dialog Handler
  const handleOpenShare = (article: Article) => {
    setActiveShareArticle(article);
    setShareModalOpen(true);
  };

  // Text Selection & Highlighting
  const handleTextSelectedInReader = (text: string, pIndex: number) => {
    setSelectedText(text);
    setParagraphIndex(pIndex);
  };

  const handleHighlightText = (color: string) => {
    if (!expandedArticle || !selectedText || paragraphIndex === null) return;
    const newHighlight: TextHighlight = {
      id: `hl-${Date.now()}`,
      articleId: expandedArticle.id,
      articleTitle: expandedArticle.title,
      text: selectedText,
      paragraphIndex,
      color: color as "yellow" | "teal" | "purple" | "coral",
      timestamp: "Just now"
    };
    setHighlights((prev) => [newHighlight, ...prev]);
    setSelectedText(null);
    setParagraphIndex(null);
  };

  const handleRemoveHighlight = (id: string) => {
    setHighlights((prev) => prev.filter((h) => h.id !== id));
  };

  return (
    <div
      id="app-root-container"
      className={`h-screen w-full flex justify-center items-center transition-colors duration-300 select-none overflow-hidden ${
        themeConfig.useDeviceFrame
          ? "bg-slate-900 p-2 sm:p-4 md:p-6"
          : themeConfig.darkMode
          ? "bg-zinc-950 text-zinc-100"
          : "bg-white text-zinc-900"
      }`}
    >
      {/* Main App Viewport / Mobile Frame Emulator Shell */}
      <div
        id="device-frame-wrapper"
        className={`relative w-full transition-all duration-300 flex flex-col overflow-hidden ${
          themeConfig.useDeviceFrame
            ? `max-w-[400px] h-[95vh] max-h-[860px] rounded-[42px] border-[10px] border-zinc-800 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] ring-1 ring-zinc-700/60 ${
                themeConfig.darkMode ? "bg-zinc-950 text-zinc-100" : "bg-white text-zinc-900"
              }`
            : `max-w-lg h-full ${
                themeConfig.darkMode ? "bg-zinc-950 text-zinc-100" : "bg-white text-zinc-900"
              }`
        }`}
      >
        {/* Dynamic Notch / Camera Punchhole for Mobile Frame Emulator */}
        {themeConfig.useDeviceFrame && (
          <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-28 h-4 bg-black rounded-full z-50 flex items-center justify-between px-3 pointer-events-none shadow-xs border border-zinc-800/80">
            <div className="w-2.5 h-2.5 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center">
              <div className="w-1 h-1 rounded-full bg-blue-950/60"></div>
            </div>
            <div className="w-8 h-1 rounded-full bg-zinc-800/80"></div>
          </div>
        )}

        {/* Hardware side button accents for Mobile Frame Emulator */}
        {themeConfig.useDeviceFrame && (
          <>
            <div className="hidden sm:block absolute -left-[14px] top-28 w-[4px] h-12 bg-zinc-700 rounded-l-md pointer-events-none"></div>
            <div className="hidden sm:block absolute -left-[14px] top-44 w-[4px] h-12 bg-zinc-700 rounded-l-md pointer-events-none"></div>
            <div className="hidden sm:block absolute -right-[14px] top-32 w-[4px] h-16 bg-zinc-700 rounded-r-md pointer-events-none"></div>
          </>
        )}

        {/* System Status Bar */}
        <AndroidStatusBar darkMode={themeConfig.darkMode} />

        {/* Main Application Container */}
        <div
          className="flex-1 flex flex-col min-h-0 relative overflow-hidden"
          onClick={handleScreenTouch}
          onTouchStart={handleScreenTouch}
        >
          {/* Main Top Header Bar & Dynamic Category Navigation */}
          <AnimatePresence>
            {isNavVisible && !expandedArticle && activeTab === "home" && (
              <motion.div
                initial={{ y: -60, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -60, opacity: 0 }}
                transition={{ type: "spring", stiffness: 350, damping: 28 }}
                className="absolute top-0 left-0 right-0 z-40 w-full flex flex-col"
                onClick={(e) => {
                  e.stopPropagation();
                  resetAutoHideTimer();
                }}
              >
                <MaterialTopAppBar
                  themeConfig={themeConfig}
                  onResetFeed={() => {
                    syncArticlesFeed();
                    resetAutoHideTimer();
                  }}
                  onToggleDeviceFrame={() => {
                    setThemeConfig((prev) => ({ ...prev, useDeviceFrame: !prev.useDeviceFrame }));
                    resetAutoHideTimer();
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Active Tab View Rendering */}
          {activeTab === "home" && (
            <NewsCardDeck
              articles={filteredArticles}
              selectedCategory={selectedCategory}
              onExpandArticle={(art) => setExpandedArticle(art)}
              onToggleBookmark={handleToggleBookmark}
              onOpenShare={handleOpenShare}
              onTapBodyText={() => handleScreenTouch()}
              themeConfig={themeConfig}
              isNavVisible={isNavVisible}
              isLoading={isLoadingFeed}
              hasNewPublishedStory={hasNewPublishedStory}
              onLoadNewStories={() => {
                syncArticlesFeed();
                setHasNewPublishedStory(false);
              }}
              onResetStack={() => {
                setSelectedCategory("All");
                setSearchQuery("");
                setHasNewPublishedStory(false);
                resetAutoHideTimer();
              }}
            />
          )}

          {/* News Reels View (Instagram Reel style video feed) */}
          {activeTab === "reels" && (
            <NewsReelsView
              articles={articles.filter((a) => a.cardType === "video" || a.categorySlug === "reels" || a.category === "Reels")}
              onToggleBookmark={handleToggleBookmark}
              onOpenShare={handleOpenShare}
              onOpenArticle={(art) => setExpandedArticle(art)}
              themeConfig={themeConfig}
            />
          )}

          {/* Saved Articles Screen */}
          <AnimatePresence>
            {activeTab === "saved" && (
              <SavedView
                savedArticles={savedArticles}
                onOpenArticle={(art) => setExpandedArticle(art)}
                onRemoveBookmark={handleToggleBookmark}
                onOpenShare={handleOpenShare}
                onNavigateHome={() => setActiveTab("home")}
                themeConfig={themeConfig}
                isLoading={isLoadingFeed}
              />
            )}
          </AnimatePresence>

          {/* Explore Screen */}
          <AnimatePresence>
            {activeTab === "explore" && (
              <ExploreView
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onOpenSavedModal={() => setSavedModalOpen(true)}
                onOpenThemeModal={() => setThemeModalOpen(true)}
                onOpenGeminiModal={() => {
                  setGeminiMode("bullet_points");
                  setGeminiModalOpen(true);
                }}
                onResetFeed={() => syncArticlesFeed()}
                onCloseExplore={() => setActiveTab("home")}
                themeConfig={themeConfig}
                savedCount={savedArticles.length}
              />
            )}
          </AnimatePresence>

          {/* Profile Screen */}
          <AnimatePresence>
            {activeTab === "profile" && (
              <ProfileView
                themeConfig={themeConfig}
                onUpdateTheme={(updated) => setThemeConfig((prev) => ({ ...prev, ...updated }))}
                savedCount={savedArticles.length}
                highlightsCount={highlights.length}
                onCloseProfile={() => setActiveTab("home")}
                savedArticles={savedArticles}
                onExpandArticle={(art) => setExpandedArticle(art)}
                onToggleBookmark={handleToggleBookmark}
                userSession={userSession}
                onOpenAuthModal={(mode) => {
                  setAuthModalMode(mode || "login");
                  setAuthModalOpen(true);
                }}
                onOpenDashboard={() => setIsAdminDashboardOpen(true)}
              />
            )}
          </AnimatePresence>

          {/* Full Width Bottom Navigation Bar */}
          <AnimatePresence>
            {isNavVisible && !expandedArticle && (
              <motion.div
                initial={{ y: 80, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 80, opacity: 0 }}
                transition={{ type: "spring", stiffness: 350, damping: 28 }}
                className="absolute bottom-0 left-0 right-0 z-40 w-full pointer-events-auto"
                onClick={(e) => {
                  e.stopPropagation();
                  resetAutoHideTimer();
                }}
              >
                <BottomNavBar
                  activeTab={activeTab}
                  onSelectTab={(tab) => {
                    setActiveTab(tab);
                    resetAutoHideTimer();
                  }}
                  themeConfig={themeConfig}
                  isVisible={true}
                  savedCount={savedArticles.length}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Expanded Article or Movie Full View */}
          {expandedArticle && (
            expandedArticle.cardType === "movie" || expandedArticle.movieDetails ? (
              <MovieDetailView
                article={expandedArticle}
                onClose={() => {
                  setExpandedArticle(null);
                  setSelectedText(null);
                  setParagraphIndex(null);
                }}
                onToggleBookmark={handleToggleBookmark}
                onOpenShare={handleOpenShare}
                themeConfig={themeConfig}
              />
            ) : (
              <ArticleReaderView
                article={expandedArticle}
                onClose={() => {
                  setExpandedArticle(null);
                  setSelectedText(null);
                  setParagraphIndex(null);
                }}
                onToggleBookmark={handleToggleBookmark}
                onOpenShare={handleOpenShare}
                onSelectText={handleTextSelectedInReader}
                highlights={highlights}
                themeConfig={themeConfig}
                onOpenGeminiModal={() => {
                  setGeminiMode("bullet_points");
                  setGeminiModalOpen(true);
                }}
              />
            )
          )}

          {/* Interactive Floating Bottom Action Sheet Bar */}
          {expandedArticle && selectedText && (
            <FloatingBottomActionBar
              selectedText={selectedText}
              paragraphIndex={paragraphIndex}
              article={expandedArticle}
              onHighlight={handleHighlightText}
              onOpenShare={handleOpenShare}
              onToggleSave={handleToggleBookmark}
              onCloseBar={() => {
                setSelectedText(null);
                setParagraphIndex(null);
              }}
              themeConfig={themeConfig}
            />
          )}
        </div>
      </div>

      {/* Gemini AI Summarizer & Q&A Modal */}
      <GeminiSummaryModal
        isOpen={geminiModalOpen}
        onClose={() => setGeminiModalOpen(false)}
        article={expandedArticle || (filteredArticles.length > 0 ? filteredArticles[0] : null)}
        selectedText={selectedText}
        initialMode={geminiMode}
        themeConfig={themeConfig}
      />

      {/* Share Sheet Dialog Modal */}
      <ShareSheetModal
        isOpen={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        article={activeShareArticle}
        selectedText={selectedText}
        themeConfig={themeConfig}
      />

      {/* Material You Theme & Frame Customizer Modal */}
      <ThemeSelectorModal
        isOpen={themeModalOpen}
        onClose={() => setThemeModalOpen(false)}
        themeConfig={themeConfig}
        onUpdateTheme={(updated) => setThemeConfig((prev) => ({ ...prev, ...updated }))}
      />

      {/* Saved Articles & Highlights Gallery Modal */}
      <SavedHighlightsModal
        isOpen={savedModalOpen}
        onClose={() => setSavedModalOpen(false)}
        savedArticles={savedArticles}
        highlights={highlights}
        onOpenArticle={(art) => {
          setSavedModalOpen(false);
          setExpandedArticle(art);
        }}
        onRemoveBookmark={handleToggleBookmark}
        onRemoveHighlight={handleRemoveHighlight}
        themeConfig={themeConfig}
      />

      {/* Full-Screen Admin Dashboard Modal */}
      <AnimatePresence>
        {isAdminDashboardOpen && (
          <AdminDashboardView
            themeConfig={themeConfig}
            articles={articles}
            onClose={() => setIsAdminDashboardOpen(false)}
            onArticlesUpdated={() => syncArticlesFeed()}
          />
        )}
      </AnimatePresence>

    </div>
  );
}
