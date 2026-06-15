import { ArrowRight, Sparkles, Star } from "lucide-react";
import { heroImages } from "../../data/images";
import { brandValue } from "../../data/brand";
import type { BusinessSettings } from "../../types";

interface Props {
  settings: BusinessSettings | null;
}

export default function Hero({ settings }: Props) {
  const studio = brandValue(settings, "business_name");
  return (
    <section
      id="top"
      className="relative overflow-hidden bg-gradient-to-b from-ivory via-pearl to-ivory pt-36 pb-24 lg:pt-44 lg:pb-32"
    >
      <div className="absolute inset-0 bg-radial-fade pointer-events-none" />
      <div className="absolute inset-0 grain opacity-50 pointer-events-none" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 lg:grid-cols-12 lg:px-10">
        <div className="lg:col-span-6 animate-fade-up">
          <div className="inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-white/60 px-4 py-1.5 text-xs tracking-[0.28em] uppercase text-gold-700 backdrop-blur">
            <Sparkles className="h-3.5 w-3.5" />
            Boutique event planning studio
          </div>

          <h1 className="mt-8 font-display text-[44px] leading-[1.05] text-graphite md:text-6xl lg:text-7xl">
            Beautifully planned
            <span className="block italic text-gold-700">
              moments that matter.
            </span>
          </h1>

          <p className="mt-7 max-w-xl text-base leading-relaxed text-graphite/70 md:text-lg">
            {studio} is a boutique planning studio designing thoughtful
            celebrations and corporate gatherings. From the first mood board to
            the final farewell, every detail is crafted with intention.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <a href="#booking" className="btn-primary">
              Book your consultation
              <ArrowRight className="h-4 w-4" />
            </a>
            <a href="#services" className="btn-secondary">
              Explore services
            </a>
          </div>

          <div className="mt-12 flex items-center gap-8 text-sm">
            <div>
              <div className="flex items-center gap-1 text-gold-500">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <p className="mt-2 text-graphite/60">
                <span className="font-medium text-graphite">5.0 rating</span> ·
                trusted by 120+ hosts
              </p>
            </div>
            <div className="hidden h-12 w-px bg-graphite/15 sm:block" />
            <div className="hidden sm:block">
              <p className="text-2xl font-display text-graphite">12+ yrs</p>
              <p className="mt-1 text-graphite/60">
                Designing weddings, galas & launches
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 relative">
          <div className="relative">
            <div className="absolute -left-6 -top-6 hidden h-24 w-24 rounded-full bg-gradient-to-br from-gold-300 to-gold-500 blur-2xl opacity-60 lg:block" />
            <div className="absolute -right-8 bottom-8 hidden h-32 w-32 rounded-full bg-blush blur-3xl opacity-70 lg:block" />

            <div className="relative aspect-[4/5] overflow-hidden rounded-[36px] border border-white/40 shadow-glow">
              <img
                src={heroImages.primary}
                alt="Elegant event tablescape with candles and florals"
                className="h-full w-full object-cover"
                loading="eager"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-graphite/40 via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 rounded-2xl border border-white/30 bg-white/15 px-5 py-4 backdrop-blur-md">
                <p className="text-[11px] uppercase tracking-[0.3em] text-white/85">
                  Featured · Riviera Wedding
                </p>
                <p className="mt-1 font-display text-white text-lg leading-snug">
                  An intimate seaside celebration for 90 guests, designed in
                  champagne &amp; ivory.
                </p>
              </div>
            </div>

            <div className="absolute -bottom-10 -left-6 hidden w-44 overflow-hidden rounded-2xl border border-white/40 shadow-card md:block animate-float">
              <img
                src={heroImages.detail}
                alt="Floral arrangement detail"
                className="aspect-square w-full object-cover"
              />
            </div>

            <div className="absolute -right-4 top-10 hidden w-40 rotate-3 overflow-hidden rounded-2xl border border-white/40 shadow-card md:block">
              <img
                src={heroImages.secondary}
                alt="Planner styling event details"
                className="aspect-[3/4] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>

      <Marquee />
    </section>
  );
}

const Marquee = () => (
  <div className="relative mt-20 border-y border-graphite/10 bg-white/40 py-5">
    <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-around gap-x-12 gap-y-3 px-6 text-[11px] uppercase tracking-[0.35em] text-graphite/55">
      <span>The Knot · Top Planner</span>
      <span className="hidden md:inline">·</span>
      <span>Brides Vendor Circle</span>
      <span className="hidden md:inline">·</span>
      <span>Vogue Weddings, 2024</span>
      <span className="hidden md:inline">·</span>
      <span>Harper&apos;s Bazaar Notes</span>
      <span className="hidden md:inline">·</span>
      <span>Martha Stewart Picks</span>
    </div>
  </div>
);
