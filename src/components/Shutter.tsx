"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { glide, jump, targetY } from "@/lib/scroll";

/** Page transition: for long jumps, 14 columns close over the scene and reopen at the target. */
export default function Shutter() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const cols = root.current!.children;
    gsap.set(cols, { scaleY: 0 });
    let tl: gsap.core.Timeline | undefined;
    const onGo = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      const y = targetY(id);
      if (y === null) return;
      history.replaceState(null, "", id === "top" ? location.pathname : `#${id}`);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return jump(y);
      if (Math.abs(y - window.scrollY) < window.innerHeight * 1.7) return glide(y);
      tl?.kill();
      tl = gsap
        .timeline()
        .set(cols, { transformOrigin: "50% 100%" })
        .to(cols, { scaleY: 1, duration: 0.5, ease: "power3.inOut", stagger: { each: 0.018, from: "start" } })
        .add(() => jump(targetY(id) ?? y))
        .set(cols, { transformOrigin: "50% 0%" }, "+=0.12")
        .to(cols, { scaleY: 0, duration: 0.6, ease: "power3.inOut", stagger: { each: 0.018, from: "start" } });
    };
    window.addEventListener("portfolio:go", onGo);
    return () => {
      window.removeEventListener("portfolio:go", onGo);
      tl?.kill();
    };
  }, []);
  return (
    <div ref={root} aria-hidden className="pointer-events-none fixed inset-0 z-[80] flex">
      {Array.from({ length: 14 }, (_, i) => (
        <span key={i} className="-mr-px h-full flex-1 scale-y-0" style={{ background: i % 14 === 13 ? "#12abfb" : "#05070d" }} />
      ))}
    </div>
  );
}
