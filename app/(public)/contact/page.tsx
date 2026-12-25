import { Mail, MapPin, ShieldCheck } from 'lucide-react';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';
import { Card, CardContent } from '@/components/ui/card';
import { ContactForm } from '@/features/public/contact-form';

export const metadata = {
  title: 'Contact Desk',
  description: 'Reach the fictional public information desk of the Bharat Defence demonstration portal.',
};

export default function ContactPage() {
  return (
    <div className="container py-12 space-y-8">
      <Breadcrumbs items={[{ label: 'Contact' }]} />

      <div className="max-w-2xl">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-defence-gold">
          Public Information Desk
        </p>
        <h1 className="mt-1 font-display text-4xl font-bold uppercase tracking-wide">
          Contact &amp; Inquiries
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Submit a demonstration inquiry below. Submissions are validated with Zod, rate-limited per IP, and stored in PostgreSQL for review in the Admin Messages console.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <ContactForm />
        </div>
        <div className="lg:col-span-4 space-y-4">
          {[
            { icon: Mail, title: 'Fictional Desk Email', text: 'public-info@bharatdefence.demo' },
            { icon: MapPin, title: 'Portal Reference Hub', text: 'New Delhi, India (Demo Address Only)' },
            { icon: ShieldCheck, title: 'Privacy Notice', text: 'Do not submit real classified, personal, or sensitive defence information.' },
          ].map((c) => (
            <Card key={c.title}>
              <CardContent className="flex items-start gap-3 p-5">
                <c.icon className="mt-0.5 h-5 w-5 shrink-0 text-defence-gold" />
                <div>
                  <h3 className="font-display text-base font-semibold">{c.title}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">{c.text}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
