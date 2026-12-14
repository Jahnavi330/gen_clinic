export const CLINIC = {
  name: "GenClinic Dental & Aesthetic Clinic",
  shortName: "GenClinic",
  alternateName: "Dental & Aesthetic Care",
  tagline: "Advanced Dental & Aesthetic Care",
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
  trustBadges: [
    "Personalized Dental & Aesthetic Care",
    "Comfort-Focused Clinical Approach",
    "Strict Hygiene & Sterilization Standards",
    "Clear Consultation & Treatment Guidance",
    "Prompt Email Appointment Acknowledgements",
    "Supportive Post-Visit Follow-Up",
  ],
  communitySupport: {
    title: "Accessible Care & Support",
    summary:
      "We strive to make preventive dental and aesthetic consultations welcoming, clear, and accessible for patients of all ages.",
    groups: [
      "Senior citizens",
      "Students and young adults",
      "Patients needing gentle or anxiety-aware care",
      "First-time dental and aesthetic visitors",
    ],
  },
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
} as const;
