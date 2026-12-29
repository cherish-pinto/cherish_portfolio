"use client";
import { useState } from "react";
import { expertise, mailto, person, projects } from "@/lib/content";
import { Arrow, Go, Mark, Roll } from "./ui";

export default function Footer() {
  const [msg, setMsg] = useState("");
  const head = "label mb-5 !text-[clamp(0.88rem,0.96vw,1.08rem)]";
  const list = "space-y-1 text-[clamp(0.98rem,1.04vw,1.18rem)] font-light text-[#8791a2] [&_a]:inline-block [&_a]:py-1";
  const ext = { target: "_blank", rel: "noreferrer" };
  return (
    <footer className="relative z-10 overflow-hidden bg-black px-[var(--pad)] pb-8 pt-[12svh]">
      <Mark mono className="pointer-events-none absolute -bottom-[18%] left-[28%] h-[115%] w-auto text-[#07090d]" />
      <div className="relative grid grid-cols-2 gap-x-8 gap-y-14 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <div className="max-md:col-span-2">
          <h2 className={head}>Based in</h2>
          <address className="mid not-italic text-steel">{person.location.map((l) => <span key={l} className="block">{l}</span>)}</address>
        </div>
        <nav aria-label="Explore">
          <h2 className={head}>Explore</h2>
          <ul className={list}>
            {["about", "experience", "milestones", "certifications", "education"].map((id) => <li key={id}><Go to={id}><Roll>{id[0].toUpperCase() + id.slice(1)}</Roll></Go></li>)}
          </ul>
        </nav>
        <nav aria-label="Projects">
          <h2 className={head}>Projects</h2>
          <ul className={list}>{projects.map((p) => <li key={p.id}><Go to={p.id}><Roll>{p.label}</Roll></Go></li>)}</ul>
        </nav>
        <nav aria-label="Expertise">
          <h2 className={head}>Expertise</h2>
          <ul className={list}>{expertise.map((e) => <li key={e.id}><Go to={e.id}><Roll>{e.title.join(" ")}</Roll></Go></li>)}</ul>
        </nav>

        <form
          className="max-md:col-span-2 md:max-w-[31vw]"
          onSubmit={(e) => {
            e.preventDefault();
            window.location.href = mailto(msg.trim());
          }}
        >
          <label htmlFor="msg" className={`${head} block`}>Have an idea?<br />Send me a message</label>
          <div className="group flex items-center border-b border-[#2a303c] transition-colors focus-within:border-sky">
            <input id="msg" value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Your message" className="min-w-0 flex-1 bg-transparent py-4 text-base outline-none placeholder:text-steel" />
            <button aria-label="Write this message in your email app" className="grid size-11 place-items-center text-slate transition-all duration-300 hover:-translate-y-1 hover:translate-x-1 hover:text-sky"><Arrow className="size-6" /></button>
          </div>
          <p className="mt-3 text-[0.9rem] text-steel">Opens in your email app, ready to send.</p>
        </form>
        <div className="hidden md:block" />
        <div>
          <h2 className={head}>Contact</h2>
          <ul className={list}>
            <li><a href={mailto()}><Roll>Email me</Roll></a></li>
            <li><a href={`tel:${person.phone.replace("-", "")}`}><Roll>{person.phone}</Roll></a></li>
          </ul>
        </div>
        <div>
          <h2 className={head}>Connect</h2>
          <ul className={list}>
            <li><a href={person.linkedin} {...ext}><Roll>LinkedIn</Roll></a></li>
            <li><a href={person.github} {...ext}><Roll>GitHub</Roll></a></li>
          </ul>
        </div>
      </div>
      <div className="relative mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-[#12151c] pt-7 text-[0.94rem] font-light text-[#7d8798]">
        <span>© 2026 {person.name}</span>
        <span className="max-md:hidden">{person.roles.join(" | ")}</span>
        <Go to="top"><Roll>Back to top</Roll></Go>
      </div>
    </footer>
  );
}
