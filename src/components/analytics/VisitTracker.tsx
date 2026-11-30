import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

/** Records one visit per browser session (first page opened) with server-side IP location. */
export default function VisitTracker() {
  const location = useLocation();
  useEffect(() => {
    try {
      if (sessionStorage.getItem("visit_logged")) return;
      sessionStorage.setItem("visit_logged", "1");
    } catch { /* ignore */ }
    supabase.functions
      .invoke("track-visit", { body: { path: location.pathname, referrer: document.referrer || null } })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
