import { UserRole } from '@elearning/shared';

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center p-8 text-center">
      <h1 className="text-3xl font-bold text-brand-primary">E-Learning Platform — Web Scaffold</h1>
      <p className="mt-4 text-neutral-textSecondary">
        Monorepo starter is ready. Shared contract loaded ({UserRole.LEARNER}). Implement UI
        features strictly via OpenSpec Atomic Tasks.
      </p>
    </main>
  );
}
