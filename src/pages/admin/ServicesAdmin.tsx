import { useEffect, useState } from "react";
import { Loader2, Pencil, Plus, X } from "lucide-react";
import { supabase } from "../../lib/supabase";
import type { Service } from "../../types";
import { formatDuration, formatPrice } from "../../lib/format";

type DraftService = {
  id?: string;
  name: string;
  description: string;
  duration_minutes: number;
  price: number;
  is_active: boolean;
};

const blank: DraftService = {
  name: "",
  description: "",
  duration_minutes: 60,
  price: 0,
  is_active: true,
};

export default function ServicesAdmin() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [editor, setEditor] = useState<DraftService | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("services")
      .select("*")
      .order("created_at", { ascending: false });
    setServices((data as Service[]) ?? []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const openNew = () => {
    setError(null);
    setEditor({ ...blank });
  };
  const openEdit = (s: Service) =>
    setEditor({
      id: s.id,
      name: s.name,
      description: s.description ?? "",
      duration_minutes: s.duration_minutes,
      price: s.price,
      is_active: s.is_active,
    });

  const save = async () => {
    if (!editor) return;
    if (!editor.name.trim()) {
      setError("Please enter a service name.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const payload = {
        name: editor.name.trim(),
        description: editor.description.trim() || null,
        duration_minutes: Number(editor.duration_minutes),
        price: Number(editor.price),
        is_active: editor.is_active,
      };
      if (editor.id) {
        const { error } = await supabase
          .from("services")
          .update(payload)
          .eq("id", editor.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("services").insert(payload);
        if (error) throw error;
      }
      await load();
      setEditor(null);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (s: Service) => {
    const { error } = await supabase
      .from("services")
      .update({ is_active: !s.is_active })
      .eq("id", s.id);
    if (!error) {
      setServices((arr) =>
        arr.map((x) => (x.id === s.id ? { ...x, is_active: !s.is_active } : x))
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-graphite/60">
          Manage the services clients can book from the studio website.
        </p>
        <button onClick={openNew} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add service
        </button>
      </div>

      {loading ? (
        <div className="flex h-72 items-center justify-center text-graphite/55">
          <Loader2 className="h-6 w-6 animate-spin text-gold-600" />
        </div>
      ) : services.length === 0 ? (
        <div className="card-elegant p-16 text-center">
          <p className="font-display text-2xl text-graphite">No services yet</p>
          <p className="mt-2 text-sm text-graphite/55">
            Add your first service to start receiving consultation bookings.
          </p>
          <button onClick={openNew} className="btn-primary mt-6">
            <Plus className="h-4 w-4" />
            Create service
          </button>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {services.map((s) => (
            <article
              key={s.id}
              className={`card-elegant p-6 ${
                !s.is_active ? "opacity-75" : ""
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-xl text-graphite">
                      {s.name}
                    </h3>
                    {!s.is_active && (
                      <span className="inline-flex rounded-full bg-graphite/10 px-2 py-0.5 text-[10px] tracking-[0.2em] uppercase text-graphite/60">
                        Inactive
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-sm text-graphite/65">
                    {s.description || (
                      <em className="text-graphite/35">No description yet</em>
                    )}
                  </p>
                </div>
                <button
                  onClick={() => openEdit(s)}
                  className="rounded-full border border-graphite/15 p-2 hover:bg-pearl"
                  aria-label="Edit"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="mt-5 grid grid-cols-3 gap-2 border-t border-graphite/10 pt-4 text-sm">
                <div>
                  <p className="text-[10px] tracking-[0.22em] uppercase text-graphite/45">
                    Duration
                  </p>
                  <p className="mt-1 text-graphite">
                    {formatDuration(s.duration_minutes)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] tracking-[0.22em] uppercase text-graphite/45">
                    Price
                  </p>
                  <p className="mt-1 text-graphite">{formatPrice(s.price)}</p>
                </div>
                <div className="text-right">
                  <button
                    onClick={() => toggleActive(s)}
                    className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs tracking-[0.18em] uppercase transition ${
                      s.is_active
                        ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                        : "bg-graphite text-ivory hover:bg-black"
                    }`}
                  >
                    {s.is_active ? "Active" : "Activate"}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {editor && (
        <Modal onClose={() => setEditor(null)}>
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-display text-2xl text-graphite">
                {editor.id ? "Edit service" : "Add service"}
              </h3>
              <p className="text-sm text-graphite/55">
                Visible immediately on the public booking page when active.
              </p>
            </div>
            <button
              onClick={() => setEditor(null)}
              className="rounded-full border border-graphite/15 p-1.5"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-6 space-y-5">
            <div>
              <label className="label-elegant">Service name</label>
              <input
                className="input-elegant mt-2"
                placeholder="Full-Service Event Planning"
                value={editor.name}
                onChange={(e) =>
                  setEditor({ ...editor, name: e.target.value })
                }
              />
            </div>
            <div>
              <label className="label-elegant">Description</label>
              <textarea
                className="input-elegant mt-2 min-h-[110px] resize-none"
                placeholder="A short, calm description of what this service includes…"
                value={editor.description}
                onChange={(e) =>
                  setEditor({ ...editor, description: e.target.value })
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label-elegant">Duration (minutes)</label>
                <input
                  type="number"
                  min={5}
                  step={5}
                  className="input-elegant mt-2"
                  value={editor.duration_minutes}
                  onChange={(e) =>
                    setEditor({
                      ...editor,
                      duration_minutes: Number(e.target.value),
                    })
                  }
                />
              </div>
              <div>
                <label className="label-elegant">Price</label>
                <input
                  type="number"
                  min={0}
                  step={10}
                  className="input-elegant mt-2"
                  value={editor.price}
                  onChange={(e) =>
                    setEditor({ ...editor, price: Number(e.target.value) })
                  }
                />
              </div>
            </div>
            <label className="flex items-center gap-3 text-sm text-graphite">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-graphite/30 text-graphite focus:ring-gold-300"
                checked={editor.is_active}
                onChange={(e) =>
                  setEditor({ ...editor, is_active: e.target.checked })
                }
              />
              Active &amp; bookable on the public site
            </label>

            {error && (
              <p className="rounded-xl border border-rose-300/60 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button onClick={() => setEditor(null)} className="btn-secondary">
                Cancel
              </button>
              <button
                onClick={save}
                disabled={saving}
                className="btn-primary"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Save service"
                )}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

const Modal = ({
  children,
  onClose,
}: {
  children: React.ReactNode;
  onClose: () => void;
}) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
    <div
      className="absolute inset-0 bg-graphite/40 backdrop-blur-sm"
      onClick={onClose}
    />
    <div className="relative z-10 w-full max-w-lg rounded-3xl border border-graphite/10 bg-ivory p-8 shadow-2xl animate-fade-up">
      {children}
    </div>
  </div>
);
