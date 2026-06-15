import { ArrowUpRight, Clock } from "lucide-react";
import type { Service } from "../../types";
import { formatDuration, formatPrice } from "../../lib/format";
import { imageForService } from "../../data/images";

interface Props {
  services: Service[];
  loading: boolean;
  onBook: (service: Service) => void;
}

export default function ServicesSection({ services, loading, onBook }: Props) {
  return (
    <section
      id="services"
      className="relative scroll-mt-28 bg-ivory py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="eyebrow">Our services</p>
            <h2 className="section-title mt-3">
              Bespoke planning for refined celebrations
            </h2>
            <p className="mt-4 text-graphite/70 leading-relaxed">
              Choose the level of support that matches your event. Each
              engagement begins with a discovery call to understand your
              vision, guest experience, and the moments you want to remember.
            </p>
          </div>
          <a
            href="#booking"
            className="hidden md:inline-flex items-center gap-2 text-sm text-graphite hover:text-gold-700 transition"
          >
            See full process
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>

        <div className="mt-14 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {loading &&
            Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="card-elegant overflow-hidden"
              >
                <div className="aspect-[5/3] w-full bg-pearl shimmer" />
                <div className="space-y-3 p-7">
                  <div className="h-4 w-1/3 rounded bg-pearl" />
                  <div className="h-6 w-2/3 rounded bg-pearl" />
                  <div className="h-3 w-full rounded bg-pearl" />
                  <div className="h-3 w-5/6 rounded bg-pearl" />
                </div>
              </div>
            ))}

          {!loading && services.length === 0 && (
            <div className="col-span-full rounded-3xl border border-dashed border-graphite/15 bg-white/40 p-16 text-center">
              <p className="font-display text-2xl text-graphite">
                Service menu launching soon
              </p>
              <p className="mt-2 text-sm text-graphite/60">
                Add services from the studio dashboard and they will appear
                here for clients to book.
              </p>
            </div>
          )}

          {!loading &&
            services.map((service, i) => (
              <article
                key={service.id}
                className="group card-elegant flex flex-col overflow-hidden hover:-translate-y-1 hover:shadow-glow"
              >
                <div className="relative aspect-[5/3] w-full overflow-hidden">
                  <img
                    src={imageForService(service.name, i)}
                    alt={service.name}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-graphite/35 via-transparent" />
                  <div className="absolute left-4 top-4 inline-flex items-center gap-1 rounded-full bg-white/85 px-3 py-1 text-[11px] tracking-[0.25em] uppercase text-graphite/75 backdrop-blur">
                    <Clock className="h-3 w-3 text-gold-600" />
                    {formatDuration(service.duration_minutes)}
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-7">
                  <h3 className="font-display text-2xl text-graphite">
                    {service.name}
                  </h3>
                  {service.description && (
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-graphite/70">
                      {service.description}
                    </p>
                  )}

                  <div className="mt-6 flex flex-1 items-end justify-between border-t border-graphite/10 pt-5">
                    <div>
                      <p className="text-[10px] tracking-[0.32em] uppercase text-graphite/45">
                        Investment
                      </p>
                      <p className="font-display text-3xl text-graphite">
                        {formatPrice(service.price)}
                      </p>
                    </div>
                    <button
                      onClick={() => onBook(service)}
                      className="group/btn inline-flex items-center gap-2 rounded-full border border-graphite/20 px-4 py-2 text-xs tracking-[0.2em] uppercase text-graphite transition hover:border-graphite hover:bg-graphite hover:text-ivory"
                    >
                      Reserve
                      <ArrowUpRight className="h-3.5 w-3.5 transition group-hover/btn:rotate-45" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
        </div>
      </div>
    </section>
  );
}
