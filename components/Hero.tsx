import Link from "next/link";
import Image from "next/image";
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { CLINIC } from "@/lib/clinic";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-teal-50/80 via-sky-50/40 to-white pb-14 pt-10 sm:pb-20 sm:pt-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Copy & CTAs */}
          <div className="lg:col-span-7">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-teal-200 bg-white px-4 py-1.5 text-xs font-semibold text-teal-800 shadow-xs sm:text-sm">
              <Sparkles className="h-4 w-4 text-teal-600" aria-hidden="true" />
              <span>
                {CLINIC.name} • {CLINIC.alternateName}
              </span>
            </div>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Gentle Dental &amp;{" "}
              <span className="text-teal-700">Aesthetic Care.</span>
            </h1>

            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-600 sm:text-xl">
              Specialized painless dentistry, dental implants, smile designing,
              and clinical skin &amp; hair treatments—delivered with transparent
              pricing and prompt email appointment confirmations.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                href="/book"
                className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-teal-700 px-6 py-3.5 text-base font-semibold text-white shadow-md shadow-teal-900/10 transition-all hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
              >
                <CalendarCheck className="h-5 w-5" aria-hidden="true" />
                <span>Book Appointment</span>
              </Link>

              <a
                href={CLINIC.phoneHref}
                className="inline-flex items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-base font-semibold text-slate-800 shadow-xs transition-all hover:border-teal-300 hover:bg-teal-50/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
              >
                <Phone className="h-5 w-5 text-teal-700" aria-hidden="true" />
                <span>Call {CLINIC.phone}</span>
              </a>

              <Link
                href="/services"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-5 py-3.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100"
              >
                <span>Explore Treatments</span>
              </Link>
            </div>

            {/* Clinic Contact Line */}
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-600">
              <a
                href={CLINIC.emailHref}
                className="inline-flex items-center gap-2 font-medium text-slate-700 hover:text-teal-800"
              >
                <Mail className="h-4 w-4 text-teal-700" aria-hidden="true" />
                <span>{CLINIC.email}</span>
              </a>
              <span className="inline-flex items-center gap-2 font-medium text-slate-700">
                <Clock className="h-4 w-4 text-teal-700" aria-hidden="true" />
                <span>{CLINIC.hours.summary}</span>
              </span>
            </div>
          </div>

          {/* Right Column: Visual Card */}
          <div className="lg:col-span-5">
            <div className="relative rounded-3xl border border-teal-100 bg-white p-4 shadow-xl shadow-teal-900/5 sm:p-6">
              <Image
                src="/images/clinic-hero.svg"
                alt="GenClinic Dental and Aesthetic Clinic care environment"
                className="h-auto w-full rounded-2xl object-cover"
                width={640}
                height={480}
                priority
              />

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-teal-50 p-3.5">
                  <div className="flex items-center gap-1.5 text-teal-800">
                    <Mail className="h-4 w-4 text-teal-700" aria-hidden="true" />
                    <span className="text-base font-bold">Fast Confirm</span>
                  </div>
                  <p className="mt-0.5 text-xs font-medium text-slate-600">
                    Instant Email Acknowledgement
                  </p>
                </div>

                <div className="rounded-2xl bg-sky-50 p-3.5">
                  <div className="flex items-center gap-1.5 text-sky-900">
                    <ShieldCheck className="h-4 w-4 text-sky-700" aria-hidden="true" />
                    <span className="text-base font-bold">Painless Care</span>
                  </div>
                  <p className="mt-0.5 text-xs font-medium text-slate-600">
                    Modern Sterile Equipment
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Trust Badges Grid */}
        <div
          aria-label="Clinic highlights"
          className="mt-12 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
        >
          {CLINIC.trustBadges.map((badge) => (
            <div
              key={badge}
              className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-xs"
            >
              <CheckCircle2
                className="h-5 w-5 shrink-0 text-teal-700"
                aria-hidden="true"
              />
              <span className="text-sm font-semibold text-slate-800">
                {badge}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
