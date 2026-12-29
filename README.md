# Cherish John Pinto: portfolio

Next.js, TypeScript, Tailwind CSS, three.js, GSAP ScrollTrigger and Lenis.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

| Change | File |
| --- | --- |
| Any text, link, skill, project or certificate | `src/lib/content.ts` |
| Order and length of each scroll chapter | `src/lib/timeline.ts` |
| Colours and type sizes | `src/app/globals.css` |
| Portrait photo (transparent) | `public/cherish.webp` |
| Processor that pops out, shatters and binds to Agrimate | `src/gl/core.ts` |
| Spinning galaxy behind the whole journey | `src/gl/galaxy.ts` |
| Camera and globe moves | `src/gl/stage.ts` |
| The compute board and project holograms | `src/gl/board.ts`, `src/gl/projects.ts` |

`npm run landmask` regenerates `public/landmask.png`, the map behind the dotted globe
(Natural Earth data, public domain).

When a project gets a public repository, add its URL in `content.ts` and a link in the
`Project` component in `src/components/Journey.tsx`. None are linked today because no
repository URLs were provided.
