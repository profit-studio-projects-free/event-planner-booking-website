import { useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Lock, Mail } from "lucide-react";
import { supabase } from "../../lib/supabase";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) throw error;
    } catch (e: unknown) {
      const msg =
        e instanceof Error
          ? e.message
          : "We couldn't sign you in. Check your credentials.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pearl via-ivory to-pearl flex">
      <div className="relative hidden lg:flex lg:w-1/2 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1600&q=80"
          alt="Elegant event setup"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-graphite/85 via-graphite/55 to-graphite/85" />
        <div className="relative z-10 flex flex-col justify-between p-12 text-ivory">
          <Link to="/" className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-gold-300 to-gold-600 text-graphite">
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 20V6l8 11 8-11v14" />
              </svg>
            </span>
            <span className="font-display text-xl">Maison Verlaine</span>
          </Link>
          <div>
            <p className="text-[11px] tracking-[0.3em] uppercase text-gold-300">
              Studio access
            </p>
            <h1 className="mt-3 font-display text-4xl leading-tight">
              Manage your studio,
              <br />
              quietly &amp; with care.
            </h1>
            <p className="mt-5 max-w-md text-ivory/70">
              Oversee bookings, service offerings, availability and studio
              settings — all from one calm, refined dashboard.
            </p>
          </div>
          <p className="text-xs text-ivory/45">
            © {new Date().getFullYear()} Maison Verlaine Studio
          </p>
        </div>
      </div>

      <div className="flex w-full lg:w-1/2 items-center justify-center px-6 py-16">
        <div className="w-full max-w-md">
          <Link
            to="/"
            className="text-xs tracking-[0.3em] uppercase text-graphite/60 hover:text-graphite"
          >
            ← Back to site
          </Link>
          <h2 className="mt-6 font-display text-3xl text-graphite">
            Welcome back
          </h2>
          <p className="mt-2 text-sm text-graphite/65">
            Sign in to the studio dashboard.
          </p>

          <form onSubmit={submit} className="mt-8 space-y-5">
            <div>
              <label className="label-elegant flex items-center gap-1.5">
                <Mail className="h-4 w-4" />
                Email
              </label>
              <input
                type="email"
                required
                className="input-elegant mt-2"
                placeholder="you@studio.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="label-elegant flex items-center gap-1.5">
                <Lock className="h-4 w-4" />
                Password
              </label>
              <input
                type="password"
                required
                className="input-elegant mt-2"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {error && (
              <p className="rounded-xl border border-rose-300/60 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Sign in"
              )}
            </button>
          </form>

          <p className="mt-8 text-xs text-graphite/50">
            Trouble signing in? Confirm that your Supabase Auth user has a
            matching row in <code>admin_users</code>.
          </p>
        </div>
      </div>
    </div>
  );
}
