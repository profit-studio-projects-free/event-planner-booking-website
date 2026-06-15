import { Star } from "lucide-react";

const testimonials = [
  {
    name: "Élise & Marc",
    occasion: "Sonoma Wedding · 140 guests",
    quote:
      "Every detail felt intentional. The studio carried the weight of planning so we could carry the joy of the day. We trusted them entirely.",
    image:
      "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Northstar Foundation",
    occasion: "Annual Gala · 320 guests",
    quote:
      "The timeline ran perfectly and the room felt like ours. The team brought taste, calm, and the kind of preparation we couldn't have produced alone.",
    image:
      "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Léa Aramis",
    occasion: "40th Birthday · Private Estate",
    quote:
      "From the first mood board to the last farewell, it was the kind of evening guests still write about months later. Quietly extraordinary.",
    image:
      "https://images.unsplash.com/photo-1529543544282-ea669407fca3?auto=format&fit=crop&w=900&q=80",
  },
];

export default function Testimonials() {
  return (
    <section
      id="testimonials"
      className="relative scroll-mt-28 bg-ivory py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="eyebrow">Client stories</p>
            <h2 className="section-title mt-3">
              Notes from hosts and partners we&apos;ve worked with
            </h2>
          </div>
        </div>

        <div className="mt-14 grid gap-7 lg:grid-cols-3">
          {testimonials.map((t) => (
            <figure
              key={t.name}
              className="card-elegant flex flex-col overflow-hidden hover:-translate-y-1 hover:shadow-glow transition"
            >
              <div className="relative aspect-[5/3] overflow-hidden">
                <img
                  src={t.image}
                  alt={t.occasion}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-graphite/40 to-transparent" />
              </div>
              <div className="flex flex-1 flex-col p-7">
                <div className="flex items-center gap-1 text-gold-500">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <blockquote className="mt-4 flex-1 font-display text-lg italic leading-snug text-graphite">
                  “{t.quote}”
                </blockquote>
                <figcaption className="mt-6 border-t border-graphite/10 pt-4">
                  <p className="text-sm font-medium text-graphite">{t.name}</p>
                  <p className="mt-1 text-[11px] tracking-[0.25em] uppercase text-graphite/55">
                    {t.occasion}
                  </p>
                </figcaption>
              </div>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
