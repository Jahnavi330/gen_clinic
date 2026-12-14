export interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQS: FAQItem[] = [
  {
    id: "clinic-overview",
    question: "What services does GenClinic Dental & Aesthetic Clinic offer?",
    answer:
      "GenClinic offers dental care—including root canal treatment, dental implants, crowns, braces, and smile designing—alongside skin and hair aesthetic treatments such as HydraFacial, laser pigmentation care, and PRP hair therapy.",
  },
  {
    id: "booking",
    question: "How do I book an appointment and when is it confirmed?",
    answer:
      "Submit your preferred date, time slot, and treatment on our Book Appointment page. You will receive an email acknowledgement right away, and your request remains pending until our clinic team confirms your slot via email or phone.",
  },
  {
    id: "hours",
    question: "What are the clinic's working hours?",
    answer:
      "Appointments are available Monday to Saturday from 9:00 AM to 6:00 PM. The clinic is closed on Sundays.",
  },
  {
    id: "comfort",
    question: "How does the clinic support anxious or first-time patients?",
    answer:
      "We prioritize gentle techniques, clear step-by-step communication, and unhurried consultations so you know what to expect before any treatment begins.",
  },
  {
    id: "pricing",
    question: "How are treatment costs shared?",
    answer:
      "We discuss your examination findings and provide a clear treatment plan and fee guidance before proceeding with any dental or aesthetic procedure.",
  },
  {
    id: "contact-clinic",
    question: "How can I reach the clinic directly?",
    answer:
      "You can call us directly at +91 9701942835 during clinic hours or email us anytime at divyanallamolu896@gmail.com for directions or enquiries.",
  },
];
