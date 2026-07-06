"use client";

import { useState, type FormEvent } from "react";

export default function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    const form = new FormData(e.currentTarget);

    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        email: form.get("email"),
        message: form.get("message"),
        company: form.get("company"),
      }),
    });

    setStatus(res.ok ? "sent" : "error");
  }

  if (status === "sent") {
    return <p className="text-xl">Thanks — I&apos;ll get back to you soon.</p>;
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-md space-y-6">
      <input
        type="text"
        name="company"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      <div>
        <label htmlFor="name" className="block text-sm uppercase mb-2">
          Name
        </label>
        <input id="name" name="name" required className="w-full bg-transparent border-b border-brand-fg py-2" />
      </div>

      <div>
        <label htmlFor="email" className="block text-sm uppercase mb-2">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          className="w-full bg-transparent border-b border-brand-fg py-2"
        />
      </div>

      <div>
        <label htmlFor="message" className="block text-sm uppercase mb-2">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={5}
          className="w-full bg-transparent border-b border-brand-fg py-2"
        />
      </div>

      <button
        type="submit"
        disabled={status === "sending"}
        className="border border-brand-fg px-6 py-3 uppercase text-sm tracking-wide"
      >
        {status === "sending" ? "Sending…" : "Send"}
      </button>

      {status === "error" && (
        <p className="text-sm text-brand-accent">Something went wrong — please try again.</p>
      )}
    </form>
  );
}
