import type Lenis from "lenis";
import { END, OPENING, T, landing } from "./timeline";

let lenis: Lenis | null = null;
export const setLenis = (l: Lenis | null) => void (lenis = l);
export const getLenis = () => lenis;

/** Named destinations: journey beats by unit, everything else by element id. */
export const TARGETS: Record<string, number> = {
  top: -OPENING,
  about: landing(T.aboutTitle),
  expertise: landing(T.expertiseTitle),
  experience: landing(T.experienceTitle),
  projects: landing(T.projectsTitle),
  milestones: landing(T.milestonesTitle),
  ...Object.fromEntries(["agrimate", "floodshield", "olavinahalli", "swatch-city"].map((id, i) => [id, landing(T.projects[i])])),
  ...Object.fromEntries(["languages", "frontend", "backend", "databases", "ai", "tools"].map((id, i) => [id, landing(T.cats[i])])),
};

export function unitToY(unit: number) {
  const el = document.getElementById("journey");
  if (!el) return 0;
  const top = el.getBoundingClientRect().top + window.scrollY;
  return top + ((unit + OPENING) / (END + OPENING)) * (el.offsetHeight - window.innerHeight);
}

export function jump(y: number) {
  if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
  else window.scrollTo(0, y);
}

export function glide(y: number) {
  if (lenis) lenis.scrollTo(y, { duration: 1.1, force: true });
  else window.scrollTo(0, y);
}

export function targetY(id: string): number | null {
  if (id in TARGETS) return unitToY(TARGETS[id]);
  const el = document.getElementById(id);
  if (!el) return null;
  // The contact scene is pinned: land on its finished state, not its first frame.
  const extra = id === "contact" ? el.offsetHeight - window.innerHeight : 0;
  return el.getBoundingClientRect().top + window.scrollY + extra;
}

/** Navigate by name; Shutter listens and covers the cut for long distances. */
export function go(id: string) {
  window.dispatchEvent(new CustomEvent("portfolio:go", { detail: id }));
}
