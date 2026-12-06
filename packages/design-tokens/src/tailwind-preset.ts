import { borderRadius, colors, spacing, typography } from './tokens';

/**
 * Tailwind theme extension dùng chung cho cả Web (Tailwind CSS + Shadcn/UI)
 * và Mobile (NativeWind v4).
 */
export const tailwindThemeExtend = {
  colors: {
    primary: {
      DEFAULT: colors.primary.DEFAULT,
      hover: colors.primary.hover,
      active: colors.primary.active,
      foreground: colors.primary.foreground,
      soft: colors.primary.soft,
    },
    secondary: {
      DEFAULT: colors.secondary.DEFAULT,
      hover: colors.secondary.hover,
      active: colors.secondary.active,
      foreground: colors.secondary.foreground,
      soft: colors.secondary.soft,
    },
    surface: {
      DEFAULT: colors.surface.DEFAULT,
      background: colors.surface.background,
      elevated: colors.surface.elevated,
      muted: colors.surface.muted,
      foreground: colors.surface.foreground,
      mutedForeground: colors.surface.mutedForeground,
    },
    border: {
      DEFAULT: colors.border.DEFAULT,
      strong: colors.border.strong,
      focus: colors.border.focus,
    },
    success: {
      DEFAULT: colors.success.DEFAULT,
      foreground: colors.success.foreground,
      soft: colors.success.soft,
      border: colors.success.border,
    },
    warning: {
      DEFAULT: colors.warning.DEFAULT,
      foreground: colors.warning.foreground,
      soft: colors.warning.soft,
      border: colors.warning.border,
    },
    danger: {
      DEFAULT: colors.danger.DEFAULT,
      foreground: colors.danger.foreground,
      soft: colors.danger.soft,
      border: colors.danger.border,
    },
    info: {
      DEFAULT: colors.info.DEFAULT,
      foreground: colors.info.foreground,
      soft: colors.info.soft,
      border: colors.info.border,
    },
    // Shadcn/UI semantic aliases mapped directly from design tokens
    background: colors.surface.background,
    foreground: colors.surface.foreground,
    card: {
      DEFAULT: colors.surface.elevated,
      foreground: colors.surface.foreground,
    },
    muted: {
      DEFAULT: colors.surface.muted,
      foreground: colors.surface.mutedForeground,
    },
    destructive: {
      DEFAULT: colors.danger.DEFAULT,
      foreground: colors.danger.foreground,
    },
    ring: colors.border.focus,
    input: colors.border.DEFAULT,
    // Legacy aliases for backward compatibility across scaffolded pages
    brand: {
      primary: colors.primary.DEFAULT,
      primaryHover: colors.primary.hover,
      secondary: colors.secondary.DEFAULT,
      accent: colors.warning.DEFAULT,
    },
    neutral: {
      background: colors.surface.background,
      surface: colors.surface.DEFAULT,
      border: colors.border.DEFAULT,
      textPrimary: colors.surface.foreground,
      textSecondary: colors.surface.mutedForeground,
    },
    semantic: {
      success: colors.success.DEFAULT,
      warning: colors.warning.DEFAULT,
      danger: colors.danger.DEFAULT,
      info: colors.info.DEFAULT,
    },
  },
  fontFamily: {
    sans: [...typography.fontFamily.sans],
    mono: [...typography.fontFamily.mono],
  },
  fontSize: {
    xs: typography.fontSize.xs,
    sm: typography.fontSize.sm,
    base: typography.fontSize.base,
    lg: typography.fontSize.lg,
    xl: typography.fontSize.xl,
    '2xl': typography.fontSize['2xl'],
    '3xl': typography.fontSize['3xl'],
  },
  spacing: {
    xs: spacing.xs,
    sm: spacing.sm,
    md: spacing.md,
    lg: spacing.lg,
    xl: spacing.xl,
    '2xl': spacing['2xl'],
    '3xl': spacing['3xl'],
  },
  borderRadius: {
    sm: borderRadius.sm,
    md: borderRadius.md,
    lg: borderRadius.lg,
    xl: borderRadius.xl,
    full: borderRadius.full,
  },
};

export const tailwindPreset = {
  theme: {
    extend: tailwindThemeExtend,
  },
};
