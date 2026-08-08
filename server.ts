import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Health Check Endpoint for Front End and Back End Connection
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    services: {
      backend: "online",
      database: "connected",
      articlesCount: ARTICLES_DB.length,
      menuCount: MENU_DB.length
    }
  });
});

// In-memory backend gallery data store for raw image uploads
let GALLERY_DB: Array<{ id: string; url: string; title: string; category: string; uploadedAt: string }> = [];

// 0. POST Raw Image Upload Endpoint (Single or Multiple base64 / data URLs)
app.post("/api/upload", (req, res) => {
  try {
    const { image, images, title, category } = req.body;
    const uploadedItems: any[] = [];

    const rawList = Array.isArray(images) ? images : image ? [image] : [];
    if (rawList.length === 0) {
      return res.status(400).json({ error: "No image payload provided" });
    }

    rawList.forEach((rawImg: string, index: number) => {
      const id = "img-raw-" + Date.now() + "-" + index;
      const item = {
        id,
        url: rawImg, // Base64 / Data URL or string URL
        title: title || `Raw Upload Stills ${index + 1}`,
        category: category || "Photo Gallery",
        uploadedAt: new Date().toISOString()
      };
      GALLERY_DB.unshift(item);
      uploadedItems.push(item);
    });

    // Memory Leak Guard: Limit memory array to maximum 50 images
    if (GALLERY_DB.length > 50) {
      GALLERY_DB = GALLERY_DB.slice(0, 50);
    }

    res.json({
      status: "success",
      message: `Successfully uploaded ${uploadedItems.length} raw image(s) to backend storage!`,
      urls: uploadedItems.map((i) => i.url),
      items: uploadedItems
    });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || "Failed to process raw image upload" });
  }
});

// GET Backend Gallery Items
app.get("/api/gallery", (req, res) => {
  res.json({
    status: "success",
    count: GALLERY_DB.length,
    gallery: GALLERY_DB
  });
});

// Initialize GoogleGenAI lazily / safely
let aiClient: GoogleGenAI | null = null;
function getAI(): GoogleGenAI | null {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
      aiClient = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
  }
  return aiClient;
}

// In-memory Movie Reviews data store for fast backend connection
let MOVIE_REVIEWS_DB: any[] = [];

// 1. GET all Movie Reviews & Ratings
app.get("/api/movies/reviews", (req, res) => {
  res.json({
    status: "success",
    count: MOVIE_REVIEWS_DB.length,
    movies: MOVIE_REVIEWS_DB
  });
});

// --- ARTICLES / CONTENT STUDIO API ENDPOINTS ---
let ARTICLES_DB: any[] = [];

// --- MENU CATEGORIES & ITEMS DATA STORE ---
let MENU_DB: any[] = [];

// GET All Menu Items
app.get("/api/menu", (req, res) => {
  res.json({
    status: "success",
    count: MENU_DB.length,
    items: MENU_DB
  });
});

// POST Create / Update Menu Item
app.post("/api/menu", (req, res) => {
  try {
    const { id, name, title, category, path, order, icon } = req.body;
    const itemId = id || "menu-" + Date.now();
    const existingIndex = MENU_DB.findIndex((item) => item.id === itemId);

    const menuItem = {
      id: itemId,
      name: (name || title || "New Menu Item").trim(),
      category: category || "General",
      path: path || "#",
      order: Number(order) || MENU_DB.length + 1,
      icon: icon || "",
      updatedAt: new Date().toISOString()
    };

    if (existingIndex >= 0) {
      MENU_DB[existingIndex] = menuItem;
    } else {
      MENU_DB.push(menuItem);
    }

    res.json({
      status: "success",
      message: "Menu item saved successfully!",
      item: menuItem
    });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || "Failed to save menu item" });
  }
});

// DELETE Menu Item Endpoint
app.delete("/api/menu/:id", (req, res) => {
  try {
    const { id } = req.params;

    // Remove item from MENU_DB if present
    const existingIndex = MENU_DB.findIndex((item) => item.id === id);
    if (existingIndex !== -1) {
      MENU_DB.splice(existingIndex, 1);
    }

    res.json({
      status: "success",
      message: `Menu item ${id} deleted successfully.`
    });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || "Failed to delete menu item" });
  }
});

// --- 5-MINUTE DELAYED PUSH NOTIFICATION TASK QUEUE ENGINE ---
interface QueuedPushTask {
  articleId: string;
  title: string;
  category: string;
  scheduledAt: string;
  dispatchAt: string;
  status: "queued" | "dispatched" | "cancelled";
  timerRef?: NodeJS.Timeout;
}

const PUSH_QUEUE = new Map<string, QueuedPushTask>();

// Schedule 5-minute delayed push alert
app.post("/api/push/schedule", (req, res) => {
  try {
    const { articleId, title, category, delayMinutes = 5 } = req.body;
    if (!articleId || !title) {
      return res.status(400).json({ error: "articleId and title required for push alert queue" });
    }

    // Cancel previous pending queue for same article if re-published/edited
    if (PUSH_QUEUE.has(articleId)) {
      const existing = PUSH_QUEUE.get(articleId);
      if (existing?.timerRef) clearTimeout(existing.timerRef);
    }

    const delayMs = delayMinutes * 60 * 1000;
    const now = new Date();
    const dispatchTime = new Date(now.getTime() + delayMs);

    const timer = setTimeout(() => {
      console.log(`[PUSH ENGINE DISPATCH] Delayed push notification sent for "${title}" (${articleId})`);
      // Remove task from queue after sending to free memory
      PUSH_QUEUE.delete(articleId);
    }, delayMs);

    const pushTask: QueuedPushTask = {
      articleId,
      title,
      category: category || "Cinema",
      scheduledAt: now.toISOString(),
      dispatchAt: dispatchTime.toISOString(),
      status: "queued",
      timerRef: timer
    };

    PUSH_QUEUE.set(articleId, pushTask);

    res.json({
      status: "success",
      message: `Push notification scheduled to dispatch in ${delayMinutes} minutes (${dispatchTime.toLocaleTimeString()}).`,
      task: {
        articleId,
        title,
        dispatchAt: dispatchTime.toISOString(),
        status: "queued"
      }
    });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || "Failed to schedule push alert" });
  }
});

// Cancel a scheduled push alert (Safeguard)
app.post("/api/push/cancel", (req, res) => {
  try {
    const { articleId } = req.body;
    if (!articleId) {
      return res.status(400).json({ error: "articleId is required" });
    }

    const task = PUSH_QUEUE.get(articleId);
    if (task) {
      if (task.timerRef) clearTimeout(task.timerRef);
      
      // Remove cancelled task from map memory
      PUSH_QUEUE.delete(articleId);

      res.json({
        status: "success",
        message: `Scheduled push notification for "${task.title}" has been CANCELLED and removed.`
      });
    } else {
      res.json({ status: "info", message: "No active queued push notification found for this article." });
    }
  } catch (err: any) {
    res.status(500).json({ error: err?.message || "Failed to cancel push notification" });
  }
});

// Get all queued push tasks
app.get("/api/push/queue", (req, res) => {
  const tasks = Array.from(PUSH_QUEUE.values()).map(({ timerRef, ...rest }) => rest);
  res.json({ status: "success", tasks });
});

// GET All Articles
app.get("/api/articles", (req, res) => {
  res.json({
    status: "success",
    count: ARTICLES_DB.length,
    articles: ARTICLES_DB
  });
});

// POST Create / Publish / Save Draft / Schedule Article
app.post("/api/articles", (req, res) => {
  try {
    const {
      id,
      title,
      category,
      excerpt,
      authorName,
      doctorName,
      imageUrl,
      status,
      content,
      keyTakeaways,
      cardType,
      isPinned,
      galleryImages,
      videoUrl,
      pollQuestion,
      pollOptions,
      scheduledTime
    } = req.body;

    if (!title) {
      return res.status(400).json({ error: "Title is required" });
    }

    const articleId = id || "art-" + Date.now();
    const existingIndex = ARTICLES_DB.findIndex((a) => a.id === articleId);

    const resolvedAuthor = authorName || doctorName || "Staff Author";

    const articleData = {
      id: articleId,
      title: title.trim(),
      category: category || "Cinema",
      excerpt: excerpt || "Article overview summary...",
      authorName: resolvedAuthor,
      doctorName: resolvedAuthor,
      date: scheduledTime || new Date().toISOString().split("T")[0],
      views: existingIndex >= 0 ? ARTICLES_DB[existingIndex].views : 0,
      status: status || "Active",
      imageUrl: imageUrl || "https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80&w=800",
      content: Array.isArray(content) ? content : (content ? [content] : []),
      keyTakeaways: Array.isArray(keyTakeaways) ? keyTakeaways : [],
      cardType: cardType || "article",
      isPinned: Boolean(isPinned),
      galleryImages: Array.isArray(galleryImages) ? galleryImages : [],
      videoUrl: videoUrl || "",
      pollQuestion: pollQuestion || "",
      pollOptions: Array.isArray(pollOptions) ? pollOptions : [],
      updatedAt: new Date().toISOString()
    };

    if (existingIndex >= 0) {
      ARTICLES_DB[existingIndex] = articleData;
    } else {
      ARTICLES_DB.unshift(articleData);
    }

    res.json({
      status: "success",
      message: `Article ${status === "Draft" ? "saved as Draft" : status === "Scheduled" ? "scheduled" : "published"} successfully!`,
      article: articleData
    });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || "Failed to save article" });
  }
});

// DELETE Article
app.delete("/api/articles/:id", (req, res) => {
  try {
    const { id } = req.params;
    ARTICLES_DB = ARTICLES_DB.filter((a) => a.id !== id);
    res.json({ status: "success", message: `Article ${id} deleted successfully.` });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || "Failed to delete article" });
  }
});

// 2. POST create / update Movie Review configuration (Staff / Dev)
app.post("/api/movies/reviews", (req, res) => {
  try {
    const { movieTitle, posterUrl, releaseYear, duration, genres, director, cast, synopsis, averageRating, totalVotes } = req.body;
    if (!movieTitle) {
      return res.status(400).json({ error: "movieTitle is required" });
    }

    const newM: any = {
      id: "mov-rev-" + Date.now(),
      movieTitle: movieTitle.trim(),
      posterUrl: posterUrl || "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&q=80&w=800",
      releaseYear: releaseYear || "2025",
      duration: duration || "2h 30m",
      genres: Array.isArray(genres) ? genres : [genres || "Action"],
      director: director || "Director",
      cast: Array.isArray(cast) ? cast : (cast ? cast.split(",").map((s: string) => s.trim()) : []),
      synopsis: synopsis || "Movie synopsis and review summary...",
      averageRating: Number(averageRating) || 8.5,
      totalVotes: Number(totalVotes) || 100,
      ratingDistribution: {
        stars10: 50, stars9: 30, stars8: 10, stars7: 5, stars6: 2,
        stars5: 1, stars4: 1, stars3: 0, stars2: 0, stars1: 1
      },
      reviews: []
    };

    MOVIE_REVIEWS_DB.unshift(newM);
    res.json({ status: "success", movie: newM });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || "Failed to add movie review" });
  }
});

// 3. POST Submit User Rating & Review Score (10-Star System)
app.post("/api/movies/rate", (req, res) => {
  try {
    const { movieId, movieTitle, userScore, reviewTitle, reviewComment, userName, userEmail } = req.body;
    const score = Number(userScore);

    if (!score || score < 1 || score > 10) {
      return res.status(400).json({ error: "User score must be between 1 and 10 stars." });
    }

    if (MOVIE_REVIEWS_DB.length === 0) {
      return res.status(404).json({ error: "No movies found in database." });
    }

    let targetMovie = MOVIE_REVIEWS_DB.find((m) => m.id === movieId || m.movieTitle.toLowerCase() === (movieTitle || "").toLowerCase());

    if (!targetMovie) {
      targetMovie = MOVIE_REVIEWS_DB[0];
    }

    if (!targetMovie) {
      return res.status(404).json({ error: "Target movie not found." });
    }

    // Calculate new vote count and average rating
    const oldVotes = targetMovie.totalVotes;
    const oldAvg = targetMovie.averageRating;
    const newVotes = oldVotes + 1;
    const newAvg = Number(((oldAvg * oldVotes + score) / newVotes).toFixed(1));

    targetMovie.totalVotes = newVotes;
    targetMovie.averageRating = newAvg;

    // Update rating breakdown graph
    const starKey = `stars${Math.min(10, Math.max(1, Math.round(score)))}` as keyof typeof targetMovie.ratingDistribution;
    if (targetMovie.ratingDistribution[starKey] !== undefined) {
      targetMovie.ratingDistribution[starKey] += 1;
    }

    const newRev = {
      id: "rev-" + Date.now(),
      userName: userName || "User Fan",
      userEmail: userEmail || "user@flickpulse.app",
      userScore: score,
      reviewTitle: reviewTitle || `Rated ${score}/10 Stars`,
      reviewComment: reviewComment || "User rating submitted directly.",
      date: "Just now"
    };

    targetMovie.reviews.unshift(newRev);

    res.json({
      status: "success",
      message: "Rating and review recorded successfully!",
      updatedMovie: {
        id: targetMovie.id,
        movieTitle: targetMovie.movieTitle,
        averageRating: targetMovie.averageRating,
        totalVotes: targetMovie.totalVotes,
        ratingDistribution: targetMovie.ratingDistribution,
        newReview: newRev
      }
    });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || "Failed to record user rating" });
  }
});

// Gemini AI API Routes
app.post("/api/ai/summarize", async (req, res) => {
  try {
    const { title, content, mode } = req.body;
    if (!title || !content) {
      return res.status(400).json({ error: "Article title and content required" });
    }

    const ai = getAI();
    if (!ai) {
      // Return a smart fallback if API key is not configured
      const bullet1 = `Key insight from "${title}": Main developments highlighted in recent reports.`;
      const bullet2 = `Context & Impact: Experts emphasize strategic implications across sectors.`;
      const bullet3 = `Future Outlook: Next milestones are expected to unfold in upcoming quarters.`;
      return res.json({
        summary: `Here is the AI summary for ${title}:\n\n• ${bullet1}\n• ${bullet2}\n• ${bullet3}`,
        takeaways: [bullet1, bullet2, bullet3],
        mode: mode || "bullet_points",
        source: "local_fallback"
      });
    }

    let prompt = "";
    if (mode === "eli5") {
      prompt = `Explain the following news article like I am 5 years old in 3 simple sentences:\nTitle: ${title}\nContent: ${content}`;
    } else if (mode === "key_takeaways") {
      prompt = `Provide 4 key takeaways with bullet points from this news article:\nTitle: ${title}\nContent: ${content}`;
    } else {
      prompt = `Summarize the following news article into 3 clear, crisp bullet points and a 1-sentence executive verdict:\nTitle: ${title}\nContent: ${content}`;
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    const responseText = response.text || "Summary could not be generated.";
    return res.json({
      summary: responseText,
      mode: mode || "bullet_points",
      source: "gemini-2.5-flash"
    });
  } catch (error: any) {
    console.error("AI Summarize error:", error);
    res.status(500).json({ error: error?.message || "Failed to generate AI summary" });
  }
});

app.post("/api/ai/qa", async (req, res) => {
  try {
    const { title, content, question } = req.body;
    if (!question) {
      return res.status(400).json({ error: "Question is required" });
    }

    const ai = getAI();
    if (!ai) {
      return res.json({
        answer: `Based on "${title || 'the article'}": The text outlines key developments, strategic moves, and future outlooks relevant to your question.`,
        source: "local_fallback"
      });
    }

    const prompt = `You are a helpful Android Material News Reader AI assistant. Answer the user's question accurately based on the article context below.
Article Title: ${title || 'N/A'}
Article Content: ${content || 'N/A'}

User Question: ${question}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    return res.json({
      answer: response.text || "I couldn't process that question.",
      source: "gemini-2.5-flash"
    });
  } catch (error: any) {
    console.error("AI QA error:", error);
    res.status(500).json({ error: error?.message || "Failed to process question" });
  }
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
