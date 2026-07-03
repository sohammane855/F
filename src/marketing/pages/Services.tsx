import React from "react";
import { Link } from "react-router-dom";
import {
  Network, Camera, Cpu, Wrench, Radar, ReceiptText,
  Check, ArrowRight, Server, Bot, Bell,
} from "lucide-react";
import Reveal from "../components/Reveal";
import TiltCard from "../components/TiltCard";

const services = [
  {
    icon: Network,
    title: "Network Monitoring & Management",
    desc: "Complete real-time visibility into every router, switch, server and access point.",
    points: ["Live bandwidth & latency tracking", "VLAN & subnet mapping", "Predictive failure alerts", "Auto IP sequencing"],
  },
  {
    icon: Camera,
    title: "CCTV & Surveillance Ops",
    desc: "Keep every camera online with centralized NVR/DVR health and instant recovery.",
    points: ["Offline-camera auto-reconnect", "RTSP stream validation", "PoE soft-restart cycles", "Multi-branch dashboards"],
  },
  {
    icon: Cpu,
    title: "AI Diagnostics & Root Cause",
    desc: "Automated diagnostics that pinpoint the real problem, not just the symptom.",
    points: ["Ping, traceroute & port scans", "DHCP conflict detection", "AI root-cause analysis", "Syslog intelligence"],
  },
  {
    icon: Wrench,
    title: "Remote Repair & Automation",
    desc: "Resolve incidents from anywhere without dispatching a technician.",
    points: ["Remote device restart", "Firmware push & rollback", "Config backup & restore", "Scheduled automations"],
  },
  {
    icon: Radar,
    title: "Security & Threat Detection",
    desc: "Continuous scanning that guards every VLAN against intrusions and anomalies.",
    points: ["IP conflict resolution", "Intrusion alerts", "Access audit logs", "Compliance reporting"],
  },
  {
    icon: ReceiptText,
    title: "AMC, Billing & GST",
    desc: "Business tooling built in — manage contracts and invoicing across all clients.",
    points: ["Automated AMC contracts", "GST-ready invoices", "SLA compliance reports", "Per-branch billing"],
  },
];

const channels = [
  { icon: Bell, label: "WhatsApp" },
  { icon: Bell, label: "SMS" },
  { icon: Bell, label: "Email" },
  { icon: Bell, label: "Telegram" },
  { icon: Bell, label: "Push" },
];

export default function Services() {
  return (
    <>
      {/* Header */}
      <section className="relative overflow-hidden px-4 pb-12 pt-36 md:pt-44">
        <div className="bg-grid absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_60%_50%_at_50%_20%,black,transparent)]" />
        <div className="mx-auto max-w-3xl text-center">
          <Reveal>
            <span className="text-sm font-semibold uppercase tracking-widest text-[var(--color-primary)]">Our services</span>
            <h1 className="mt-3 text-balance text-4xl font-bold md:text-6xl">
              Everything to run modern infrastructure
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-[var(--color-muted)]">
              From networks and cameras to billing and security — a single AI platform that handles it all.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Services grid */}
      <section className="px-4 py-12">
        <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-2">
          {services.map((s, i) => (
            <Reveal key={s.title} delay={(i % 2) * 0.08}>
              <TiltCard intensity={8} className="h-full">
                <div className="h-full rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-7 transition-colors hover:border-[var(--color-primary)]/50">
                  <div className="flex items-start gap-4">
                    <span style={{ transform: "translateZ(30px)" }} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary)]/12 text-[var(--color-primary)]">
                      <s.icon size={22} />
                    </span>
                    <div>
                      <h3 className="text-lg font-semibold">{s.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-muted)]">{s.desc}</p>
                    </div>
                  </div>
                  <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
                    {s.points.map((p) => (
                      <li key={p} className="flex items-center gap-2 text-sm text-[var(--color-foreground)]/90">
                        <Check size={15} className="shrink-0 text-[var(--color-primary)]" />
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Notification channels + AI assistant */}
      <section className="px-4 py-16">
        <div className="mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-2">
          <Reveal>
            <div className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-8">
              <Bot className="text-[var(--color-primary)]" size={32} />
              <h3 className="mt-4 text-2xl font-bold">Conversational AI engineer</h3>
              <p className="mt-3 text-[var(--color-muted)]">
                Ask plain-language questions like “any offline camera in the Pune branch?” and get
                instant answers, actions and fixes from your AI network engineer.
              </p>
              <Link to="/contact" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-primary)]">
                See it in action <ArrowRight size={16} />
              </Link>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-8">
              <Server className="text-[var(--color-primary)]" size={32} />
              <h3 className="mt-4 text-2xl font-bold">Alerts on every channel</h3>
              <p className="mt-3 text-[var(--color-muted)]">
                Critical events reach your team instantly, routed through the channels they already use.
              </p>
              <div className="mt-6 flex flex-wrap gap-2.5">
                {channels.map((c) => (
                  <span key={c.label} className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-2)] px-3 py-2 text-sm">
                    <c.icon size={14} className="text-[var(--color-primary)]" />
                    {c.label}
                  </span>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 py-16">
        <div className="mx-auto max-w-4xl rounded-3xl border border-[var(--color-primary)]/30 bg-[var(--color-surface)] p-10 text-center md:p-14">
          <h2 className="text-balance text-3xl font-bold md:text-4xl">Not sure which service fits?</h2>
          <p className="mx-auto mt-3 max-w-lg text-[var(--color-muted)]">
            Get a free audit and we’ll map the right plan for your business.
          </p>
          <Link to="/contact" className="glow mt-7 inline-flex items-center gap-2 rounded-xl bg-[var(--color-primary)] px-6 py-3 text-sm font-semibold text-[#05070d] transition-transform hover:-translate-y-0.5">
            Get your free audit <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    </>
  );
}
