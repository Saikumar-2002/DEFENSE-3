import { Suspense } from 'react';
import { LoginForm } from '@/features/authentication/login-form';
import { TricolorBar } from '@/components/layout/tricolor-bar';

export const metadata = {
  title: 'Admin Login',
  description: 'Secure role-based authentication for Bharat Defence demonstration portal.',
};

export default function LoginPage() {
  return (
    <div className="relative flex min-h-screen flex-col bg-defence-midnight">
      <TricolorBar />
      <div
        className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-15"
        style={{ backgroundImage: "url('/images/hero-unified.jpg')" }}
        aria-hidden="true"
      />
      <div className="relative z-10 flex flex-1 items-center justify-center p-6">
        <Suspense fallback={<div className="text-sm text-slate-400">Loading login console...</div>}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
