"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { clock } from "@/lib/timeline";
import { Mark } from "./ui";

const CELLS = 14;

/** Fills the same 14-cell bar used by the journey, then hands over to the hero. */
export default function Loader({ ready, onIntro }: { ready: boolean; onIntro: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const pct = useRef<HTMLSpanElement>(null);
  const state = useRef({ v: 0 });
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cells = el.querySelectorAll<HTMLElement>("[data-cell]");
    const paint = () => {
      const v = state.current.v;
      cells.forEach((c, i) => (c.style.transform = `scaleX(${Math.min(1, Math.max(0, v * CELLS - i))})`));
      if (pct.current) pct.current.textContent = String(Math.round(v * 100)).padStart(3, "0");
    };
    if (!ready) {
      const t = gsap.to(state.current, { v: 0.86, duration: still ? 0.1 : 2.2, ease: "power2.out", onUpdate: paint });
      return () => void t.kill();
    }
    let cancelled = false;
    let tl: gsap.core.Timeline | undefined;
    document.fonts.ready.then(() => {
      if (cancelled) return;
      const k = still ? 0.01 : 1;
      tl = gsap.timeline({ onComplete: () => setGone(true) });
      tl.to(state.current, { v: 1, duration: 0.55 * k, ease: "power2.inOut", onUpdate: paint })
        .to("[data-load-ui]", { opacity: 0, y: -14, duration: 0.35 * k, stagger: 0.05 * k })
        .to("[data-load-bar]", { scaleX: 0, duration: 0.6 * k, ease: "power3.inOut" }, "<")
        .add(onIntro)
        .to(el, { opacity: 0, duration: 0.7 * k, ease: "power1.inOut" })
        .to(clock, { intro: 1, duration: 2.6 * k, ease: "power1.inOut" }, "<")
        .to("#intro .wi", { yPercent: 0, duration: 1.05 * k, stagger: 0.07 * k, ease: "power4.out" }, "<0.25")
        .to("[data-intro]", { opacity: 1, y: 0, duration: 0.9 * k, stagger: 0.09 * k, ease: "power3.out" }, "<0.35")
        .set(el, { display: "none" }, "<0.4");
    });
    return () => {
      cancelled = true;
      tl?.progress(1).kill();
    };
  }, [ready, onIntro]);

  if (gone) return null;
  return (
    <div ref={root} className="loader fixed inset-0 z-[90] grid place-items-center bg-void" role="status" aria-label="Loading portfolio">
      <div className="w-[min(72vw,30rem)]">
        <div data-load-ui className="mb-8 flex items-end justify-between">
          <Mark className="size-12" />
          <span ref={pct} className="text-5xl font-semibold tracking-[-0.045em] tabular-nums">000</span>
        </div>
        <div data-load-bar className="flex gap-[3px]">
          {Array.from({ length: CELLS }, (_, i) => (
            <span key={i} className="h-4 flex-1 overflow-hidden rounded-[2px] bg-cell">
              <span data-cell className="block h-full origin-left bg-sky" style={{ transform: "scaleX(0)" }} />
            </span>
          ))}
        </div>
        <p data-load-ui className="label mt-5 text-steel">Cherish John Pinto</p>
      </div>
    </div>
  );
}
