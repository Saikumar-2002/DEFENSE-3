'use client';

import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Plus, Trash2, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { branchBadgeColor } from '@/lib/utils';

interface GalleryAdminItem {
  id: string;
  title: string;
  caption: string;
  imageUrl: string;
  branch: { shortName: string; slug: string } | null;
  category: { name: string };
}

export function GalleryManager({
  branches,
  categories,
}: {
  branches: Array<{ id: string; name: string }>;
  categories: Array<{ id: string; name: string }>;
}) {
  const [items, setItems] = useState<GalleryAdminItem[]>([]);
  const [open, setOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<GalleryAdminItem | null>(null);
  const [form, setForm] = useState({
    branchId: '',
    categoryId: categories[0]?.id || '',
    title: '',
    caption: '',
    imageUrl: '/images/hero-unified.jpg',
    credit: 'Bharat Defence Public Archive (Demo)',
  });

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/gallery?limit=50');
    const json = await res.json();
    if (json.success) setItems(json.data.items);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const json = await res.json();
      if (res.ok) {
        setForm((p) => ({ ...p, imageUrl: json.data.url }));
        toast.success('Image uploaded.');
      } else {
        toast.error(json.error?.message || 'Upload failed.');
      }
    } finally {
      setUploading(false);
    }
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/admin/gallery', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, branchId: form.branchId || null, status: 'PUBLISHED' }),
    });
    if (res.ok) {
      toast.success('Gallery asset added.');
      setOpen(false);
      load();
    } else {
      const j = await res.json();
      toast.error(j.error?.message || 'Failed to add asset.');
    }
  }

  async function remove() {
    if (!deleteTarget) return;
    const res = await fetch(`/api/admin/gallery/${deleteTarget.id}`, { method: 'DELETE' });
    if (res.ok) {
      toast.success('Gallery asset removed.');
      setDeleteTarget(null);
      load();
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold uppercase tracking-wide">
            Gallery Management
          </h1>
          <p className="text-xs text-muted-foreground">Upload and curate public visual archive assets.</p>
        </div>
        <Button variant="gold" onClick={() => setOpen(true)}>
          <Plus className="mr-1.5 h-4 w-4" />
          Add Photograph
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <div key={item.id} className="overflow-hidden rounded-lg border border-border bg-card">
            <div className="relative h-44">
              <img src={item.imageUrl} alt={item.title} className="h-full w-full object-cover" />
              <Badge className={`absolute left-3 top-3 ${branchBadgeColor(item.branch?.slug)}`}>
                {item.branch?.shortName || 'Tri-Service'}
              </Badge>
            </div>
            <div className="flex items-start justify-between gap-2 p-4">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  {item.category.name}
                </div>
                <div className="font-display text-base font-semibold">{item.title}</div>
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{item.caption}</p>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(item)}>
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Gallery Photograph</DialogTitle>
          </DialogHeader>
          <form onSubmit={save} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <select
                value={form.branchId}
                onChange={(e) => setForm({ ...form, branchId: e.target.value })}
                className="h-10 rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="">Tri-Service</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
              <select
                required
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                className="h-10 rounded-md border border-input bg-background px-3 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <Input required placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <Textarea required rows={2} placeholder="Caption" value={form.caption} onChange={(e) => setForm({ ...form, caption: e.target.value })} />
            <div className="flex gap-2">
              <Input required value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
              <label className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1 rounded-md border border-border bg-secondary px-3 text-xs">
                <Upload className="h-3.5 w-3.5" />
                {uploading ? '...' : 'Upload'}
                <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleUpload} />
              </label>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" variant="gold">Save Asset</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title="Remove Gallery Item?"
        description={`Remove "${deleteTarget?.title}" from the archive?`}
        onConfirm={remove}
      />
    </div>
  );
}
