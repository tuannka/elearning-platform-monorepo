import type { Preview } from '@storybook/nextjs';
import '../src/app/globals.css';

const customViewports = {
  desktop: {
    name: 'Desktop (1440x900)',
    styles: {
      width: '1440px',
      height: '900px',
    },
    type: 'desktop' as const,
  },
  iphone15: {
    name: 'Mobile — iPhone 15 (393x852)',
    styles: {
      width: '393px',
      height: '852px',
    },
    type: 'mobile' as const,
  },
  pixel8: {
    name: 'Mobile — Android Pixel 8 (412x915)',
    styles: {
      width: '412px',
      height: '915px',
    },
    type: 'mobile' as const,
  },
};

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    viewport: {
      options: customViewports,
    },
    layout: 'centered',
  },
};

export default preview;
