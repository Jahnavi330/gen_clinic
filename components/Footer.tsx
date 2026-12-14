import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { CLINIC } from "@/lib/clinic";

const QUICK_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Services" },
  { href: "/pricing", label: "Pricing" },
  { href: "/testimonials", label: "Patient Stories" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact Us" },
  { href: "/book", label: "Book Appointment" },
];

const FEATURED_SERVICES = [
  "Painless Root Canal (RCT)",
  "Dental Implants",
  "Crowns, Bridges & Restorations",
  "Braces & Smile Designing",
  "HydraFacial & Skin Rejuvenation",
  "Laser Skin & Pigmentation",
  "Permanent Tattoo Removal",
  "PRP Hair Restoration",
];

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Clinic Info */}
          <div>
            <Link
              href="/"
              className="inline-block text-lg font-bold text-white hover:text-teal-300"
            >
              {CLINIC.name}
            </Link>
            <p className="mt-1 text-sm font-medium text-teal-300">
              {CLINIC.alternateName}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              Dedicated to gentle, modern dentistry and personalized skin &amp;
              hair aesthetic treatments in a calm, hygienic clinical setting.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
              Quick Links
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {QUICK_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-slate-400 transition-colors hover:text-teal-300"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Treatments */}
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
              Our Treatments
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {FEATURED_SERVICES.map((service) => (
                <li key={service}>
                  <Link
                    href="/services"
                    className="text-slate-400 transition-colors hover:text-teal-300"
                  >
                    {service}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Clinic Contact Information */}
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
              Clinic Contact
            </h2>
            <ul className="mt-4 space-y-3.5 text-sm">
              <li className="flex items-start gap-3">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-teal-400"
                  aria-hidden="true"
                />
                <span className="text-slate-300">{CLINIC.address.full}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone
                  className="h-4 w-4 shrink-0 text-teal-400"
                  aria-hidden="true"
                />
                <a
                  href={CLINIC.phoneHref}
                  className="font-medium text-slate-200 transition-colors hover:text-teal-300"
                >
                  {CLINIC.phone}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail
                  className="h-4 w-4 shrink-0 text-teal-400"
                  aria-hidden="true"
                />
                <a
                  href={CLINIC.emailHref}
                  className="break-all text-slate-300 transition-colors hover:text-teal-300"
                >
                  {CLINIC.email}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Clock
                  className="mt-0.5 h-4 w-4 shrink-0 text-teal-400"
                  aria-hidden="true"
                />
                <span className="text-slate-300">{CLINIC.hours.summary}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-8 text-xs text-slate-400 sm:flex-row">
          <p>
            © {currentYear} {CLINIC.name}. All rights reserved.
          </p>
          <p>{CLINIC.address.full}</p>
        </div>
      </div>
    </footer>
  );
}
