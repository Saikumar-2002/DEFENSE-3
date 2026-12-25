'use client';

import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { TableSkeleton } from '@/components/shared/loading-skeleton';
import { branchBadgeColor, formatDate, statusBadgeColor } from '@/lib/utils';

interface AnnouncementRow {
  id: string;
  branchId: string | null;
  title: string;
  category: string;
  summary: string;
  content: string;
  priority: 'STANDARD' | 'HIGH';
  status: 'DRAFT' | 'PENDING_REVIEW' | 'PUBLISHED' | 'ARCHIVED';
  publishedAt: string | null;
  branch: { name: string; shortName: string; slug: string } | null;
}

export function AnnouncementsManager({
  branches,
}: {
  branches: Array<{ id: string; name: string }>;
}) {
  const [items, setItems] = useState<AnnouncementRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<AnnouncementRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AnnouncementRow | null>(null);
  const [form, setForm] = useState({
    branchId: '',
    title: '',
    category: 'Public Release',
    summary: '',
    content: '',
    priority: 'STANDARD' as 'STANDARD' | 'HIGH',
    status: 'PUBLISHED' as AnnouncementRow['status'],
  });

  const load = useCallback(async () => {
    setLoading(true);
    const qs = new URLSearchParams({ limit: '30' });
    if (search.trim()) qs.set('search', search.trim());
    const res = await fetch(`/api/admin/announcements?${qs.toString()}`);
    const json = await res.json();
    if (json.success) setItems(json.data);
    setLoading(false);
  }, [search]);

  useEffect(() => {
    load();
  }, [load]);

  function openNew() {
    setEditing(null);
    setForm({
      branchId: '',
      title: '',
      category: 'Public Release',
      summary: '',
      content: '',
      priority: 'STANDARD',
      status: 'PUBLISHED',
    });
    setOpen(true);
  }

  function openEdit(row: AnnouncementRow) {
    setEditing(row);
    setForm({
      branchId: row.branchId || '',
      title: row.title,
      category: row.category,
      summary: row.summary,
      content: row.content,
      priority: row.priority,
      status: row.status,
    });
    setOpen(true);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch(
      editing ? `/api/admin/announcements/${editing.id}` : '/api/admin/announcements',
      {
        method: editing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, branchId: form.branchId || null }),
      },
    );
    const json = await res.json();
    if (!res.ok) {
      toast.error(json.error?.message || 'Failed to save announcement.');
      return;
    }
    toast.success(editing ? 'Announcement updated.' : 'Announcement published.');
    setOpen(false);
    load();
  }

  async function remove() {
    if (!deleteTarget) return;
    const res = await fetch(`/api/admin/announcements/${deleteTarget.id}`, { method: 'DELETE' });
    if (res.ok) {
      toast.success('Announcement removed.');
      setDeleteTarget(null);
      load();
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold uppercase tracking-wide">
            News &amp; Announcements
          </h1>
          <p className="text-xs text-muted-foreground">Publish public releases across branches.</p>
        </div>
        <Button variant="gold" onClick={openNew}>
          <Plus className="mr-1.5 h-4 w-4" />
          New Announcement
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search notices..." className="pl-9" />
      </div>

      {loading ? (
        <TableSkeleton rows={5} />
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-secondary/50 text-[11px] uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Scope</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Published</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items.map((row) => (
                  <tr key={row.id} className="hover:bg-secondary/25">
                    <td className="px-4 py-3">
                      <div className="font-semibold">{row.title}</div>
                      <div className="text-[11px] text-muted-foreground">{row.category}</div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge className={branchBadgeColor(row.branch?.slug)}>
                        {row.branch?.shortName || 'Tri-Service'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">{row.priority}</td>
                    <td className="px-4 py-3">
                      <Badge className={statusBadgeColor(row.status)}>{row.status}</Badge>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{formatDate(row.publishedAt)}</td>
                    <td className="px-4 py-3 text-right">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(row)}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(row)}>
                        <Trash2 className="h-3.5 w-3.5 text-destructive" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Announcement' : 'Create Announcement'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={save} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium">Title *</label>
              <Input required minLength={5} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <select
                value={form.branchId}
                onChange={(e) => setForm({ ...form, branchId: e.target.value })}
                className="h-10 rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="">Tri-Service (All)</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value as 'STANDARD' | 'HIGH' })}
                className="h-10 rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="STANDARD">Standard</option>
                <option value="HIGH">High Priority</option>
              </select>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as AnnouncementRow['status'] })}
                className="h-10 rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="PUBLISHED">Published</option>
                <option value="DRAFT">Draft</option>
                <option value="PENDING_REVIEW">Pending Review</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Summary *</label>
              <Textarea required rows={2} value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Full Content *</label>
              <Textarea required rows={5} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" variant="gold">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title="Delete Announcement?"
        description={`Archive "${deleteTarget?.title}"?`}
        onConfirm={remove}
      />
    </div>
  );
}
