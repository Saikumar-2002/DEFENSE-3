'use client';

import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { TableSkeleton } from '@/components/shared/loading-skeleton';
import { formatDateTime, statusBadgeColor } from '@/lib/utils';

interface MessageRow {
  id: string;
  fullName: string;
  email: string;
  organization: string | null;
  branchTopic: string | null;
  subject: string;
  message: string;
  status: 'UNREAD' | 'IN_REVIEW' | 'RESOLVED' | 'ARCHIVED';
  createdAt: string;
}

export function MessagesManager() {
  const [items, setItems] = useState<MessageRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch('/api/admin/messages?limit=40');
    const json = await res.json();
    if (json.success) setItems(json.data);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function setStatus(id: string, status: MessageRow['status']) {
    const res = await fetch(`/api/admin/messages/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      toast.success(`Inquiry marked ${status}.`);
      load();
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-3xl font-bold uppercase tracking-wide">
          Contact Messages
        </h1>
        <p className="text-xs text-muted-foreground">Review and resolve public portal inquiries.</p>
      </div>

      {loading ? (
        <TableSkeleton rows={4} />
      ) : (
        <div className="space-y-3">
          {items.map((m) => (
            <div key={m.id} className="rounded-lg border border-border bg-card p-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-lg font-semibold">{m.subject}</h3>
                    <Badge className={statusBadgeColor(m.status)}>{m.status}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    From <strong>{m.fullName}</strong> ({m.email})
                    {m.organization ? ` • ${m.organization}` : ''} • {formatDateTime(m.createdAt)}
                  </p>
                </div>
                <div className="flex gap-1.5">
                  <Button size="sm" variant="outline" onClick={() => setStatus(m.id, 'IN_REVIEW')}>
                    In Review
                  </Button>
                  <Button size="sm" variant="gold" onClick={() => setStatus(m.id, 'RESOLVED')}>
                    Resolve
                  </Button>
                </div>
              </div>
              <p className="text-sm text-foreground/90">{m.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
