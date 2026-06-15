import { useEffect, useState } from "react";
import { CalendarX, Loader2, Plus, Trash2 } from "lucide-react";
import { supabase } from "../../lib/supabase";
import type { BlockedDate } from "../../types";
import { safeFormatDate } from "../../lib/format";

export default function BlockedDatesAdmin() {
  const [rows, setRows] = useState<BlockedDate[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [date, setDate] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("blocked_dates")
      .select("*")
      .order("blocked_date", { ascending: true });
    setRows((data as BlockedDate[]) ?? []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date) return;
    setSaving(true);
    setError(null);
    try {
      const { error } = await supabase.from("blocked_dates").insert({
        blocked_date: date,
        reason: reason.trim() || null,
      });
      if (error) throw error;
      setDate("");
      setReason("");
      await load();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Could not add blocked date.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    const { error } = await supabase.from("blocked_dates").delete().eq("id", id);
    if (!error) setRows((r) => r.filter((x) => x.id !== id));
  };

  return (
    <div className="space-y-6">
      <p className="text-sm text-graphite/60 max-w-2xl">
        Block out studio holidays, planning offsites, or any dates where the
        booking calendar should be unavailable.
      </p>

      <div className="grid gap-6 lg:grid-cols-[1fr,1.4fr]">
        <form onSubmit={add} className="card-elegant p-7 space-y-5">
          <h3 className="font-display text-xl text-graphite">Add blocked date</h3>

          <div>
            <label className="label-elegant">Date</label>
            <input
              type="date"
              required
              className="input-elegant mt-2"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <div>
            <label className="label-elegant">Reason (optional)</label>
            <input
              className="input-elegant mt-2"
              placeholder="Studio offsite, holiday…"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>

          {error && (
            <p className="rounded-xl border border-rose-300/60 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </p>
          )}

          <button type="submit" disabled={saving} className="btn-primary w-full">
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <Plus className="h-4 w-4" />
                Block date
              </>
            )}
          </button>
        </form>

        <div className="card-elegant p-7">
          <h3 className="font-display text-xl text-graphite">Upcoming blocks</h3>

          {loading ? (
            <div className="flex h-40 items-center justify-center text-graphite/55">
              <Loader2 className="h-6 w-6 animate-spin text-gold-600" />
            </div>
          ) : rows.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-graphite/15 bg-white/40 p-10 text-center text-sm text-graphite/55">
              <CalendarX className="mx-auto mb-3 h-6 w-6 text-graphite/30" />
              No blocked dates — the calendar is fully open.
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-graphite/10">
              {rows.map((r) => (
                <li key={r.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-graphite">
                      {safeFormatDate(r.blocked_date, "EEEE, MMMM d, yyyy")}
                    </p>
                    {r.reason && (
                      <p className="text-xs text-graphite/55">{r.reason}</p>
                    )}
                  </div>
                  <button
                    onClick={() => remove(r.id)}
                    className="rounded-full border border-graphite/15 p-2 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-600 transition"
                    aria-label="Remove block"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
