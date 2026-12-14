import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Award,
  CalendarCheck,
  CheckCircle2,
  Clock,
  HeartHandshake,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import { Hero } from "@/components/Hero";
import { SectionHeading } from "@/components/SectionHeading";
import { ServiceCard } from "@/components/ServiceCard";
import { TestimonialCard } from "@/components/TestimonialCard";
import { FAQAccordion } from "@/components/FAQAccordion";
import { CTASection } from "@/components/CTASection";
import { CLINIC } from "@/lib/clinic";
import { AESTHETIC_SERVICES, DENTAL_SERVICES } from "@/lib/services";
import { PATIENT_EXPERIENCES } from "@/lib/testimonials";
import { FAQS } from "@/lib/faqs";

export const metadata: Metadata = {
  title: `${CLINIC.name} | ${CLINIC.alternateName}`,
  description:
    "GenClinic Dental & Aesthetic Clinic — Personalized dental and aesthetic care focused on your comfort, oral health, and confidence.",
  openGraph: {
    title: `${CLINIC.name} | ${CLINIC.tagline}`,
    description:
      "Personalized dental and aesthetic care focused on your comfort, oral health, and confidence.",
  },
};

const QUICK_HIGHLIGHTS = [
  {
    title: "Easy Online Booking",
    description:
      "Request your preferred date and time slot online in under a minute with an immediate email acknowledgement.",
    icon: ShieldCheck,
    accent: "bg-teal-50 text-teal-700",
  },
  {
    title: "Complete Dental Care",
    description:
      "Root canal treatments, dental implants, ceramic crowns, and personalized smile designing.",
    icon: Stethoscope,
    accent: "bg-sky-50 text-sky-700",
  },
  {
    title: "Skin & Hair Aesthetics",
    description:
      "HydraFacial skin rejuvenation, laser pigmentation care, tattoo removal, and PRP hair restoration.",
    icon: Sparkles,
    accent: "bg-teal-50 text-teal-700",
  },
  {
    title: "Dedicated Follow-Up",
    description:
      "Clear post-procedure guidance, email updates, and attentive care from our clinic team.",
    icon: HeartHandshake,
    accent: "bg-sky-50 text-sky-700",
  },
];

const WHY_CHOOSE_US = [
  {
    title: "Comfort-Focused Procedures",
    description:
      "Gentle techniques and clear communication help keep every dental and aesthetic visit calm and comfortable.",
  },
  {
    title: "Strict Hygiene & Safety",
    description:
      "Clean, sanitized treatment rooms and careful instrument sterilization protocols for every patient.",
  },
  {
    title: "Transparent Treatment Plans",
    description:
      "Honest explanations and clear fee guidance before any dental or aesthetic procedure begins.",
  },
  {
    title: "Prompt Email Updates",
    description:
      "Automated email acknowledgements on every request, followed by confirmation once our clinic team verifies your slot.",
  },
];

export default function HomePage() {
  const featuredDental = DENTAL_SERVICES.filter((s) => s.featured);
  const featuredAesthetic = AESTHETIC_SERVICES.filter((s) => s.featured);
  const previewExperiences = PATIENT_EXPERIENCES.slice(0, 3);
  const previewFaqs = FAQS.slice(0, 4);

  return (
    <>
      <Hero />

      {/* Quick Highlights */}
      <section
        aria-labelledby="highlights-heading"
        className="border-y border-slate-100 bg-white py-14 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Why Patients Choose Us"
            title="Modern Dentistry & Clinical Aesthetics Under One Roof"
            description="From routine dental check-ups and root canal care to skin and hair rejuvenation, every treatment is tailored to your comfort."
          />

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {QUICK_HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-6 transition-all hover:-translate-y-0.5 hover:border-teal-200 hover:bg-white hover:shadow-md"
                >
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.accent}`}
                    aria-hidden="true"
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Clinical Standards */}
      <section
        aria-labelledby="clinic-standards"
        className="bg-gradient-to-b from-slate-50 to-white py-14 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-3xl border border-teal-100 bg-white p-4 shadow-lg">
                <Image
                  src="/images/clinic-care.svg"
                  alt="GenClinic dental and aesthetic consultation care"
                  className="h-auto w-full rounded-2xl"
                  width={600}
                  height={400}
                />
                <div className="mt-4 rounded-2xl bg-teal-50 p-4">
                  <p className="text-sm font-bold text-teal-900">
                    {CLINIC.name}
                  </p>
                  <p className="text-xs font-medium text-teal-800">
                    {CLINIC.hours.summary}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <SectionHeading
                align="left"
                eyebrow="Our Approach"
                title="Compassionate, Patient-Focused Care"
                description="We combine attentive clinical care with clear communication so you always feel informed, comfortable, and supported."
              />

              <div className="mt-8 grid gap-5 sm:grid-cols-2">
                {WHY_CHOOSE_US.map((point) => (
                  <div
                    key={point.title}
                    className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs"
                  >
                    <div className="flex items-start gap-3">
                      <Award
                        className="mt-0.5 h-5 w-5 shrink-0 text-teal-700"
                        aria-hidden="true"
                      />
                      <div>
                        <h3 className="text-base font-bold text-slate-900">
                          {point.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                          {point.description}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-teal-800 hover:text-teal-950"
                >
                  <span>Learn more about our clinic</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dental Services */}
      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeading
              align="left"
              eyebrow="Dental Care"
              title="Dental Treatments"
              description="Comprehensive preventive, restorative, and cosmetic dentistry for adults and families."
            />
            <Link
              href="/services#dental-care"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-teal-800 transition-colors hover:border-teal-300 hover:bg-teal-50"
            >
              <span>View All Dental Services</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-2">
            {featuredDental.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        </div>
      </section>

      {/* Aesthetic Services */}
      <section className="bg-sky-50/50 py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeading
              align="left"
              eyebrow="Skin & Hair Aesthetics"
              title="Aesthetic Treatments"
              description="Thoughtful skin rejuvenation, laser care, and hair restoration."
            />
            <Link
              href="/services#aesthetic-care"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-sky-200 bg-white px-4 py-2.5 text-sm font-semibold text-teal-800 transition-colors hover:border-teal-300 hover:bg-teal-50"
            >
              <span>View All Aesthetic Services</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {featuredAesthetic.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        </div>
      </section>

      {/* Accessible Care */}
      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-teal-200 bg-gradient-to-r from-teal-50 via-white to-sky-50 p-8 shadow-sm sm:p-12">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <p className="inline-flex items-center gap-2 rounded-full bg-teal-100 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-teal-900">
                  <HeartHandshake className="h-4 w-4" aria-hidden="true" />
                  <span>{CLINIC.communitySupport.title}</span>
                </p>
                <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                  Accessible Care &amp; Transparent Pricing
                </h2>
                <p className="mt-4 text-base leading-relaxed text-slate-700">
                  {CLINIC.communitySupport.summary}
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href="/pricing"
                    className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-teal-800"
                  >
                    <span>View Consultation Pricing</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/book"
                    className="inline-flex items-center gap-2 rounded-xl border border-teal-700 bg-white px-5 py-3 text-sm font-semibold text-teal-800 transition-colors hover:bg-teal-50"
                  >
                    <span>Book Appointment</span>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-teal-100 bg-white p-6 shadow-xs">
                  <h3 className="text-base font-bold text-slate-900">
                    Who We Support:
                  </h3>
                  <ul className="mt-4 space-y-3 text-sm text-slate-700">
                    {CLINIC.communitySupport.groups.map((group) => (
                      <li key={group} className="flex items-center gap-2.5">
                        <CheckCircle2
                          className="h-4 w-4 shrink-0 text-teal-700"
                          aria-hidden="true"
                        />
                        <span>{group}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Patient Experience Preview */}
      <section className="bg-slate-50/70 py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-teal-50 px-3.5 py-1 text-xs font-semibold text-teal-900 ring-1 ring-teal-200">
                <span>Patient Experience</span>
              </div>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                What to Expect at Your Visit
              </h2>
            </div>

            <Link
              href="/testimonials"
              className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-teal-800 hover:text-teal-950"
            >
              <span>Patient Feedback &amp; Care Standards</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {previewExperiences.map((item) => (
              <TestimonialCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Preview */}
      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Patient Guide"
            title="Frequently Asked Questions"
            description="Helpful answers about appointments, treatments, and visiting our clinic."
          />

          <div className="mt-10">
            <FAQAccordion items={previewFaqs} />
          </div>

          <div className="mt-8 text-center">
            <Link
              href="/faq"
              className="inline-flex items-center gap-2 text-sm font-semibold text-teal-800 hover:text-teal-950"
            >
              <span>View all FAQs</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Appointment CTA */}
      <CTASection />

      {/* Contact Section */}
      <section className="border-t border-slate-100 bg-slate-50/70 py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <SectionHeading
                align="left"
                eyebrow="Get In Touch"
                title="Clinic Contact Details"
                description="Reach out by phone, email, or request your appointment online."
              />

              <dl className="mt-8 space-y-5 text-sm text-slate-700 sm:text-base">
                <div className="flex items-start gap-3.5">
                  <Phone
                    className="mt-1 h-5 w-5 shrink-0 text-teal-700"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="font-semibold text-slate-900">Phone</dt>
                    <dd className="mt-0.5">
                      <a
                        href={CLINIC.phoneHref}
                        className="font-semibold text-teal-800 hover:underline"
                      >
                        {CLINIC.phone}
                      </a>
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Mail
                    className="mt-1 h-5 w-5 shrink-0 text-teal-700"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="font-semibold text-slate-900">Email</dt>
                    <dd className="mt-0.5">
                      <a
                        href={CLINIC.emailHref}
                        className="font-semibold text-teal-800 hover:underline"
                      >
                        {CLINIC.email}
                      </a>
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Clock
                    className="mt-1 h-5 w-5 shrink-0 text-teal-700"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="font-semibold text-slate-900">
                      Working Hours
                    </dt>
                    <dd className="mt-0.5">{CLINIC.hours.summary}</dd>
                  </div>
                </div>
              </dl>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/book"
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-teal-800"
                >
                  <CalendarCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Book Appointment</span>
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
                >
                  <span>Send an Enquiry</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="flex h-full min-h-[280px] flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <div>
                  <span className="inline-flex items-center rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-900 ring-1 ring-teal-200">
                    Appointment Confirmation
                  </span>
                  <h3 className="mt-4 text-xl font-bold text-slate-900">
                    {CLINIC.name}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-teal-700">
                    {CLINIC.alternateName}
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-slate-600">
                    Submit your preferred date and time online to receive an
                    immediate email acknowledgement. All appointment requests
                    remain pending until confirmed by our clinic team.
                  </p>
                </div>

                <div className="mt-6 rounded-2xl border border-teal-100 bg-gradient-to-br from-teal-50 to-sky-50 p-5">
                  <p className="text-sm font-semibold text-slate-900">
                    Need help before booking?
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    Call{" "}
                    <a
                      href={CLINIC.phoneHref}
                      className="font-semibold text-teal-800 hover:underline"
                    >
                      {CLINIC.phone}
                    </a>{" "}
                    or email{" "}
                    <a
                      href={CLINIC.emailHref}
                      className="font-semibold text-teal-800 hover:underline"
                    >
                      {CLINIC.email}
                    </a>
                    .
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
