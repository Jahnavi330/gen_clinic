import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { PublicOnly } from "@/components/PublicOnly";
import { CLINIC } from "@/lib/clinic";
import { ALL_SERVICES } from "@/lib/services";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(CLINIC.siteUrl),
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    shortcut: "/favicon.ico",
  },
  title: {
    default: `${CLINIC.name} | ${CLINIC.alternateName}`,
    template: `%s | ${CLINIC.name}`,
  },
  description:
    "GenClinic Dental & Aesthetic Clinic — Modern dental care, painless root canals, dental implants, smile designing, and clinical skin & hair aesthetics in Hyderabad.",
  keywords: [
    "GenClinic Dental & Aesthetic Clinic",
    "Dental Clinic Hyderabad",
    "Painless Root Canal",
    "Dental Implants",
    "Skin & Aesthetic Clinic",
    "Book Dental Appointment",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: CLINIC.siteUrl,
    siteName: CLINIC.name,
    title: `${CLINIC.name} | ${CLINIC.alternateName}`,
    description:
      "Comprehensive dental care and clinical skin & hair aesthetics. Book your appointment online with instant email confirmation.",
  },
  twitter: {
    card: "summary_large_image",
    title: `${CLINIC.name} | ${CLINIC.alternateName}`,
    description:
      "Comprehensive dental care and clinical skin & hair aesthetics. Book your appointment online.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "MedicalClinic",
    name: CLINIC.name,
    alternateName: CLINIC.alternateName,
    description:
      "Comprehensive dental care and clinical skin & hair aesthetic treatments.",
    url: CLINIC.siteUrl,
    telephone: CLINIC.phone,
    email: CLINIC.email,
    openingHours: CLINIC.hours.schemaSpec,
    address: {
      "@type": "PostalAddress",
      streetAddress: CLINIC.address.street,
      addressLocality: CLINIC.address.locality,
      addressRegion: CLINIC.address.state,
      postalCode: CLINIC.address.postalCode,
      addressCountry: CLINIC.address.country,
    },
    availableService: ALL_SERVICES.map((service) => ({
      "@type": "MedicalProcedure",
      name: service.name,
      description: service.shortDescription,
    })),
  };

  return (
    <html lang="en" className={`${plusJakarta.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-white text-slate-900">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <PublicOnly>
          <Navbar />
        </PublicOnly>
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <PublicOnly>
          <Footer />
        </PublicOnly>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </body>
    </html>
  );
}
