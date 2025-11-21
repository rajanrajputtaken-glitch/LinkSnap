import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Link2, LogOut, Copy, Trash2, BarChart3, Plus } from "lucide-react";
import { UrlShortener } from "@/components/UrlShortener";
import { User } from "@supabase/supabase-js";

interface Url {
  id: string;
  original_url: string;
  short_code: string;
  click_count: number;
  created_at: string;
}

const Dashboard = () => {
  const [user, setUser] = useState<User | null>(null);
  const [urls, setUrls] = useState<Url[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate("/auth");
        return;
      }
      setUser(session.user);
      fetchUrls(session.user.id);
    };

    checkAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!session) {
        navigate("/auth");
      } else {
        setUser(session.user);
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const fetchUrls = async (userId: string) => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from("urls")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      toast.error("Failed to fetch URLs");
      console.error(error);
    } else {
      setUrls(data || []);
    }
    setIsLoading(false);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    toast.success("Signed out successfully");
    navigate("/");
  };

  const copyToClipboard = (shortCode: string) => {
    const url = `${window.location.origin}/${shortCode}`;
    navigator.clipboard.writeText(url);
    toast.success("Link copied to clipboard!");
  };

  const deleteUrl = async (id: string) => {
    const { error } = await supabase.from("urls").delete().eq("id", id);
    
    if (error) {
      toast.error("Failed to delete URL");
    } else {
      toast.success("URL deleted successfully");
      setUrls(urls.filter((url) => url.id !== id));
    }
  };

  const handleUrlCreated = () => {
    if (user) {
      fetchUrls(user.id);
    }
  };

  return (
    <div className="min-h-screen">
      <header className="border-b bg-card/80 backdrop-blur-md border-border/50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <button 
            onClick={() => navigate("/")} 
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
          >
            <Link2 className="h-8 w-8" style={{ color: '#1e40af' }} />
            <h1 className="text-2xl font-bold" style={{ color: '#1e40af' }}>
              LinkSnap
            </h1>
          </button>
          <Button onClick={handleSignOut} variant="ghost">
            <LogOut className="mr-2 h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-8">
          <div>
            <h2 className="text-3xl font-bold mb-2 text-foreground">Dashboard</h2>
            <p className="text-foreground/70">Manage your shortened URLs</p>
          </div>

          <Card className="shadow-card bg-card/90 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5" />
                Create New Short Link
              </CardTitle>
            </CardHeader>
            <CardContent>
              <UrlShortener onUrlCreated={handleUrlCreated} />
            </CardContent>
          </Card>

          <Card className="shadow-card bg-card/90 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Your Links ({urls.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <p className="text-center text-foreground/70 py-8">Loading...</p>
              ) : urls.length === 0 ? (
                <p className="text-center text-foreground/70 py-8">
                  No URLs yet. Create your first short link above!
                </p>
              ) : (
                <div className="space-y-4">
                  {urls.map((url) => (
                    <div
                      key={url.id}
                      className="border border-border/50 rounded-lg p-4 hover:border-primary/50 transition-colors bg-card/60 backdrop-blur-sm"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <code className="text-sm font-semibold text-primary">
                              /{url.short_code}
                            </code>
                            <span className="text-xs text-foreground/60">
                              {url.click_count} clicks
                            </span>
                          </div>
                          <p className="text-sm text-foreground/70 truncate">
                            {url.original_url}
                          </p>
                          <p className="text-xs text-foreground/60 mt-1">
                            Created {new Date(url.created_at).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => copyToClipboard(url.short_code)}
                          >
                            <Copy className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => deleteUrl(url.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;