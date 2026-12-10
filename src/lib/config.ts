// The API base URL comes from EXPO_PUBLIC_API_URL (set in eas.json for builds, .env for local dev).
const PROD = "https://utopia-server.vercel.app";

export const SERVER_URL = (process.env.EXPO_PUBLIC_API_URL ?? PROD).replace(/\/+$/, "");
export const API_URL = `${SERVER_URL}/api/v2`;

// Policies live on the website. The API stays on Vercel's domain so the app keeps working even if this one lapses.
export const SITE_URL = "https://utopia.thexitingway.com";

export const LINKS = {
  guidelines: `${SITE_URL}/guidelines`,
  childSafety: `${SITE_URL}/child-safety`,
  terms: `${SITE_URL}/terms`,
  privacy: `${SITE_URL}/privacy`,
  deleteAccount: `${SITE_URL}/delete-account`,
};

export const LIMITS = { post: 500, comment: 300, bio: 120 } as const;
