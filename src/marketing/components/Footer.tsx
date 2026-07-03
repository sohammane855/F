import React from "react";
import { Link } from "react-router-dom";
import { Boxes, Mail, Phone, MapPin, Twitter, Linkedin, Youtube } from "lucide-react";

export default function Footer() {
  return (
    <footer className="relative mt-24 border-t border-[var(--color-border)] bg-[var(--color-surface)]">
      <div className="mx-auto max-w-6xl px-4 py-14">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-2">
              <span className="glow flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-primary)] text-[#05070d]">
                <Boxes size={20} />
              </span>
              <span className="text-lg font-semibold">
                Sales<span className="text-[var(--color-primary)]">Unique</span>
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-[var(--color-muted)]">
              AI-powered network, IT & CCTV management for growing businesses across India.
            </p>
            <div className="mt-5 flex gap-3">
              {[Twitter, Linkedin, Youtube].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-muted)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                  aria-label="Social link"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold">Product</h4>
            <ul className="mt-4 space-y-3 text-sm text-[var(--color-muted)]">
              {["Network Monitoring", "CCTV & Surveillance", "AI Diagnostics", "Remote Repair"].map((t) => (
                <li key={t}>
                  <Link to="/services" className="transition-colors hover:text-[var(--color-foreground)]">
                    {t}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold">Company</h4>
            <ul className="mt-4 space-y-3 text-sm text-[var(--color-muted)]">
              <li><Link to="/about" className="transition-colors hover:text-[var(--color-foreground)]">About us</Link></li>
              <li><Link to="/services" className="transition-colors hover:text-[var(--color-foreground)]">Services</Link></li>
              <li><Link to="/contact" className="transition-colors hover:text-[var(--color-foreground)]">Contact</Link></li>
              <li><a href="#" className="transition-colors hover:text-[var(--color-foreground)]">Careers</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold">Reach us</h4>
            <ul className="mt-4 space-y-3 text-sm text-[var(--color-muted)]">
              <li className="flex items-center gap-2"><Mail size={15} className="text-[var(--color-primary)]" /> hello@salesuniquemarket.com</li>
              <li className="flex items-center gap-2"><Phone size={15} className="text-[var(--color-primary)]" /> +91 98765 43210</li>
              <li className="flex items-start gap-2"><MapPin size={15} className="mt-0.5 text-[var(--color-primary)]" /> Pune, Maharashtra, India</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-[var(--color-border)] pt-6 text-xs text-[var(--color-muted)] sm:flex-row">
          <p>© {new Date().getFullYear()} Sales Unique Market. All rights reserved.</p>
          <p>salesuniquemarket.com</p>
        </div>
      </div>
    </footer>
  );
}
