"use client";
import { useCallback, useEffect, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { setLenis, getLenis, jump, targetY } from "@/lib/scroll";
import { clock } from "@/lib/timeline";
import Canvas from "./Canvas";
import Loader from "./Loader";
import Nav from "./Nav";
import Journey from "./Journey";
import HudBar from "./HudBar";
import Record from "./Record";
import Contact from "./Contact";
import Footer from "./Footer";
import Shutter from "./Shutter";
import CornerCta from "./CornerCta";

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

export default function Site() {
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);

  useEffect(() => {
    history.scrollRestoration = "manual";
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = still ? null : new Lenis({ lerp: 0.085, wheelMultiplier: 0.95, anchors: false });
    setLenis(lenis);
    const tick = (t: number) => lenis?.raf(t * 1000);
    if (lenis) {
      lenis.on("scroll", ScrollTrigger.update);
      lenis.stop(); // released by the loader
    }
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Home and End go through Lenis: the browser's own jump is dropped now and then here.
    const onKey = (e: KeyboardEvent) => {
      if ((e.key !== "Home" && e.key !== "End") || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if ((e.target as HTMLElement).closest?.("input, textarea, select") || document.documentElement.style.overflow === "hidden") return;
      e.preventDefault();
      jump(e.key === "Home" ? 0 : document.documentElement.scrollHeight - window.innerHeight);
    };
    window.addEventListener("keydown", onKey);

    // Which 3D scene is on screen. Nothing renders while the black sections cover it.
    const journey = document.getElementById("journey")!;
    const contact = document.getElementById("contact")!;
    const view = () => {
      const h = window.innerHeight;
      const c = contact.getBoundingClientRect();
      clock.view = journey.getBoundingClientRect().bottom > 0 ? "journey" : c.top < h && c.bottom > 0 ? "contact" : "none";
    };
    gsap.ticker.add(view);
    return () => {
      gsap.ticker.remove(tick);
      gsap.ticker.remove(view);
      lenis?.destroy();
      setLenis(null);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const onIntro = useCallback(() => {
    getLenis()?.start();
    ScrollTrigger.refresh();
    const id = location.hash.slice(1);
    const y = id ? targetY(id) : null;
    if (y !== null) jump(y);
  }, []);

  return (
    <>
      <Canvas onReady={onReady} />
      <Nav />
      <main tabIndex={-1} className="relative outline-none">
        <Journey />
        <Record />
        <Contact />
      </main>
      <Footer />
      <HudBar />
      <CornerCta />
      <Shutter />
      <Loader ready={ready} onIntro={onIntro} />
    </>
  );
}
