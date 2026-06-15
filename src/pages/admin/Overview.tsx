import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarCheck,
  CalendarClock,
  CheckCheck,
  Loader2,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";
import { supabase } from "../../lib/supabase";
import type { AppointmentWithService, Service } from "../../types";
import {
  formatDateLong,
  formatPrice,
  parseDbDate,
  safeFormatDate,
} from "../../lib/format";

const StatCard = ({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number | string;
  tone: "gold" | "navy" | "plum" | "green";
}) => {
  const tones: Record<string, string> = {
    gold: "from-gold-200 to-gold-500 text-graphite",
    navy: "from-navy to-[#0c1224] text-ivory",
    plum: "from-plum to-[#3a1e36] text-ivory",
    green: "from-emerald-300 to-emerald-600 text-graphite",
  };
  return (
    <div className="card-elegant p-6">
      <div
        className={`mb-5 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${tones[tone]} shadow-soft`}
      >
        <Icon className="h-5 w-5" />
      </div>
      <p className="text-[11px] tracking-[0.25em] uppercase text-graphite/55">
        {label}
      </p>
      <p className="mt-2 font-display text-3xl text-graphite">{value}</p>
    </div>
  );
};

export default function Overview() {
  const [loading, setLoading] = useState(true);
  const [appointments, setAppointments] = useState<AppointmentWithService[]>(
    []
  );
  const [services, setServices] = useState<Service[]>([]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const [aps, srv] = await Promise.all([
          supabase
            .from("appointments")
            .select("*, services(id,name,duration_minutes,price)")
            .order("appointment_date", { ascending: false })
            .order("start_time", { ascending: false }),
          supabase.from("services").select("*"),
        ]);
        if (cancelled) return;
        setAppointments(
          (aps.data as AppointmentWithService[] | null) ?? []
        );
        setServices((srv.data as Service[] | null) ?? []);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const upcoming = useMemo(
    () =>
      appointments
        .filter((a) => {
          const d = parseDbDate(a.appointment_date);
          return d && d >= today && a.status !== "cancelled";
        })
        .sort((a, b) => {
          const ad = parseDbDate(a.appointment_date)?.getTime() ?? 0;
          const bd = parseDbDate(b.appointment_date)?.getTime() ?? 0;
          if (ad === bd) return a.start_time.localeCompare(b.start_time);
          return ad - bd;
        }),
    [appointments, today]
  );

  const pendingCount = appointments.filter((a) => a.status === "pending").length;
  const completedCount = appointments.filter(
    (a) => a.status === "completed"
  ).length;
  const activeServices = services.filter((s) => s.is_active).length;

  if (loading) {
    return (
      <div className="flex h-72 items-center justify-center text-graphite/60">
        <Loader2 className="h-6 w-6 animate-spin text-gold-600" />
      </div>
    );
  }

  const revenue30 = appointments
    .filter((a) => {
      const d = parseDbDate(a.appointment_date);
      if (!d) return false;
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - 30);
      return d >= cutoff && a.status !== "cancelled";
    })
    .reduce((sum, a) => sum + (a.services?.price ?? 0), 0);

  return (
    <div className="space-y-10">
      <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={CalendarClock}
          label="Upcoming"
          value={upcoming.length}
          tone="gold"
        />
        <StatCard
          icon={CalendarCheck}
          label="Pending review"
          value={pendingCount}
          tone="navy"
        />
        <StatCard
          icon={CheckCheck}
          label="Completed"
          value={completedCount}
          tone="green"
        />
        <StatCard
          icon={Sparkles}
          label="Active services"
          value={`${activeServices} / ${services.length}`}
          tone="plum"
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="card-elegant lg:col-span-2 p-7">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-2xl text-graphite">
                Upcoming consultations
              </h3>
              <p className="text-sm text-graphite/55">
                Next sessions on the studio calendar.
              </p>
            </div>
            <Link
              to="/admin/appointments"
              className="inline-flex items-center gap-1 text-xs tracking-[0.22em] uppercase text-graphite/55 hover:text-graphite"
            >
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {upcoming.length === 0 && (
            <div className="mt-8 rounded-2xl border border-dashed border-graphite/15 bg-white/40 p-10 text-center text-sm text-graphite/55">
              No upcoming consultations yet.
            </div>
          )}

          <ul className="mt-6 divide-y divide-graphite/10">
            {upcoming.slice(0, 6).map((a) => (
              <li
                key={a.id}
                className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 flex-col items-center justify-center rounded-xl bg-gradient-to-br from-pearl to-champagne text-graphite shadow-soft">
                    <span className="text-[9px] tracking-[0.2em] uppercase text-graphite/55">
                      {safeFormatDate(a.appointment_date, "MMM")}
                    </span>
                    <span className="font-display text-base leading-none">
                      {safeFormatDate(a.appointment_date, "d")}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-graphite">{a.full_name}</p>
                    <p className="text-xs text-graphite/55">
                      {a.services?.name ?? "Service"} ·{" "}
                      {a.start_time?.slice(0, 5)}
                    </p>
                  </div>
                </div>
                <StatusPill status={a.status} />
              </li>
            ))}
          </ul>
        </div>

        <div className="card-elegant p-7">
          <h3 className="font-display text-2xl text-graphite">
            Last 30 days
          </h3>
          <p className="text-sm text-graphite/55">Booked value</p>
          <p className="mt-6 font-display text-5xl text-graphite">
            {formatPrice(revenue30)}
          </p>
          <p className="mt-2 text-xs text-graphite/55">
            Excludes cancelled appointments.
          </p>

          <div className="mt-8 border-t border-graphite/10 pt-6">
            <p className="text-[11px] tracking-[0.25em] uppercase text-graphite/45">
              Today
            </p>
            <p className="mt-1 text-sm text-graphite/75">
              {formatDateLong(new Date())}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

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
