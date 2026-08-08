export type ArticleStatus = "Active" | "Draft" | "Scheduled";
export type MedicalArticleStatus = ArticleStatus;

export interface PublishedArticle {
  id: string;
  title: string;
  category: string;
  excerpt: string;
  authorName: string;
  authorAvatar?: string;
  date?: string;
  views?: number;
  status: ArticleStatus;
  imageUrl?: string;
}

export interface ArticleItem {
  id: string;
  title: string;
  category: string; // e.g. Cinema, Movie Reviews, Mollywood, Bollywood, etc.
  categorySlug?: string;
  excerpt: string;
  authorName: string; // Author/Writer Name
  authorAvatar?: string;
  doctorName?: string; // Legacy alias fallback
  doctorAvatar?: string; // Legacy alias fallback
  date: string;
  views: number;
  status: ArticleStatus;
  imageUrl: string;
  content?: string[];
  keyTakeaways?: string[];
  publishedAt?: string;
  cardType?: CardType;
  bgImageUrl?: string;
  galleryImages?: string[];
  pollQuestion?: string;
  pollOptions?: string[];
  pollImageUrl?: string;
  videoUrl?: string;
  videoType?: "link" | "raw";
  movieRating?: number;
  movieTitle?: string;
  director?: string;
  cast?: string;
  genre?: string;
  releaseYear?: string;
  verdict?: string;
  pros?: string[];
  cons?: string[];
  pushAlertSent?: boolean;
  pinPosition?: number;
  author?: string;
  likes?: number;
  commentsCount?: number;
}

export type MedicalArticle = ArticleItem;

export interface PressEmployeeDetails {
  employeeId: string;
  position: string;
  department: string;
  companyName: string;
  joiningDate: string;
  bloodGroup?: string;
  issuingAuthority?: string;
}

export interface DevRoleEntry {
  id: string;
  roleName: string;
  assignedUser: string;
  email: string;
  username?: string;
  password?: string;
  accessLevel?: string;
  description?: string;
  permissions: string[];
  status: "Active" | "Pending" | "Suspended";
  registeredAt: string;
}

export type NewsCategory = 
  | "All"
  | "Cinema"
  | "Movie Reviews"
  | "Mollywood"
  | "Kollywood"
  | "Bollywood"
  | "Tollywood"
  | "Hollywood"
  | "Movies & TV Shows"
  | "OTT Releases"
  | "Box Office"
  | "Movie Trailers"
  | "Cinema News"
  | "Music & Podcasts"
  | "Gaming & Live Streaming"
  | "Celebrity & Pop Culture"
  | "Live Events & Shows"
  | "Football"
  | "Gaming"
  | "Pan-India"
  | "Red Carpet"
  | "Fashion";

export interface PollOption {
  id: string;
  text: string;
  votes: number;
}

export interface PollData {
  id: string;
  question: string;
  options: PollOption[];
  totalVotes: number;
  userVotedOptionId?: string;
  category?: string;
  badge?: string;
}

export type Poll = PollData;

export type CardType = "article" | "poll" | "video" | "gallery" | "movie";

export interface CastMember {
  name: string;
  character: string;
  avatar?: string;
}

export interface StreamingPlatform {
  platform: string;
  logoUrl?: string;
  quality?: string;
}

export interface UserReview {
  id: string;
  userName: string;
  userEmail?: string;
  userAvatar?: string;
  userScore: number; // 1-10
  reviewTitle: string;
  reviewComment: string;
  date: string;
}

export interface LiveUserMovieRatingRecord {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  userAvatar?: string;
  movieId: string;
  movieTitle: string;
  posterUrl: string;
  category?: string;
  synopsis?: string;
  userScore: number;
  reviewTitle?: string;
  reviewComment?: string;
  updatedAt: string;
  languages?: string[];
  cast?: string[];
  whereToWatch?: string;
}

export interface MovieReviewItem {
  id: string;
  movieTitle: string;
  posterUrl: string;
  releaseYear: string;
  duration?: string;
  genres: string[];
  director?: string;
  cast?: string[];
  synopsis?: string;
  averageRating: number; // 1-10
  totalVotes: number;
  ratingDistribution: {
    stars10: number;
    stars9: number;
    stars8: number;
    stars7: number;
    stars6: number;
    stars5: number;
    stars4: number;
    stars3: number;
    stars2: number;
    stars1: number;
  };
  reviews: UserReview[];
}

export interface MovieDetails {
  rating: number;
  voteCount?: string;
  releaseYear?: string;
  duration?: string;
  genres?: string[];
  synopsis: string;
  languages: string[];
  cast: CastMember[];
  director: string;
  streamingOn: StreamingPlatform[];
  trailerUrl?: string;
  posterUrl?: string;
  userRating?: number;
  reviews?: UserReview[];
}

export interface Article {
  id: string;
  cardType?: CardType;
  title: string;
  subtitle: string;
  category: NewsCategory;
  categorySlug?: string;
  author: {
    name: string;
    avatar: string;
    role: string;
  };
  publisher: string;
  publisherLogo?: string;
  publishedAt: string;
  readTime: string;
  imageUrl: string;
  imageCaption?: string;
  galleryImages?: string[];
  galleryCaptions?: string[];
  movieDetails?: MovieDetails;
  excerpt?: string;
  summary: string;
  shortSummary?: string;
  keyTakeaways: string[];
  content: string[]; // Array of paragraphs for granular text selection & reading
  likesCount: number;
  sharesCount: number;
  isBookmarked?: boolean;
  isLiked?: boolean;
  poll?: PollData;
  videoUrl?: string;
  videoDuration?: string;
  userInterest?: "interested" | "not_interested";
}

export interface TextHighlight {
  id: string;
  articleId: string;
  articleTitle: string;
  text: string;
  paragraphIndex: number;
  color: "yellow" | "teal" | "purple" | "coral";
  timestamp: string;
}

export type ThemePalette = "teal" | "peach" | "violet" | "forest" | "monet";

export interface DevReelItem {
  id: string;
  title: string;
  category: string;
  publisher: string;
  videoUrl: string;
  posterUrl: string;
  likes: number;
  audioTrack: string;
}

export interface ThemeConfig {
  palette: ThemePalette;
  darkMode: boolean;
  useDeviceFrame: boolean;
  deviceModel: "pixel" | "galaxy" | "edge";
}

export interface MenuCategoryItem {
  id: string;
  name: string;
  slug: string;
  iconName?: string;
  order: number;
  isActive: boolean;
}

export const INITIAL_MENU_CATEGORIES: MenuCategoryItem[] = [
  { id: "cat-1", name: "All", slug: "all", order: 1, isActive: true },
  { id: "cat-2", name: "Movies & TV Shows", slug: "movies-tv-shows", order: 2, isActive: true },
  { id: "cat-3", name: "Mollywood", slug: "mollywood", order: 3, isActive: true },
  { id: "cat-4", name: "Kollywood", slug: "kollywood", order: 4, isActive: true },
  { id: "cat-5", name: "Bollywood", slug: "bollywood", order: 5, isActive: true },
  { id: "cat-6", name: "Tollywood", slug: "tollywood", order: 6, isActive: true },
  { id: "cat-7", name: "Hollywood", slug: "hollywood", order: 7, isActive: true },
  { id: "cat-8", name: "OTT Releases", slug: "ott-releases", order: 8, isActive: true },
  { id: "cat-9", name: "Box Office", slug: "box-office", order: 9, isActive: true },
  { id: "cat-10", name: "Movie Reviews", slug: "movie-reviews", order: 10, isActive: true },
  { id: "cat-11", name: "Music & Podcasts", slug: "music-podcasts", order: 11, isActive: true },
  { id: "cat-12", name: "Celebrity & Pop Culture", slug: "celebrity-pop-culture", order: 12, isActive: true }
];

