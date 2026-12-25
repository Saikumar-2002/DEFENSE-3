'use client';

import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Plus, Search, Pencil, Trash2, Upload, Eye, CheckCircle2, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { TableSkeleton } from '@/components/shared/loading-skeleton';
import { EmptyState } from '@/components/shared/empty-state';
import { branchBadgeColor, statusBadgeColor } from '@/lib/utils';

export interface BranchOption {
  id: string;
  name: string;
  shortName: string;
  slug: string;
  equipmentCategories: Array<{ id: string; name: string; slug: string }>;
}

interface EquipmentRow {
  id: string;
  branchId: string;
  categoryId: string;
  name: string;
  slug: string;
  designation: string;
  originCountry: string;
  manufacturer: string;
  inductedYear: number | null;
  serviceStatus: string;
  summary: string;
  description: string;
  specifications: Record<string, string>;
  imageUrl: string;
  isFeatured: boolean;
  status: 'DRAFT' | 'PENDING_REVIEW' | 'PUBLISHED' | 'ARCHIVED';
  branch: { id: string; name: string; shortName: string; slug: string };
  category: { id: string; name: string; slug: string };
}

const DEFAULT_FORM = {
  branchId: '',
  categoryId: '',
  name: '',
  designation: '',
  originCountry: 'India',
  manufacturer: '',
  inductedYear: '',
  serviceStatus: 'In Service (Public Record)',
  summary: '',
  description: '',
  imageUrl: '/images/branch-army.jpg',
  isFeatured: false,
  status: 'PUBLISHED' as 'DRAFT' | 'PENDING_REVIEW' | 'PUBLISHED' | 'ARCHIVED',
  specsText: 'Origin: India\nClassification: Public Record',
};

export function EquipmentManager({
  branches,
  fixedBranchSlug,
  title = 'Equipment Catalogue Management',
  canDelete = true,
  canPublish = true,
}: {
  branches: BranchOption[];
  fixedBranchSlug?: string;
  title?: string;
  canDelete?: boolean;
  canPublish?: boolean;
}) {
  const fixedBranch = fixedBranchSlug
    ? branches.find((b) => b.slug === fixedBranchSlug)
    : undefined;

  const [items, setItems] = useState<EquipmentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [branchFilter, setBranchFilter] = useState(fixedBranchSlug || '');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [viewItem, setViewItem] = useState<EquipmentRow | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(DEFAULT_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<EquipmentRow | null>(null);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ page: String(page), limit: '10' });
      if (search.trim()) qs.set('search', search.trim());
      if (branchFilter) qs.set('branch', branchFilter);
      if (statusFilter) qs.set('status', statusFilter);
      const res = await fetch(`/api/admin/equipment?${qs.toString()}`);
      const json = await res.json();
      if (json.success) {
        setItems(json.data);
        setTotalPages(json.meta?.totalPages || 1);
      } else {
        toast.error(json.error?.message || 'Failed to load catalogue.');
      }
    } finally {
      setLoading(false);
    }
  }, [page, search, branchFilter, statusFilter]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const activeBranchObj = branches.find((b) => b.id === form.branchId) || fixedBranch || branches[0];

  function openCreate() {
    const b = fixedBranch || branches[0];
    setEditingId(null);
    setForm({
      ...DEFAULT_FORM,
      branchId: b?.id || '',
      categoryId: b?.equipmentCategories[0]?.id || '',
      imageUrl: b?.slug === 'navy' ? '/images/branch-navy.jpg' : b?.slug === 'air-force' ? '/images/branch-airforce.jpg' : '/images/branch-army.jpg',
    });
    setModalOpen(true);
  }

  function openEdit(row: EquipmentRow) {
    setEditingId(row.id);
    const specsLines = Object.entries(row.specifications || {})
      .map(([k, v]) => `${k}: ${v}`)
      .join('\n');
    setForm({
      branchId: row.branchId,
      categoryId: row.categoryId,
      name: row.name,
      designation: row.designation,
      originCountry: row.originCountry,
      manufacturer: row.manufacturer,
      inductedYear: row.inductedYear ? String(row.inductedYear) : '',
      serviceStatus: row.serviceStatus,
      summary: row.summary,
      description: row.description,
      imageUrl: row.imageUrl,
      isFeatured: row.isFeatured,
      status: row.status,
      specsText: specsLines,
    });
    setModalOpen(true);
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error?.message || 'Upload failed.');
        return;
      }
      setForm((prev) => ({ ...prev, imageUrl: json.data.url }));
      toast.success('Image uploaded successfully.');
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const specs: Record<string, string> = {};
      form.specsText.split('\n').forEach((line) => {
        const idx = line.indexOf(':');
        if (idx > 0) {
          specs[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
        }
      });

      const payload = {
        branchId: form.branchId,
        categoryId: form.categoryId,
        name: form.name,
        designation: form.designation,
        originCountry: form.originCountry,
        manufacturer: form.manufacturer,
        inductedYear: form.inductedYear ? Number.parseInt(form.inductedYear, 10) : null,
        serviceStatus: form.serviceStatus,
        summary: form.summary,
        description: form.description,
        specifications: specs,
        imageUrl: form.imageUrl,
        isFeatured: form.isFeatured,
        status: form.status,
      };

      const url = editingId ? `/api/admin/equipment/${editingId}` : '/api/admin/equipment';
      const res = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error?.message || 'Failed to save entry.');
        return;
      }
      toast.success(editingId ? 'Catalogue entry updated.' : 'Catalogue entry created.');
      setModalOpen(false);
      fetchItems();
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(row: EquipmentRow) {
    const nextStatus = row.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    const res = await fetch(`/api/admin/equipment/${row.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      toast.success(`Status updated to ${nextStatus}.`);
      fetchItems();
    } else {
      const j = await res.json();
      toast.error(j.error?.message || 'Update denied.');
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    const res = await fetch(`/api/admin/equipment/${deleteTarget.id}`, { method: 'DELETE' });
    if (res.ok) {
      toast.success(`"${deleteTarget.name}" archived.`);
      setDeleteTarget(null);
      fetchItems();
    } else {
      const j = await res.json();
      toast.error(j.error?.message || 'Delete failed.');
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold uppercase tracking-wide">{title}</h1>
          <p className="text-xs text-muted-foreground">
            Create, edit, publish, upload imagery, and manage public informational records.
          </p>
        </div>
        <Button variant="gold" onClick={openCreate}>
          <Plus className="mr-1.5 h-4 w-4" />
          Add Entry
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search by name, designation, manufacturer..."
            className="pl-9"
          />
        </div>
        {!fixedBranchSlug && (
          <select
            value={branchFilter}
            onChange={(e) => {
              setPage(1);
              setBranchFilter(e.target.value);
            }}
            className="h-10 rounded-md border border-input bg-card px-3 text-xs"
          >
            <option value="">All Branches</option>
            {branches.map((b) => (
              <option key={b.id} value={b.slug}>{b.name}</option>
            ))}
          </select>
        )}
        <select
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value);
          }}
          className="h-10 rounded-md border border-input bg-card px-3 text-xs"
        >
          <option value="">All Statuses</option>
          <option value="PUBLISHED">Published</option>
          <option value="PENDING_REVIEW">Pending Review</option>
          <option value="DRAFT">Draft</option>
        </select>
      </div>

      {loading ? (
        <TableSkeleton rows={6} />
      ) : items.length === 0 ? (
        <EmptyState
          title="No catalogue records found"
          description="Adjust your filters or add a new public informational entry."
          actionLabel="Add Entry"
          onAction={openCreate}
        />
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-secondary/50 text-[11px] uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Entry</th>
                  <th className="px-4 py-3">Branch</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Origin</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items.map((row) => (
                  <tr key={row.id} className="hover:bg-secondary/25">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={row.imageUrl}
                          alt={row.name}
                          className="h-10 w-14 rounded object-cover border border-border shrink-0"
                        />
                        <div>
                          <div className="font-semibold text-foreground">{row.name}</div>
                          <div className="text-[11px] text-muted-foreground">{row.designation}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge className={branchBadgeColor(row.branch.slug)}>{row.branch.shortName}</Badge>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{row.category.name}</td>
                    <td className="px-4 py-3 text-muted-foreground">{row.originCountry}</td>
                    <td className="px-4 py-3">
                      <Badge className={statusBadgeColor(row.status)}>{row.status}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" onClick={() => setViewItem(row)} title="View Details">
                          <Eye className="h-3.5 w-3.5" />
                        </Button>
                        {canPublish && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => togglePublish(row)}
                            title={row.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
                          >
                            {row.status === 'PUBLISHED' ? (
                              <Clock className="h-3.5 w-3.5 text-amber-400" />
                            ) : (
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                            )}
                          </Button>
                        )}
                        <Button variant="ghost" size="icon" onClick={() => openEdit(row)} title="Edit">
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        {canDelete && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeleteTarget(row)}
                            title="Delete"
                          >
                            <Trash2 className="h-3.5 w-3.5 text-destructive" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Page {page} of {totalPages}</span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              Previous
            </Button>
            <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Create/Edit Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Catalogue Entry' : 'New Catalogue Entry'}</DialogTitle>
            <DialogDescription>Publicly documented, non-sensitive reference data only.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium">Service Branch *</label>
                <select
                  required
                  disabled={!!fixedBranch}
                  value={form.branchId}
                  onChange={(e) => {
                    const b = branches.find((br) => br.id === e.target.value);
                    setForm({
                      ...form,
                      branchId: e.target.value,
                      categoryId: b?.equipmentCategories[0]?.id || '',
                    });
                  }}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Category *</label>
                <select
                  required
                  value={form.categoryId}
                  onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  {(activeBranchObj?.equipmentCategories || []).map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium">Name *</label>
                <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Designation *</label>
                <Input required value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium">Origin Country *</label>
                <Input required value={form.originCountry} onChange={(e) => setForm({ ...form, originCountry: e.target.value })} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Manufacturer *</label>
                <Input required value={form.manufacturer} onChange={(e) => setForm({ ...form, manufacturer: e.target.value })} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Inducted Year</label>
                <Input type="number" value={form.inductedYear} onChange={(e) => setForm({ ...form, inductedYear: e.target.value })} />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Short Summary *</label>
              <Textarea required rows={2} value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Detailed Description *</label>
              <Textarea required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Specifications (Key: Value per line)</label>
              <Textarea rows={3} value={form.specsText} onChange={(e) => setForm({ ...form, specsText: e.target.value })} className="font-mono text-xs" />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium">Image URL or Upload</label>
                <div className="flex gap-2">
                  <Input value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
                  <label className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1 rounded-md border border-border bg-secondary px-3 text-xs hover:bg-secondary/80">
                    <Upload className="h-3.5 w-3.5" />
                    {uploading ? '...' : 'Upload'}
                    <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleFileUpload} />
                  </label>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Publish Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as EquipmentRow['status'] })}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value="PUBLISHED">Published</option>
                  <option value="PENDING_REVIEW">Pending Review</option>
                  <option value="DRAFT">Draft</option>
                </select>
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button type="submit" variant="gold" disabled={saving}>
                {saving ? 'Saving...' : editingId ? 'Update Entry' : 'Create Entry'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* View Modal */}
      <Dialog open={!!viewItem} onOpenChange={(o) => !o && setViewItem(null)}>
        <DialogContent>
          {viewItem && (
            <>
              <DialogHeader>
                <DialogTitle>{viewItem.name}</DialogTitle>
                <DialogDescription>{viewItem.designation} • {viewItem.branch.name}</DialogDescription>
              </DialogHeader>
              <img src={viewItem.imageUrl} alt={viewItem.name} className="h-52 w-full rounded-md object-cover border border-border" />
              <p className="text-sm text-muted-foreground">{viewItem.description}</p>
              <div className="grid grid-cols-2 gap-2 rounded-md border border-border bg-secondary/40 p-3 text-xs">
                {Object.entries(viewItem.specifications || {}).map(([k, v]) => (
                  <div key={k}>
                    <span className="text-muted-foreground">{k}: </span>
                    <strong>{String(v)}</strong>
                  </div>
                ))}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title="Archive Catalogue Entry?"
        description={`This will soft-delete "${deleteTarget?.name}" from the public catalogue. You can restore it via PostgreSQL if needed.`}
        onConfirm={handleDelete}
      />
    </div>
  );
}
