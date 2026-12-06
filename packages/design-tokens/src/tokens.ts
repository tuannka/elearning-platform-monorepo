/**
 * Single Source of Truth cho hệ thống Design System đồng bộ Web (Next.js + Tailwind + Shadcn/UI)
 * và Mobile (React Native Expo + NativeWind).
 */

export const colors = {
  primary: {
    DEFAULT: '#1E40AF',
    hover: '#1D4ED8',
    active: '#1E3A8A',
    foreground: '#FFFFFF',
    soft: '#EFF6FF',
  },
  secondary: {
    DEFAULT: '#0F766E',
    hover: '#0D9488',
    active: '#115E59',
    foreground: '#FFFFFF',
    soft: '#F0FDFA',
  },
  surface: {
    background: '#FFFFFF',
    DEFAULT: '#F8FAFC',
    elevated: '#FFFFFF',
    muted: '#F1F5F9',
    foreground: '#0F172A',
    mutedForeground: '#475569',
  },
  border: {
    DEFAULT: '#E2E8F0',
    strong: '#CBD5E1',
    focus: '#1E40AF',
  },
  success: {
    DEFAULT: '#15803D',
    foreground: '#FFFFFF',
    soft: '#F0FDF4',
    border: '#BBF7D0',
  },
  warning: {
    DEFAULT: '#B45309',
    foreground: '#FFFFFF',
    soft: '#FFFBEB',
    border: '#FDE68A',
  },
  danger: {
    DEFAULT: '#B91C1C',
    foreground: '#FFFFFF',
    soft: '#FEF2F2',
    border: '#FECACA',
  },
  info: {
    DEFAULT: '#0369A1',
    foreground: '#FFFFFF',
    soft: '#F0F9FF',
    border: '#BAE6FD',
  },
} as const;

export const typography = {
  fontFamily: {
    sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
    mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
  },
  fontSize: {
    xs: ['0.75rem', { lineHeight: '1rem' }] as [string, { lineHeight: string }],
    sm: ['0.875rem', { lineHeight: '1.25rem' }] as [string, { lineHeight: string }],
    base: ['1rem', { lineHeight: '1.5rem' }] as [string, { lineHeight: string }],
    lg: ['1.125rem', { lineHeight: '1.75rem' }] as [string, { lineHeight: string }],
    xl: ['1.25rem', { lineHeight: '1.75rem' }] as [string, { lineHeight: string }],
    '2xl': ['1.5rem', { lineHeight: '2rem' }] as [string, { lineHeight: string }],
    '3xl': ['1.875rem', { lineHeight: '2.25rem' }] as [string, { lineHeight: string }],
  },
  fontSizePx: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
  },
  fontWeight: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
} as const;

export const spacingPx = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
  '3xl': 64,
} as const;

export const spacing = {
  xs: `${spacingPx.xs}px`,
  sm: `${spacingPx.sm}px`,
  md: `${spacingPx.md}px`,
  lg: `${spacingPx.lg}px`,
  xl: `${spacingPx.xl}px`,
  '2xl': `${spacingPx['2xl']}px`,
  '3xl': `${spacingPx['3xl']}px`,
} as const;

export const borderRadiusPx = {
  sm: 6,
  md: 10,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const borderRadius = {
  sm: `${borderRadiusPx.sm}px`,
  md: `${borderRadiusPx.md}px`,
  lg: `${borderRadiusPx.lg}px`,
  xl: `${borderRadiusPx.xl}px`,
  full: `${borderRadiusPx.full}px`,
} as const;

export const designTokens = {
  colors,
  typography,
  spacing,
  spacingPx,
  borderRadius,
  borderRadiusPx,
} as const;

export type DesignTokens = typeof designTokens;
export type ColorTokens = typeof colors;
export type TypographyTokens = typeof typography;
export type SpacingTokens = typeof spacing;
export type BorderRadiusTokens = typeof borderRadius;
