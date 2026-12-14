export interface PatientExperienceItem {
  id: string;
  title: string;
  description: string;
  highlight: string;
}

export const PATIENT_EXPERIENCES: PatientExperienceItem[] = [
  {
    id: "comfort-first",
    title: "Calm, Comfort-Focused Visits",
    description:
      "Every appointment begins with listening to your concerns so you feel unhurried, informed, and at ease throughout your visit.",
    highlight: "Patient Comfort",
  },
  {
    id: "clear-guidance",
    title: "Clear Treatment Explanations",
    description:
      "We walk you through your examination findings, treatment options, and expected timeline before any procedure begins.",
    highlight: "Transparent Care",
  },
  {
    id: "email-updates",
    title: "Prompt Email Communication",
    description:
      "Appointment requests receive an immediate email acknowledgement, followed by confirmation once our clinic team verifies your slot.",
    highlight: "Reliable Scheduling",
  },
];
