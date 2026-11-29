"use client";
import Link from "next/link";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { useRef, type ReactNode } from "react";

const base = "inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 font-semibold transition-colors disabled:opacity-50 disabled:pointer-events-none";
const kinds = { sun: "btn-sun", glass: "glass text-cream hover:bg-cream/5", ghost: "border border-cream/30 text-cream hover:bg-cream/5" };
type BtnProps = { kind?: keyof typeof kinds; href?: string; className?: string; children: ReactNode } & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className">;

export function Btn({ kind = "sun", href, className = "", children, ...rest }: BtnProps) {
  const cls = `${base} ${kinds[kind]} ${className}`;
  return href ? <Link href={href} className={cls}>{children}</Link> : <button className={cls} {...rest}>{children}</button>;
}

// Gentle fade-up on first view; static when the user prefers reduced motion.
export function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const still = useReducedMotion();
  return (
    <motion.div ref={ref} className={className} initial={still ? false : { opacity: 0, y: 16 }} animate={seen ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6, delay, ease: "easeOut" }}>
      {children}
    </motion.div>
  );
}
