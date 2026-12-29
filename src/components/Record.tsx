"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { certifications, education, milestones } from "@/lib/content";
import { Go, Words } from "./ui";

const A0 = 2022, SPAN = 5;

/** The black, normally scrolling sections: counters, activities, certifications, education. */
export default function Record() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const ctx = gsap.context((self) => {
      const q = self.selector!;
      const when = (trigger: Element, start = "top 82%") => ({ trigger, start, toggleActions: "play none none reverse" });
      q("[data-reveal]").forEach((el: HTMLElement) => {
        gsap.fromTo(el.querySelectorAll(".wi"), { yPercent: 118 }, { yPercent: 0, duration: 0.95, ease: "power4.out", stagger: 0.06, scrollTrigger: when(el) });
      });
      q("[data-up]").forEach((el: HTMLElement) => {
        gsap.fromTo(el, { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out", delay: Number(el.dataset.up) * 0.07, scrollTrigger: when(el, "top 90%") });
      });
      q("[data-rule]").forEach((el: HTMLElement) => gsap.fromTo(el, { scaleX: 0 }, { scaleX: 1, duration: 1.2, ease: "power3.inOut", scrollTrigger: when(el, "top 94%") }));
      // Slot-machine counters: each strip rolls through every value up to the true one.
      q("[data-count]").forEach((el: HTMLElement) => {
        const n = Number(el.dataset.count);
        gsap.fromTo(el.firstElementChild, { yPercent: 0 }, { yPercent: (-100 * n) / (n + 1), duration: 1.5, ease: "power3.inOut", scrollTrigger: when(el, "top 88%") });
      });
      q("[data-span]").forEach((el: HTMLElement) =>
        gsap.fromTo(el, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", ease: "none", scrollTrigger: { trigger: el, start: "top 90%", end: "top 65%", scrub: 0.4 } }),
      );
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={root} className="relative z-10 bg-black">
      <section aria-label="In numbers" className="px-[var(--pad)] pb-[8svh] pt-[24svh]">
        <div className="grid gap-12 md:grid-cols-[1fr_2.1fr]">
          <h2 data-reveal className="label !text-[clamp(0.95rem,1.15vw,1.35rem)]"><span className="block"><Words text="The record" /></span><span className="block"><Words text="so far" /></span></h2>
          <dl className="grid grid-cols-3 gap-4">
            {milestones.record.map((r) => (
              <div key={r.label} className="flex flex-col-reverse justify-end">
                <dt className="label mt-3">{r.label}</dt>
                <dd data-count={r.n} aria-label={String(r.n)} className="h-[1em] overflow-hidden text-[clamp(4.2rem,9vw,11rem)] font-semibold leading-none tracking-[-0.05em]">
                  <span aria-hidden className="block">{Array.from({ length: r.n + 1 }, (_, i) => <span key={i} className="block h-[1em]">{i}</span>)}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section aria-label="Activities" className="px-[var(--pad)] pb-[18svh] pt-[6svh]">
        <h3 data-reveal className="label mb-6 !text-[clamp(0.95rem,1.15vw,1.35rem)]"><Words text="Also on the journey" /></h3>
        <ul>
          {milestones.more.map((m) => (
            <li key={m.event} className="group relative">
              <div data-rule className="rule-x" />
              <div className="absolute inset-0 origin-bottom scale-y-0 bg-sky transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-y-100" />
              <div data-up="0" className="relative grid gap-x-6 gap-y-1 py-[clamp(1rem,2.6svh,1.8rem)] transition-[padding,color] duration-500 group-hover:text-[#00131f] md:grid-cols-[1fr_1.35fr_1fr] md:items-baseline md:group-hover:px-6">
                <span className="label text-sky transition-colors duration-500 group-hover:text-[#00131f]">{m.role}</span>
                <span className="mid">{m.event}</span>
                <span className="copy transition-colors duration-500 group-hover:text-[#00131f] md:text-right">{m.at}</span>
              </div>
            </li>
          ))}
        </ul>
        <div data-rule className="rule-x" />
      </section>

      <section id="certifications" className="px-[var(--pad)] pb-[18svh] pt-[10svh]">
        <h2 data-reveal className="label mb-10 !text-[clamp(0.95rem,1.15vw,1.35rem)]"><Words text="Certified by" /></h2>
        <ul className="grid grid-cols-2 border-[#151922] md:grid-cols-5 [&>li]:border-[#151922] md:[&>li:not(:nth-child(5n+1))]:border-l md:[&>li:nth-child(n+6)]:border-t max-md:[&>li:nth-child(even)]:border-l max-md:[&>li:nth-child(n+3)]:border-t">
          <li className="flex min-h-[clamp(11rem,27svh,19rem)] flex-col justify-center px-4 md:pl-0">
            <span data-count={8} className="block h-[1em] overflow-hidden text-[clamp(4rem,6.6vw,8rem)] font-semibold leading-none tracking-[-0.05em] text-steel"><span aria-hidden className="block">{Array.from({ length: 9 }, (_, i) => <span key={i} className="block h-[1em]">{i}</span>)}</span></span>
            <span className="label mt-3 text-steel">Certifications</span>
          </li>
          {certifications.map((c, i) => (
            <li key={c.name}>
              <div data-up={i % 5} className="h-full">
                <div className="tile group flex h-full min-h-[clamp(11rem,27svh,19rem)] flex-col justify-between !bg-transparent p-4 md:p-[1.4vw]">
                  <span className="label tabular-nums text-steel transition-colors duration-300 group-hover:text-[#00131f]">{String(i + 1).padStart(2, "0")}</span>
                  <span>
                    <span className="block text-[clamp(1.05rem,1.45vw,1.8rem)] font-medium leading-[1.12] tracking-[-0.03em] text-[#aeb6c4] transition-[color,transform] duration-500 group-hover:-translate-y-1 group-hover:text-[#00131f]">{c.name}</span>
                    <span className="mt-3 block text-[clamp(0.88rem,0.98vw,1.12rem)] text-steel transition-colors duration-300 group-hover:text-[#00131f]">{c.by}</span>
                  </span>
                </div>
              </div>
            </li>
          ))}
          <li className="max-md:col-span-1">
            <Go to="contact" className="group flex h-full min-h-[clamp(11rem,27svh,19rem)] items-center justify-center gap-3 text-[clamp(2rem,3.6vw,4.4rem)] font-semibold tracking-[-0.045em] text-sky" aria-label="Next? Let's connect">
              <span className="transition-transform duration-500 group-hover:-translate-x-1">NEXT?</span>
            </Go>
          </li>
        </ul>
      </section>

      <section id="education" className="px-[var(--pad)] pb-[24svh] pt-[10svh]">
        <h2 data-reveal className="label mb-[6svh] !text-[clamp(0.95rem,1.15vw,1.35rem)]"><Words text="Education" /></h2>
        {education.map((e) => (
          <div key={e.short} className="group">
            <div data-rule className="rule-x" />
            <div className="grid gap-x-8 gap-y-6 py-[clamp(1.8rem,5svh,3.4rem)] md:grid-cols-[1fr_1.2fr_1.5fr] md:items-center">
              <h3 data-reveal className="hl transition-colors duration-500 group-hover:text-sky"><Words text={e.short} /></h3>
              <div data-up="0">
                <p className="text-[clamp(1.15rem,1.5vw,1.8rem)] font-medium leading-tight tracking-[-0.03em]">{e.degree}</p>
                <p className="copy mt-2">{e.school}</p>
              </div>
              <div data-up="1">
                {/* Both degrees are drawn on the same 2022 to 2027 axis */}
                <div className="relative grid grid-cols-5 gap-[3px]">
                  {Array.from({ length: SPAN }, (_, i) => <span key={i} className="h-[clamp(1.5rem,4.2svh,2.6rem)] rounded-[2px] bg-cell" />)}
                  <span data-span className="absolute inset-y-0 grid gap-[3px]" style={{ left: `${((e.from - A0) / SPAN) * 100}%`, width: `${((e.to - e.from) / SPAN) * 100}%`, gridTemplateColumns: `repeat(${e.to - e.from}, 1fr)` }}>
                    {Array.from({ length: e.to - e.from }, (_, i) => (
                      <span key={i} className="rounded-[2px]" style={{ background: e.status === "Pursuing" ? "repeating-linear-gradient(115deg,#12abfb 0 7px,#0c6fa8 7px 14px)" : "#12abfb" }} />
                    ))}
                  </span>
                </div>
                <div className="mt-3 flex justify-between gap-4 text-[clamp(0.94rem,1.05vw,1.2rem)]">
                  <span className="font-semibold tabular-nums">{e.from} – {e.to}</span>
                  <span className="text-sky">{e.status}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
        <div data-rule className="rule-x" />
      </section>
    </div>
  );
}
