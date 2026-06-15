import { useEffect, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { supabase } from "../../lib/supabase";
import type { BusinessHour } from "../../types";

const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

interface DraftHour {
  id?: string;
  weekday: number;
  is_open: boolean;
  start_time: string;
  end_time: string;
}

const defaultHours = (): DraftHour[] =>
  DAYS.map((_, i) => ({
    weekday: i,
    is_open: i >= 1 && i <= 5,
    start_time: "09:00",
    end_time: "17:00",
  }));

const trimSeconds = (t: string) => (t?.length > 5 ? t.slice(0, 5) : t);

export default function HoursAdmin() {
  const [hours, setHours] = useState<DraftHour[]>(defaultHours());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const { data } = await supabase.from("business_hours").select("*");
      const existing = (data as BusinessHour[]) ?? [];
      const merged: DraftHour[] = DAYS.map((_, i) => {
        const row = existing.find((r) => r.weekday === i);
        if (row) {
          return {
            id: row.id,
            weekday: i,
            is_open: row.is_open,
            start_time: trimSeconds(row.start_time),
            end_time: trimSeconds(row.end_time),
          };
        }
        return {
          weekday: i,
          is_open: i >= 1 && i <= 5,
          start_time: "09:00",
          end_time: "17:00",
        };
      });
      setHours(merged);
      setLoading(false);
    };
    load();
  }, []);

  const save = async () => {
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      for (const h of hours) {
        const payload = {
          weekday: h.weekday,
          is_open: h.is_open,
          start_time: h.start_time?.length === 5 ? `${h.start_time}:00` : h.start_time,
          end_time: h.end_time?.length === 5 ? `${h.end_time}:00` : h.end_time,
        };
        if (h.id) {
          const { error } = await supabase
            .from("business_hours")
            .update(payload)
            .eq("id", h.id);
          if (error) throw error;
        } else {
          const { data, error } = await supabase
            .from("business_hours")
            .insert(payload)
            .select("id")
            .single();
          if (error) throw error;
          if (data?.id) h.id = data.id;
        }
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 2200);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Could not save hours.");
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
    <div className="space-y-6">
      <p className="text-sm text-graphite/60 max-w-2xl">
        Set the studio&apos;s availability for each day of the week. Changes
        update the booking calendar immediately.
      </p>

      <div className="card-elegant overflow-hidden">
        <table className="min-w-full text-left">
          <thead>
            <tr className="border-b border-graphite/10 text-[10px] tracking-[0.25em] uppercase text-graphite/45">
              <th className="px-6 py-4 font-medium">Day</th>
              <th className="px-6 py-4 font-medium">Open</th>
              <th className="px-6 py-4 font-medium">Opens at</th>
              <th className="px-6 py-4 font-medium">Closes at</th>
            </tr>
          </thead>
          <tbody>
            {hours.map((h, idx) => (
              <tr
                key={h.weekday}
                className={`border-b border-graphite/5 last:border-b-0 ${
                  !h.is_open ? "bg-pearl/30" : ""
                }`}
              >
                <td className="px-6 py-4 font-medium text-graphite">
                  {DAYS[h.weekday]}
                </td>
                <td className="px-6 py-4">
                  <label className="inline-flex cursor-pointer items-center">
                    <span className="relative">
                      <input
                        type="checkbox"
                        className="peer sr-only"
                        checked={h.is_open}
                        onChange={(e) => {
                          const copy = [...hours];
                          copy[idx] = { ...h, is_open: e.target.checked };
                          setHours(copy);
                        }}
                      />
                      <span className="block h-6 w-11 rounded-full bg-graphite/15 transition peer-checked:bg-gold-500" />
                      <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition peer-checked:translate-x-5" />
                    </span>
                  </label>
                </td>
                <td className="px-6 py-4">
                  <input
                    type="time"
                    disabled={!h.is_open}
                    value={h.start_time}
                    onChange={(e) => {
                      const copy = [...hours];
                      copy[idx] = { ...h, start_time: e.target.value };
                      setHours(copy);
                    }}
                    className="input-elegant !py-2 disabled:opacity-40"
                  />
                </td>
                <td className="px-6 py-4">
                  <input
                    type="time"
                    disabled={!h.is_open}
                    value={h.end_time}
                    onChange={(e) => {
                      const copy = [...hours];
                      copy[idx] = { ...h, end_time: e.target.value };
                      setHours(copy);
                    }}
                    className="input-elegant !py-2 disabled:opacity-40"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {error && (
        <p className="rounded-xl border border-rose-300/60 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </p>
      )}

      <div className="flex items-center justify-end gap-3">
        {saved && (
          <span className="inline-flex items-center gap-2 text-sm text-emerald-700">
            <CheckCircle2 className="h-4 w-4" /> Saved
          </span>
        )}
        <button onClick={save} disabled={saving} className="btn-primary">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save hours"}
        </button>
      </div>
    </div>
  );
}
