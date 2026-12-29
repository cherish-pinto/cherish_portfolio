"use client";
import { Box, Check, Code2, Database, FileCode2, GitBranch, LayoutGrid, MapPin, Settings, Terminal } from "lucide-react";
import { experience } from "@/lib/content";
import { T } from "@/lib/timeline";

const RAIL = [LayoutGrid, Code2, FileCode2, Database, GitBranch, Terminal, Box];

/** A tilted workspace floating over the globe. Both roles live in the same
 *  frame; the timeline cross-fades their panels as it swings around. */
export default function Console() {
  return (
    <section data-in={T.roles[0][0] - 0.1} data-out={T.roles[1][1]} className="beat">
      <div className="absolute inset-0 [perspective:1500px]">
        <span id="pin-label" className="absolute left-0 top-0 opacity-0 transition-opacity duration-500 tall:hidden">
          <span className="label absolute left-3 top-3 flex items-center gap-1 whitespace-nowrap bg-[#04070ecc] px-2 py-1"><MapPin size={11} className="text-sky" />Mangaluru</span>
        </span>
        <div data-console className="absolute inset-x-[var(--pad)] bottom-[17svh] top-[23svh] flex overflow-hidden rounded-md border border-[#1d2a47] bg-gradient-to-br from-[#16264d42] to-[#05080f66] wide:inset-x-[21vw] wide:bottom-[8svh] wide:top-[8svh] lg:inset-x-[23vw]">
          <div className="hidden w-[3.4vw] shrink-0 flex-col items-center gap-[2.6svh] border-r border-[#141c2e] bg-[#05080fe0] py-[3svh] text-[#7d8798] lg:flex" aria-hidden>
            {RAIL.map((I, i) => (
              <span key={i} className={`grid size-[2.3vw] place-items-center rounded-[4px] ${i === 1 ? "bg-[#0b5f8f] text-white" : ""}`}><I size={17} strokeWidth={1.5} /></span>
            ))}
            <Settings size={17} strokeWidth={1.5} className="mt-auto" />
          </div>
          <div className="relative flex-1">
            {experience.roles.map((r, i) => (
              <div key={r.label} data-role={i} className="absolute inset-0 flex flex-col justify-between gap-3 p-3 wide:p-[1.4vw]">
                <div className="flex items-start justify-between gap-3">
                  <div className="bg-[#04070eeb] px-4 py-3 tall:hidden short:py-1.5">
                    <p className="text-[clamp(0.92rem,1.06vw,1.2rem)] font-semibold">{r.company}</p>
                    <p className="label mt-1 text-slate">{r.place}</p>
                  </div>
                  <p className="label bg-[#04070eeb] px-4 py-3 text-right tall:ml-auto tall:py-2 !text-[clamp(0.8rem,0.92vw,1.05rem)] tabular-nums">{r.from} – {r.to}</p>
                </div>

                <div className="flex flex-1 flex-col justify-end gap-3 wide:flex-row wide:items-start wide:justify-between wide:gap-0 wide:pt-[4svh] short:pt-1.5">
                  <div className="bg-[#04070eeb] px-4 py-3 wide:w-[12vw] wide:py-4 short:hidden squat:hidden">
                    <p className="label mb-3 tall:hidden">{r.flowTitle}</p>
                    <ol className="relative flex justify-between gap-2 wide:flex-col wide:gap-[2.4svh]">
                      <span aria-hidden className="absolute bottom-3 left-[4px] top-3 w-px bg-[#24303f] tall:hidden"><span data-flow className="block h-full origin-top bg-[#6ee787]" /></span>
                      {r.flow.map((f) => (
                        <li key={f} className="relative flex items-center gap-2 text-[clamp(0.78rem,0.96vw,1.1rem)] font-medium wide:gap-3">
                          <span aria-hidden className="size-[9px] shrink-0 rounded-full border-2 border-[#6ee787] bg-[#04070e] tall:hidden" />{f}
                        </li>
                      ))}
                    </ol>
                  </div>
                  <div className="bg-[#04070eeb] px-4 py-4 wide:w-[19vw] short:ml-auto short:w-[30vw] short:px-2 short:py-2">
                    <p className="label mb-3 short:mb-1.5">What I did</p>
                    <ul className="space-y-2 short:space-y-1">
                      {r.points.map((t) => (
                        <li key={t} className="flex justify-between gap-3 border border-[#1a2131] text-[clamp(0.87rem,0.98vw,1.12rem)] leading-snug text-[#c9d0dc] short:text-[0.72rem] short:leading-tight">
                          <span className="p-3 tall:p-2.5 max-[380px]:tall:p-1.5 short:p-1.5">{t}</span>
                          <span className="grid w-8 shrink-0 place-items-center bg-[#123321] wide:w-[2vw]"><span data-check className="grid size-full place-items-center bg-[#6ee787] text-[#04210f]"><Check size={14} strokeWidth={3} /></span></span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
