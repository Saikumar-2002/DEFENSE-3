'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Send, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';

export function ContactForm() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    organization: '',
    branchTopic: 'General / Tri-Service',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error?.message || 'Please check your form details.');
        return;
      }
      setSubmitted(true);
      toast.success('Inquiry submitted to the public desk.');
      setForm({
        fullName: '',
        email: '',
        organization: '',
        branchTopic: 'General / Tri-Service',
        subject: '',
        message: '',
      });
    } catch {
      toast.error('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center py-12 text-center">
          <CheckCircle2 className="mb-3 h-12 w-12 text-emerald-400" />
          <h3 className="font-display text-2xl font-semibold">Message Received</h3>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            Your demonstration inquiry has been logged in PostgreSQL and is now visible inside the Admin Contact Messages console.
          </p>
          <Button variant="outline" className="mt-6" onClick={() => setSubmitted(false)}>
            Send Another Inquiry
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium">Full Name *</label>
              <Input
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="Dr. Aarav Deshmukh"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium">Email Address *</label>
              <Input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="name@example.edu"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium">Organization (Optional)</label>
              <Input
                value={form.organization}
                onChange={(e) => setForm({ ...form, organization: e.target.value })}
                placeholder="University / Institution"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium">Topic / Branch</label>
              <select
                value={form.branchTopic}
                onChange={(e) => setForm({ ...form, branchTopic: e.target.value })}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option>General / Tri-Service</option>
                <option>Indian Army</option>
                <option>Indian Navy</option>
                <option>Indian Air Force</option>
                <option>Archive / Educational Access</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium">Subject *</label>
            <Input
              required
              minLength={4}
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              placeholder="Brief subject line"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium">Message *</label>
            <Textarea
              required
              minLength={15}
              rows={5}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Share your informational or educational inquiry..."
            />
          </div>

          <Button type="submit" variant="gold" disabled={submitting} className="w-full sm:w-auto">
            <Send className="mr-2 h-4 w-4" />
            {submitting ? 'Submitting...' : 'Submit Inquiry'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
