'use client';

import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Plus, Trash2, UserCheck, UserX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { TableSkeleton } from '@/components/shared/loading-skeleton';
import { formatDate } from '@/lib/utils';

interface UserRow {
  id: string;
  email: string;
  fullName: string;
  serviceTag: string | null;
  isActive: boolean;
  lastLoginAt: string | null;
  userRoles: Array<{
    role: { name: string; slug: string };
    branch: { shortName: string } | null;
  }>;
}

export function UsersManager({
  branches,
}: {
  branches: Array<{ id: string; name: string }>;
}) {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<UserRow | null>(null);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    serviceTag: '',
    roleSlug: 'CONTENT_MANAGER',
    branchId: '',
  });

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch('/api/admin/users?limit=50');
    const json = await res.json();
    if (json.success) setUsers(json.data);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function createUser(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        branchId: form.branchId || null,
        serviceTag: form.serviceTag || null,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      toast.error(json.error?.message || 'Unable to create user.');
      return;
    }
    toast.success('Demo user account created.');
    setOpen(false);
    setForm({ fullName: '', email: '', password: '', serviceTag: '', roleSlug: 'CONTENT_MANAGER', branchId: '' });
    load();
  }

  async function toggleActive(row: UserRow) {
    const res = await fetch(`/api/admin/users/${row.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !row.isActive }),
    });
    if (res.ok) {
      toast.success(`Account ${row.isActive ? 'deactivated' : 'activated'}.`);
      load();
    }
  }

  async function remove() {
    if (!deleteTarget) return;
    const res = await fetch(`/api/admin/users/${deleteTarget.id}`, { method: 'DELETE' });
    const json = await res.json();
    if (res.ok) {
      toast.success('Account deactivated & archived.');
      setDeleteTarget(null);
      load();
    } else {
      toast.error(json.error?.message || 'Delete denied.');
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold uppercase tracking-wide">
            User Management
          </h1>
          <p className="text-xs text-muted-foreground">Manage demonstration accounts and RBAC assignments.</p>
        </div>
        <Button variant="gold" onClick={() => setOpen(true)}>
          <Plus className="mr-1.5 h-4 w-4" />
          Add User
        </Button>
      </div>

      {loading ? (
        <TableSkeleton rows={5} />
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-secondary/50 text-[11px] uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Service Tag</th>
                  <th className="px-4 py-3">Role &amp; Scope</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Last Login</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-secondary/25">
                    <td className="px-4 py-3">
                      <div className="font-semibold">{u.fullName}</div>
                      <div className="text-[11px] text-muted-foreground">{u.email}</div>
                    </td>
                    <td className="px-4 py-3 font-mono text-muted-foreground">{u.serviceTag || '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {u.userRoles.map((ur, i) => (
                          <Badge key={i} variant="gold">
                            {ur.role.name}
                            {ur.branch ? ` • ${ur.branch.shortName}` : ''}
                          </Badge>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={u.isActive ? 'success' : 'destructive'}>
                        {u.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{formatDate(u.lastLoginAt)}</td>
                    <td className="px-4 py-3 text-right">
                      <Button variant="ghost" size="icon" onClick={() => toggleActive(u)} title="Toggle Active">
                        {u.isActive ? <UserX className="h-3.5 w-3.5 text-amber-400" /> : <UserCheck className="h-3.5 w-3.5 text-emerald-400" />}
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(u)}>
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
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Create Demonstration User</DialogTitle>
          </DialogHeader>
          <form onSubmit={createUser} className="space-y-3">
            <Input required placeholder="Full Name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            <Input required type="email" placeholder="Email Address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <Input required type="password" minLength={8} placeholder="Password (min 8 chars)" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            <Input placeholder="Fictional Service Tag (e.g. BD-ARM-0500)" value={form.serviceTag} onChange={(e) => setForm({ ...form, serviceTag: e.target.value })} />
            <div className="grid gap-3 sm:grid-cols-2">
              <select
                value={form.roleSlug}
                onChange={(e) => setForm({ ...form, roleSlug: e.target.value })}
                className="h-10 rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="SUPER_ADMIN">Super Admin</option>
                <option value="ADMINISTRATOR">Administrator</option>
                <option value="CONTENT_MANAGER">Content Manager</option>
                <option value="PUBLIC_VISITOR">Public Visitor</option>
              </select>
              <select
                value={form.branchId}
                onChange={(e) => setForm({ ...form, branchId: e.target.value })}
                className="h-10 rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="">All / None</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" variant="gold">Create User</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title="Deactivate Account?"
        description={`Soft-delete and deactivate "${deleteTarget?.email}"?`}
        onConfirm={remove}
      />
    </div>
  );
}
