import { Link } from "react-router-dom";
import { Mail, MapPin, Phone, AtSign } from "lucide-react";
import { brandValue } from "../../data/brand";
import type { BusinessSettings } from "../../types";

interface Props {
  settings: BusinessSettings | null;
}

export default function Footer({ settings }: Props) {
  const brand = brandValue(settings, "business_name");
  const email = brandValue(settings, "business_email");
  const phone = brandValue(settings, "business_phone");
  const address = brandValue(settings, "business_address");
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-graphite text-ivory">
      <div className="absolute inset-0 bg-gradient-to-br from-graphite via-graphite to-[#15171b]" />
      <div className="relative mx-auto max-w-7xl px-6 py-20 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <a href="#top" className="flex items-center gap-3">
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
              <span className="font-display text-2xl">{brand}</span>
            </a>
            <p className="mt-6 max-w-md text-sm leading-relaxed text-ivory/65">
              A boutique event planning studio designing meaningful
              celebrations and considered corporate gatherings. Available for a
              small number of engagements each season.
            </p>
            <a
              href="#booking"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-gold-500 px-6 py-3 text-xs font-medium tracking-[0.2em] uppercase text-graphite transition hover:bg-gold-400"
            >
              Book a consultation
            </a>
          </div>

          <div className="lg:col-span-3">
            <p className="text-[11px] tracking-[0.3em] uppercase text-gold-300">
              Studio
            </p>
            <ul className="mt-5 space-y-3 text-sm text-ivory/70">
              <li><a href="#services" className="hover:text-ivory">Services</a></li>
              <li><a href="#about" className="hover:text-ivory">About</a></li>
              <li><a href="#process" className="hover:text-ivory">Process</a></li>
              <li><a href="#testimonials" className="hover:text-ivory">Stories</a></li>
              <li>
                <Link to="/admin" className="hover:text-ivory">
                  Studio Login
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-4">
            <p className="text-[11px] tracking-[0.3em] uppercase text-gold-300">
              Contact
            </p>
            <ul className="mt-5 space-y-3 text-sm text-ivory/70">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 text-gold-300" />
                <span>{address}</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-gold-300" />
                <a href={`mailto:${email}`} className="hover:text-ivory">
                  {email}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-gold-300" />
                <a href={`tel:${phone}`} className="hover:text-ivory">
                  {phone}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <AtSign className="h-4 w-4 text-gold-300" />
                <span>maison.verlaine</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col items-start justify-between gap-3 border-t border-ivory/10 pt-6 text-xs text-ivory/45 md:flex-row md:items-center">
          <p>© {year} {brand}. All celebrations crafted with care.</p>
          <p className="tracking-[0.25em] uppercase">Designed in California</p>
        </div>
      </div>
    </footer>
  );
}
