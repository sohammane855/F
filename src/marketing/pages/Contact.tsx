import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Mail, Phone, MapPin, Clock, Send, CheckCircle2, MessageSquare } from "lucide-react";
import Reveal from "../components/Reveal";
import TiltCard from "../components/TiltCard";

const info = [
  { icon: Mail, label: "Email", value: "hello@salesuniquemarket.com", href: "mailto:hello@salesuniquemarket.com" },
  { icon: Phone, label: "Phone", value: "+91 98765 43210", href: "tel:+919876543210" },
  { icon: MapPin, label: "Office", value: "Pune, Maharashtra, India" },
  { icon: Clock, label: "Hours", value: "Mon–Sat, 9am – 8pm IST" },
];

const services = ["Network Monitoring", "CCTV & Surveillance", "AI Diagnostics", "Remote Repair", "AMC & Billing", "Something else"];

export default function Contact() {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", company: "", service: services[0], message: "" });

  const update = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const inputCls =
    "w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-2)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none transition-colors placeholder:text-[var(--color-muted)]/70 focus:border-[var(--color-primary)]";

  return (
    <>
      <section className="relative overflow-hidden px-4 pb-12 pt-36 md:pt-44">
        <div className="bg-grid absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_60%_50%_at_50%_20%,black,transparent)]" />
        <div className="mx-auto max-w-3xl text-center">
          <Reveal>
            <span className="text-sm font-semibold uppercase tracking-widest text-[var(--color-primary)]">Contact</span>
            <h1 className="mt-3 text-balance text-4xl font-bold md:text-6xl">Let&apos;s talk about your infrastructure</h1>
            <p className="mx-auto mt-5 max-w-xl text-[var(--color-muted)]">
              Tell us what you manage and we&apos;ll show you how AI can keep it running. Free audit, no commitment.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="px-4 py-10">
        <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-5">
          {/* Info cards */}
          <div className="space-y-4 lg:col-span-2">
            {info.map((c, i) => (
              <Reveal key={c.label} delay={i * 0.06}>
                <TiltCard intensity={6}>
                  <a
                    href={c.href ?? undefined}
                    className="flex items-center gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 transition-colors hover:border-[var(--color-primary)]/50"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-primary)]/12 text-[var(--color-primary)]">
                      <c.icon size={20} />
                    </span>
                    <div>
                      <p className="text-xs uppercase tracking-wide text-[var(--color-muted)]">{c.label}</p>
                      <p className="mt-0.5 font-medium">{c.value}</p>
                    </div>
                  </a>
                </TiltCard>
              </Reveal>
            ))}
            <Reveal delay={0.24}>
              <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                <MessageSquare className="text-[var(--color-primary)]" size={22} />
                <p className="mt-3 text-sm text-[var(--color-muted)]">
                  Prefer WhatsApp? Message us anytime and our team responds within the hour during business hours.
                </p>
              </div>
            </Reveal>
          </div>

          {/* Form */}
          <div className="lg:col-span-3">
            <Reveal delay={0.1}>
              <div className="relative overflow-hidden rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-7 md:p-9">
                <AnimatePresence mode="wait">
                  {submitted ? (
                    <motion.div
                      key="success"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="flex flex-col items-center justify-center py-16 text-center"
                    >
                      <CheckCircle2 className="text-[var(--color-primary)]" size={56} />
                      <h3 className="mt-5 text-2xl font-bold">Message received!</h3>
                      <p className="mt-2 max-w-sm text-[var(--color-muted)]">
                        Thanks {form.name || "there"} — our team will reach out shortly to schedule your free audit.
                      </p>
                      <button
                        onClick={() => { setSubmitted(false); setForm({ name: "", email: "", company: "", service: services[0], message: "" }); }}
                        className="mt-6 rounded-xl border border-[var(--color-border)] px-5 py-2.5 text-sm font-semibold transition-colors hover:border-[var(--color-primary)]"
                      >
                        Send another message
                      </button>
                    </motion.div>
                  ) : (
                    <motion.form
                      key="form"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      onSubmit={handleSubmit}
                      className="space-y-4"
                    >
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="mb-1.5 block text-sm font-medium" htmlFor="name">Full name</label>
                          <input id="name" required value={form.name} onChange={update("name")} placeholder="Your name" className={inputCls} />
                        </div>
                        <div>
                          <label className="mb-1.5 block text-sm font-medium" htmlFor="email">Email</label>
                          <input id="email" type="email" required value={form.email} onChange={update("email")} placeholder="you@company.com" className={inputCls} />
                        </div>
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="mb-1.5 block text-sm font-medium" htmlFor="company">Company</label>
                          <input id="company" value={form.company} onChange={update("company")} placeholder="Company name" className={inputCls} />
                        </div>
                        <div>
                          <label className="mb-1.5 block text-sm font-medium" htmlFor="service">Interested in</label>
                          <select id="service" value={form.service} onChange={update("service")} className={inputCls}>
                            {services.map((s) => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </div>
                      </div>
                      <div>
                        <label className="mb-1.5 block text-sm font-medium" htmlFor="message">Message</label>
                        <textarea id="message" required rows={5} value={form.message} onChange={update("message")} placeholder="Tell us about your network, cameras and how many locations you manage…" className={inputCls} />
                      </div>
                      <button
                        type="submit"
                        className="glow group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-6 py-3.5 text-sm font-semibold text-[#05070d] transition-transform hover:-translate-y-0.5"
                      >
                        Send message
                        <Send size={16} className="transition-transform group-hover:translate-x-1" />
                      </button>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
