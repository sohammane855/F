import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useMotionValue, useSpring, useTransform, useScroll } from "motion/react";
import { ArrowRight, PlayCircle, Activity, ShieldCheck, Cpu } from "lucide-react";

export default function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);

  const rotX = useSpring(useTransform(my, [0, 1], [8, -8]), { stiffness: 120, damping: 18 });
  const rotY = useSpring(useTransform(mx, [0, 1], [-10, 10]), { stiffness: 120, damping: 18 });

  const { scrollY } = useScroll();
  const yImg = useTransform(scrollY, [0, 600], [0, 80]);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    mx.set((e.clientX - r.left) / r.width);
    my.set((e.clientY - r.top) / r.height);
  };

  const floatBadges = [
    { icon: Activity, label: "99.98% Uptime", sub: "Live monitoring", x: "-8%", y: "12%", d: 0.2 },
    { icon: ShieldCheck, label: "AI Threat Guard", sub: "Auto-mitigated", x: "82%", y: "6%", d: 0.35 },
    { icon: Cpu, label: "Self-healing", sub: "Remote repair", x: "86%", y: "70%", d: 0.5 },
  ];

  return (
    <section
      ref={ref}
      onMouseMove={handleMove}
      className="relative overflow-hidden px-4 pb-16 pt-36 md:pt-44"
    >
      <div className="bg-grid absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_60%_50%_at_50%_30%,black,transparent)]" />
      <div className="absolute left-1/2 top-24 -z-10 h-72 w-72 -translate-x-1/2 rounded-full bg-[var(--color-primary)]/20 blur-[120px]" />

      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="mx-auto max-w-3xl text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-1.5 text-xs font-medium text-[var(--color-muted)]">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--color-primary)]" />
            AI-native network & security operations
          </span>
          <h1 className="mt-6 text-balance text-4xl font-bold leading-[1.05] sm:text-6xl md:text-7xl">
            Your entire network,{" "}
            <span className="bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-accent)] bg-clip-text text-transparent">
              managed by AI
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-pretty text-base leading-relaxed text-[var(--color-muted)] md:text-lg">
            Sales Unique Market monitors, diagnoses and repairs your IT, network and CCTV
            infrastructure automatically — so your business never goes offline.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/contact"
              className="glow group inline-flex items-center gap-2 rounded-xl bg-[var(--color-primary)] px-6 py-3 text-sm font-semibold text-[#05070d] transition-transform hover:-translate-y-0.5"
            >
              Book a free demo
              <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              to="/services"
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-3 text-sm font-semibold text-[var(--color-foreground)] transition-colors hover:border-[var(--color-primary)]"
            >
              <PlayCircle size={17} className="text-[var(--color-primary)]" />
              Explore services
            </Link>
          </div>
        </motion.div>

        {/* 3D product visual */}
        <motion.div
          style={{ y: yImg }}
          className="perspective mt-16"
        >
          <motion.div
            style={{ rotateX: rotX, rotateY: rotY, transformStyle: "preserve-3d" }}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.2 }}
            className="relative mx-auto max-w-4xl"
          >
            <div className="glow overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]">
              <img
                src="/images/hero-dashboard.png"
                alt="Sales Unique Market AI operations dashboard showing live network and CCTV telemetry"
                className="w-full"
              />
            </div>

            {floatBadges.map((b) => (
              <motion.div
                key={b.label}
                style={{ left: b.x, top: b.y, transform: "translateZ(60px)" }}
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3 + b.d * 2, repeat: Infinity, ease: "easeInOut", delay: b.d }}
                className="absolute hidden items-center gap-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-2)]/90 px-3 py-2.5 backdrop-blur-md md:flex"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-primary)]/15 text-[var(--color-primary)]">
                  <b.icon size={16} />
                </span>
                <span className="text-left">
                  <span className="block text-xs font-semibold text-[var(--color-foreground)]">{b.label}</span>
                  <span className="block text-[10px] text-[var(--color-muted)]">{b.sub}</span>
                </span>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
