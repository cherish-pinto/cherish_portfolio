"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { CELLS, END, GROUPS, T, clock, landing, range, smooth } from "@/lib/timeline";
import { expertise, experience, milestones, projects } from "@/lib/content";
import { go, glide, unitToY } from "@/lib/scroll";

const LABELS = [
  ...expertise.map((e) => e.label),
  ...experience.roles.map((r) => r.label),
  ...projects.map((p) => p.label),
  ...milestones.podium.map((m) => m.label),
];
const IDS = [...expertise.map((e) => e.id), null, null, ...projects.map((p) => p.id), null, null];

/**
 * The 14-cell progress bar. The current chapter's cells stretch to show their
 * labels, everything else collapses to a square, and blue fills as you scroll.
 */
export default function HudBar() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current!;
    const cells = [...el.querySelectorAll<HTMLElement>("[data-hud]")];
    const fills = cells.map((c) => c.querySelector<HTMLElement>("[data-fill]")!);
    const names = cells.map((c) => [...c.querySelectorAll<HTMLElement>("[data-name]")]);
    let lastP = -1, lastW = 0, lastH = 0;
    const [t0, t1] = T.expertiseTitle;
    const tick = () => {
      const on = clock.view === "journey" && clock.p > t0 && clock.p < END - 0.02;
      if (el.classList.contains("on") !== on) {
        el.classList.toggle("on", on);
        el.inert = !on;
      }
      const w = window.innerWidth, h = window.innerHeight;
      if (!on || (clock.p === lastP && w === lastW && h === lastH)) return;
      const p = (lastP = clock.p);
      lastW = w;
      lastH = h;
      const compact = w < 1024;

      // Entrance: a line grows under the title, then drops into place and drains.
      const grow = smooth(p, t0 + 0.12, t0 + 0.45);
      const drop = smooth(p, t1 - 0.45, t1 - 0.08);
      const drain = 1 - range(p, t1 - 0.4, t1 + 0.02);
      const out = smooth(p, END - 0.3, END - 0.05);
      const rest = h * (compact ? 0.862 : 0.858);
      const y = h * 0.6 + (rest - h * 0.6) * drop - out * 30;
      el.style.transform = `translate3d(-50%, ${y}px, 0) scaleX(${grow})`;
      el.style.opacity = String(1 - out);

      cells.forEach((c, i) => {
        const g = GROUPS.find((q) => i >= q.from && i < q.to)!;
        let open = smooth(p, g.start, g.start + 0.35) * (1 - smooth(p, g.end - 0.05, g.end + 0.25));
        if (g.from === 0) open = smooth(p, t0 + 0.3, t0 + 0.6) * (1 - smooth(p, g.end - 0.05, g.end + 0.25));
        if (compact) {
          const [a, b] = CELLS[i];
          open *= smooth(p, a - 0.12, a + 0.1) * (1 - smooth(p, b - 0.12, b + 0.1));
        }
        const n = g.to - g.from;
        const small = compact ? w * 0.034 : w * 0.0215;
        const big = compact ? Math.min(w * 0.3, 190) : w * (n === 6 ? 0.074 : n === 2 ? 0.125 : 0.098);
        c.style.width = `${small + (big - small) * open}px`;
        const natural = range(p, CELLS[i][0], CELLS[i][1]);
        const fill = Math.max(natural, Math.min(1, Math.max(0, drain * 14 - i)));
        fills[i].style.clipPath = `inset(0 ${(1 - fill) * 100}% 0 0)`;
        names[i].forEach((s) => (s.style.opacity = String(smooth(open, 0.55, 1))));
      });
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, []);

  const name = "absolute inset-0 flex items-center whitespace-nowrap px-[8%] text-[max(11.5px,0.8vw)] font-bold uppercase tracking-[0.01em]";
  return (
    <div ref={root} role="group" aria-label="Chapters" className="hud fixed left-1/2 top-0 z-30 flex gap-[3px] opacity-0">
      {LABELS.map((l, i) => (
        <button
          key={l}
          data-hud
          aria-label={`Go to ${l}`}
          onClick={() => (IDS[i] ? go(IDS[i]) : glide(unitToY(landing(CELLS[i]))))}
          className="relative h-[clamp(1.5rem,4.2svh,2.6rem)] shrink-0 overflow-hidden rounded-[2px] bg-cell transition-[filter] duration-300 hover:brightness-150"
        >
          <span data-name className={`${name} text-white`}>{l}</span>
          <span data-fill className="absolute inset-0 bg-sky">
            <span data-name className={`${name} text-[#00131f]`}>{l}</span>
          </span>
        </button>
      ))}
    </div>
  );
}
