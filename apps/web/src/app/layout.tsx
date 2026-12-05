import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'E-Learning Platform',
  description: 'Production-grade E-Learning Ecosystem',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body className="bg-neutral-background text-neutral-textPrimary antialiased">{children}</body>
    </html>
  );
}
