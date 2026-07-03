import React from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import {
  Network, Camera, Cpu, ReceiptText, ArrowRight, ShieldCheck,
  Radar, Wrench, MessageSquare, Star, Quote,
} from "lucide-react";
import Hero from "../components/Hero";
import Reveal from "../components/Reveal";
import TiltCard from "../components/TiltCard";
import Counter from "../components/Counter";

const features = [
  { icon: Network, title: "AI Network Monitoring", desc: "Real-time visibility across routers, switches and servers with predictive alerts before failures happen." },
  { icon: Camera, title: "CCTV & Surveillance", desc: "Centralised NVR/DVR management, health checks and instant offline-camera auto-reconnect." },
  { icon: Cpu, title: "Self-Healing Diagnostics", desc: "Ping, traceroute, DHCP and port scans run automatically with AI root-cause analysis." },
  { icon: Wrench, title: "Remote Repair", desc: "Restart devices, push firmware and restore backups remotely — no site visit required." },
  { icon: Radar, title: "Threat Detection", desc: "Continuous scanning flags IP conflicts, intrusions and anomalies across every VLAN." },
  { icon: ReceiptText, title: "AMC & GST Billing", desc: "Automated contracts, invoices and GST-ready billing for all your client branches." },
];

const stats = [
  { to: 99.98, suffix: "%", decimals: 2, label: "Average uptime" },
  { to: 2400, suffix: "+", label: "Devices managed" },
  { to: 8, suffix: " min", label: "Avg. resolution" },
  { to: 120, suffix: "+", label: "Business clients" },
];

const steps = [
  { n: "01", title: "Connect", desc: "Onboard your routers, switches, servers and cameras in minutes with auto-discovery." },
  { n: "02", title: "Automate", desc: "Our AI watches every node 24/7, diagnosing and resolving issues before you notice." },
  { n: "03", title: "Relax", desc: "Get clear reports, SLA compliance and GST billing — your operations run themselves." },
];

export default function Home() {
  return (
    <>
      <Hero />

      {/* Trust bar */}
      <section className="border-y border-[var(--color-border)] bg-[var(--color-surface)]/50 py-8">
        <div className="mx-auto max-w-6xl px-4">
          <p className="text-center text-xs uppercase tracking-widest text-[var(--color-muted)]">
            Trusted by retail chains, offices & enterprises across India
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-10 gap-y-4 text-lg font-semibold text-[var(--color-muted)]/70">
            {["MetroRetail", "NovaOffices", "PrimeMart", "UrbanCafe", "SwiftLogix", "BlueHarbor"].map((b) => (
              <span key={b} className="transition-colors hover:text-[var(--color-foreground)]">{b}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="px-4 py-24">
        <div className="mx-auto max-w-6xl">
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="text-sm font-semibold uppercase tracking-widest text-[var(--color-primary)]">Capabilities</span>
            <h2 className="mt-3 text-balance text-3xl font-bold md:text-5xl">One platform for your whole infrastructure</h2>
            <p className="mt-4 text-[var(--color-muted)]">
              Everything you need to keep networks, security and IT running — powered by autonomous AI.
            </p>
          </Reveal>

          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f, i) => (
              <Reveal key={f.title} delay={i * 0.06}>
                <TiltCard className="h-full">
                  <div className="group h-full rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 transition-colors hover:border-[var(--color-primary)]/50">
                    <span
                      style={{ transform: "translateZ(30px)" }}
                      className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-primary)]/12 text-[var(--color-primary)]"
                    >
                      <f.icon size={22} />
                    </span>
                    <h3 className="text-lg font-semibold">{f.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--color-muted)]">{f.desc}</p>
                  </div>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="px-4 py-16">
        <div className="mx-auto max-w-6xl overflow-hidden rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-10 md:p-14">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((s, i) => (
              <Reveal key={s.label} delay={i * 0.08} className="text-center">
                <p className="text-4xl font-bold text-[var(--color-primary)] md:text-5xl">
                  <Counter to={s.to} suffix={s.suffix} decimals={s.decimals ?? 0} />
                </p>
                <p className="mt-2 text-sm text-[var(--color-muted)]">{s.label}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="px-4 py-24">
        <div className="mx-auto max-w-6xl">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <Reveal>
              <span className="text-sm font-semibold uppercase tracking-widest text-[var(--color-primary)]">How it works</span>
              <h2 className="mt-3 text-balance text-3xl font-bold md:text-5xl">Set it up once. Let AI run the rest.</h2>
              <p className="mt-4 text-[var(--color-muted)]">
                From onboarding to autonomous repair, Sales Unique Market removes the manual grind of managing modern infrastructure.
              </p>
              <div className="mt-8 space-y-5">
                {steps.map((s) => (
                  <div key={s.n} className="flex gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-2)] font-display text-sm font-bold text-[var(--color-primary)]">
                      {s.n}
                    </span>
                    <div>
                      <h3 className="font-semibold">{s.title}</h3>
                      <p className="mt-1 text-sm text-[var(--color-muted)]">{s.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal delay={0.15}>
              <TiltCard intensity={10}>
                <div className="glow overflow-hidden rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)]">
                  <img src="/images/network-cube.png" alt="3D visualization of an interconnected AI-managed network" className="w-full" />
                </div>
              </TiltCard>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Testimonial */}
      <section className="px-4 py-16">
        <div className="mx-auto max-w-4xl">
          <Reveal>
            <TiltCard intensity={6}>
              <div className="relative rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-8 md:p-12">
                <Quote className="absolute right-8 top-8 text-[var(--color-primary)]/20" size={64} />
                <div className="mb-5 flex gap-1 text-[var(--color-accent)]">
                  {Array.from({ length: 5 }).map((_, i) => <Star key={i} size={18} fill="currentColor" />)}
                </div>
                <p className="text-balance text-xl font-medium leading-relaxed md:text-2xl">
                  “Since switching to Sales Unique Market, our 40-store CCTV and network uptime jumped to
                  near-perfect. Issues get fixed before we even call support.”
                </p>
                <div className="mt-6 flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--color-primary)]/15 font-semibold text-[var(--color-primary)]">RK</span>
                  <div>
                    <p className="font-semibold">Rajesh Kulkarni</p>
                    <p className="text-sm text-[var(--color-muted)]">IT Head, MetroRetail Networks</p>
                  </div>
                </div>
              </div>
            </TiltCard>
          </Reveal>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 py-20">
        <div className="mx-auto max-w-5xl">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl border border-[var(--color-primary)]/30 bg-[var(--color-surface)] p-10 text-center md:p-16">
              <div className="bg-grid absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,black,transparent)]" />
              <div className="absolute left-1/2 top-0 h-40 w-40 -translate-x-1/2 rounded-full bg-[var(--color-primary)]/25 blur-[90px]" />
              <div className="relative">
                <ShieldCheck className="mx-auto mb-4 text-[var(--color-primary)]" size={40} />
                <h2 className="text-balance text-3xl font-bold md:text-5xl">Ready to put your network on autopilot?</h2>
                <p className="mx-auto mt-4 max-w-xl text-[var(--color-muted)]">
                  Get a free infrastructure audit and see how much downtime AI can save you.
                </p>
                <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <Link to="/contact" className="glow group inline-flex items-center gap-2 rounded-xl bg-[var(--color-primary)] px-6 py-3 text-sm font-semibold text-[#05070d] transition-transform hover:-translate-y-0.5">
                    Book a free demo
                    <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
                  </Link>
                  <a href="mailto:hello@salesuniquemarket.com" className="inline-flex items-center gap-2 rounded-xl border border-[var(--color-border)] px-6 py-3 text-sm font-semibold transition-colors hover:border-[var(--color-primary)]">
                    <MessageSquare size={17} className="text-[var(--color-primary)]" />
                    Talk to sales
                  </a>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
