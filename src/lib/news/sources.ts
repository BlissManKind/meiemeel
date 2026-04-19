// Default positive news RSS sources — template buyers can extend this list

export const DEFAULT_SOURCES = [
  // International positive news
  { name: "Positive News", url: "https://www.positive.news/feed/", locale: "en", category: "general" },
  { name: "Good News Network", url: "https://www.goodnewsnetwork.org/feed/", locale: "en", category: "general" },
  { name: "Solutions Story Tracker", url: "https://solutionsstory.net/feed/", locale: "en", category: "general" },
  { name: "BBC Future", url: "https://feeds.bbci.co.uk/news/science_and_environment/rss.xml", locale: "en", category: "science" },

  // Science & tech progress
  { name: "Science Daily", url: "https://www.sciencedaily.com/rss/all.xml", locale: "en", category: "science" },
  { name: "Futurism", url: "https://futurism.com/feed", locale: "en", category: "science" },

  // Estonian news (ERR)
  { name: "ERR Uudised", url: "https://www.err.ee/rss/uudised", locale: "et", category: "local" },
  { name: "ERR Teadus", url: "https://www.err.ee/rss/teadus", locale: "et", category: "science" },

  // Environment & climate solutions
  { name: "Carbon Brief", url: "https://www.carbonbrief.org/feed", locale: "en", category: "environment" },

  // Health & wellbeing
  { name: "WHO News", url: "https://www.who.int/rss-feeds/news-english.xml", locale: "en", category: "health" },
] as const;
