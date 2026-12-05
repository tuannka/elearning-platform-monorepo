/**
 * Code-First Design Tokens dùng chung cho Web (Tailwind + Shadcn/UI)
 * và Mobile (React Native + NativeWind).
 */
export const designTokens = {
  colors: {
    brand: {
      primary: '#1E40AF',
      primaryHover: '#1D4ED8',
      secondary: '#0F766E',
      accent: '#D97706',
    },
    neutral: {
      background: '#FFFFFF',
      surface: '#F8FAFC',
      border: '#E2E8F0',
      textPrimary: '#0F172A',
      textSecondary: '#475569',
    },
    semantic: {
      success: '#15803D',
      warning: '#B45309',
      danger: '#B91C1C',
      info: '#0369A1',
    },
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
  },
  borderRadius: {
    sm: 6,
    md: 10,
    lg: 16,
    full: 9999,
  },
} as const;

export type DesignTokens = typeof designTokens;
