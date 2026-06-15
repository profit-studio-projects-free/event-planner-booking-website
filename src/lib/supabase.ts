import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  DEMO_BLOCKED_DATES,
  DEMO_HOURS,
  DEMO_SERVICES,
  DEMO_SETTINGS,
} from "./demo";

const rawUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const rawKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

const looksPlaceholder = (v: string | undefined) =>
  !v ||
  v.trim().length === 0 ||
  v.startsWith("PASTE_") ||
  v.includes("_HERE") ||
  v.includes("YOUR_SUPABASE");

const isHttpUrl = (v: string | undefined) => {
  if (!v) return false;
  try {
    const u = new URL(v);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
};

export const isSupabaseConfigured =
  !looksPlaceholder(rawUrl) &&
  !looksPlaceholder(rawKey) &&
  isHttpUrl(rawUrl);

// ─────────────────────────────────────────────────────────────────────────────
// Demo client (used when env vars are missing or still placeholders).
// Mimics the chainable Supabase query builder for the methods we use,
// so existing app code keeps working without any changes.
// ─────────────────────────────────────────────────────────────────────────────
const DEMO_TABLES: Record<string, unknown[]> = {
  services: DEMO_SERVICES,
  business_hours: DEMO_HOURS,
  blocked_dates: DEMO_BLOCKED_DATES,
  appointments: [],
  business_settings: [DEMO_SETTINGS],
  admin_users: [],
};

const okList = (data: unknown[]) => ({ data, error: null, count: data.length });
const okOne = (data: unknown[]) => ({ data: data[0] ?? null, error: null });
const okNull = { data: null, error: null };

const makeMutationChain = () => {
  const chain: Record<string, unknown> = {};
  chain.select = () => chain;
  chain.eq = () => chain;
  chain.single = () => Promise.resolve(okNull);
  chain.maybeSingle = () => Promise.resolve(okNull);
  chain.then = (
    resolve: (v: typeof okNull) => unknown,
    reject?: (e: unknown) => unknown
  ) => Promise.resolve(okNull).then(resolve, reject);
  return chain;
};

const makeQueryBuilder = (table: string) => {
  const data = DEMO_TABLES[table] ?? [];

  const builder: Record<string, unknown> = {};
  builder.select = () => builder;
  builder.eq = () => builder;
  builder.neq = () => builder;
  builder.gte = () => builder;
  builder.lte = () => builder;
  builder.gt = () => builder;
  builder.lt = () => builder;
  builder.order = () => builder;
  builder.limit = () => builder;
  builder.range = () => builder;
  builder.in = () => builder;
  builder.is = () => builder;
  builder.ilike = () => builder;
  builder.maybeSingle = () => Promise.resolve(okOne(data));
  builder.single = () => Promise.resolve(okOne(data));
  // Thenable so `await supabase.from(...).select(...)` works.
  builder.then = (
    resolve: (v: ReturnType<typeof okList>) => unknown,
    reject?: (e: unknown) => unknown
  ) => Promise.resolve(okList(data)).then(resolve, reject);

  // Mutations: never persist in demo mode, but resolve successfully so the
  // public booking flow can still show its success screen.
  builder.insert = () => makeMutationChain();
  builder.update = () => makeMutationChain();
  builder.upsert = () => makeMutationChain();
  builder.delete = () => makeMutationChain();
  return builder;
};

const DEMO_AUTH_ERROR = {
  name: "DemoModeError",
  message:
    "Supabase is not connected yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file and reload to enable real authentication.",
  status: 400,
};

const createDemoClient = (): SupabaseClient => {
  const client = {
    from: (table: string) => makeQueryBuilder(table),
    auth: {
      getSession: async () => ({ data: { session: null }, error: null }),
      getUser: async () => ({ data: { user: null }, error: null }),
      signInWithPassword: async () => ({
        data: { session: null, user: null },
        error: DEMO_AUTH_ERROR,
      }),
      signUp: async () => ({
        data: { session: null, user: null },
        error: DEMO_AUTH_ERROR,
      }),
      signOut: async () => ({ error: null }),
      onAuthStateChange: () => ({
        data: { subscription: { unsubscribe: () => {} } },
      }),
    },
    channel: () => ({
      on: () => ({ subscribe: () => ({ unsubscribe: () => {} }) }),
      subscribe: () => ({ unsubscribe: () => {} }),
      unsubscribe: () => {},
    }),
    removeChannel: () => {},
  };
  return client as unknown as SupabaseClient;
};

// ─────────────────────────────────────────────────────────────────────────────
// Real Supabase client — exact same configuration as before. Only created
// when env values are present and look valid.
// ─────────────────────────────────────────────────────────────────────────────
export const supabase: SupabaseClient = isSupabaseConfigured
  ? createClient(rawUrl!, rawKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : createDemoClient();

if (!isSupabaseConfigured) {
  // eslint-disable-next-line no-console
  console.info(
    "[Supabase] Demo mode is active because VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY is missing. Add them to .env to enable the real backend."
  );
}
