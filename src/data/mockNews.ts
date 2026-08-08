import { Article } from "../types";

export const MOCK_ARTICLES: Article[] = [
  {
    id: "mock-gallery-1",
    cardType: "gallery",
    title: "Exclusive Stills: L2 Empuraan Sets & Location Stills in High Resolution",
    subtitle: "A sneak peek behind Mohanlal & Prithviraj Sukumaran's massive Pan-India spectacle.",
    category: "Mollywood",
    categorySlug: "mollywood",
    author: {
      name: "Photo Desk",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
      role: "Lead Photo Journalist"
    },
    publisher: "Photo Desk",
    publishedAt: "10 mins ago",
    readTime: "2 min glance",
    imageUrl: "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&q=80&w=800",
    galleryImages: [
      "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1518173946687-a4c8a383392e?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&q=80&w=800"
    ],
    galleryCaptions: [
      "Prithviraj directing a high-octane action sequence in London",
      "Mohanlal in character as Stephen Nedumpally / Khureshi Ab'raam",
      "Massive arena set constructed for the climax sequence",
      "International stunt choreography crew on location"
    ],
    summary: "Browse exclusive 4K photo stills from the sets of L2: Empuraan featuring Mohanlal, Prithviraj, and the international production unit.",
    keyTakeaways: [
      "Shot across UK, USA, and India",
      "Largest budget production in Malayalam Cinema history",
      "Worldwide theatrical release planned in 5 languages"
    ],
    content: [
      "L2: Empuraan is setting unprecedented expectations across Pan-Indian cinema. Director Prithviraj Sukumaran has pushed technical limits to craft a world-class political action saga.",
      "The location stills reveal intricate set designs, high-end RED V-Raptor camera rigs, and intense night sequences shot across European cities."
    ],
    likesCount: 1420,
    sharesCount: 380,
    isBookmarked: false,
    isLiked: false
  },
  {
    id: "mock-poll-1",
    cardType: "poll",
    title: "Pan-India Hype Test: Which 2026 Mega Release Are You Most Excited For?",
    subtitle: "Vote now and see live fan community predictions!",
    category: "Box Office",
    categorySlug: "box-office",
    author: {
      name: "Community Desk",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200",
      role: "Audience Pulse Lead"
    },
    publisher: "Fan Polls",
    publishedAt: "25 mins ago",
    readTime: "1 min vote",
    imageUrl: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&q=80&w=800",
    poll: {
      id: "poll-mock-1",
      question: "Which 2026 Pan-India release will break ₹200 Crore first?",
      category: "Box Office Battles",
      badge: "Trending Fan Poll",
      totalVotes: 3420,
      options: [
        { id: "opt-1", text: "L2: Empuraan (Mohanlal & Prithviraj)", votes: 1540 },
        { id: "opt-2", text: "Coolie (Rajinikanth & Lokesh Kanagaraj)", votes: 1120 },
        { id: "opt-3", text: "Spirit (Prabhas & Sandeep Reddy Vanga)", votes: 760 }
      ]
    },
    summary: "Cast your vote in the ultimate cinema hype battle. Compare real-time votes from cinema fans across Mollywood, Kollywood, and Tollywood.",
    keyTakeaways: [
      "Over 3,400+ votes submitted in 24 hours",
      "L2: Empuraan leads with 45% of total votes",
      "Coolie holds strong second place at 33%"
    ],
    content: [
      "Pan-India releases in 2026 are scaling to new box office frontiers. Fan excitement is at an all-time high with massive director-star collaborations.",
      "Cast your vote below and share with fellow film buffs!"
    ],
    likesCount: 980,
    sharesCount: 210,
    isBookmarked: false
  },
  {
    id: "mock-review-1",
    cardType: "movie",
    title: "Bramayugam Movie Review & Definitive Rating",
    subtitle: "Mammootty delivers a masterclass performance in Rahul Sadasivan's atmospheric monochrome thriller.",
    category: "Movie Reviews",
    categorySlug: "movie-reviews",
    author: {
      name: "Chief Critic",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200",
      role: "Senior Film Critic"
    },
    publisher: "Movie Reviews",
    publishedAt: "1 hour ago",
    readTime: "4 min read",
    imageUrl: "https://images.unsplash.com/photo-1518173946687-a4c8a383392e?auto=format&fit=crop&q=80&w=800",
    movieDetails: {
      rating: 4.8,
      voteCount: "14.2k",
      releaseYear: "2024",
      duration: "2h 19m",
      genres: ["Horror", "Mystery", "Period Drama"],
      synopsis: "In 17th century Malabar, a court singer escapes slavery only to seek refuge in a mysterious, decaying manor house ruled by Kodumon Potti, where sinister forces lurk.",
      languages: ["Malayalam", "Tamil", "Hindi", "Telugu", "Kannada"],
      cast: [
        { name: "Mammootty", character: "Kodumon Potti / Chaathan" },
        { name: "Arjun Ashokan", character: "The Thevan (Court Singer)" },
        { name: "Sidharth Bharathan", character: "The Cook" }
      ],
      director: "Rahul Sadasivan",
      streamingOn: [
        { platform: "SonyLIV", quality: "4K HDR" }
      ],
      trailerUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
      posterUrl: "https://images.unsplash.com/photo-1518173946687-a4c8a383392e?auto=format&fit=crop&q=80&w=800"
    },
    summary: "Verdict: 4.8/5 Stars — Must Watch. A haunting cinematic masterpiece driven by pristine sound design, black-and-white cinematography, and Mammootty's menacing presence.",
    keyTakeaways: [
      "Stunning 100% black-and-white monochrome visual aesthetics",
      "Mammootty's career-best dark antagonist performance",
      "Outstanding background score by Christo Xavier"
    ],
    content: [
      "Bramayugam is a triumph of folk horror and psychological tension. Director Rahul Sadasivan crafts an oppressive, claustrophobic atmosphere within a crumbling feudal mansion.",
      "Mammootty radiates terrifying authority as Kodumon Potti. Every laugh and subtle twitch keeps the audience gripped in dread. Arjun Ashokan and Sidharth Bharathan provide stellar emotional anchors."
    ],
    likesCount: 2840,
    sharesCount: 650,
    isBookmarked: true
  },
  {
    id: "mock-reel-1",
    cardType: "video",
    title: "L2 Trailer Teaser Breakdown: Hidden Details You Missed!",
    subtitle: "Watch vertical breakdown reel with scenes, symbolisms, and character reveals.",
    category: "Cinema News",
    categorySlug: "cinema-news",
    author: {
      name: "Cinema Desk",
      avatar: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&q=80&w=200",
      role: "Video Creator"
    },
    publisher: "Cinema Reels",
    publishedAt: "2 hours ago",
    readTime: "30 sec reel",
    imageUrl: "https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&q=80&w=800",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    videoDuration: "0:45",
    summary: "Watch quick short breakdown reel highlighting subtle clues and international syndicate connections hidden in the teaser trailer.",
    keyTakeaways: [
      "Secret Illuminati emblem decoded",
      "Khureshi Ab'raam's international network map",
      "Clues pointing to third installment timeline"
    ],
    content: [
      "Did you catch the subtle ring detail at 0:14? Or the map coordinates in the background of the London safehouse?",
      "Watch our short breakdown reel for all hidden details!"
    ],
    likesCount: 3120,
    sharesCount: 890,
    isBookmarked: false
  }
];
