"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { getLenis } from "@/lib/scroll";
import { person } from "@/lib/content";
import { Go, Mark, Roll } from "./ui";

const MAIN = [["About", "about"], ["Expertise", "expertise"], ["Projects", "projects"]];
const ALL = [
  ["About", "about"], ["Expertise", "expertise"], ["Experience", "experience"], ["Projects", "projects"],
  ["Milestones", "milestones"], ["Certifications", "certifications"], ["Education", "education"], ["Contact", "contact"],
];

export default function Nav() {
  const bar = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const was = useRef(false);

  // Absent on the opening screen, arrives with the first scroll, then hides on the way
  // down and returns on the way up.
  useEffect(() => {
    let last = 0;
    let hidden = true;
    gsap.set(bar.current, { yPercent: -110 });
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 6 && y > 6) return;
      const h = window.innerHeight;
      const next = y < h * 0.1 || (y > last && y > h * 2.2);
      last = y;
      bar.current!.classList.toggle("nav-solid", y > h * 2);
      if (next === hidden) return;
      hidden = next;
      gsap.to(bar.current, { yPercent: hidden ? -110 : 0, duration: 0.6, ease: "power3.out", overwrite: true });
    };
    const onFocus = () => {
      hidden = false;
      gsap.to(bar.current, { yPercent: 0, duration: 0.3, overwrite: true });
    };
    const el = bar.current!;
    window.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("focusin", onFocus);
    return () => {
      window.removeEventListener("scroll", onScroll);
      el.removeEventListener("focusin", onFocus);
    };
  }, []);

  useEffect(() => {
    const el = menu.current!;
    if (!open && !was.current) return;
    was.current = true;
    const items = el.querySelectorAll("[data-item]");
    const rest = el.querySelectorAll("[data-rest]");
    const tl = gsap.timeline();
    if (open) {
      getLenis()?.stop();
      document.documentElement.style.overflow = "hidden";
      tl.set(el, { visibility: "visible" })
        .fromTo(el, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.75, ease: "power4.inOut" })
        .fromTo(items, { yPercent: 110 }, { yPercent: 0, duration: 0.7, stagger: 0.045, ease: "power4.out" }, "-=0.3")
        .fromTo(rest, { opacity: 0 }, { opacity: 1, duration: 0.5 }, "<0.2");
      el.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });
    } else {
      document.documentElement.style.overflow = "";
      getLenis()?.start();
      // Hand the keyboard back to the page, or Home and Page Up keep going to the closed menu.
      if (el.contains(document.activeElement) || document.activeElement === document.body) document.querySelector<HTMLElement>("main")?.focus({ preventScroll: true });
      tl.to(el, { clipPath: "inset(0 0 100% 0)", duration: 0.55, ease: "power4.inOut" }).set(el, { visibility: "hidden" });
    }
    const onKey = (e: KeyboardEvent) => {
      if (!open) return;
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
      if (e.key === "Tab") {
        // Keep focus between the toggle and the menu links.
        const links = [toggle.current!, ...el.querySelectorAll<HTMLElement>("a")];
        const i = links.indexOf(document.activeElement as HTMLElement);
        e.preventDefault();
        links[(i + (e.shiftKey ? -1 : 1) + links.length) % links.length].focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      tl.kill();
    };
  }, [open]);

  const close = () => setOpen(false);
  return (
    <>
      <header ref={bar} className="nav fixed inset-x-0 top-0 z-[70] flex items-center justify-between px-[var(--pad)] py-[clamp(1rem,2.1vw,2.4rem)]">
        <Go to="top" onClick={close} aria-label="Cherish John Pinto, back to top" className="flex items-center gap-4">
          <Mark className="size-[clamp(2.4rem,3.4vw,3.9rem)]" />
        </Go>
        <nav aria-label="Main" className="absolute left-1/2 hidden -translate-x-1/2 gap-[3.4vw] text-[clamp(1rem,1.1vw,1.28rem)] font-light text-[#8b94a5] lg:flex">
          {MAIN.map(([label, id]) => (
            <Go key={id} to={id} onClick={close}><Roll>{label}</Roll></Go>
          ))}
        </nav>
        <div className="flex items-center gap-[2vw]">
          <Go to="contact" onClick={close} className="btn btn-line hidden !font-light !normal-case !tracking-normal !text-[clamp(1rem,1.1vw,1.28rem)] sm:inline-flex">
            <span>Contact</span>
          </Go>
          <button ref={toggle} aria-expanded={open} aria-controls="menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)} className="group relative h-11 w-[clamp(2.75rem,3.5vw,4rem)]">
            <span className={`absolute inset-x-0 h-[2px] bg-[#8b94a5] transition-all duration-500 group-hover:bg-sky ${open ? "top-1/2 rotate-[24deg]" : "top-[calc(50%-4px)] group-hover:top-[calc(50%-6px)]"}`} />
            <span className={`absolute inset-x-0 h-[2px] bg-[#8b94a5] transition-all duration-500 group-hover:bg-sky ${open ? "top-1/2 -rotate-[24deg]" : "top-[calc(50%+2px)] group-hover:top-[calc(50%+4px)]"}`} />
          </button>
        </div>
      </header>

      <div ref={menu} id="menu" role="dialog" aria-modal="true" aria-label="Menu" className="invisible fixed inset-0 z-[65] overflow-y-auto bg-[#04060c]" data-lenis-prevent>
        <Mark mono className="pointer-events-none absolute -right-[12vw] top-[14vh] h-[110vh] w-auto text-[#080b13]" />
        <div className="relative flex min-h-full flex-col justify-between gap-10 px-[var(--pad)] pb-10 pt-[max(7rem,15vh)]">
          <ul className="grid gap-x-10 gap-y-[1.1vh] md:grid-cols-2">
            {ALL.map(([label, id], i) => (
              <li key={id} className="overflow-hidden">
                <div data-item>
                  <Go to={id} onClick={close} className="group flex items-baseline gap-5 py-1 text-[#68707d] transition-colors hover:text-white focus-visible:text-white">
                    <span className="label w-6 tabular-nums text-steel transition-colors group-hover:text-sky">{String(i + 1).padStart(2, "0")}</span>
                    <span className="hl !text-[clamp(2.1rem,min(5vw,8.6vh),6rem)] !leading-[1.02] transition-transform duration-500 group-hover:translate-x-3">{label}</span>
                  </Go>
                </div>
              </li>
            ))}
          </ul>
          <div data-rest className="copy flex flex-wrap gap-x-10 gap-y-2">
            <a href={`mailto:${person.email}`}><Roll>{person.email}</Roll></a>
            <a href={person.linkedin} target="_blank" rel="noreferrer"><Roll>LinkedIn</Roll></a>
            <a href={person.github} target="_blank" rel="noreferrer"><Roll>GitHub</Roll></a>
          </div>
        </div>
      </div>
    </>
  );
}
