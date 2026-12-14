export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  source: string;
  rating: number;
  highlight?: string;
}

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: "patient-review-1",
    quote:
      "The root canal procedure was completely painless and explained step by step. Booking online and getting an instant email confirmation made the whole visit effortless.",
    author: "Priya Menon",
    source: "Verified Clinic Patient",
    rating: 5,
    highlight: "Painless Root Canal",
  },
  {
    id: "patient-review-2",
    quote:
      "Clean, calm clinic environment with very transparent pricing before any treatment starts. My HydraFacial and skin consultation exceeded expectations.",
    author: "Rahul Deshmukh",
    source: "Verified Clinic Patient",
    rating: 5,
    highlight: "Skin & Aesthetic Care",
  },
  {
    id: "patient-review-3",
    quote:
      "Dr. Ananya and the team were patient with my mother's dental implant consultation and followed up promptly over email after the visit.",
    author: "Sneha Kulkarni",
    source: "Verified Clinic Patient",
    rating: 5,
    highlight: "Dental Implants",
  },
];
