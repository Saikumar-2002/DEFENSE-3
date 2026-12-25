'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

interface SettingItem {
  key: string;
  value: string;
  group: string;
  label: string;
  description: string | null;
}

export function SettingsManager({ initialSettings }: { initialSettings: SettingItem[] }) {
  const [settings, setSettings] = useState(initialSettings);
  const [saving, setSaving] = useState(false);

  async function saveAll() {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          settings: settings.map((s) => ({ key: s.key, value: s.value })),
        }),
      });
      if (res.ok) {
        toast.success('System settings saved to PostgreSQL.');
      } else {
        const j = await res.json();
        toast.error(j.error?.message || 'Save failed.');
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5 max-w-3xl">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold uppercase tracking-wide">System Settings</h1>
          <p className="text-xs text-muted-foreground">Centralized portal configuration persisted in PostgreSQL.</p>
        </div>
        <Button variant="gold" onClick={saveAll} disabled={saving}>
          <Save className="mr-1.5 h-4 w-4" />
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Configuration Parameters</CardTitle>
          <CardDescription>Changes are recorded in the Audit Logs table.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {settings.map((s, idx) => (
            <div key={s.key} className="space-y-1 border-b border-border pb-4 last:border-b-0 last:pb-0">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold">{s.label}</label>
                <span className="font-mono text-[10px] uppercase text-muted-foreground">{s.group}</span>
              </div>
              <Input
                value={s.value}
                onChange={(e) => {
                  const next = [...settings];
                  next[idx] = { ...s, value: e.target.value };
                  setSettings(next);
                }}
              />
              {s.description && <p className="text-[11px] text-muted-foreground">{s.description}</p>}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
