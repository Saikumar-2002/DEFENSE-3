'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { Shield, Lock, ArrowLeft, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const DEMO_ACCOUNTS = [
  { label: 'Super Admin', email: 'superadmin@bharatdefence.demo', pass: 'Admin@12345', scope: 'All Branches + Users + Audit' },
  { label: 'Army Admin', email: 'army.admin@bharatdefence.demo', pass: 'Branch@12345', scope: 'Indian Army Branch' },
  { label: 'Navy Admin', email: 'navy.admin@bharatdefence.demo', pass: 'Branch@12345', scope: 'Indian Navy Branch' },
  { label: 'IAF Editor', email: 'iaf.editor@bharatdefence.demo', pass: 'Editor@12345', scope: 'Content Manager (Air Force)' },
];

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const callbackUrl = params.get('callbackUrl') || '/admin/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
        callbackUrl,
      });

      if (result?.error) {
        toast.error('Invalid credentials or inactive account.');
        return;
      }

      toast.success('Authentication successful.');
      router.push(callbackUrl);
      router.refresh();
    } catch {
      toast.error('Sign-in failed. Please verify database connectivity.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md space-y-6">
      <div className="text-center space-y-2">
        <Link href="/" className="inline-flex items-center gap-2 text-xs text-slate-400 hover:text-defence-gold mb-2">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Public Portal
        </Link>
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-lg border border-defence-gold/50 bg-defence-navy text-defence-gold shadow-lg">
          <Shield className="h-7 w-7" />
        </div>
        <h1 className="font-display text-3xl font-bold uppercase tracking-wide text-white">
          Command Access Portal
        </h1>
        <p className="text-xs text-slate-400">
          Role-Based Administration — Fictional Demo Credentials Only
        </p>
      </div>

      <Card className="border-slate-800 bg-defence-navy/90 text-white shadow-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Lock className="h-4 w-4 text-defence-gold" />
            Sign In
          </CardTitle>
          <CardDescription className="text-slate-400">
            Authenticate using a seeded demonstration account.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-xs font-medium text-slate-300">
                Email Address
              </label>
              <Input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="superadmin@bharatdefence.demo"
                className="border-slate-700 bg-defence-midnight text-white"
              />
            </div>
            <div>
              <label htmlFor="password" className="mb-1.5 block text-xs font-medium text-slate-300">
                Password
              </label>
              <Input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••"
                className="border-slate-700 bg-defence-midnight text-white"
              />
            </div>
            <Button type="submit" variant="gold" className="w-full" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {loading ? 'Verifying...' : 'Authenticate'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="rounded-lg border border-slate-800 bg-defence-navy/60 p-4 space-y-2.5">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-defence-gold">
          Quick-Fill Fictional Demo Accounts
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {DEMO_ACCOUNTS.map((acc) => (
            <button
              key={acc.email}
              type="button"
              onClick={() => {
                setEmail(acc.email);
                setPassword(acc.pass);
              }}
              className="rounded-md border border-slate-700/80 bg-defence-midnight/80 p-2.5 text-left transition-colors hover:border-defence-gold/60"
            >
              <div className="text-xs font-semibold text-white">{acc.label}</div>
              <div className="text-[10px] text-slate-400">{acc.scope}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
