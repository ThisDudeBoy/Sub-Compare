import type { CatalogService } from "@/types";

const logo = (bg: string, fg: string, label: string) =>
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='14' fill='${bg}'/><text x='50%' y='54%' dominant-baseline='middle' text-anchor='middle' font-family='Inter, sans-serif' font-size='24' font-weight='700' fill='${fg}'>${label}</text></svg>`;

export const CATALOG: CatalogService[] = [
  // Streaming
  { id: "netflix", name: "Netflix", category: "streaming", estimatedPrice: 13.49, currency: "EUR", frequency: "monthly", description: "Standard plan", logo: logo("#000000", "#e50914", "N") },
  { id: "disney-plus", name: "Disney+", category: "streaming", estimatedPrice: 8.99, currency: "EUR", frequency: "monthly", description: "Standard plan", logo: logo("#0c2461", "#ffffff", "D+") },
  { id: "prime-video", name: "Prime Video", category: "streaming", estimatedPrice: 6.99, currency: "EUR", frequency: "monthly", description: "Amazon Prime", logo: logo("#00a8e1", "#ffffff", "P") },
  { id: "canal-plus", name: "Canal+", category: "streaming", estimatedPrice: 24.99, currency: "EUR", frequency: "monthly", description: "Essentiel", logo: logo("#000000", "#ffffff", "C+") },
  { id: "paramount-plus", name: "Paramount+", category: "streaming", estimatedPrice: 7.99, currency: "EUR", frequency: "monthly", description: "Standard plan", logo: logo("#0064ff", "#ffffff", "P+") },
  { id: "crunchyroll", name: "Crunchyroll", category: "streaming", estimatedPrice: 6.49, currency: "EUR", frequency: "monthly", description: "Mega Fan", logo: logo("#f47521", "#ffffff", "CR") },

  // Music
  { id: "spotify", name: "Spotify", category: "music", estimatedPrice: 10.99, currency: "EUR", frequency: "monthly", description: "Premium Individual", logo: logo("#1db954", "#000000", "S") },
  { id: "deezer", name: "Deezer", category: "music", estimatedPrice: 11.99, currency: "EUR", frequency: "monthly", description: "Premium", logo: logo("#a238ff", "#ffffff", "D") },
  { id: "apple-music", name: "Apple Music", category: "music", estimatedPrice: 10.99, currency: "EUR", frequency: "monthly", description: "Individual", logo: logo("#fa233b", "#ffffff", "A") },
  { id: "youtube-music", name: "YouTube Music", category: "music", estimatedPrice: 10.99, currency: "EUR", frequency: "monthly", description: "Individual", logo: logo("#ff0000", "#ffffff", "YT") },

  // Cloud
  { id: "google-one", name: "Google One", category: "cloud", estimatedPrice: 2.99, currency: "EUR", frequency: "monthly", description: "100 GB", logo: logo("#4285f4", "#ffffff", "G1") },
  { id: "dropbox", name: "Dropbox", category: "cloud", estimatedPrice: 11.99, currency: "EUR", frequency: "monthly", description: "Plus 2 TB", logo: logo("#0061ff", "#ffffff", "Db") },
  { id: "icloud", name: "iCloud+", category: "cloud", estimatedPrice: 2.99, currency: "EUR", frequency: "monthly", description: "200 GB", logo: logo("#0a84ff", "#ffffff", "iC") },
  { id: "onedrive", name: "OneDrive", category: "cloud", estimatedPrice: 2.0, currency: "EUR", frequency: "monthly", description: "Microsoft 365 Basic", logo: logo("#0364b8", "#ffffff", "OD") },

  // AI
  { id: "chatgpt-plus", name: "ChatGPT Plus", category: "ai", estimatedPrice: 20.0, currency: "USD", frequency: "monthly", description: "OpenAI Plus", logo: logo("#10a37f", "#ffffff", "AI") },
  { id: "claude-pro", name: "Claude Pro", category: "ai", estimatedPrice: 20.0, currency: "USD", frequency: "monthly", description: "Anthropic Pro", logo: logo("#c96442", "#ffffff", "Cl") },
  { id: "gemini-advanced", name: "Gemini Advanced", category: "ai", estimatedPrice: 21.99, currency: "EUR", frequency: "monthly", description: "Google AI Premium", logo: logo("#1a73e8", "#ffffff", "G") },
  { id: "perplexity-pro", name: "Perplexity Pro", category: "ai", estimatedPrice: 20.0, currency: "USD", frequency: "monthly", description: "Pro", logo: logo("#22d3ee", "#0b0d12", "Px") },
  { id: "midjourney", name: "Midjourney", category: "ai", estimatedPrice: 10.0, currency: "USD", frequency: "monthly", description: "Basic plan", logo: logo("#1a1a1a", "#ffffff", "Mj") },

  // VPN
  { id: "nordvpn", name: "NordVPN", category: "vpn", estimatedPrice: 3.99, currency: "EUR", frequency: "monthly", description: "Standard", logo: logo("#4687ff", "#ffffff", "N") },
  { id: "surfshark", name: "Surfshark", category: "vpn", estimatedPrice: 2.49, currency: "EUR", frequency: "monthly", description: "Starter", logo: logo("#1eb588", "#ffffff", "Sf") },
  { id: "proton-vpn", name: "Proton VPN", category: "vpn", estimatedPrice: 9.99, currency: "EUR", frequency: "monthly", description: "Plus", logo: logo("#6d4aff", "#ffffff", "Pv") },

  // Gaming
  { id: "xbox-game-pass", name: "Xbox Game Pass", category: "gaming", estimatedPrice: 14.99, currency: "EUR", frequency: "monthly", description: "Ultimate", logo: logo("#107c10", "#ffffff", "X") },
  { id: "playstation-plus", name: "PlayStation Plus", category: "gaming", estimatedPrice: 8.99, currency: "EUR", frequency: "monthly", description: "Essential", logo: logo("#003791", "#ffffff", "PS") },
  { id: "nintendo-switch-online", name: "Nintendo Switch Online", category: "gaming", estimatedPrice: 19.99, currency: "EUR", frequency: "yearly", description: "Individual", logo: logo("#e60012", "#ffffff", "NS") },

  // Telecom
  { id: "free-mobile", name: "Free Mobile", category: "telecom", estimatedPrice: 19.99, currency: "EUR", frequency: "monthly", description: "Forfait Free 5G", logo: logo("#cd1f2a", "#ffffff", "Fr") },
  { id: "orange-mobile", name: "Orange Mobile", category: "telecom", estimatedPrice: 24.99, currency: "EUR", frequency: "monthly", description: "Série Spéciale", logo: logo("#ff7900", "#ffffff", "Or") },
  { id: "sfr-mobile", name: "SFR Mobile", category: "telecom", estimatedPrice: 19.99, currency: "EUR", frequency: "monthly", description: "Forfait 5G", logo: logo("#e2001a", "#ffffff", "SFR") },
  { id: "bouygues-mobile", name: "Bouygues Telecom", category: "telecom", estimatedPrice: 17.99, currency: "EUR", frequency: "monthly", description: "B&You", logo: logo("#0072ce", "#ffffff", "By") },

  // Internet
  { id: "freebox", name: "Freebox", category: "internet", estimatedPrice: 39.99, currency: "EUR", frequency: "monthly", description: "Freebox Pop", logo: logo("#cd1f2a", "#ffffff", "Fb") },
  { id: "livebox", name: "Livebox", category: "internet", estimatedPrice: 41.99, currency: "EUR", frequency: "monthly", description: "Livebox Fibre", logo: logo("#ff7900", "#ffffff", "Lb") },
  { id: "bbox", name: "Bbox", category: "internet", estimatedPrice: 31.99, currency: "EUR", frequency: "monthly", description: "Bbox Must Fibre", logo: logo("#0072ce", "#ffffff", "Bb") },
];

export const CATALOG_BY_ID: Record<string, CatalogService> = CATALOG.reduce(
  (acc, s) => ({ ...acc, [s.id]: s }),
  {}
);
