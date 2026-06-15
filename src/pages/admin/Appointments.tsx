import { useEffect, useMemo, useState } from "react";
import { Loader2, Mail, Phone, RefreshCw, Search } from "lucide-react";
import { supabase } from "../../lib/supabase";
import type { AppointmentStatus, AppointmentWithService } from "../../types";
import { safeFormatDate } from "../../lib/format";

const STATUSES: { value: AppointmentStatus | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

export default function Appointments() {
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<AppointmentWithService[]>([]);
  const [filter, setFilter] = useState<AppointmentStatus | "all">("all");
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [active, setActive] = useState<AppointmentWithService | null>(null);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("appointments")
      .select("*, services(id,name,duration_minutes,price)")
      .order("appointment_date", { ascending: false })
      .order("start_time", { ascending: false });
    setRows((data as AppointmentWithService[]) ?? []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id: string, status: AppointmentStatus) => {
    setUpdatingId(id);
    const { error } = await supabase
      .from("appointments")
      .update({ status })
      .eq("id", id);
    if (!error) {
      setRows((r) => r.map((x) => (x.id === id ? { ...x, status } : x)));
      if (active && active.id === id) setActive({ ...active, status });
    }
    setUpdatingId(null);
  };

  const filtered = useMemo(() => {
    let list = rows;
    if (filter !== "all") list = list.filter((r) => r.status === filter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (r) =>
          r.full_name.toLowerCase().includes(q) ||
          r.email.toLowerCase().includes(q) ||
          r.phone.toLowerCase().includes(q) ||
          r.services?.name.toLowerCase().includes(q)
      );
    }
    return list;
  }, [rows, filter, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {STATUSES.map((s) => (
            <button
              key={s.value}
              onClick={() => setFilter(s.value)}
              className={`rounded-full px-4 py-2 text-xs tracking-[0.18em] uppercase transition ${
                filter === s.value
                  ? "bg-graphite text-ivory"
                  : "bg-white/70 text-graphite/70 hover:bg-pearl border border-graphite/10"
              }`}
            >
              {s.label}
              <span className="ml-1.5 text-[10px] text-current/60">
                ·{" "}
                {s.value === "all"
                  ? rows.length
                  : rows.filter((r) => r.status === s.value).length}
              </span>
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-graphite/40" />
            <input
              className="input-elegant pl-10 w-72"
              placeholder="Search name, email or service"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button
            onClick={load}
            className="rounded-full border border-graphite/15 p-2.5 hover:bg-pearl"
            aria-label="Refresh"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="card-elegant overflow-hidden">
        {loading ? (
          <div className="flex h-72 items-center justify-center text-graphite/55">
            <Loader2 className="h-6 w-6 animate-spin text-gold-600" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-16 text-center text-sm text-graphite/55">
            No appointments to show.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left">
              <thead>
                <tr className="border-b border-graphite/10 text-[10px] tracking-[0.25em] uppercase text-graphite/45">
                  <th className="px-6 py-4 font-medium">Client</th>
                  <th className="px-6 py-4 font-medium">Service</th>
                  <th className="px-6 py-4 font-medium">Date &amp; Time</th>
                  <th className="px-6 py-4 font-medium">Contact</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((a) => (
                  <tr
                    key={a.id}
                    className="border-b border-graphite/5 last:border-b-0 hover:bg-pearl/50 transition cursor-pointer"
                    onClick={() => setActive(a)}
                  >
                    <td className="px-6 py-4">
                      <p className="font-medium text-graphite">
                        {a.full_name}
                      </p>
                      <p className="text-xs text-graphite/50">
                        Reserved{" "}
                        {safeFormatDate(a.created_at, "MMM d, yyyy")}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-sm text-graphite/75">
                      {a.services?.name ?? <em className="text-graphite/40">Removed</em>}
                    </td>
                    <td className="px-6 py-4 text-sm text-graphite/75">
                      <p>{safeFormatDate(a.appointment_date, "EEE, MMM d")}</p>
                      <p className="text-xs text-graphite/50">
                        {a.start_time?.slice(0, 5)} — {a.end_time?.slice(0, 5)}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-xs text-graphite/65">
                      <p className="flex items-center gap-1.5">
                        <Mail className="h-3 w-3" />
                        {a.email}
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Phone className="h-3 w-3" />
                        {a.phone}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <StatusPill status={a.status} />
                    </td>
                    <td
                      className="px-6 py-4 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <select
                        className="rounded-lg border border-graphite/15 bg-white/80 px-3 py-1.5 text-xs"
                        value={a.status}
                        disabled={updatingId === a.id}
                        onChange={(e) =>
                          updateStatus(a.id, e.target.value as AppointmentStatus)
                        }
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {active && (
        <Drawer onClose={() => setActive(null)}>
          <h3 className="font-display text-2xl text-graphite">
            {active.full_name}
          </h3>
          <p className="mt-1 text-sm text-graphite/55">
            {active.services?.name ?? "Service removed"}
          </p>
          <div className="mt-6 space-y-3 text-sm">
            <Row label="Date" value={safeFormatDate(active.appointment_date, "EEEE, MMMM d, yyyy")} />
            <Row
              label="Time"
              value={`${active.start_time?.slice(0, 5)} — ${active.end_time?.slice(0, 5)}`}
            />
            <Row label="Email" value={active.email} />
            <Row label="Phone" value={active.phone} />
            <Row
              label="Notes"
              value={active.notes?.trim() ? active.notes : "—"}
              multiline
            />
            <Row
              label="Reserved"
              value={safeFormatDate(active.created_at, "MMM d, yyyy 'at' h:mm a")}
            />
          </div>
          <div className="mt-8 flex items-center gap-3">
            <select
              className="input-elegant"
              value={active.status}
              onChange={(e) =>
                updateStatus(active.id, e.target.value as AppointmentStatus)
              }
            >
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <button onClick={() => setActive(null)} className="btn-secondary">
              Close
            </button>
          </div>
        </Drawer>
      )}
    </div>
  );
}

const Row = ({
  label,
  value,
  multiline,
}: {
  label: string;
  value: string;
  multiline?: boolean;
}) => (
  <div className="grid grid-cols-3 gap-3 border-b border-graphite/10 py-2 last:border-b-0">
    <span className="text-[10px] tracking-[0.25em] uppercase text-graphite/45 col-span-1">
      {label}
    </span>
    <span
      className={`col-span-2 text-graphite ${
        multiline ? "whitespace-pre-wrap" : ""
      }`}
    >
      {value}
    </span>
  </div>
);

const StatusPill = ({ status }: { status: string }) => {
  const styles: Record<string, string> = {
    pending: "bg-amber-100 text-amber-800",
    confirmed: "bg-emerald-100 text-emerald-800",
    completed: "bg-graphite text-ivory",
    cancelled: "bg-rose-100 text-rose-800",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] tracking-[0.18em] uppercase ${
        styles[status] ?? "bg-pearl text-graphite/70"
      }`}
    >
      {status}
    </span>
  );
};

const Drawer = ({
  children,
  onClose,
}: {
  children: React.ReactNode;
  onClose: () => void;
}) => (
  <div className="fixed inset-0 z-50 flex justify-end">
    <div
      className="absolute inset-0 bg-graphite/40 backdrop-blur-sm"
      onClick={onClose}
    />
    <div className="relative w-full max-w-md overflow-y-auto bg-ivory p-8 shadow-2xl animate-fade-up">
      {children}
    </div>
  </div>
);
