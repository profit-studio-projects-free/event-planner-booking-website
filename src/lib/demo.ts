// Read-only demo data shown when Supabase env vars are missing.
// Once VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are added, the
// real Supabase client is used instead and this data is never read.

import type {
  BlockedDate,
  BusinessHour,
  BusinessSettings,
  Service,
} from "../types";

export const DEMO_SETTINGS: BusinessSettings = {
  id: "demo-settings",
  business_name: "Maison Verlaine",
  business_email: "hello@maisonverlaine.studio",
  business_phone: "+1 (415) 555 0144",
  business_address: "221 Hayes Street, Suite 3 · San Francisco, CA",
  slot_interval_minutes: 30,
  booking_notice_hours: 24,
  created_at: new Date().toISOString(),
};

export const DEMO_SERVICES: Service[] = [
  {
    id: "demo-svc-1",
    name: "Discovery Consultation",
    description:
      "A relaxed planning call to understand your vision, guest experience and the moments you want to remember.",
    duration_minutes: 60,
    price: 250,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "demo-svc-2",
    name: "Event Design Session",
    description:
      "Mood boards, palettes, florals and styling direction crafted around your story and venue.",
    duration_minutes: 90,
    price: 750,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "demo-svc-3",
    name: "Full-Service Event Planning",
    description:
      "End-to-end planning, vendor coordination and on-site direction for weddings, galas and milestone celebrations.",
    duration_minutes: 120,
    price: 4800,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "demo-svc-4",
    name: "Vendor Coordination",
    description:
      "Curated vendor shortlist, contract review and bookings management — for hosts handling the rest themselves.",
    duration_minutes: 75,
    price: 1200,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "demo-svc-5",
    name: "Day-of Coordination",
    description:
      "We step in four weeks out to finalize the timeline, brief vendors and run the day so you can be fully present.",
    duration_minutes: 60,
    price: 1800,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "demo-svc-6",
    name: "Corporate Event Planning",
    description:
      "Considered planning for brand launches, summits and private dinners — designed to feel calm and intentional.",
    duration_minutes: 90,
    price: 3200,
    is_active: true,
    created_at: new Date().toISOString(),
  },
];

export const DEMO_HOURS: BusinessHour[] = [
  { id: "h0", weekday: 0, is_open: false, start_time: "10:00:00", end_time: "16:00:00" },
  { id: "h1", weekday: 1, is_open: true, start_time: "09:00:00", end_time: "17:00:00" },
  { id: "h2", weekday: 2, is_open: true, start_time: "09:00:00", end_time: "17:00:00" },
  { id: "h3", weekday: 3, is_open: true, start_time: "09:00:00", end_time: "17:00:00" },
  { id: "h4", weekday: 4, is_open: true, start_time: "09:00:00", end_time: "17:00:00" },
  { id: "h5", weekday: 5, is_open: true, start_time: "09:00:00", end_time: "17:00:00" },
  { id: "h6", weekday: 6, is_open: true, start_time: "10:00:00", end_time: "15:00:00" },
];

export const DEMO_BLOCKED_DATES: BlockedDate[] = [];
