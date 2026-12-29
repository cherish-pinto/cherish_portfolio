"use client";
import { useEffect, useRef } from "react";
import { clock } from "@/lib/timeline";

/** Fixed WebGL layer behind the page. three.js loads in its own chunk. */
export default function Canvas({ onReady }: { onReady: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const ready = useRef(onReady);
  ready.current = onReady;

  useEffect(() => {
    let stop = false;
    let raf = 0;
    let cleanup = () => {};
    (async () => {
      try {
        const [{ Stage }, { TextureLoader }] = await Promise.all([import("@/gl/stage"), import("three")]);
        const mask = await new TextureLoader().loadAsync("/landmask.png");
        if (stop || !ref.current) return;
        const stage = new Stage(ref.current, mask);
        const label = document.getElementById("pin-label");
        stage.onPin = (x, y, on) => {
          if (!label) return;
          label.style.opacity = on ? "1" : "0";
          if (on) label.style.transform = `translate3d(${((x + 1) / 2) * window.innerWidth}px, ${((1 - y) / 2) * (ref.current?.clientHeight ?? 0)}px, 0)`;
        };
        let last = performance.now();
        const still = window.matchMedia("(prefers-reduced-motion: reduce)");
        const loop = (now: number) => {
          raf = requestAnimationFrame(loop);
          const dt = Math.min(0.05, (now - last) / 1000);
          last = now;
          stage.render(still.matches ? 4 : now / 1000, dt);
        };
        raf = requestAnimationFrame(loop);
        let w = window.innerWidth, h = window.innerHeight;
        const onResize = () => {
          // Ignore the height jitter of collapsing mobile toolbars.
          if (window.innerWidth === w && Math.abs(window.innerHeight - h) < 130) return;
          w = window.innerWidth;
          h = window.innerHeight;
          stage.resize();
        };
        const onMove = (e: PointerEvent) => {
          if (e.pointerType !== "mouse" || still.matches) return;
          clock.mx = (e.clientX / window.innerWidth) * 2 - 1;
          clock.my = (e.clientY / window.innerHeight) * 2 - 1;
        };
        window.addEventListener("resize", onResize);
        window.addEventListener("pointermove", onMove, { passive: true });
        cleanup = () => {
          window.removeEventListener("resize", onResize);
          window.removeEventListener("pointermove", onMove);
          stage.dispose();
        };
      } catch (err) {
        // No WebGL: the page still works, on a plain dark background.
        console.warn("3D scene unavailable:", err);
      }
      if (!stop) ready.current();
    })();
    return () => {
      stop = true;
      cancelAnimationFrame(raf);
      cleanup();
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-x-0 top-0 h-lvh w-full" />;
}
