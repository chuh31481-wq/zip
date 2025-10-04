import { Card } from "@/components/ui/card";
import { Zap, Shield, Cpu } from "lucide-react";
import { SupabaseAuth } from "@/components/SupabaseAuth";
import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";
import { useLocation } from "wouter";

export default function Landing() {
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (isAuthenticated) {
      setLocation('/');
    }
  }, [isAuthenticated, setLocation]);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Cpu className="h-6 w-6 text-primary" data-testid="logo-icon" />
            <h1 className="text-xl font-semibold" data-testid="text-app-name">Manus-X</h1>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="container mx-auto px-4 py-12 text-center">
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="space-y-4">
              <h2 className="text-5xl font-bold" data-testid="text-hero-title">
                Automate Your Business with AI
              </h2>
              <p className="text-xl text-muted-foreground" data-testid="text-hero-description">
                Manus-X is a production-ready AI-powered SaaS platform that helps you automate complex business workflows using intelligent agents powered by Google Gemini.
              </p>
            </div>

            {/* Auth Component */}
            <div className="flex justify-center pt-4">
              <SupabaseAuth />
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="container mx-auto px-4 py-16">
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="p-6 space-y-4" data-testid="card-feature-1">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold" data-testid="text-feature-1-title">AI-Powered Automation</h3>
              <p className="text-muted-foreground" data-testid="text-feature-1-description">
                Let AI agents handle complex tasks and workflows automatically, saving you time and reducing errors.
              </p>
            </Card>

            <Card className="p-6 space-y-4" data-testid="card-feature-2">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold" data-testid="text-feature-2-title">Secure & Multi-Tenant</h3>
              <p className="text-muted-foreground" data-testid="text-feature-2-description">
                Enterprise-grade security with complete data isolation between organizations.
              </p>
            </Card>

            <Card className="p-6 space-y-4" data-testid="card-feature-3">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <Cpu className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold" data-testid="text-feature-3-title">Real-Time Monitoring</h3>
              <p className="text-muted-foreground" data-testid="text-feature-3-description">
                Track your AI agents in real-time with detailed logs and progress updates.
              </p>
            </Card>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t py-6">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground" data-testid="text-footer">
          © 2025 Manus-X. Built with AI for the future.
        </div>
      </footer>
    </div>
  );
}
