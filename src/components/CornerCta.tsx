"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { END, clock } from "@/lib/timeline";
import { Arrow, Go } from "./ui";

/** The persistent call to action in the lower right corner of the journey. */
export default function CornerCta() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let shown = false;
    const tick = () => {
      const next = clock.view === "journey" && clock.p > 0.85 && clock.p < END - 0.35;
      if (next === shown) return;
      shown = next;
      ref.current!.inert = !shown;
      gsap.to(ref.current, { autoAlpha: shown ? 1 : 0, y: shown ? 0 : 12, duration: 0.45, overwrite: true });
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, []);
  return (
    <div ref={ref} className="invisible fixed bottom-[3svh] right-[max(3.4vw,1rem)] z-40 opacity-0 md:bottom-[5.6svh]">
      <Go to="contact" className="group flex items-center gap-5 text-[#7d8798] transition-colors hover:text-white" aria-label="Let's connect">
        <span className="hidden text-[clamp(0.92rem,1.2vw,1.4rem)] font-semibold uppercase tracking-[0.04em] md:inline">Let&apos;s connect</span>
        <span className="relative grid size-11 place-items-center overflow-hidden rounded-[2px] bg-steel text-[#05070d] transition-colors duration-300 group-hover:bg-sky md:size-[clamp(2.75rem,3vw,3.5rem)]">
          <Arrow className="size-[44%] transition-transform duration-500 group-hover:translate-x-[220%] group-hover:-translate-y-[220%]" />
          <Arrow className="absolute size-[44%] -translate-x-[320%] translate-y-[320%] transition-transform duration-500 group-hover:translate-x-0 group-hover:translate-y-0" />
        </span>
      </Go>
    </div>
  );
}
