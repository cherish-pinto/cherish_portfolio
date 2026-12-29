/**
 * The pinned journey is one long scroll timeline measured in "units".
 * Overlays (GSAP), the progress bar and the WebGL scene all read the same clock,
 * so changing a number here moves text, bar and camera together.
 */
export const PX_PER_UNIT = 0.95; // viewport heights per unit

/** The opening (galaxy and name) runs in negative units, from -OPENING to 0. */
export const OPENING = 1.6;

const CAT = 0.95;
const PROJ = 1.55;

export const T = {
  intro: [-OPENING - 1, -0.62],
  hero: [-0.55, 0.92],
  aboutTitle: [0.95, 1.95],
  about: [
    [2.0, 3.0],
    [3.0, 4.0],
    [4.0, 5.05],
  ],
  split: [5.05, 6.25],
  expertiseTitle: [6.2, 7.35],
  cats: Array.from({ length: 6 }, (_, i) => [7.4 + i * CAT, 7.4 + (i + 1) * CAT]),
  /** The processor leaves the motherboard... */
  pop: [13.1, 13.85],
  experienceTitle: [13.85, 14.95],
  roles: [
    [15.0, 16.35],
    [16.35, 17.7],
  ],
  projectsTitle: [17.7, 18.75],
  /** ...breaks into tiles, and the tiles bind to the first project. */
  shatter: [18.55, 19.1],
  bind: [19.05, 19.85],
  projects: Array.from({ length: 4 }, (_, i) => [19.3 + i * PROJ, 19.3 + (i + 1) * PROJ]),
  milestonesTitle: [25.5, 26.55],
  podium: [
    [26.6, 27.8],
    [27.8, 29.1],
  ],
};
export const END = 29.5;

/** The 14 cells of the progress bar, in order. */
export const CELLS = [...T.cats, ...T.roles, ...T.projects, ...T.podium];
export const GROUPS = [
  { from: 0, to: 6, start: T.expertiseTitle[0], end: T.cats[5][1] },
  { from: 6, to: 8, start: T.roles[0][0] - 0.35, end: T.roles[1][1] },
  { from: 8, to: 12, start: T.projects[0][0] - 0.35, end: T.projects[3][1] },
  { from: 12, to: 14, start: T.podium[0][0] - 0.35, end: END },
];

/** Where a jump should land so that a beat is fully entered. */
export const landing = (beat: number[]) => beat[0] + (beat[1] - beat[0]) * 0.5;

/** Shared mutable clock. Plain object on purpose: it changes every frame. */
export const clock = {
  /** journey progress in units */
  p: -OPENING,
  /** contact scene progress 0..1 */
  contact: 0,
  /** which scene is on screen */
  view: "journey" as "journey" | "contact" | "none",
  /** pointer, -1..1 */
  mx: 0,
  my: 0,
  /** 0..1 pulse raised while a skill tile or project is hovered */
  hover: 0,
  /** 0..1 intro progress after loading */
  intro: 0,
};

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const range = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
export const smooth = (v: number, a: number, b: number) => {
  const t = range(v, a, b);
  return t * t * (3 - 2 * t);
};
