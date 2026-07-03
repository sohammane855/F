import React from "react";
import { Link } from "react-router-dom";
import { Target, Eye, Heart, Zap, ShieldCheck, Users, ArrowRight } from "lucide-react";
import Reveal from "../components/Reveal";
import TiltCard from "../components/TiltCard";
import Counter from "../components/Counter";

const values = [
  { icon: Zap, title: "Automation first", desc: "If a machine can do it reliably, it should. We free humans for what matters." },
  { icon: ShieldCheck, title: "Security by default", desc: "Every layer is monitored, audited and hardened — no compromises." },
  { icon: Heart, title: "Customer obsessed", desc: "We measure success by your uptime, not our feature count." },
];

const timeline = [
  { year: "2019", title: "Founded in Pune", desc: "Started as a network & CCTV services firm for local retail chains." },
  { year: "2021", title: "Went AI-native", desc: "Launched automated diagnostics and remote repair for clients." },
  { year: "2023", title: "Platform launch", desc: "Unified monitoring, security and billing into one SaaS platform." },
  { year: "2025", title: "120+ businesses", desc: "Now managing thousands of devices across India, autonomously." },
];

const stats = [
  { to: 2019, label: "Founded", plain: true },
  { to: 2400, suffix: "+", label: "Devices" },
  { to: 120, suffix: "+", label: "Clients" },
  { to: 24, suffix: "/7", label: "AI monitoring" },
];

export default function About() {
  return (
    <>
      <section className="relative overflow-hidden px-4 pb-12 pt-36 md:pt-44">
        <div className="bg-grid absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_60%_50%_at_50%_20%,black,transparent)]" />
        <div className="mx-auto max-w-3xl text-center">
          <Reveal>
            <span className="text-sm font-semibold uppercase tracking-widest text-[var(--color-primary)]">About us</span>
            <h1 className="mt-3 text-balance text-4xl font-bold md:text-6xl">
              We keep India&apos;s businesses online
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-[var(--color-muted)]">
              Sales Unique Market is on a mission to make network, IT and security operations fully
              autonomous — reliable, affordable and effortless for every business.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Mission / Vision */}
      <section className="px-4 py-12">
        <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-2">
          {[
            { icon: Target, title: "Our mission", desc: "To eliminate downtime for growing businesses by putting infrastructure management on autopilot with practical, dependable AI." },
            { icon: Eye, title: "Our vision", desc: "A world where any business — from a single store to a national chain — runs enterprise-grade operations without an enterprise-sized team." },
          ].map((c, i) => (
            <Reveal key={c.title} delay={i * 0.1}>
              <TiltCard intensity={7} className="h-full">
                <div className="h-full rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-8">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-primary)]/12 text-[var(--color-primary)]">
                    <c.icon size={22} />
                  </span>
                  <h3 className="mt-5 text-2xl font-bold">{c.title}</h3>
                  <p className="mt-3 leading-relaxed text-[var(--color-muted)]">{c.desc}</p>
                </div>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section className="px-4 py-12">
        <div className="mx-auto max-w-6xl rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-10">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((s, i) => (
              <Reveal key={s.label} delay={i * 0.08} className="text-center">
                <p className="text-4xl font-bold text-[var(--color-primary)] md:text-5xl">
                  {s.plain ? s.to : <Counter to={s.to} suffix={s.suffix} />}
                </p>
                <p className="mt-2 text-sm text-[var(--color-muted)]">{s.label}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="px-4 py-20">
        <div className="mx-auto max-w-4xl">
          <Reveal className="text-center">
            <h2 className="text-balance text-3xl font-bold md:text-5xl">Our journey</h2>
          </Reveal>
          <div className="relative mt-12 space-y-8 before:absolute before:left-4 before:top-2 before:h-full before:w-px before:bg-[var(--color-border)] md:before:left-1/2">
            {timeline.map((t, i) => (
              <Reveal key={t.year} delay={i * 0.05}>
                <div className={`relative flex items-start gap-6 md:w-1/2 ${i % 2 ? "md:ml-auto md:flex-row" : "md:flex-row-reverse md:text-right"}`}>
                  <span className="absolute left-4 top-2 z-10 h-3 w-3 -translate-x-1/2 rounded-full bg-[var(--color-primary)] ring-4 ring-[var(--color-background)] md:left-0 md:translate-x-0" />
                  <div className="ml-10 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 md:ml-0">
                    <span className="font-display text-sm font-bold text-[var(--color-primary)]">{t.year}</span>
                    <h3 className="mt-1 font-semibold">{t.title}</h3>
                    <p className="mt-1 text-sm text-[var(--color-muted)]">{t.desc}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="px-4 py-12">
        <div className="mx-auto max-w-6xl">
          <Reveal className="text-center">
            <h2 className="text-balance text-3xl font-bold md:text-5xl">What we value</h2>
          </Reveal>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {values.map((v, i) => (
              <Reveal key={v.title} delay={i * 0.08}>
                <div className="h-full rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-7">
                  <v.icon className="text-[var(--color-primary)]" size={28} />
                  <h3 className="mt-4 text-lg font-semibold">{v.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--color-muted)]">{v.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 py-16">
        <div className="mx-auto max-w-4xl rounded-3xl border border-[var(--color-primary)]/30 bg-[var(--color-surface)] p-10 text-center md:p-14">
          <Users className="mx-auto mb-4 text-[var(--color-primary)]" size={38} />
          <h2 className="text-balance text-3xl font-bold md:text-4xl">Let&apos;s build something reliable together</h2>
          <p className="mx-auto mt-3 max-w-lg text-[var(--color-muted)]">
            Join 120+ businesses that trust Sales Unique Market with their operations.
          </p>
          <Link to="/contact" className="glow mt-7 inline-flex items-center gap-2 rounded-xl bg-[var(--color-primary)] px-6 py-3 text-sm font-semibold text-[#05070d] transition-transform hover:-translate-y-0.5">
            Get in touch <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    </>
  );
}
