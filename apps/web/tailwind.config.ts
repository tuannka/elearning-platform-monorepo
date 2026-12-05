import type { Config } from 'tailwindcss';
import { designTokens } from '@elearning/shared';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: designTokens.colors.brand,
        neutral: designTokens.colors.neutral,
        semantic: designTokens.colors.semantic,
      },
    },
  },
  plugins: [],
};

export default config;
