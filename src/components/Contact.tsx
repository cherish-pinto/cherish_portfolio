"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Check, Copy } from "lucide-react";
import { contact, mailto, person } from "@/lib/content";
import { clock } from "@/lib/timeline";
import { Roll, Words } from "./ui";

export default function Contact() {
  const root = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // The finished progress bar rises, stacks up and becomes the button.
      gsap
        .timeline({
          defaults: { ease: "power2.inOut" },
          scrollTrigger: { trigger: root.current, start: "top 55%", end: "bottom bottom", scrub: true, onUpdate: (s) => (clock.contact = s.progress), onRefresh: (s) => (clock.contact = s.progress) },
        })
        .fromTo(".wi", { yPercent: 118 }, { yPercent: 0, duration: 0.3, stagger: { amount: 0.16 }, ease: "power3.out" }, 0.18)
        .fromTo("[data-merge]", { y: () => window.innerHeight * 0.34, opacity: 0 }, { opacity: 1, duration: 0.08 }, 0.12)
        .to("[data-merge]", { y: 0, duration: 0.34 }, 0.4)
        .to("[data-merge]", { width: "100%", height: "100%", gap: 0, duration: 0.2 }, 0.56)
        .fromTo("[data-send]", { opacity: 0 }, { opacity: 1, duration: 0.08 }, 0.76)
        .to("[data-merge]", { opacity: 0, duration: 0.06 }, 0.82)
        .fromTo("[data-late]", { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.16, stagger: 0.03, ease: "power2.out" }, 0.76);
    }, root);
    return () => ctx.revert();
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(person.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = mailto();
    }
  };

  return (
    <section id="contact" ref={root} className="relative h-[230svh]">
      <div className="sticky top-0 flex h-svh flex-col items-center justify-center overflow-hidden px-[var(--pad)] pb-[7svh] pt-[10svh] text-center">
        <h2 className="hl hl-long">
          {contact.title.map((l) => <span key={l} className="block"><Words text={l} /> </span>)}
        </h2>
        <p data-late className="copy mt-[3svh] max-w-[38rem] text-balance !text-[#c3cad6]">{contact.text}</p>
        <div className="relative mt-[4svh] flex flex-col items-center gap-3 sm:flex-row">
          <div className="relative">
            <a data-send href={mailto()} className="btn btn-solid"><span>Start a conversation</span></a>
            <span data-merge aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 flex h-6 w-[min(34vw,40rem)] -translate-x-1/2 -translate-y-1/2 gap-[3px] max-md:w-[70vw]">
              {Array.from({ length: 14 }, (_, i) => <span key={i} className="-mr-px h-full flex-1 bg-sky" />)}
            </span>
          </div>
          <button data-late onClick={copy} className="btn btn-line bg-[#04070ecc]"><span className="flex items-center gap-2" aria-live="polite">{copied ? <Check size={16} /> : <Copy size={16} />}{copied ? "Copied" : "Copy email"}</span></button>
        </div>
        <dl className="mt-[7svh] grid w-full max-w-[68rem] grid-cols-[1.25fr_1fr] gap-x-3 md:gap-x-6 gap-y-5 text-left md:grid-cols-4">
          {[
            ["Email", person.email, mailto()],
            ["LinkedIn", "cherish-pinto", person.linkedin],
            ["GitHub", "cherish-pinto", person.github],
            ["Location", person.location.join(", "), null],
          ].map(([k, v, href]) => (
            <div key={k} data-late className="min-w-0">
              <dt className="label text-[#aab3c2]">{k}</dt>
              <dd className="mt-1 text-[clamp(0.95rem,1.1vw,1.2rem)] max-[400px]:text-[0.88rem] [overflow-wrap:anywhere]">
                {href ? <a href={href} {...(k === "Email" ? {} : { target: "_blank", rel: "noreferrer" })}><Roll tone="#12abfb">{v}</Roll></a> : v}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
