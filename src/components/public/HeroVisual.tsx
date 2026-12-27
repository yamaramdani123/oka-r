"use client";

import Image from "next/image";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { ArrowUpRight, Sparkles } from "lucide-react";
import type { MouseEvent } from "react";

export function HeroVisual({
  avatarUrl,
  name,
}: {
  avatarUrl?: string | null;
  name: string;
}) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [10, -10]), {
    stiffness: 180,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-12, 12]), {
    stiffness: 180,
    damping: 22,
  });

  function handleMouseMove(event: MouseEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - rect.left) / rect.width - 0.5);
    y.set((event.clientY - rect.top) / rect.height - 0.5);
  }

  function handleMouseLeave() {
    x.set(0);
    y.set(0);
  }

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="perspective-1000 relative mx-auto flex aspect-square w-full max-w-[460px] items-center justify-center"
      aria-label="Interactive OKA R 3D visual"
    >
      {/* Ambient glow */}
      <div className="glow-violet pointer-events-none absolute inset-6 rounded-full blur-3xl" />
      <div className="glow-cyan pointer-events-none absolute -right-4 bottom-10 h-48 w-48 rounded-full blur-3xl" />

      {/* Orbit rings */}
      <div className="animate-orbit pointer-events-none absolute inset-4 rounded-full border border-dashed border-[#9B5CFF]/25" />
      <div className="pointer-events-none absolute inset-12 rounded-full border border-token" />
      <div className="pointer-events-none absolute inset-24 rounded-full border border-[#22D3EE]/15" />

      {/* Floating glass tags */}
      <motion.div
        animate={{ y: [0, -12, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="glass absolute left-0 top-14 z-20 rounded-xl px-3.5 py-2 font-mono text-[10px] tracking-[0.18em] text-[#9B5CFF] uppercase shadow-lg"
      >
        IDENTITY / 01
      </motion.div>
      <motion.div
        animate={{ y: [0, 12, 0] }}
        transition={{ duration: 7.5, repeat: Infinity, ease: "easeInOut" }}
        className="glass absolute bottom-14 right-0 z-20 flex items-center gap-2 rounded-xl px-3.5 py-2 text-[11px] text-ink shadow-lg"
      >
        <Sparkles className="h-3.5 w-3.5 text-[#22D3EE]" />
        <span>Digital Craft</span>
      </motion.div>

      {/* 3D card — portrait from Admin Profile Photo, or monogram when empty */}
      <motion.div
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="bento-card relative z-10 flex h-[68%] w-[68%] flex-col justify-between overflow-hidden rounded-[28px] p-6"
      >
        {avatarUrl ? (
          <Image
            src={avatarUrl}
            alt={name}
            fill
            unoptimized
            sizes="(max-width: 640px) 70vw, 320px"
            className="object-cover"
            priority
          />
        ) : (
          <>
            <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#6D3BCE]/25 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-[#22D3EE]/15 blur-2xl" />
          </>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/70" />

        <div className="relative flex items-center justify-between text-white">
          <span className="font-mono text-[10px] tracking-[0.25em] uppercase">
            OKA R©
          </span>
          <ArrowUpRight className="h-4 w-4 text-[#9B5CFF]" />
        </div>

        <div className="relative flex flex-1 items-center justify-center py-4">
          {!avatarUrl && (
            <div
              style={{ transform: "translateZ(46px)" }}
              className="font-display text-gradient-violet select-none text-[clamp(3.5rem,8vw,6rem)] leading-none font-bold tracking-[-0.08em]"
            >
              OR
            </div>
          )}
        </div>

        <div
          style={{ transform: "translateZ(24px)" }}
          className="relative flex items-end justify-between border-t border-white/20 pt-3 text-white"
        >
          <div>
            <p className="font-mono text-[9px] tracking-[0.22em] text-white/70 uppercase">
              Personal Brand
            </p>
            <p className="font-display text-sm font-semibold tracking-wide">
              {name.toUpperCase()}
            </p>
          </div>
          <div className="flex gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-[#9B5CFF]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#22D3EE]" />
            <span className="h-1.5 w-1.5 rounded-full bg-white/40" />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
