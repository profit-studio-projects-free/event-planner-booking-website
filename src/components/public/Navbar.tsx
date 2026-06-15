import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { brandValue } from "../../data/brand";
import type { BusinessSettings } from "../../types";

interface Props {
  settings: BusinessSettings | null;
}

const links = [
  { href: "#services", label: "Services" },
  { href: "#about", label: "Studio" },
  { href: "#process", label: "Process" },
  { href: "#testimonials", label: "Stories" },
  { href: "#booking", label: "Book" },
];

export default function Navbar({ settings }: Props) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const brand = brandValue(settings, "business_name");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
        scrolled
          ? "bg-ivory/85 backdrop-blur-md border-b border-graphite/10 py-3"
          : "bg-transparent py-5"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 lg:px-10">
        <a href="#top" className="group flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-gold-300 to-gold-600 text-graphite shadow-soft">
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
          <span className="flex flex-col leading-none">
            <span className="font-display text-xl text-graphite group-hover:text-black transition">
              {brand}
            </span>
            <span className="text-[10px] tracking-[0.35em] uppercase text-graphite/55">
              Event Planning Studio
            </span>
          </span>
        </a>

        <nav className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-sm text-graphite/75 hover:text-graphite transition relative after:absolute after:-bottom-1 after:left-0 after:h-px after:w-0 after:bg-gold-500 after:transition-all hover:after:w-full"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <Link
            to="/admin"
            className="text-xs tracking-[0.25em] uppercase text-graphite/55 hover:text-graphite transition"
          >
            Studio Login
          </Link>
          <a href="#booking" className="btn-primary !py-2.5 !px-5 text-xs">
            Book a Consultation
          </a>
        </div>

        <button
          onClick={() => setOpen((v) => !v)}
          className="md:hidden rounded-full border border-graphite/15 p-2 text-graphite"
          aria-label="Toggle menu"
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {open && (
        <div className="md:hidden mx-4 mt-3 rounded-2xl border border-graphite/10 bg-ivory/95 p-5 shadow-soft backdrop-blur">
          <div className="flex flex-col gap-3">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="text-sm text-graphite/80 py-2 border-b border-graphite/5"
              >
                {l.label}
              </a>
            ))}
            <Link
              to="/admin"
              className="text-xs tracking-[0.25em] uppercase text-graphite/55"
              onClick={() => setOpen(false)}
            >
              Studio Login
            </Link>
            <a
              href="#booking"
              onClick={() => setOpen(false)}
              className="btn-primary mt-2 w-full"
            >
              Book a Consultation
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
