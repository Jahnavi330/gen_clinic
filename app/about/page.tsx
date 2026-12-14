import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  Award,
  CheckCircle2,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Smile,
  Stethoscope,
  Wallet,
} from "lucide-react";
import { SectionHeading } from "@/components/SectionHeading";
import { CTASection } from "@/components/CTASection";
import { CLINIC } from "@/lib/clinic";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about GenClinic Dental & Aesthetic Clinic — our experienced doctors, sterilization standards, and patient-first dental and aesthetic care.",
  openGraph: {
    title: `About | ${CLINIC.name}`,
    description:
      "Meet our dental and aesthetic specialists and learn about our patient-first clinical standards.",
  },
};

const VALUES = [
  {
    title: "Gentle, Painless Dentistry",
    description:
      "Modern rotary endodontics, digital imaging, and gentle local anesthesia designed for anxious and first-time patients.",
    icon: Smile,
  },
  {
    title: "Strict Sterilization & Safety",
    description:
      "Class-B autoclave sterilization, sealed instrument pouches, and single-use consumables for every patient.",
    icon: ShieldCheck,
  },
  {
    title: "Integrated Dental & Aesthetics",
    description:
      "Comprehensive oral healthcare alongside clinically supervised skin rejuvenation, laser care, and hair restoration.",
    icon: Sparkles,
  },
  {
    title: "Transparent Pricing",
    description:
      "Honest treatment options and clear fee estimates shared upfront before starting any procedure.",
    icon: Wallet,
  },
  {
    title: "Attentive Follow-Up Care",
    description:
      "Automated email booking confirmations and dedicated post-treatment guidance from our clinic team.",
    icon: HeartHandshake,
  },
];

export default function AboutPage() {
  return (
    <>
      {/* Page Hero */}
      <section className="bg-gradient-to-b from-teal-50/80 to-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="inline-flex items-center rounded-full bg-teal-100 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-teal-900">
                {CLINIC.alternateName}
              </p>
              <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
                About {CLINIC.name}
              </h1>
              <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">
                At {CLINIC.name}, we combine evidence-based dentistry with
                modern clinical aesthetics in a calm, hygienic setting. Every
                consultation focuses on clear diagnosis, patient comfort, and
                lasting results.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/book"
                  className="inline-flex items-center justify-center rounded-xl bg-teal-700 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-teal-800"
                >
                  Book Appointment
                </Link>
                <Link
                  href="/services"
                  className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                >
                  Explore Treatments
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-teal-100 bg-white p-4 shadow-lg">
                <Image
                  src="/images/clinic-care.svg"
                  alt="GenClinic Dental and Aesthetic Clinic consultation room"
                  className="h-auto w-full rounded-2xl"
                  width={600}
                  height={400}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Doctors */}
      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Our Specialists"
            title="Meet Our Clinical Team"
            description="Dedicated dental and aesthetic specialists committed to gentle, ethical, and personalized care."
          />

          <div className="mt-12 grid gap-8 lg:grid-cols-2">
            <article className="rounded-3xl border border-teal-200/80 bg-gradient-to-b from-teal-50/50 to-white p-8 shadow-sm">
              <div className="flex items-start gap-4">
                <div
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-teal-700 text-white shadow-sm"
                  aria-hidden="true"
                >
                  <Stethoscope className="h-7 w-7" />
                </div>
                <div>
                  <span className="inline-block rounded-full bg-teal-100 px-3 py-0.5 text-xs font-semibold text-teal-900">
                    Lead Dental Specialist
                  </span>
                  <h2 className="mt-2 text-2xl font-bold text-slate-900">
                    {CLINIC.doctors[0].name}
                  </h2>
                  <p className="text-sm font-semibold text-teal-800">
                    {CLINIC.doctors[0].role}
                  </p>
                </div>
              </div>

              <dl className="mt-6 space-y-2.5 rounded-2xl border border-slate-200/80 bg-white p-5 text-sm">
                <div className="flex flex-col sm:flex-row sm:justify-between">
                  <dt className="font-semibold text-slate-700">Qualification</dt>
                  <dd className="text-slate-900">
                    {CLINIC.doctors[0].qualification}
                  </dd>
                </div>
                <div className="flex flex-col border-t border-slate-100 pt-2.5 sm:flex-row sm:justify-between">
                  <dt className="font-semibold text-slate-700">Registration</dt>
                  <dd className="font-medium text-teal-800">
                    {CLINIC.doctors[0].registration}
                  </dd>
                </div>
              </dl>

              <p className="mt-5 text-sm leading-relaxed text-slate-600 sm:text-base">
                {CLINIC.doctors[0].bio}
              </p>
            </article>

            <article className="rounded-3xl border border-sky-200/80 bg-gradient-to-b from-sky-50/50 to-white p-8 shadow-sm">
              <div className="flex items-start gap-4">
                <div
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-sky-700 text-white shadow-sm"
                  aria-hidden="true"
                >
                  <Award className="h-7 w-7" />
                </div>
                <div>
                  <span className="inline-block rounded-full bg-sky-100 px-3 py-0.5 text-xs font-semibold text-sky-900">
                    Implant &amp; Aesthetic Specialist
                  </span>
                  <h2 className="mt-2 text-2xl font-bold text-slate-900">
                    {CLINIC.doctors[1].name}
                  </h2>
                  <p className="text-sm font-semibold text-sky-800">
                    {CLINIC.doctors[1].role}
                  </p>
                </div>
              </div>

              <dl className="mt-6 space-y-2.5 rounded-2xl border border-slate-200/80 bg-white p-5 text-sm">
                <div className="flex flex-col sm:flex-row sm:justify-between">
                  <dt className="font-semibold text-slate-700">Qualification</dt>
                  <dd className="text-slate-900">
                    {CLINIC.doctors[1].qualification}
                  </dd>
                </div>
                <div className="flex flex-col border-t border-slate-100 pt-2.5 sm:flex-row sm:justify-between">
                  <dt className="font-semibold text-slate-700">Certification</dt>
                  <dd className="font-medium text-sky-800">
                    {CLINIC.doctors[1].registration}
                  </dd>
                </div>
              </dl>

              <p className="mt-5 text-sm leading-relaxed text-slate-600 sm:text-base">
                {CLINIC.doctors[1].bio}
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Clinic Values */}
      <section className="bg-slate-50/80 py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Our Commitment"
            title="How We Care for Every Patient"
            description="Designed around clinical safety, comfort, and clear communication."
          />

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {VALUES.map((val) => {
              const Icon = val.icon;
              return (
                <div
                  key={val.title}
                  className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs"
                >
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700"
                    aria-hidden="true"
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-slate-900">
                    {val.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {val.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Community Care */}
      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-teal-200 bg-teal-50/60 p-8 sm:p-12">
            <div className="flex items-center gap-2 text-teal-800">
              <HeartHandshake className="h-6 w-6" aria-hidden="true" />
              <span className="text-sm font-bold uppercase tracking-wider">
                Community Care
              </span>
            </div>
            <h2 className="mt-3 text-3xl font-bold text-slate-900">
              {CLINIC.communitySupport.title}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-700">
              {CLINIC.communitySupport.summary}
            </p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {CLINIC.communitySupport.groups.map((group) => (
                <li
                  key={group}
                  className="flex items-center gap-2.5 rounded-xl bg-white px-4 py-3 text-sm font-medium text-slate-800 shadow-2xs"
                >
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
      </section>

      <CTASection />
    </>
  );
}
