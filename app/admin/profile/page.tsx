import { getCurrentUser } from '@/lib/auth';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export const dynamic = 'force-dynamic';

export default async function AdminProfilePage() {
  const user = await getCurrentUser();

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <h1 className="font-display text-3xl font-bold uppercase tracking-wide">My Profile</h1>
        <p className="text-xs text-muted-foreground">Authenticated session details and granted permissions.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{user?.name}</CardTitle>
          <CardDescription>{user?.email}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-xs">
          <div>
            <div className="text-muted-foreground">Service Tag (Demo)</div>
            <div className="font-mono font-semibold mt-0.5">{user?.serviceTag || '—'}</div>
          </div>
          <div>
            <div className="text-muted-foreground mb-1">Assigned Roles</div>
            <div className="flex flex-wrap gap-1.5">
              {user?.roles.map((r) => <Badge key={r} variant="gold">{r}</Badge>)}
            </div>
          </div>
          <div>
            <div className="text-muted-foreground mb-1">Effective Permissions ({user?.permissions.length})</div>
            <div className="flex flex-wrap gap-1.5">
              {user?.permissions.map((p) => (
                <Badge key={p} variant="outline" className="font-mono text-[10px]">{p}</Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
