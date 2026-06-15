import { useCallback, useEffect, useRef, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { Routes, Route, Navigate } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import AdminLogin from "./AdminLogin";
import AdminLayout from "./AdminLayout";
import Overview from "./Overview";
import Appointments from "./Appointments";
import ServicesAdmin from "./ServicesAdmin";
import HoursAdmin from "./HoursAdmin";
import BlockedDatesAdmin from "./BlockedDatesAdmin";
import BusinessSettingsAdmin from "./BusinessSettingsAdmin";
import { ShieldAlert, Loader2 } from "lucide-react";

export default function AdminGate() {
  const [session, setSession] = useState<Session | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const hasCheckedAdmin = useRef<string | null>(null);

  const checkAdmin = useCallback(async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from("admin_users")
        .select("user_id")
        .eq("user_id", userId)
        .maybeSingle();
      if (error) {
        setError(error.message);
        // do not sign out on transient errors
        return;
      }
      setIsAdmin(Boolean(data));
      setError(null);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Unable to verify access.";
      setError(msg);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const init = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (cancelled) return;
        setSession(data.session ?? null);
        if (data.session?.user) {
          const userId = data.session.user.id;
          if (hasCheckedAdmin.current !== userId) {
            hasCheckedAdmin.current = userId;
            await checkAdmin(userId);
          }
        } else {
          setIsAdmin(null);
        }
      } catch (e: unknown) {
        if (!cancelled) {
          const msg = e instanceof Error ? e.message : "Auth init failed.";
          setError(msg);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    init();

    const { data: sub } = supabase.auth.onAuthStateChange(
      async (event, newSession) => {
        setSession(newSession ?? null);
        if (event === "SIGNED_OUT" || !newSession?.user) {
          setIsAdmin(null);
          hasCheckedAdmin.current = null;
          setLoading(false);
          return;
        }
        const uid = newSession.user.id;
        if (hasCheckedAdmin.current !== uid) {
          hasCheckedAdmin.current = uid;
          setLoading(true);
          await checkAdmin(uid);
          setLoading(false);
        }
      }
    );

    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, [checkAdmin]);

  if (loading) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-graphite/70">
          <Loader2 className="h-6 w-6 animate-spin text-gold-600" />
          <p className="text-sm tracking-[0.25em] uppercase">
            Verifying access…
          </p>
        </div>
      </div>
    );
  }

  if (!session) {
    return <AdminLogin />;
  }

  if (isAdmin === false) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center px-6">
        <div className="card-elegant max-w-md p-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-100 text-rose-600">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h2 className="mt-5 font-display text-2xl text-graphite">
            Access not authorized
          </h2>
          <p className="mt-3 text-sm text-graphite/70">
            You are signed in, but you are not authorized as an admin. If this
            looks wrong, contact the studio owner.
          </p>
          {error && (
            <p className="mt-3 text-xs text-rose-500">{error}</p>
          )}
          <button
            className="btn-secondary mt-6"
            onClick={() => supabase.auth.signOut()}
          >
            Sign out
          </button>
        </div>
      </div>
    );
  }

  if (isAdmin === null) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-gold-600" />
      </div>
    );
  }

  return (
    <AdminLayout
      session={session}
      onSignOut={() => supabase.auth.signOut()}
    >
      <Routes>
        <Route index element={<Overview />} />
        <Route path="appointments" element={<Appointments />} />
        <Route path="services" element={<ServicesAdmin />} />
        <Route path="hours" element={<HoursAdmin />} />
        <Route path="blocked-dates" element={<BlockedDatesAdmin />} />
        <Route path="settings" element={<BusinessSettingsAdmin />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </AdminLayout>
  );
}
