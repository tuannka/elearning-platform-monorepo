import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  transpilePackages: ['@elearning/shared', '@elearning/design-tokens'],
};

export default nextConfig;
