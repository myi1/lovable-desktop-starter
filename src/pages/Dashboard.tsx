import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useSupabase';

export default function Dashboard() {
  const { user, signOut } = useAuth();

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 px-6 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
      <p className="text-muted-foreground">
        Signed in as <span className="font-medium text-foreground">{user?.email}</span>
      </p>
      <Button variant="outline" onClick={() => void signOut()}>
        Sign out
      </Button>
    </main>
  );
}
