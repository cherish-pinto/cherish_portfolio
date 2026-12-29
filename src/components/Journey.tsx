"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { about, experience, expertise, hero, mailto, milestones, person, projects } from "@/lib/content";
import { END, OPENING, PX_PER_UNIT, T, clock, landing } from "@/lib/timeline";
import { getLenis, glide, go, unitToY } from "@/lib/scroll";
import { Chip, GitHubIcon, Go, LinkedInIcon, MailIcon, Lines, Roll, Words } from "./ui";
import Console from "./Console";

function Beat({ at, id, children, className = "" }: { at: number[]; id?: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} data-in={at[0]} data-out={at[1]} className={`beat ${className}`}>
      {children}
    </section>
  );
}

const Statement = ({ text }: { text: string }) => (
  <p data-say className="say">
    {text.split(" ").map((w, i) => (
      <span key={i} className="sw">{w} </span>
    ))}
  </p>
);

function buildTimeline(root: HTMLElement) {
  const tl = gsap.timeline({ paused: true, defaults: { ease: "power2.out" } });
  const late = { immediateRender: false };
  root.querySelectorAll<HTMLElement>(".beat").forEach((b) => {
    const a = Number(b.dataset.in) + OPENING, z = Number(b.dataset.out) + OPENING;
    const $ = (s: string) => [...b.querySelectorAll<HTMLElement>(s)];
    if (b.id === "intro") return; // has its own choreography below
    const wi = $(".wi"), wo = $(".wo"), fade = $("[data-fade]"), lines = $("[data-line]"), sw = $(".sw");
    {
      if (wi.length) tl.fromTo(wi, { yPercent: 118 }, { yPercent: 0, duration: 0.3, ease: "power3.out", stagger: { amount: 0.13 } }, a);
      if (fade.length) tl.fromTo(fade, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.24, stagger: { amount: 0.12 } }, a + 0.14);
      if (lines.length) tl.fromTo(lines, { opacity: 0, x: (i) => -26 - i * 16 }, { opacity: 1, x: 0, duration: 0.26, stagger: 0.04 }, a + 0.04);
      if (sw.length) {
        tl.fromTo($("[data-say]"), { opacity: 0 }, { opacity: 1, duration: 0.1 }, a);
        tl.fromTo(sw, { opacity: 0.12 }, { opacity: 1, duration: 0.1, ease: "none", stagger: { amount: 0.38 } }, a + 0.03);
        tl.fromTo($("[data-say]"), { opacity: 1 }, { opacity: 0, duration: 0.18, ...late }, z - 0.22);
      }
      for (const [side, dir] of [["left", -1], ["right", 1]] as const) {
        const s = $(`[data-side=${side}]`);
        if (!s.length) continue;
        tl.fromTo(s, { x: () => dir * window.innerWidth * 0.2, opacity: 0 }, { x: 0, opacity: 1, duration: 0.34, ease: "power3.out" }, a);
        tl.fromTo(s, { x: 0, opacity: 1 }, { x: () => dir * window.innerWidth * 0.2, opacity: 0, duration: 0.26, ease: "power2.in", ...late }, z - 0.28);
      }
    }
    if (wo.length) tl.fromTo(wo, { yPercent: 0 }, { yPercent: -118, duration: 0.2, ease: "power2.in", stagger: { amount: 0.09 }, ...late }, z - 0.32);
    if (fade.length) tl.fromTo(fade, { opacity: 1, y: 0 }, { opacity: 0, y: -14, duration: 0.18, ease: "power1.in", ...late }, z - 0.3);
    if (lines.length) tl.fromTo(lines, { opacity: 1, x: 0 }, { opacity: 0, x: (i) => 14 + i * 12, duration: 0.18, ease: "power1.in", stagger: 0.03, ...late }, z - 0.28);
  });

  // Opening: the name grows until the camera flies through it.
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!still) tl.fromTo("[data-giant]", { scale: 1 }, { scale: 9, duration: OPENING - 0.62, ease: "power2.in" }, 0.04);
  tl.fromTo("[data-giant]", { opacity: 1 }, { opacity: 0, duration: 0.34, ease: "none", ...late }, OPENING - 0.98);
  // Portrait: swept in like a hologram being filled, then falls away with the hero.
  const h0 = T.hero[0] + OPENING, h1 = T.hero[1] + OPENING;
  tl.fromTo("[data-portrait]", { opacity: 0, y: 40, scale: 0.97 }, { opacity: 1, y: 0, scale: 1, duration: 0.42, ease: "power2.out" }, h0 - 0.05);
  tl.fromTo("[data-portrait]", { "--sweep": -30 }, { "--sweep": 100, duration: 0.5, ease: "none" }, h0 - 0.05);
  tl.fromTo("[data-portrait]", { opacity: 1, y: 0 }, { opacity: 0, y: 60, duration: 0.3, ease: "power1.in", ...late }, h1 - 0.34);
  tl.fromTo("[data-links]", { opacity: 1 }, { opacity: 0, duration: 0.3, ease: "none", ...late }, 0.42);

  // Hackathon hours: 32 rolls down to 8.
  const w0 = T.podium[0][0] + OPENING, r0 = T.podium[1][0] + OPENING;
  tl.fromTo("[data-digit=tens]", { yPercent: 0 }, { yPercent: -75, duration: 0.62, ease: "power2.inOut" }, r0 - 0.22);
  tl.fromTo("[data-digit=ones]", { yPercent: 0 }, { yPercent: -80, duration: 0.62, ease: "power2.inOut" }, r0 - 0.16);
  tl.fromTo("[data-tens-col]", { width: "0.62em" }, { width: "0em", duration: 0.28, ease: "power2.inOut" }, r0 + 0.22);
  tl.fromTo("[data-tick]", { yPercent: 0 }, { yPercent: 100, duration: 0.5, ease: "power2.inOut" }, r0 - 0.15);
  tl.fromTo("[data-tab=a]", { opacity: 1 }, { opacity: 0.35, duration: 0.3 }, r0 - 0.05);
  tl.fromTo("[data-tab=b]", { opacity: 0.35 }, { opacity: 1, duration: 0.3 }, r0 - 0.05);
  tl.fromTo("[data-hours]", { opacity: 0, scale: 0.86 }, { opacity: 1, scale: 1, duration: 0.35 }, w0);

  // The console swings from one side to the other between the two roles.
  const a0 = T.roles[0][0] + OPENING, b0 = T.roles[1][0] + OPENING, b1 = T.roles[1][1] + OPENING;
  tl.fromTo("[data-console]", { opacity: 0, rotateY: 46, z: -500, xPercent: 12 }, { opacity: 1, rotateY: 15, z: 0, xPercent: 9, duration: 0.4 }, a0 - 0.1);
  tl.fromTo("[data-console]", { rotateY: 15, xPercent: 9 }, { rotateY: -15, xPercent: -9, duration: 0.55, ease: "power1.inOut", ...late }, b0 - 0.25);
  tl.fromTo("[data-console]", { opacity: 1, z: 0 }, { opacity: 0, z: 420, duration: 0.3, ease: "power2.in", ...late }, b1 - 0.28);
  tl.fromTo("[data-role='0']", { opacity: 1, y: 0 }, { opacity: 0, y: -18, duration: 0.2, ease: "power1.in" }, b0 - 0.2);
  tl.fromTo("[data-role='1']", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.26 }, b0 + 0.06);
  [0, 1].forEach((r) => {
    const s = T.roles[r][0] + OPENING;
    tl.fromTo(`[data-role='${r}'] [data-check]`, { scale: 0 }, { scale: 1, duration: 0.14, stagger: 0.13, ease: "back.out(2)" }, s + 0.42);
    tl.fromTo(`[data-role='${r}'] [data-flow]`, { scaleY: 0 }, { scaleY: 1, duration: 0.6, ease: "none" }, s + 0.3);
  });
  tl.set({}, {}, END + OPENING);
  return tl;
}

export default function Journey() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current!;
    const beats = [...el.querySelectorAll<HTMLElement>(".beat")].map((b) => ({ b, a: Number(b.dataset.in), z: Number(b.dataset.out) }));
    let tl: gsap.core.Timeline;
    const apply = (p: number) => {
      clock.p = p;
      tl.time(p + OPENING);
      for (const { b, a, z } of beats) {
        const on = p >= a - 0.02 && p <= z + 0.02;
        if (b.classList.contains("on") !== on) b.classList.toggle("on", on);
      }
    };
    const ctx = gsap.context(() => {
      gsap.set("#intro .wi", { yPercent: 118 });
      gsap.set("[data-intro]", { opacity: 0, y: 18 });
      tl = buildTimeline(el);
      apply(-OPENING);
      ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (s) => apply(s.progress * (END + OPENING) - OPENING),
        onRefresh: (s) => apply(s.progress * (END + OPENING) - OPENING),
      });
    }, el);

    // Keyboard users can tab into a chapter that is not on screen yet: bring it in.
    const onFocus = (e: FocusEvent) => {
      const beat = (e.target as HTMLElement).closest<HTMLElement>(".beat");
      if (!beat || beat.classList.contains("on")) return;
      glide(unitToY(landing([Number(beat.dataset.in), Number(beat.dataset.out)])));
    };
    // The browser may try to scroll the pinned stage itself to reveal focus.
    const stage = el.firstElementChild as HTMLElement;
    const pin = () => void ((stage.scrollTop = 0), (stage.scrollLeft = 0));
    el.addEventListener("focusin", onFocus);
    stage.addEventListener("scroll", pin);
    return () => {
      el.removeEventListener("focusin", onFocus);
      stage.removeEventListener("scroll", pin);
      ctx.revert();
      getLenis()?.resize();
    };
  }, []);

  const hoverable = {
    onPointerEnter: () => (clock.hover = 1),
    onPointerLeave: () => (clock.hover = 0),
  };

  return (
    <div id="journey" ref={root} style={{ height: `calc(${(END + OPENING) * PX_PER_UNIT * 100}svh + 100svh)` }} className="relative">
      <div className="sticky top-0 h-svh w-full overflow-hidden">
        {/* 1. Opening, then hero */}
        <Beat id="intro" at={T.intro}>
          <div className="absolute inset-x-0 top-[74svh] flex justify-center" data-links>
            <div data-intro className="live flex gap-2 text-[#fff9] md:gap-3">
              <a href={person.github} target="_blank" rel="noreferrer" aria-label="GitHub" className="social"><GitHubIcon /></a>
              <a href={person.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="social"><LinkedInIcon /></a>
              <a href={mailto()} aria-label="Email" className="social"><MailIcon /></a>
            </div>
          </div>
          <div className="absolute inset-0 grid place-items-center">
            <h1 data-giant className="giant text-center"><Lines lines={["Cherish", "John Pinto"]} /></h1>
          </div>
        </Beat>
        <Beat id="hero" at={T.hero}>
          <Portrait className="bottom-0 right-[3vw] w-[min(39vw,70svh)] short:w-[58svh] tall:hidden" />
          <div className="absolute bottom-[8svh] left-[var(--pad)] right-[var(--pad)] wide:bottom-auto wide:left-[8vw] wide:right-auto wide:top-[50svh] wide:-translate-y-1/2 lg:left-[9.5vw]">
            <Portrait className="bottom-[calc(100%-1.5svh)] left-1/2 h-[40svh] -translate-x-1/2 wide:hidden [@media(max-height:700px)]:h-[30svh]" />
            <div data-fade className="relative"><p className="eyebrow mb-[1.6svh] wide:mb-[2.4svh]">{person.roles.join(". ")}</p></div>
            <h2 className="hl hl-long"><Lines lines={hero.title} /></h2>
            <div data-fade><p className="copy mt-[2.4svh] max-w-[34rem] wide:mt-[3.6svh] wide:max-w-[min(41vw,38rem)]">{hero.text}</p></div>
            <div data-fade>
              <div className="live mt-[2.6svh] flex flex-wrap gap-3 wide:mt-[4svh]">
                <Go to="projects" className="btn btn-solid"><span>Explore my work</span></Go>
                <Go to="contact" className="btn btn-line"><span>Let&apos;s connect</span></Go>
              </div>
            </div>
          </div>
        </Beat>

        {/* 2. About */}
        <Beat at={T.aboutTitle}>
          <div className="absolute left-[var(--pad)] top-[36svh] wide:left-[8vw] lg:left-[9.5vw]">
            <p className="eyebrow mb-[2svh]"><Words text="About me" /></p>
            <h2 className="hl hl-long"><Lines lines={about.title} /></h2>
          </div>
        </Beat>
        {about.beats.map((b, i) => (
          <Beat key={b.eyebrow} at={T.about[i]}>
            <div className="absolute left-[var(--pad)] right-[var(--pad)] top-[24svh] wide:left-[8vw] wide:right-auto wide:top-1/2 wide:w-[52vw] wide:-translate-y-1/2 lg:left-[9.5vw] lg:w-[44vw]">
              <p className="eyebrow mb-[1.8svh]" style={b.tone === "ember" ? { color: "var(--color-ember)" } : undefined}><Words text={b.eyebrow} /></p>
              <Statement text={b.text} />
            </div>
          </Beat>
        ))}
        <Beat at={T.split}>
          <div data-side="left" className="absolute left-[var(--pad)] top-[14svh] wide:top-1/2 wide:-translate-y-1/2">
            <p className="label mb-[1.4svh] text-steel">01</p>
            <h3 className="hl">Learn</h3>
            <p className="label mt-[1.6svh] !text-[clamp(0.84rem,1.1vw,1.25rem)] text-slate">Experiment, repeat</p>
          </div>
          <div data-side="right" className="absolute right-[var(--pad)] top-[24svh] text-right wide:top-1/2 wide:-translate-y-1/2">
            <p className="label mb-[1.4svh] text-steel">02</p>
            <h3 className="hl">Build</h3>
            <p className="label mt-[1.6svh] !text-[clamp(0.84rem,1.1vw,1.25rem)] text-slate">Meaningful impact</p>
          </div>
          <p data-fade className="absolute inset-x-[var(--pad)] bottom-[9svh] mx-auto max-w-[44rem] text-balance text-center text-[clamp(1.08rem,1.35vw,1.5rem)] font-medium leading-snug tracking-[-0.02em]">{about.belief}</p>
        </Beat>

        {/* 3. Expertise */}
        <Beat at={T.expertiseTitle}>
          <div className="absolute inset-x-0 top-[45svh] text-center">
            <p className="eyebrow mb-[1.6svh]"><Words text="Six disciplines" /></p>
            <h2 className="hl"><Words text="My Expertise" /></h2>
          </div>
        </Beat>
        {expertise.map((c, i) => (
          <Beat key={c.id} at={T.cats[i]}>
            <h3 className="mid absolute left-[var(--pad)] top-[13svh] wide:top-[44svh]">
              {c.title.map((l) => <span key={l} data-line className="block">{l} </span>)}
            </h3>
            <div data-fade className="absolute inset-x-[var(--pad)] bottom-[17svh] wide:inset-x-auto wide:bottom-auto wide:right-[var(--pad)] wide:top-[13svh]">
              <div className="mb-px flex items-center justify-between gap-6 bg-[#0a0e18f0] pl-3">
                <p className="label">{c.label === "Data" ? "Databases" : c.title.join(" ")}</p>
                <div className="live flex items-center gap-1 text-slate">
                  <button aria-label="Previous discipline" onClick={() => (i ? go(expertise[i - 1].id) : go("expertise"))} className="grid size-10 place-items-center transition-colors hover:text-sky"><ChevronLeft size={18} /></button>
                  <span className="label tabular-nums">{i + 1} / {expertise.length}</span>
                  <button aria-label="Next discipline" onClick={() => go(expertise[i + 1]?.id ?? "experience")} className="grid size-10 place-items-center transition-colors hover:text-sky"><ChevronRight size={18} /></button>
                </div>
              </div>
              <ul className="live grid grid-cols-4 gap-px wide:grid-cols-2" {...hoverable}>
                {c.skills.map((s) => (
                  <li key={s.name} className="tile flex h-[10.5svh] flex-col items-center justify-between px-1 pb-2 pt-2 wide:h-[min(9.2vw,15.6svh)] wide:min-w-[min(10.4vw,20svh)] wide:pb-3 wide:pt-4 short:pb-1 short:pt-1 max-lg:wide:min-w-[15vw]">
                    <div className="flex min-h-0 flex-1 items-center justify-center p-1"><Chip code={s.code} /></div>
                    <span className="text-center text-[clamp(0.7rem,0.86vw,1rem)] font-semibold uppercase leading-tight">{s.name}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Beat>
        ))}

        {/* 4. Experience */}
        <Beat at={T.experienceTitle}>
          <div className="absolute inset-x-0 top-[40svh] text-center">
            <p className="eyebrow mb-[1.6svh]"><Words text="Experience" /></p>
            <h2 className="hl hl-long"><Lines lines={experience.title} /></h2>
          </div>
        </Beat>
        <Console />
        {experience.roles.map((r, i) => (
          <Beat key={r.label} at={T.roles[i]}>
            <div className={`absolute top-[10svh] wide:top-1/2 wide:-translate-y-1/2 ${i ? "right-[var(--pad)] text-right tall:left-[var(--pad)] tall:text-left" : "left-[var(--pad)]"}`}>
              <h3 className="mid">{r.title.map((l) => <span key={l} data-line className="block tall:inline">{l} </span>)}</h3>
              <p data-fade className="mt-[1.4svh] text-[clamp(0.95rem,1.1vw,1.25rem)] font-medium wide:max-w-[16vw]">{r.company}<span className="block text-[#aab3c2] tall:inline"> {r.place}</span></p>
            </div>
          </Beat>
        ))}

        {/* 5. Projects */}
        <Beat at={T.projectsTitle}>
          <div className="absolute inset-x-0 top-[42svh] text-center">
            <p className="eyebrow mb-[1.6svh]"><Words text="Selected work" /></p>
            <h2 className="hl"><Words text="Featured Projects" /></h2>
          </div>
        </Beat>
        {projects.map((p, i) => <Project key={p.id} i={i} hoverable={hoverable} />)}

        {/* 6. Milestones */}
        <Beat at={T.milestonesTitle}>
          <div className="absolute inset-x-0 top-[30svh] text-center">
            <p className="eyebrow mb-[1.6svh]"><Words text="Achievements" /></p>
            <h2 className="hl hl-long"><Lines lines={milestones.title} /></h2>
          </div>
        </Beat>
        <Podium />
      </div>
    </div>
  );
}

function Project({ i, hoverable }: { i: number; hoverable: object }) {
  const p = projects[i];
  const [tab, setTab] = useState<"overview" | "build">("overview");
  const right = i % 2 === 1;
  return (
    <Beat at={T.projects[i]}>
      {/* Hovering the hologram's half of the screen energises it */}
      <div aria-hidden className={`live absolute top-[14svh] hidden h-[66svh] w-[50vw] wide:block ${right ? "left-0" : "right-0"}`} {...hoverable} />
      <article className={`absolute inset-x-[var(--pad)] bottom-[17svh] wide:inset-x-auto wide:bottom-auto wide:top-[14svh] short:top-[5svh] wide:w-[44vw] lg:w-[38vw] ${right ? "wide:right-[var(--pad)]" : "wide:left-[var(--pad)]"}`}>
        <p data-fade className="label mb-[1.4svh] text-steel">{String(i + 1).padStart(2, "0")}</p>
        <h3 className={`hl ${p.id === "olavinahalli" || p.id === "floodshield" ? "hl-long" : ""}`}><Lines lines={p.title.map((t) => t.replace("\u00ad", ""))} /></h3>
        <p className="eyebrow mt-[1.4svh] max-w-[30em] !text-[clamp(0.9rem,1.18vw,1.35rem)]"><Words text={p.subtitle} /></p>
        <div data-fade className="live mt-[2.6svh] flex gap-1 wide:mt-[4svh] short:mt-[2svh]" role="tablist" aria-label={`${p.label} details`}>
          {(["overview", "build"] as const).map((k) => (
            <button
              key={k}
              role="tab"
              id={`${p.id}-${k}`}
              aria-selected={tab === k}
              aria-controls={`${p.id}-panel`}
              tabIndex={tab === k ? 0 : -1}
              onClick={() => setTab(k)}
              onKeyDown={(e) => {
                if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
                const next = tab === "overview" ? "build" : "overview";
                setTab(next);
                document.getElementById(`${p.id}-${next}`)?.focus();
              }}
              className={`label min-h-9 rounded-[2px] px-4 py-2 transition-colors duration-300 ${tab === k ? "bg-white text-[#05070d]" : "bg-cell text-[#a9b1c0] hover:bg-sky hover:text-[#00131f]"}`}
            >
              {k === "overview" ? "Overview" : "How it's built"}
            </button>
          ))}
        </div>
        <div data-fade id={`${p.id}-panel`} role="tabpanel" aria-labelledby={`${p.id}-${tab}`} className="mt-[1.8svh] grid wide:mt-[2.4svh]">
          {/* Both texts share one grid cell, so switching never moves the layout */}
          {(["overview", "build"] as const).map((k) => (
            <p key={k} aria-hidden={tab !== k} className={`copy col-start-1 row-start-1 max-w-[34rem] transition-all duration-500 ${tab === k ? "" : "translate-y-3 opacity-0"}`}>{p[k]}</p>
          ))}
        </div>
        <dl data-fade className="mt-[2svh] max-w-[34rem] lg:max-w-[min(34rem,31vw)] border-l border-[#3a4252] pl-4 wide:mt-[3.6svh] short:mt-[2svh] wide:pl-6">
          {p.stack.map(([k, v]) => (
            <div key={k} className="label flex justify-between gap-6 py-[0.45svh] wide:py-[0.75svh] short:py-0">
              <dt className="text-slate">{k}</dt>
              <dd className="text-right">{v}</dd>
            </div>
          ))}
        </dl>
      </article>
    </Beat>
  );
}

function Podium() {
  const digit = "block h-[1em] leading-none";
  return (
    <>
      {/* The number persists across both beats while everything around it swaps */}
      <Beat at={[T.podium[0][0], T.podium[1][1]]}>
        <div data-hours className="absolute inset-x-0 top-[47svh] flex flex-col items-center" aria-hidden>
          <div data-fade className="flex h-[1em] overflow-hidden text-[min(17vw,29svh)] font-semibold leading-none tracking-[-0.05em] tabular-nums tall:text-[min(38vw,24svh)]">
            <span data-tens-col className="block overflow-hidden text-center"><span data-digit="tens" className="block">{["3", "2", "1", "\u00a0"].map((d) => <span key={d} className={digit}>{d}</span>)}</span></span>
            <span className="block w-[0.62em] overflow-hidden text-center"><span data-digit="ones" className="block">{["2", "1", "0", "9", "8"].map((d) => <span key={d} className={digit}>{d}</span>)}</span></span>
          </div>
          <p data-fade className="eyebrow mt-[1svh] !text-white">Hours</p>
        </div>
        <div data-fade className="absolute right-[var(--pad)] top-1/2 hidden -translate-y-1/2 gap-5 text-right wide:flex">
          <div className="live flex flex-col justify-between gap-[7svh]">
            {milestones.podium.map((m, i) => (
              <button key={m.label} data-tab={i ? "b" : "a"} onClick={() => glide(unitToY(landing(T.podium[i])))} className="label"><Roll tone="#12abfb">{m.label}</Roll></button>
            ))}
          </div>
          <div className="relative w-px bg-[#2a303c]"><span data-tick className="absolute -inset-x-px top-0 block h-1/2"><span className="block h-full w-[3px] bg-sky" /></span></div>
        </div>
      </Beat>
      {milestones.podium.map((m, i) => (
        <Beat key={m.label} at={T.podium[i]}>
          <div className="absolute inset-x-0 top-[17svh] text-center">
            <p className="eyebrow mb-[1.6svh]"><Words text={`${m.event} ${m.year}`} /></p>
            <h3 className="hl" style={{ fontSize: "calc(var(--hl) * 1.25)" }}><Words text={m.place} /></h3>
            <p className="sr-only">{i ? "8" : "32"} hours</p>
          </div>
          <p data-fade className="label absolute left-[var(--pad)] top-1/2 max-w-[18em] -translate-y-1/2 !text-[clamp(0.84rem,1.1vw,1.25rem)] !font-medium text-slate tall:inset-x-0 tall:top-[37svh] tall:mx-auto tall:text-center">
            {m.note}<br />St Aloysius (Deemed to be University), Mangaluru
          </p>
        </Beat>
      ))}
    </>
  );
}

/** Cut-out photo beside the headline. Rendered once per layout; CSS shows one. */
function Portrait({ className }: { className: string }) {
  return (
    <div className={`portrait absolute ${className}`}>
      <div data-portrait>
        <img src="/cherish.webp" width={731} height={904} alt={`Portrait of ${person.name}`} fetchPriority="high" draggable={false} />
      </div>
    </div>
  );
}
