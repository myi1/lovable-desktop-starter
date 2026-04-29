import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useSupabase';

export default function Landing() {
  const { signInWithGoogle } = useAuth();

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 px-6 text-center">
      <h1 className="text-4xl font-semibold tracking-tight">lovable-desktop</h1>
      <p className="max-w-md text-muted-foreground">
        Sign in with Google to continue to your dashboard.
      </p>
      <Button size="lg" onClick={() => void signInWithGoogle()}>
        Sign in with Google
      </Button>
    </main>
  );
}
