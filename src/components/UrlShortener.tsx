import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Copy, Loader2, Link } from "lucide-react";

interface UrlShortenerProps {
  onUrlCreated?: () => void;
}

export const UrlShortener = ({ onUrlCreated }: UrlShortenerProps) => {
  const [url, setUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [shortUrl, setShortUrl] = useState("");

  const generateShortCode = () => {
    const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let code = "";
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  };

  const handleShorten = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!url) {
      toast.error("Please enter a URL");
      return;
    }

    // Validate URL
    try {
      new URL(url);
    } catch {
      toast.error("Please enter a valid URL");
      return;
    }

    setIsLoading(true);

    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
      toast.error("Please sign in to create short links");
      setIsLoading(false);
      return;
    }

    let shortCode = generateShortCode();
    let attempts = 0;
    let success = false;

    // Try up to 5 times to generate a unique short code
    while (attempts < 5 && !success) {
      const { data, error } = await supabase
        .from("urls")
        .insert({
          user_id: session.user.id,
          original_url: url,
          short_code: shortCode,
        })
        .select()
        .single();

      if (error) {
        if (error.code === "23505") { // Unique constraint violation
          shortCode = generateShortCode();
          attempts++;
        } else {
          toast.error("Failed to create short link");
          console.error(error);
          setIsLoading(false);
          return;
        }
      } else {
        success = true;
        const fullShortUrl = `${window.location.origin}/${data.short_code}`;
        setShortUrl(fullShortUrl);
        toast.success("Short link created!");
        setUrl("");
        onUrlCreated?.();
      }
    }

    if (!success) {
      toast.error("Failed to generate unique short code. Please try again.");
    }

    setIsLoading(false);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(shortUrl);
    toast.success("Link copied to clipboard!");
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleShorten} className="flex gap-2">
        <div className="flex-1">
          <Input
            type="url"
            placeholder="Enter your long URL here..."
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="h-12"
          />
        </div>
        <Button type="submit" disabled={isLoading} className="h-12 px-8">
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Shortening...
            </>
          ) : (
            <>
              <Link className="mr-2 h-4 w-4" />
              Shorten
            </>
          )}
        </Button>
      </form>

      {shortUrl && (
        <div className="flex items-center gap-2 p-4 bg-card/60 backdrop-blur-sm rounded-lg border border-border/50">
          <code className="flex-1 text-sm font-mono truncate text-foreground">/{shortUrl.split('/').pop()}</code>
          <Button size="sm" variant="ghost" onClick={copyToClipboard}>
            <Copy className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
};