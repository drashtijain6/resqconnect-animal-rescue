/**
 * ResQConnect Design System
 * Centralized color palette, typography, spacing, and component styles
 */

export const colors = {
  // Primary colors
  primary: "#3478F6", // Blue
  primaryLight: "#E8EFFF",
  primaryDark: "#1E5DD8",

  // Secondary
  secondary: "#A3A3A3", // Grey
  secondaryLight: "#F5F5F5",
  secondaryDark: "#7A7A7A",

  // Status colors
  success: "#3BB273", // Green
  successLight: "#E8F5E9",
  successDark: "#2B8B5F",

  warning: "#EFAF24", // Orange/Yellow
  warningLight: "#FFF3E0",
  warningDark: "#D4941A",

  error: "#DA3E52", // Red
  errorLight: "#FFEBEE",
  errorDark: "#B82E3F",

  pending: "#F59E0B", // Amber
  inProgress: "#8B5CF6", // Purple
  resolved: "#10B981", // Emerald

  // Backgrounds
  bgWhite: "#FFFFFF",
  bgLight: "#F8F8F8",
  bgLighter: "#FAFAFA",
  bgGrey: "#EDEDED",

  // Text
  textPrimary: "#1A1A1A",
  textSecondary: "#6B7280",
  textTertiary: "#9CA3AF",
  textInvert: "#FFFFFF",

  // Borders
  borderLight: "#E5E7EB",
  borderMedium: "#D1D5DB",
  borderDark: "#9CA3AF",

  // Semantic
  info: "#0EA5E9",
  infoLight: "#E0F2FE",

  // Social
  success_social: "#10B981",
};

export const typography = {
  // Headings
  h1: {
    fontSize: "32px",
    fontWeight: "700",
    lineHeight: "1.2",
    letterSpacing: "-0.5px",
  },
  h2: {
    fontSize: "24px",
    fontWeight: "700",
    lineHeight: "1.35",
    letterSpacing: "-0.3px",
  },
  h3: {
    fontSize: "20px",
    fontWeight: "600",
    lineHeight: "1.4",
    letterSpacing: "0px",
  },
  h4: {
    fontSize: "18px",
    fontWeight: "600",
    lineHeight: "1.5",
  },
  h5: {
    fontSize: "16px",
    fontWeight: "600",
    lineHeight: "1.5",
  },

  // Body
  body: {
    fontSize: "16px",
    fontWeight: "400",
    lineHeight: "1.6",
  },
  bodySm: {
    fontSize: "14px",
    fontWeight: "400",
    lineHeight: "1.6",
  },
  bodyXs: {
    fontSize: "12px",
    fontWeight: "400",
    lineHeight: "1.5",
  },

  // Labels & micro
  label: {
    fontSize: "14px",
    fontWeight: "600",
    lineHeight: "1.5",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  labelSm: {
    fontSize: "12px",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },

  // Button text
  button: {
    fontSize: "14px",
    fontWeight: "600",
    lineHeight: "1.5",
  },
  buttonSm: {
    fontSize: "12px",
    fontWeight: "600",
    lineHeight: "1.5",
  },
};

export const spacing = {
  xs: "4px",
  sm: "8px",
  md: "12px",
  lg: "16px",
  xl: "20px",
  "2xl": "24px",
  "3xl": "32px",
  "4xl": "40px",
  "5xl": "48px",
};

export const borderRadius = {
  none: "0",
  sm: "4px",
  md: "8px",
  lg: "12px",
  xl: "16px",
  full: "9999px",
};

export const shadows = {
  none: "none",
  sm: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
  md: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
  lg: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
  xl: "0 20px 25px -5px rgba(0, 0, 0, 0.1)",
  card: "0 2px 8px rgba(0, 0, 0, 0.08)",
};

export const transitions = {
  fast: "all 0.15s ease-in-out",
  base: "all 0.3s ease-in-out",
  slow: "all 0.5s ease-in-out",
};

// Button variants
export const buttonVariants = {
  primary: {
    bg: colors.primary,
    text: colors.textInvert,
    hover: colors.primaryDark,
    active: colors.primaryDark,
  },
  secondary: {
    bg: colors.bgGrey,
    text: colors.textPrimary,
    hover: colors.borderMedium,
    active: colors.borderMedium,
  },
  danger: {
    bg: colors.error,
    text: colors.textInvert,
    hover: colors.errorDark,
    active: colors.errorDark,
  },
  success: {
    bg: colors.success,
    text: colors.textInvert,
    hover: colors.successDark,
    active: colors.successDark,
  },
  outline: {
    bg: "transparent",
    text: colors.primary,
    border: colors.primary,
    hover: colors.primaryLight,
  },
};

// Responsive breakpoints
export const breakpoints = {
  xs: "320px",
  sm: "640px",
  md: "768px",
  lg: "1024px",
  xl: "1280px",
  "2xl": "1536px",
};
