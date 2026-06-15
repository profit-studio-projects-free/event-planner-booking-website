import { Compass, NotebookPen, Sparkles, Heart } from "lucide-react";

const steps = [
  {
    icon: Compass,
    title: "Discovery",
    body: "A relaxed call to understand your vision, guest experience, and the moments you want remembered.",
  },
  {
    icon: NotebookPen,
    title: "Design",
    body: "Mood boards, palettes, timeline drafts, and a curated vendor shortlist that fit your story.",
  },
  {
    icon: Sparkles,
    title: "Coordination",
    body: "We orchestrate every vendor, contract, and detail so nothing slips between the seams.",
  },
  {
    icon: Heart,
    title: "Day of",
    body: "On-site direction and gentle calm so you can step into the moment fully present.",
  },
];

export default function Process() {
  return (
    <section
      id="process"
      className="scroll-mt-28 bg-graphite py-24 text-ivory lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-[11px] font-medium tracking-[0.32em] uppercase text-gold-300">
              How we work
            </p>
            <h2 className="font-display text-4xl text-ivory mt-3 md:text-5xl">
              A calm, considered process — from idea to closing toast
            </h2>
          </div>
          <p className="max-w-md text-ivory/65 leading-relaxed">
            Every engagement follows the same intentional rhythm. You always
            know what comes next, who is responsible, and where decisions sit.
          </p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <div
              key={s.title}
              className="group relative rounded-3xl border border-ivory/10 bg-ivory/[0.04] p-7 backdrop-blur transition hover:bg-ivory/[0.08]"
            >
              <span className="absolute right-6 top-6 font-display text-5xl text-ivory/10 group-hover:text-gold-300/30 transition">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-gold-300 to-gold-600 text-graphite shadow-glow">
                <s.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-6 font-display text-2xl text-ivory">
                {s.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-ivory/70">
                {s.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
