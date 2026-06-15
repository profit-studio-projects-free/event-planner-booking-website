import { useEffect, useMemo, useState } from "react";
import {
  CalendarCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Loader2,
  Mail,
  Phone,
  Send,
  User,
} from "lucide-react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  format,
  isBefore,
  isSameDay,
  isSameMonth,
  startOfDay,
  startOfMonth,
  startOfWeek,
  endOfWeek,
} from "date-fns";
import type {
  Appointment,
  BlockedDate,
  BusinessHour,
  BusinessSettings,
  Service,
  TimeSlot,
} from "../../types";
import { supabase } from "../../lib/supabase";
import { buildAvailableSlots } from "../../lib/availability";
import {
  formatDateLong,
  formatDuration,
  formatPrice,
  toDbDate,
  toDbTime,
} from "../../lib/format";

interface Props {
  services: Service[];
  settings: BusinessSettings | null;
  loadingServices: boolean;
  preselectedService: Service | null;
  onConsumedPreselect: () => void;
}

type Step = 1 | 2 | 3 | 4;

interface SuccessData {
  service: Service;
  date: Date;
  slot: TimeSlot;
  full_name: string;
  email: string;
  phone: string;
  notes: string;
}

const stepLabels = ["Service", "Date & Time", "Your details", "Confirmation"];

export default function Booking({
  services,
  settings,
  loadingServices,
  preselectedService,
  onConsumedPreselect,
}: Props) {
  const [step, setStep] = useState<Step>(1);
  const [service, setService] = useState<Service | null>(null);
  const [month, setMonth] = useState(startOfMonth(new Date()));
  const [date, setDate] = useState<Date | null>(null);
  const [slot, setSlot] = useState<TimeSlot | null>(null);
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    notes: "",
  });
  const [businessHours, setBusinessHours] = useState<BusinessHour[]>([]);
  const [blockedDates, setBlockedDates] = useState<BlockedDate[]>([]);
  const [monthAppointments, setMonthAppointments] = useState<
    Pick<Appointment, "appointment_date" | "start_time" | "end_time" | "status">[]
  >([]);
  const [loadingAvail, setLoadingAvail] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [success, setSuccess] = useState<SuccessData | null>(null);

  // Handle preselected service from services section
  useEffect(() => {
    if (preselectedService) {
      setService(preselectedService);
      setStep(2);
      onConsumedPreselect();
    }
  }, [preselectedService, onConsumedPreselect]);

  // Load business hours + blocked dates once
  useEffect(() => {
    let cancelled = false;
    const loadConfig = async () => {
      const [hoursRes, blocksRes] = await Promise.all([
        supabase.from("business_hours").select("*"),
        supabase.from("blocked_dates").select("*"),
      ]);
      if (cancelled) return;
      if (hoursRes.data) setBusinessHours(hoursRes.data as BusinessHour[]);
      if (blocksRes.data) setBlockedDates(blocksRes.data as BlockedDate[]);
    };
    loadConfig();
    return () => {
      cancelled = true;
    };
  }, []);

  // Load appointments for the visible month whenever month changes
  useEffect(() => {
    let cancelled = false;
    const loadAppointments = async () => {
      const from = toDbDate(startOfMonth(month));
      const to = toDbDate(endOfMonth(month));
      const { data } = await supabase
        .from("appointments")
        .select("appointment_date,start_time,end_time,status")
        .gte("appointment_date", from)
        .lte("appointment_date", to);
      if (cancelled) return;
      setMonthAppointments(
        (data as Pick<
          Appointment,
          "appointment_date" | "start_time" | "end_time" | "status"
        >[]) ?? []
      );
    };
    loadAppointments();
    return () => {
      cancelled = true;
    };
  }, [month]);

  const dayCells = useMemo(() => {
    const start = startOfWeek(startOfMonth(month), { weekStartsOn: 0 });
    const end = endOfWeek(endOfMonth(month), { weekStartsOn: 0 });
    return eachDayOfInterval({ start, end });
  }, [month]);

  const today = startOfDay(new Date());

  const availableSlots = useMemo(() => {
    if (!service || !date) return [];
    setLoadingAvail(true);
    const result = buildAvailableSlots({
      date,
      service,
      businessHours,
      blockedDates,
      appointments: monthAppointments,
      settings,
    });
    setLoadingAvail(false);
    return result;
  }, [service, date, businessHours, blockedDates, monthAppointments, settings]);

  const isDateBlocked = (d: Date) =>
    blockedDates.some((b) => b.blocked_date?.slice(0, 10) === toDbDate(d));

  const isWeekdayClosed = (d: Date) => {
    const h = businessHours.find((x) => x.weekday === d.getDay());
    return !h || !h.is_open;
  };

  const canSelectDate = (d: Date) =>
    !isBefore(d, today) && !isDateBlocked(d) && !isWeekdayClosed(d);

  const reset = () => {
    setStep(1);
    setService(null);
    setDate(null);
    setSlot(null);
    setForm({ full_name: "", email: "", phone: "", notes: "" });
    setSuccess(null);
    setSubmitError(null);
  };

  const submit = async () => {
    if (!service || !date || !slot) return;
    if (!form.full_name.trim() || !form.email.trim() || !form.phone.trim()) {
      setSubmitError("Please complete your name, email and phone.");
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    try {
      const payload = {
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        service_id: service.id,
        appointment_date: toDbDate(date),
        start_time: toDbTime(slot.start),
        end_time: toDbTime(slot.end),
        status: "pending" as const,
        notes: form.notes.trim() || null,
      };
      const { error } = await supabase.from("appointments").insert(payload);
      if (error) throw error;
      setSuccess({
        service,
        date,
        slot,
        ...form,
      });
      setStep(4);
    } catch (e: unknown) {
      const msg =
        e instanceof Error
          ? e.message
          : "We couldn't submit your request. Please try again.";
      setSubmitError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="booking"
      className="relative scroll-mt-28 overflow-hidden bg-gradient-to-b from-pearl via-ivory to-pearl py-24 lg:py-32"
    >
      <div className="absolute inset-0 grain opacity-50 pointer-events-none" />
      <div className="relative mx-auto max-w-6xl px-6 lg:px-10">
        <div className="mx-auto max-w-3xl text-center">
          <p className="eyebrow">Reserve your consultation</p>
          <h2 className="section-title mt-3">
            Book a planning session in four refined steps
          </h2>
          <p className="mt-4 text-graphite/70">
            Choose how you&apos;d like to work together, pick a time that suits
            you, and we&apos;ll be in touch within one business day to confirm.
          </p>
        </div>

        {/* Stepper */}
        <div className="mt-12">
          <ol className="mx-auto flex max-w-3xl items-center justify-between gap-2">
            {stepLabels.map((label, i) => {
              const idx = (i + 1) as Step;
              const active = step === idx;
              const done = step > idx;
              return (
                <li key={label} className="flex flex-1 items-center gap-3">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-xs font-medium transition ${
                      done
                        ? "border-gold-500 bg-gold-500 text-graphite"
                        : active
                        ? "border-graphite bg-graphite text-ivory"
                        : "border-graphite/20 bg-white text-graphite/50"
                    }`}
                  >
                    {done ? <CheckCircle2 className="h-4 w-4" /> : idx}
                  </div>
                  <span
                    className={`hidden text-[11px] tracking-[0.25em] uppercase sm:block ${
                      active ? "text-graphite" : "text-graphite/45"
                    }`}
                  >
                    {label}
                  </span>
                  {i < stepLabels.length - 1 && (
                    <div className="hidden h-px flex-1 bg-graphite/15 sm:block" />
                  )}
                </li>
              );
            })}
          </ol>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1.4fr,1fr]">
          <div className="card-elegant p-6 sm:p-10">
            {step === 1 && (
              <div>
                <h3 className="font-display text-2xl text-graphite">
                  Choose a planning service
                </h3>
                <p className="mt-1 text-sm text-graphite/65">
                  Every service begins with a relaxed discovery conversation.
                </p>

                {loadingServices && (
                  <div className="mt-8 flex items-center gap-3 text-sm text-graphite/60">
                    <Loader2 className="h-4 w-4 animate-spin text-gold-600" />
                    Loading services…
                  </div>
                )}
                {!loadingServices && services.length === 0 && (
                  <div className="mt-8 rounded-2xl border border-dashed border-graphite/15 bg-white/50 p-8 text-center text-sm text-graphite/60">
                    No active services available yet. Please check back soon.
                  </div>
                )}

                <div className="mt-8 grid gap-4 sm:grid-cols-2">
                  {services.map((s) => {
                    const selected = service?.id === s.id;
                    return (
                      <button
                        key={s.id}
                        onClick={() => setService(s)}
                        className={`group relative text-left rounded-2xl border p-5 transition ${
                          selected
                            ? "border-graphite bg-graphite text-ivory shadow-glow"
                            : "border-graphite/15 bg-white/70 text-graphite hover:border-graphite/40 hover:-translate-y-0.5"
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <h4 className="font-display text-xl pr-3">
                            {s.name}
                          </h4>
                          <span
                            className={`text-sm font-medium ${
                              selected ? "text-gold-300" : "text-gold-700"
                            }`}
                          >
                            {formatPrice(s.price)}
                          </span>
                        </div>
                        {s.description && (
                          <p
                            className={`mt-2 line-clamp-2 text-sm leading-relaxed ${
                              selected ? "text-ivory/70" : "text-graphite/70"
                            }`}
                          >
                            {s.description}
                          </p>
                        )}
                        <div
                          className={`mt-4 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.25em] ${
                            selected ? "text-ivory/80" : "text-graphite/50"
                          }`}
                        >
                          <Clock className="h-3 w-3" />
                          {formatDuration(s.duration_minutes)}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-10 flex items-center justify-end">
                  <button
                    disabled={!service}
                    onClick={() => setStep(2)}
                    className={`btn-primary ${
                      !service ? "opacity-40 cursor-not-allowed" : ""
                    }`}
                  >
                    Continue
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h3 className="font-display text-2xl text-graphite">
                      Select a date &amp; time
                    </h3>
                    <p className="mt-1 text-sm text-graphite/65">
                      Available times update based on the studio&apos;s
                      schedule.
                    </p>
                  </div>
                </div>

                {/* Calendar */}
                <div className="mt-7">
                  <div className="flex items-center justify-between">
                    <button
                      className="rounded-full border border-graphite/15 p-2 hover:bg-graphite hover:text-ivory transition"
                      onClick={() => setMonth(addMonths(month, -1))}
                      aria-label="Previous month"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <p className="font-display text-xl text-graphite">
                      {format(month, "MMMM yyyy")}
                    </p>
                    <button
                      className="rounded-full border border-graphite/15 p-2 hover:bg-graphite hover:text-ivory transition"
                      onClick={() => setMonth(addMonths(month, 1))}
                      aria-label="Next month"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-5 grid grid-cols-7 text-center text-[10px] tracking-[0.2em] uppercase text-graphite/45">
                    {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                      (d) => (
                        <div key={d} className="py-2">
                          {d}
                        </div>
                      )
                    )}
                  </div>

                  <div className="grid grid-cols-7 gap-1.5">
                    {dayCells.map((d) => {
                      const inMonth = isSameMonth(d, month);
                      const selectable = canSelectDate(d);
                      const selected = date && isSameDay(d, date);
                      const isToday = isSameDay(d, today);
                      return (
                        <button
                          key={d.toISOString()}
                          disabled={!selectable}
                          onClick={() => {
                            setDate(d);
                            setSlot(null);
                          }}
                          className={`relative aspect-square rounded-xl text-sm transition ${
                            selected
                              ? "bg-graphite text-ivory shadow-soft"
                              : selectable
                              ? "bg-white/70 hover:bg-gold-100 text-graphite"
                              : "bg-transparent text-graphite/30 cursor-not-allowed"
                          } ${!inMonth ? "opacity-50" : ""}`}
                        >
                          <span>{format(d, "d")}</span>
                          {isToday && !selected && (
                            <span className="absolute bottom-1.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-gold-500" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Time slots */}
                <div className="mt-8">
                  <h4 className="text-xs tracking-[0.25em] uppercase text-graphite/55">
                    Available times{" "}
                    {date && (
                      <span className="ml-2 text-graphite/80 normal-case tracking-normal">
                        — {format(date, "EEEE, MMM d")}
                      </span>
                    )}
                  </h4>
                  {!date && (
                    <p className="mt-3 text-sm text-graphite/55">
                      Select a date to see open times.
                    </p>
                  )}

                  {date && loadingAvail && (
                    <div className="mt-3 flex items-center gap-2 text-sm text-graphite/60">
                      <Loader2 className="h-4 w-4 animate-spin text-gold-600" />
                      Loading times…
                    </div>
                  )}

                  {date && !loadingAvail && availableSlots.length === 0 && (
                    <div className="mt-3 rounded-2xl border border-dashed border-graphite/15 bg-white/50 p-6 text-sm text-graphite/60">
                      No open times for this date — please try another day.
                    </div>
                  )}

                  {date && availableSlots.length > 0 && (
                    <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-5">
                      {availableSlots.map((s) => {
                        const selected =
                          slot && s.start.getTime() === slot.start.getTime();
                        return (
                          <button
                            key={s.start.toISOString()}
                            onClick={() => setSlot(s)}
                            className={`rounded-xl border px-3 py-2.5 text-sm transition ${
                              selected
                                ? "border-graphite bg-graphite text-ivory"
                                : "border-graphite/15 bg-white/70 text-graphite hover:border-graphite/40"
                            }`}
                          >
                            {s.label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="mt-10 flex items-center justify-between">
                  <button
                    onClick={() => setStep(1)}
                    className="btn-secondary !py-2.5 !px-5 text-xs"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Back
                  </button>
                  <button
                    disabled={!date || !slot}
                    onClick={() => setStep(3)}
                    className={`btn-primary ${
                      !date || !slot ? "opacity-40 cursor-not-allowed" : ""
                    }`}
                  >
                    Continue
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div>
                <h3 className="font-display text-2xl text-graphite">
                  Your details
                </h3>
                <p className="mt-1 text-sm text-graphite/65">
                  We&apos;ll confirm your consultation by email and text within
                  one business day.
                </p>

                <div className="mt-7 grid gap-4 sm:grid-cols-2">
                  <Field label="Full name" icon={<User className="h-4 w-4" />}>
                    <input
                      className="input-elegant"
                      placeholder="Eleanor Bishop"
                      value={form.full_name}
                      onChange={(e) =>
                        setForm({ ...form, full_name: e.target.value })
                      }
                    />
                  </Field>
                  <Field label="Email" icon={<Mail className="h-4 w-4" />}>
                    <input
                      className="input-elegant"
                      type="email"
                      placeholder="eleanor@hostess.co"
                      value={form.email}
                      onChange={(e) =>
                        setForm({ ...form, email: e.target.value })
                      }
                    />
                  </Field>
                  <Field label="Phone" icon={<Phone className="h-4 w-4" />}>
                    <input
                      className="input-elegant"
                      type="tel"
                      placeholder="+1 (415) 555 0102"
                      value={form.phone}
                      onChange={(e) =>
                        setForm({ ...form, phone: e.target.value })
                      }
                    />
                  </Field>
                  <Field
                    label="Approx. guest count (optional)"
                    icon={<CalendarCheck className="h-4 w-4" />}
                  >
                    <input
                      className="input-elegant"
                      placeholder="e.g. 120 guests, weekend, outdoor"
                      onChange={(e) =>
                        setForm({
                          ...form,
                          notes:
                            (form.notes
                              ? form.notes.split("\nGuests:")[0].trim() +
                                "\n"
                              : "") + `Guests: ${e.target.value}`,
                        })
                      }
                    />
                  </Field>
                </div>

                <div className="mt-5">
                  <label className="label-elegant">
                    Tell us about your event
                  </label>
                  <textarea
                    className="input-elegant mt-2 min-h-[120px] resize-none"
                    placeholder="Date, venue ideas, the feeling you'd like guests to leave with…"
                    value={form.notes}
                    onChange={(e) =>
                      setForm({ ...form, notes: e.target.value })
                    }
                  />
                </div>

                {submitError && (
                  <p className="mt-4 rounded-xl border border-rose-300/60 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                    {submitError}
                  </p>
                )}

                <div className="mt-10 flex items-center justify-between">
                  <button
                    onClick={() => setStep(2)}
                    className="btn-secondary !py-2.5 !px-5 text-xs"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Back
                  </button>
                  <button onClick={submit} className="btn-primary" disabled={submitting}>
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                    Reserve consultation
                  </button>
                </div>
              </div>
            )}

            {step === 4 && success && (
              <div className="text-center py-6">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-gold-200 to-gold-500 text-graphite shadow-glow">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <h3 className="mt-6 font-display text-3xl text-graphite">
                  Your consultation is reserved
                </h3>
                <p className="mt-3 text-graphite/70">
                  Thank you, {success.full_name.split(" ")[0]}. We&apos;ll be
                  in touch within one business day to confirm the details.
                </p>

                <div className="mt-8 mx-auto max-w-md rounded-2xl border border-graphite/10 bg-white/70 p-6 text-left">
                  <SummaryRow label="Service" value={success.service.name} />
                  <SummaryRow
                    label="Date"
                    value={formatDateLong(success.date)}
                  />
                  <SummaryRow
                    label="Time"
                    value={`${success.slot.label} · ${formatDuration(
                      success.service.duration_minutes
                    )}`}
                  />
                  <SummaryRow label="Client" value={success.full_name} />
                  <SummaryRow label="Email" value={success.email} />
                  <SummaryRow label="Phone" value={success.phone} />
                </div>

                <button onClick={reset} className="btn-secondary mt-8">
                  Book another consultation
                </button>
              </div>
            )}
          </div>

          <SummaryCard
            service={service}
            date={date}
            slot={slot}
            settings={settings}
            step={step}
          />
        </div>
      </div>
    </section>
  );
}

const Field: React.FC<{
  label: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}> = ({ label, icon, children }) => (
  <div>
    <label className="label-elegant flex items-center gap-1.5">
      {icon}
      {label}
    </label>
    <div className="mt-2">{children}</div>
  </div>
);

const SummaryRow: React.FC<{ label: string; value: string }> = ({
  label,
  value,
}) => (
  <div className="flex items-baseline justify-between gap-4 border-b border-graphite/10 py-2.5 last:border-b-0">
    <span className="text-[11px] tracking-[0.22em] uppercase text-graphite/55">
      {label}
    </span>
    <span className="text-sm text-graphite text-right">{value}</span>
  </div>
);

interface SummaryCardProps {
  service: Service | null;
  date: Date | null;
  slot: TimeSlot | null;
  settings: BusinessSettings | null;
  step: number;
}

const SummaryCard: React.FC<SummaryCardProps> = ({
  service,
  date,
  slot,
  settings,
  step,
}) => (
  <aside className="rounded-3xl border border-graphite/10 bg-graphite p-8 text-ivory shadow-glow lg:sticky lg:top-28 h-fit">
    <p className="text-[11px] tracking-[0.3em] uppercase text-gold-300">
      Your reservation
    </p>
    <h4 className="mt-3 font-display text-2xl">Summary</h4>
    <p className="mt-1 text-sm text-ivory/60">
      Review your selections before confirming.
    </p>

    <div className="mt-7 space-y-5 text-sm">
      <Row label="Service" value={service?.name ?? null} />
      <Row label="Duration" value={service ? formatDuration(service.duration_minutes) : null} />
      <Row label="Investment" value={service ? formatPrice(service.price) : null} />
      <Row label="Date" value={date ? formatDateLong(date) : null} />
      <Row label="Time" value={slot ? slot.label : null} />
    </div>

    <div className="mt-8 border-t border-ivory/10 pt-6 text-xs text-ivory/55 leading-relaxed">
      <p>
        After you reserve, we&apos;ll send a confirmation email to plan our
        discovery call. Bookings respect a notice window of{" "}
        {settings?.booking_notice_hours ?? 24} hours.
      </p>
      <p className="mt-4">
        Step {step} of 4 ·{" "}
        <span className="text-ivory/85">{stepLabels[step - 1]}</span>
      </p>
    </div>
  </aside>
);

const Row: React.FC<{ label: string; value: string | null }> = ({
  label,
  value,
}) => (
  <div className="flex items-baseline justify-between gap-4 border-b border-ivory/10 pb-3 last:border-b-0">
    <span className="text-[10px] tracking-[0.28em] uppercase text-ivory/45">
      {label}
    </span>
    <span className="text-right">
      {value || <span className="italic text-ivory/30">Not selected</span>}
    </span>
  </div>
);
