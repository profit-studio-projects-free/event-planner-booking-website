import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import type { BusinessSettings } from "../types";

export const useBusinessSettings = () => {
  const [settings, setSettings] = useState<BusinessSettings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const fetchSettings = async () => {
      try {
        const { data, error } = await supabase
          .from("business_settings")
          .select("*")
          .limit(1)
          .maybeSingle();
        if (error) throw error;
        if (!cancelled) setSettings(data ?? null);
      } catch {
        if (!cancelled) setSettings(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchSettings();
    return () => {
      cancelled = true;
    };
  }, []);

  return { settings, loading };
};
