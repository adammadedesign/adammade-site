import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Say Hello — adammade",
  description: "Get in touch with adammade about your next project.",
};

export default function ContactPage() {
  return (
    <div className="px-6 md:px-12 pt-32 pb-24">
      <h1 className="font-display text-5xl md:text-7xl mb-12">Say Hello</h1>
      <ContactForm />
    </div>
  );
}
