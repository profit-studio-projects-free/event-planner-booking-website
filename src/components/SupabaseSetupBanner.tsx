import { useState } from "react";
import { Check, Copy, Database, Sparkles, X } from "lucide-react";
import { isSupabaseConfigured } from "../lib/supabase";

const ENV_TEMPLATE = `VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-or-publishable-key`;

export default function SupabaseSetupBanner() {
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [copied, setCopied] = useState(false);

  if (isSupabaseConfigured) return null;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(ENV_TEMPLATE);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* no-op */
    }
  };

  return (
    <>
      {!dismissed && (
        <div className="fixed bottom-4 left-4 right-4 z-[60] mx-auto max-w-3xl sm:bottom-6">
          <div className="flex flex-col gap-3 rounded-2xl border border-gold-500/40 bg-graphite/95 px-5 py-4 text-ivory shadow-glow backdrop-blur-md sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-gold-300 to-gold-600 text-graphite shadow-soft">
                <Sparkles className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] tracking-[0.28em] uppercase text-gold-300">
                  Demo mode
                </p>
                <p className="mt-1 text-sm leading-snug text-ivory/85">
                  Supabase isn&apos;t connected yet — you&apos;re viewing
                  sample services and styling. Add your Supabase URL and anon
                  key to load real data automatically.
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center justify-end gap-2 sm:flex-row">
              <button
                onClick={() => setOpen(true)}
                className="inline-flex items-center gap-2 rounded-full bg-gold-500 px-4 py-2 text-xs font-medium tracking-[0.18em] uppercase text-graphite transition hover:bg-gold-400"
              >
                <Database className="h-3.5 w-3.5" />
                How to connect
              </button>
              <button
                onClick={() => setDismissed(true)}
                aria-label="Dismiss"
                className="rounded-full border border-ivory/15 p-2 text-ivory/70 transition hover:bg-ivory/10 hover:text-ivory"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-graphite/55 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <div className="relative z-10 w-full max-w-xl overflow-hidden rounded-3xl border border-graphite/10 bg-ivory shadow-2xl animate-fade-up">
            <div className="flex items-center justify-between border-b border-graphite/10 px-7 py-5">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-gold-300 to-gold-600 text-graphite shadow-soft">
                  <Database className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[10px] tracking-[0.3em] uppercase text-gold-700">
                    Setup
                  </p>
                  <h3 className="font-display text-xl text-graphite">
                    Connect Supabase
                  </h3>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="rounded-full border border-graphite/15 p-2 hover:bg-pearl"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-5 px-7 py-6 text-sm text-graphite/75">
              <p>
                The site is running in demo mode with sample event-planning
                content. To unlock the real backend (services, bookings,
                appointments, admin dashboard, business hours and settings),
                connect your Supabase project.
              </p>

              <ol className="list-decimal space-y-2.5 pl-5 text-graphite">
                <li>
                  Open your project in Supabase and grab the{" "}
                  <strong>Project URL</strong> and{" "}
                  <strong>anon / publishable key</strong> from{" "}
                  <em>Project Settings → API</em>.
                </li>
                <li>
                  Create a <code className="rounded bg-pearl px-1.5 py-0.5 text-xs">.env</code>{" "}
                  file at the project root with these two variables:
                </li>
              </ol>

              <div className="relative">
                <pre className="overflow-x-auto rounded-2xl bg-graphite px-5 py-4 text-xs leading-relaxed text-ivory">
{ENV_TEMPLATE}
                </pre>
                <button
                  onClick={copy}
                  className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-ivory/10 px-3 py-1.5 text-[11px] tracking-[0.18em] uppercase text-ivory/85 hover:bg-ivory/20"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" /> Copy
                    </>
                  )}
                </button>
              </div>

              <ol
                start={3}
                className="list-decimal space-y-2.5 pl-5 text-graphite"
              >
                <li>
                  Stop the dev server and run{" "}
                  <code className="rounded bg-pearl px-1.5 py-0.5 text-xs">
                    npm run dev
                  </code>{" "}
                  again so Vite picks up the new env values.
                </li>
                <li>
                  In Supabase, make sure the schema includes the{" "}
                  <code className="rounded bg-pearl px-1.5 py-0.5 text-xs">services</code>,{" "}
                  <code className="rounded bg-pearl px-1.5 py-0.5 text-xs">appointments</code>,{" "}
                  <code className="rounded bg-pearl px-1.5 py-0.5 text-xs">business_hours</code>,{" "}
                  <code className="rounded bg-pearl px-1.5 py-0.5 text-xs">blocked_dates</code>,{" "}
                  <code className="rounded bg-pearl px-1.5 py-0.5 text-xs">business_settings</code>{" "}
                  and{" "}
                  <code className="rounded bg-pearl px-1.5 py-0.5 text-xs">admin_users</code>{" "}
                  tables, and that your admin user&apos;s{" "}
                  <code className="rounded bg-pearl px-1.5 py-0.5 text-xs">auth.user.id</code>{" "}
                  exists in{" "}
                  <code className="rounded bg-pearl px-1.5 py-0.5 text-xs">admin_users.user_id</code>.
                </li>
              </ol>

              <p className="rounded-2xl border border-gold-500/30 bg-gold-50 px-4 py-3 text-xs leading-relaxed text-graphite">
                Once the values are in place, the app will automatically use
                your real Supabase data — no other changes required.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-graphite/10 bg-pearl/40 px-7 py-4">
              <button onClick={() => setOpen(false)} className="btn-secondary">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
