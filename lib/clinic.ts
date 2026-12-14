export const CLINIC = {
  name: "GenClinic Dental & Aesthetic Clinic",
  shortName: "GenClinic",
  alternateName: "Comprehensive Dental & Aesthetic Care",
  tagline: "Precision Dental & Aesthetic Care You Can Trust.",
  isDemoSite: false,
  establishedYear: 2026,
  yearsOfExperience: "10+",
  address: {
    street: "Plot 42, Road No. 12, Banjara Hills",
    locality: "Banjara Hills",
    city: "Hyderabad",
    state: "Telangana",
    postalCode: "500034",
    country: "IN",
    full: "Plot 42, Road No. 12, Banjara Hills, Hyderabad, Telangana 500034",
    faqAddress:
      "Plot 42, Road No. 12, Banjara Hills, Hyderabad, Telangana 500034.",
    googleMapsUrl:
      "https://maps.google.com/?q=Banjara+Hills+Road+No+12+Hyderabad+Telangana+500034",
  },
  phone: "+91 9701942835",
  phoneHref: "tel:+919701942835",
  email: "divyanallamolu896@gmail.com",
  emailHref: "mailto:divyanallamolu896@gmail.com",
  hours: {
    summary: "Monday–Saturday, 9:00 AM–6:00 PM; closed Sunday",
    short: "Mon–Sat: 9:00 AM – 6:00 PM",
    closed: "Sunday: Closed",
    schemaSpec: "Mo-Sa 09:00-18:00",
  },
  doctors: [
    {
      name: "Dr. Ananya Sharma, MDS",
      role: "Chief Dental Surgeon & Endodontist",
      qualification: "BDS, MDS (Conservative Dentistry & Endodontics)",
      registration: "Telangana State Dental Council Registered",
      bio: "Specializes in painless single-sitting root canal treatments, aesthetic restorations, and full-mouth rehabilitation with a gentle, patient-first approach.",
    },
    {
      name: "Dr. Karthik Reddy, MDS",
      role: "Implantologist & Aesthetic Specialist",
      qualification: "BDS, MDS (Prosthodontics & Implantology), Fellowship in Clinical Aesthetics",
      registration: "Certified Implant & Facial Aesthetic Practitioner",
      bio: "Focuses on dental implants, smile designing, laser skin rejuvenation, and personalized aesthetic care tailored to each patient's comfort and goals.",
    },
  ],
  trustBadges: [
    "Experienced Dental & Aesthetic Specialists",
    "Hospital-Grade Sterilization Protocols",
    "Painless Modern Dental Procedures",
    "Transparent Consultation & Treatment Plans",
    "Automated Email Booking Confirmations",
    "Dedicated Post-Treatment Follow-Up Care",
  ],
  communitySupport: {
    title: "Community Care & Concession Program",
    summary:
      "We believe quality dental and preventive care should remain accessible. Reduced-fee check-ups and priority support are available for eligible community members.",
    groups: [
      "Senior citizens (60+ years)",
      "Students with valid institutional ID",
      "Persons with disabilities",
      "Community health cardholders",
      "Preventive dental outreach camp referrals",
    ],
  },
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
} as const;
