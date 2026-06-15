import { useEffect, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { supabase } from "../../lib/supabase";
import type { BusinessSettings } from "../../types";

type Draft = {
  id?: string;
  business_name: string;
  business_email: string;
  business_phone: string;
  business_address: string;
  slot_interval_minutes: number;
  booking_notice_hours: number;
};

const empty: Draft = {
  business_name: "",
  business_email: "",
  business_phone: "",
  business_address: "",
  slot_interval_minutes: 30,
  booking_notice_hours: 24,
};

export default function BusinessSettingsAdmin() {
  const [draft, setDraft] = useState<Draft>(empty);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const { data } = await supabase
        .from("business_settings")
        .select("*")
        .limit(1)
        .maybeSingle();
      const row = (data as BusinessSettings | null) ?? null;
      if (row) {
        setDraft({
          id: row.id,
          business_name: row.business_name ?? "",
          business_email: row.business_email ?? "",
          business_phone: row.business_phone ?? "",
          business_address: row.business_address ?? "",
          slot_interval_minutes: row.slot_interval_minutes ?? 30,
          booking_notice_hours: row.booking_notice_hours ?? 24,
        });
      }
      setLoading(false);
    };
    load();
  }, []);

  const save = async () => {
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const payload = {
        business_name: draft.business_name || null,
        business_email: draft.business_email || null,
        business_phone: draft.business_phone || null,
        business_address: draft.business_address || null,
        slot_interval_minutes: Number(draft.slot_interval_minutes),
        booking_notice_hours: Number(draft.booking_notice_hours),
      };
      if (draft.id) {
        const { error } = await supabase
          .from("business_settings")
          .update(payload)
          .eq("id", draft.id);
        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from("business_settings")
          .insert(payload)
          .select("id")
          .single();
        if (error) throw error;
        if (data?.id) setDraft({ ...draft, id: data.id });
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 2200);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Could not save settings.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-72 items-center justify-center text-graphite/55">
        <Loader2 className="h-6 w-6 animate-spin text-gold-600" />
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.4fr,1fr]">
      <div className="card-elegant p-8 space-y-6">
        <div>
          <h3 className="font-display text-2xl text-graphite">
            Studio profile
          </h3>
          <p className="text-sm text-graphite/55">
            Used across the public website footer, contact info, and admin
            dashboard.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Studio name">
            <input
              className="input-elegant"
              value={draft.business_name}
              onChange={(e) =>
                setDraft({ ...draft, business_name: e.target.value })
              }
            />
          </Field>
          <Field label="Studio email">
            <input
              type="email"
              className="input-elegant"
              value={draft.business_email}
              onChange={(e) =>
                setDraft({ ...draft, business_email: e.target.value })
              }
            />
          </Field>
          <Field label="Studio phone">
            <input
              className="input-elegant"
              value={draft.business_phone}
              onChange={(e) =>
                setDraft({ ...draft, business_phone: e.target.value })
              }
            />
          </Field>
          <Field label="Studio address">
            <input
              className="input-elegant"
              value={draft.business_address}
              onChange={(e) =>
                setDraft({ ...draft, business_address: e.target.value })
              }
            />
          </Field>
        </div>

        <div className="border-t border-graphite/10 pt-6">
          <h4 className="font-display text-lg text-graphite">
            Booking preferences
          </h4>
          <p className="text-sm text-graphite/55">
            Tune the calendar that clients see on the public booking page.
          </p>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <Field label="Slot interval (minutes)">
              <input
                type="number"
                min={5}
                step={5}
                className="input-elegant"
                value={draft.slot_interval_minutes}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    slot_interval_minutes: Number(e.target.value),
                  })
                }
              />
            </Field>
            <Field label="Booking notice (hours)">
              <input
                type="number"
                min={0}
                step={1}
                className="input-elegant"
                value={draft.booking_notice_hours}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    booking_notice_hours: Number(e.target.value),
                  })
                }
              />
            </Field>
          </div>
        </div>

        {error && (
          <p className="rounded-xl border border-rose-300/60 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          {saved && (
            <span className="inline-flex items-center gap-2 text-sm text-emerald-700">
              <CheckCircle2 className="h-4 w-4" /> Saved
            </span>
          )}
          <button onClick={save} disabled={saving} className="btn-primary">
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "Save settings"
            )}
          </button>
        </div>
      </div>

      <aside className="card-elegant p-8 h-fit">
        <p className="text-[11px] tracking-[0.25em] uppercase text-gold-700">
          Preview
        </p>
        <h4 className="mt-3 font-display text-xl text-graphite">
          {draft.business_name || "Studio name"}
        </h4>
        <p className="mt-2 text-sm text-graphite/70">
          {draft.business_address || "Studio address"}
        </p>
        <div className="mt-4 space-y-1 text-sm text-graphite/70">
          <p>{draft.business_email || "studio@email.com"}</p>
          <p>{draft.business_phone || "(000) 000-0000"}</p>
        </div>
        <div className="mt-6 rounded-2xl bg-pearl/60 p-5 text-sm text-graphite/75">
          <p>
            New consultations require at least{" "}
            <strong className="text-graphite">
              {draft.booking_notice_hours} hours
            </strong>{" "}
            of notice, scheduled in{" "}
            <strong className="text-graphite">
              {draft.slot_interval_minutes}-minute
            </strong>{" "}
            increments.
          </p>
        </div>
      </aside>
    </div>
  );
}

const Field = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <div>
    <label className="label-elegant">{label}</label>
    <div className="mt-2">{children}</div>
  </div>
);
