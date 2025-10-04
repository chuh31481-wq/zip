import { Auth } from '@supabase/auth-ui-react';
import { ThemeSupa } from '@supabase/auth-ui-shared';
import { supabase } from '@/lib/supabase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export function SupabaseAuth() {
  return (
    <Card className="w-full max-w-md mx-auto" data-testid="card-auth">
      <CardHeader>
        <CardTitle data-testid="text-auth-title">Welcome to Manus-X</CardTitle>
        <CardDescription data-testid="text-auth-description">
          Sign in to access your AI-powered automation platform
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Auth
          supabaseClient={supabase}
          appearance={{
            theme: ThemeSupa,
            variables: {
              default: {
                colors: {
                  brand: 'hsl(var(--primary))',
                  brandAccent: 'hsl(var(--primary))',
                },
              },
            },
            className: {
              container: 'auth-container',
              button: 'auth-button',
              input: 'auth-input',
            },
          }}
          providers={[]}
          redirectTo={window.location.origin}
          theme="default"
          view="sign_in"
          showLinks={false}
          data-testid="supabase-auth-ui"
        />
      </CardContent>
    </Card>
  );
}
