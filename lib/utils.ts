import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return '—';
  const d = typeof date === 'string' ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

export function formatDateTime(date: Date | string | null | undefined): string {
  if (!date) return '—';
  const d = typeof date === 'string' ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

export function parsePagination(searchParams: URLSearchParams) {
  const page = Math.max(1, Number.parseInt(searchParams.get('page') || '1', 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(searchParams.get('limit') || '12', 10) || 12));
  const skip = (page - 1) * limit;
  const search = (searchParams.get('search') || searchParams.get('q') || '').trim();
  const sort = (searchParams.get('sort') || 'createdAt').trim();
  const order = (searchParams.get('order') || 'desc').toLowerCase() === 'asc' ? 'asc' : 'desc';
  return { page, limit, skip, search, sort, order: order as 'asc' | 'desc' };
}

export function branchBadgeColor(slug?: string | null): string {
  switch (slug) {
    case 'army':
      return 'bg-[#3A4A2F]/20 text-[#9FB887] border-[#4E623D]/40';
    case 'navy':
      return 'bg-[#0E2F56]/30 text-[#9AC2EA] border-[#1B4B82]/50';
    case 'air-force':
      return 'bg-[#1D4E89]/25 text-[#8EC2F5] border-[#5C9CE6]/40';
    default:
      return 'bg-defence-gold/15 text-defence-gold border-defence-gold/30';
  }
}

export function statusBadgeColor(status: string): string {
  switch (status) {
    case 'PUBLISHED':
    case 'RESOLVED':
      return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
    case 'PENDING_REVIEW':
    case 'IN_REVIEW':
      return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
    case 'UNREAD':
      return 'bg-sky-500/15 text-sky-400 border-sky-500/30';
    case 'ARCHIVED':
      return 'bg-slate-500/15 text-slate-400 border-slate-500/30';
    default:
      return 'bg-slate-500/15 text-slate-300 border-slate-500/30';
  }
}
