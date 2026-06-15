import { addMinutes, isAfter, isBefore } from "date-fns";
import type {
  Appointment,
  BlockedDate,
  BusinessHour,
  BusinessSettings,
  Service,
  TimeSlot,
} from "../types";
import { combineDateTime, formatTimeLabel, toDbDate } from "./format";

interface BuildSlotsArgs {
  date: Date;
  service: Service;
  businessHours: BusinessHour[];
  blockedDates: BlockedDate[];
  appointments: Pick<
    Appointment,
    "appointment_date" | "start_time" | "end_time" | "status"
  >[];
  settings: Pick<
    BusinessSettings,
    "slot_interval_minutes" | "booking_notice_hours"
  > | null;
  now?: Date;
}

export const buildAvailableSlots = ({
  date,
  service,
  businessHours,
  blockedDates,
  appointments,
  settings,
  now = new Date(),
}: BuildSlotsArgs): TimeSlot[] => {
  if (!service || !date) return [];

  const dateStr = toDbDate(date);

  // blocked date check
  if (blockedDates.some((b) => b.blocked_date?.slice(0, 10) === dateStr)) {
    return [];
  }

  const weekday = date.getDay();
  const day = businessHours.find((h) => h.weekday === weekday);
  if (!day || !day.is_open) return [];

  const intervalMin = Math.max(5, settings?.slot_interval_minutes ?? 30);
  const noticeHours = Math.max(0, settings?.booking_notice_hours ?? 0);

  const noticeCutoff = addMinutes(now, noticeHours * 60);

  const openAt = combineDateTime(date, day.start_time);
  const closeAt = combineDateTime(date, day.end_time);
  if (!openAt || !closeAt) return [];

  const sameDayAppointments = appointments.filter(
    (a) =>
      a.status !== "cancelled" &&
      a.appointment_date?.slice(0, 10) === dateStr
  );

  const slots: TimeSlot[] = [];
  let cursor = new Date(openAt);

  while (true) {
    const slotEnd = addMinutes(cursor, service.duration_minutes);
    if (isAfter(slotEnd, closeAt)) break;

    const overlaps = sameDayAppointments.some((a) => {
      const exStart = combineDateTime(a.appointment_date, a.start_time);
      const exEnd = combineDateTime(a.appointment_date, a.end_time);
      if (!exStart || !exEnd) return false;
      return isBefore(cursor, exEnd) && isAfter(slotEnd, exStart);
    });

    const beforeNotice = isBefore(cursor, noticeCutoff);

    if (!overlaps && !beforeNotice) {
      slots.push({
        start: new Date(cursor),
        end: new Date(slotEnd),
        label: formatTimeLabel(cursor),
      });
    }
    cursor = addMinutes(cursor, intervalMin);
  }

  return slots;
};
