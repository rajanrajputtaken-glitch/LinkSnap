import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Link2, Zap, Shield, BarChart3 } from "lucide-react";

const Index = () => {
  console.log('Index component rendering');
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    console.log('Index useEffect running');
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        setUser(session.user);
      }
    };

    checkUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  console.log('Index component returning JSX');
  
  return (
    <div className="min-h-screen" style={{ color: 'white' }}>
      <header className="border-b bg-card/80 backdrop-blur-md border-border/50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Link2 className="h-8 w-8" style={{ color: '#1e40af' }} />
            <h1 className="text-2xl font-bold" style={{ color: '#1e40af' }}>
              LinkSnap
            </h1>
          </div>
          <div className="flex gap-2">
            {user ? (
              <Button onClick={() => navigate("/dashboard")}>
                Dashboard
              </Button>
            ) : (
              <>
                <Button variant="ghost" onClick={() => navigate("/auth")}>
                  Sign In
                </Button>
                <Button onClick={() => navigate("/auth")}>
                  Get Started
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        <section className="container mx-auto px-4 py-20 text-center">
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="space-y-4">
              <h2 className="text-5xl md:text-6xl font-bold leading-tight text-foreground">
                Shorten Your Links
                <br />
                <span className="bg-gradient-primary bg-clip-text text-transparent">
                  Track Your Success
                </span>
              </h2>
              <p className="text-xl text-foreground/80 max-w-2xl mx-auto">
                Create short, memorable links in seconds. Track clicks and manage all your links from one beautiful dashboard.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg" 
                className="text-lg px-8 py-6 shadow-glow"
                onClick={() => navigate("/auth")}
              >
                Start Shortening Free
              </Button>
              <Button 
                size="lg" 
                variant="outline"
                className="text-lg px-8 py-6"
                onClick={() => navigate("/auth")}
              >
                View Demo
              </Button>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-20">
          <div className="max-w-5xl mx-auto">
            <h3 className="text-3xl font-bold text-center mb-12 text-foreground">
              Everything you need to manage links
            </h3>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="bg-card/90 rounded-xl p-6 shadow-card border border-border/50 hover:border-primary/50 transition-colors backdrop-blur-sm">
                <div className="h-12 w-12 rounded-lg bg-primary/20 flex items-center justify-center mb-4">
                  <Zap className="h-6 w-6 text-primary" />
                </div>
                <h4 className="text-xl font-semibold mb-2 text-foreground">Lightning Fast</h4>
                <p className="text-foreground/70">
                  Generate short links instantly with our optimized infrastructure. No delays, no waiting.
                </p>
              </div>

              <div className="bg-card/90 rounded-xl p-6 shadow-card border border-border/50 hover:border-primary/50 transition-colors backdrop-blur-sm">
                <div className="h-12 w-12 rounded-lg bg-secondary/20 flex items-center justify-center mb-4">
                  <BarChart3 className="h-6 w-6 text-secondary" />
                </div>
                <h4 className="text-xl font-semibold mb-2 text-foreground">Track Analytics</h4>
                <p className="text-foreground/70">
                  Monitor click counts and see how your links perform over time with detailed analytics.
                </p>
              </div>

              <div className="bg-card/90 rounded-xl p-6 shadow-card border border-border/50 hover:border-primary/50 transition-colors backdrop-blur-sm">
                <div className="h-12 w-12 rounded-lg bg-accent/50 flex items-center justify-center mb-4">
                  <Shield className="h-6 w-6 text-accent-foreground" />
                </div>
                <h4 className="text-xl font-semibold mb-2 text-foreground">Secure & Private</h4>
                <p className="text-foreground/70">
                  Your data is protected with enterprise-grade security. Only you can access your links.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-20">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <h3 className="text-4xl font-bold text-foreground">
              Ready to get started?
            </h3>
            <p className="text-xl text-foreground/80">
              Join thousands of users already using LinkSnap to manage their links.
            </p>
            <Button 
              size="lg" 
              className="text-lg px-8 py-6 shadow-glow"
              onClick={() => navigate("/auth")}
            >
              Create Your Free Account
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t bg-card/80 backdrop-blur-md border-border/50 py-8 mt-20">
        <div className="container mx-auto px-4 text-center text-foreground/70">
          <p>&copy; 2024 LinkSnap. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;