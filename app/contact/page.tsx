import type { Metadata } from "next";
import Link from "next/link";
import { CalendarCheck, Clock, Mail, MapPin, Phone } from "lucide-react";
import { SectionHeading } from "@/components/SectionHeading";
import { ContactForm } from "@/components/ContactForm";
import { CLINIC } from "@/lib/clinic";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact GenClinic Dental & Aesthetic Clinic by phone (+91 9701942835), email (divyanallamolu896@gmail.com), or online enquiry form.",
  openGraph: {
    title: `Contact Us | ${CLINIC.name}`,
    description:
      "Get in touch with GenClinic Dental & Aesthetic Clinic for appointments, treatment questions, or directions.",
  },
};

export default function ContactPage() {
  return (
    <section className="bg-gradient-to-b from-teal-50/70 to-white py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Get In Touch"
          title={`Contact ${CLINIC.shortName}`}
          description="Have a question about a dental or aesthetic treatment? Call us, email us, or send a message below."
        />

        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {/* Left: Clinic Contact Details */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-bold text-slate-900">
                Clinic Information
              </h2>
              <p className="mt-1 text-sm font-medium text-teal-700">
                {CLINIC.alternateName}
              </p>

              <dl className="mt-6 space-y-5 text-sm text-slate-700">
                <div className="flex items-start gap-3.5">
                  <MapPin
                    className="mt-0.5 h-5 w-5 shrink-0 text-teal-700"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="font-semibold text-slate-900">Address</dt>
                    <dd className="mt-0.5 leading-relaxed">
                      {CLINIC.address.full}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Phone
                    className="mt-0.5 h-5 w-5 shrink-0 text-teal-700"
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
                    className="mt-0.5 h-5 w-5 shrink-0 text-teal-700"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="font-semibold text-slate-900">Email</dt>
                    <dd className="mt-0.5 break-all">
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
                    className="mt-0.5 h-5 w-5 shrink-0 text-teal-700"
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
            </div>

            <div className="rounded-3xl border border-teal-200 bg-gradient-to-br from-teal-50 to-sky-50 p-6 shadow-sm sm:p-8">
              <h3 className="text-lg font-bold text-slate-900">
                Ready to Schedule a Visit?
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                Book your preferred date and time slot directly online and
                receive an automated email acknowledgement.
              </p>

              <Link
                href="/book"
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-teal-800"
              >
                <CalendarCheck className="h-4 w-4" aria-hidden="true" />
                <span>Book Appointment Online</span>
              </Link>
            </div>
          </div>

          {/* Right: Contact Form */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
              <h2 className="text-2xl font-bold text-slate-900">
                Send Us a Message
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Fill out the form below and our clinic desk will reply to your
                email or phone number.
              </p>

              <div className="mt-8">
                <ContactForm />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
