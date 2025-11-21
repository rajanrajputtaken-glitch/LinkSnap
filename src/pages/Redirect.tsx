import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Loader2 } from "lucide-react";

const Redirect = () => {
  const { shortCode } = useParams();

  useEffect(() => {
    const redirect = async () => {
      if (!shortCode) return;

      const { data, error } = await supabase
        .from("urls")
        .select("original_url, id, click_count")
        .eq("short_code", shortCode)
        .single();

      if (error || !data) {
        window.location.href = "/";
        return;
      }

      // Increment click count
      await supabase
        .from("urls")
        .update({ click_count: data.click_count + 1 })
        .eq("id", data.id);

      // Redirect to original URL
      window.location.href = data.original_url;
    };

    redirect();
  }, [shortCode]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
        <p className="text-foreground/70">Redirecting...</p>
      </div>
    </div>
  );
};

export default Redirect;