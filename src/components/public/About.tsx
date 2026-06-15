import { aboutImages, storyImages } from "../../data/images";
import { Quote } from "lucide-react";

const stats = [
  { value: "120+", label: "Celebrations designed" },
  { value: "18", label: "Vendor partners" },
  { value: "12 yrs", label: "Of planning craft" },
];

export default function About() {
  return (
    <section
      id="about"
      className="relative scroll-mt-28 overflow-hidden bg-pearl/60 py-24 lg:py-32"
    >
      <div className="absolute inset-0 grain opacity-50 pointer-events-none" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-6 lg:grid-cols-12 lg:px-10">
        <div className="lg:col-span-6 order-2 lg:order-1">
          <div className="relative">
            <div className="aspect-[4/5] overflow-hidden rounded-[36px] border border-white/40 shadow-card">
              <img
                src={aboutImages.founder}
                alt="Studio founder reviewing event details and mood board"
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>
            <div className="absolute -right-6 -bottom-8 hidden w-56 overflow-hidden rounded-3xl border border-white/40 shadow-glow md:block">
              <img
                src={aboutImages.studio}
                alt="Inside the planning studio"
                className="aspect-square w-full object-cover"
              />
            </div>
            <div className="absolute -left-6 -top-6 hidden md:flex flex-col rounded-2xl border border-graphite/10 bg-white/95 p-5 shadow-soft">
              <span className="text-[10px] tracking-[0.32em] uppercase text-graphite/55">
                Featured in
              </span>
              <span className="mt-2 font-display text-xl text-graphite">
                Vogue · Bazaar · The Knot
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 order-1 lg:order-2">
          <p className="eyebrow">The studio</p>
          <h2 className="section-title mt-3">
            A planning practice for thoughtful hosts
          </h2>
          <p className="mt-5 text-base leading-relaxed text-graphite/75">
            We work with a small number of clients each season — designing
            weddings, milestone celebrations, and considered corporate
            gatherings. Our approach is meticulous, calm, and rooted in clear
            communication. Every timeline, mood board, and vendor introduction
            is crafted to remove the noise so you can be fully present.
          </p>

          <div className="mt-10 grid grid-cols-3 gap-6">
            {stats.map((s) => (
              <div
                key={s.label}
                className="rounded-2xl border border-graphite/10 bg-white/70 p-5 backdrop-blur"
              >
                <p className="font-display text-2xl text-graphite">{s.value}</p>
                <p className="mt-1 text-[11px] tracking-[0.18em] uppercase text-graphite/60">
                  {s.label}
                </p>
              </div>
            ))}
          </div>

          <figure className="mt-10 rounded-2xl border border-gold-500/30 bg-white/70 p-6">
            <Quote className="h-5 w-5 text-gold-600" />
            <blockquote className="mt-3 font-display text-lg italic text-graphite leading-relaxed">
              “Every detail felt intentional. The studio carried the weight of
              planning so we could carry the joy of the day.”
            </blockquote>
            <figcaption className="mt-4 text-xs tracking-[0.25em] uppercase text-graphite/55">
              — Élise &amp; Marc, Sonoma Wedding
            </figcaption>
          </figure>
        </div>
      </div>

      <div className="relative mx-auto mt-20 grid max-w-7xl gap-4 px-6 sm:grid-cols-3 lg:px-10">
        {storyImages.map((src, i) => (
          <div
            key={i}
            className="group relative aspect-[4/3] overflow-hidden rounded-3xl border border-white/40 shadow-card"
          >
            <img
              src={src}
              alt="Event design moment"
              className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-graphite/35 to-transparent" />
          </div>
        ))}
      </div>
    </section>
  );
}
