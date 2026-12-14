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
      "GenClinic provides comprehensive dental care—including painless root canal treatment, dental implants, crowns, braces, and smile designing—alongside clinical skin and hair aesthetic treatments such as HydraFacial, laser pigmentation care, and PRP hair restoration.",
  },
  {
    id: "location",
    question: "Where is the clinic located?",
    answer:
      "We are located at Plot 42, Road No. 12, Banjara Hills, Hyderabad, Telangana 500034.",
  },
  {
    id: "hours",
    question: "What are the clinic's working hours?",
    answer:
      "We are open Monday to Saturday from 9:00 AM to 6:00 PM. The clinic is closed on Sundays.",
  },
  {
    id: "booking",
    question: "How do I book an appointment and receive confirmation?",
    answer:
      "Submit your preferred date, time slot, and treatment on our Book Appointment page. You will receive an email acknowledgement right away, and our clinic team will confirm your exact slot via email or phone.",
  },
  {
    id: "root-canal-pain",
    question: "Are root canal and dental implant procedures painful?",
    answer:
      "We use modern local anesthesia, rotary endodontics, and gentle techniques to keep root canal and implant procedures comfortable and virtually pain-free.",
  },
  {
    id: "contact-clinic",
    question: "How can I reach the clinic directly for urgent questions?",
    answer:
      "You can call us directly at +91 9701942835 during clinic hours or email us anytime at divyanallamolu896@gmail.com.",
  },
];
