import type { Config } from 'tailwindcss';
import tailwindcssAnimate from 'tailwindcss-animate';
import { tailwindThemeExtend } from '@elearning/design-tokens';

const config: Config = {
  darkMode: ['class'],
  content: ['./src/**/*.{ts,tsx}', './.storybook/**/*.{ts,tsx}'],
  theme: {
    extend: tailwindThemeExtend,
  },
  plugins: [tailwindcssAnimate],
};

export default config;
