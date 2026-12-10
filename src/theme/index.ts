// Utopia's original palette (from the v1 app), extended with a few tones for depth.
export const colors = {
  bg: "#161622", // primary background
  bgDeep: "#101019",
  surface: "#1E1E2D", // black-100
  surfaceHigh: "#232533", // black-200
  border: "rgba(255,255,255,0.07)",
  borderStrong: "rgba(255,255,255,0.14)",

  text: "#FFFFFF",
  textSecondary: "#CDCDE0", // gray-100
  textMuted: "#7B7B8B",

  violet: "#7C3AED", // tab indicator / FAB
  violetSoft: "#A78BFA", // violet-400 buttons and links
  purple: "#A855F7", // logo badge
  indigo: "#5352ED", // onboarding
  violetGlow: "rgba(124,58,237,0.18)",

  danger: "#EF4444",
  success: "#34D399",
  overlay: "rgba(8,8,14,0.72)",
} as const;

export const gradients = {
  primary: ["#8B5CF6", "#6D28D9"] as const,
  brand: ["#A855F7", "#5352ED"] as const,
  quote: ["#2A1B4D", "#161622", "#101019"] as const,
};

export const fonts = {
  thin: "Poppins-Thin",
  extraLight: "Poppins-ExtraLight",
  light: "Poppins-Light",
  regular: "Poppins-Regular",
  medium: "Poppins-Medium",
  semibold: "Poppins-SemiBold",
  bold: "Poppins-Bold",
  extraBold: "Poppins-ExtraBold",
  black: "Poppins-Black",
} as const;

export const radius = { sm: 10, md: 14, lg: 20, xl: 28, pill: 999 } as const;
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
