"use client";
import type { ReactNode } from "react";
import { go } from "@/lib/scroll";

/** Two interlocking brackets: a C and a J turned into code. */
export function Mark({ className, mono }: { className?: string; mono?: boolean }) {
  return (
    <svg viewBox="8 8 48 48" className={className} aria-hidden>
      <path d="M47 10H26L10 26v14h11v-9l10-10h16z" fill={mono ? "currentColor" : "#12abfb"} />
      <path d="M17 54h21l16-16V24H43v9L33 43H17z" fill={mono ? "currentColor" : "#1257c4"} />
    </svg>
  );
}

export function Arrow({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
      <path d="M2 2h20v20M22 2 3 21" />
    </svg>
  );
}

/** Words behind individual clips, so they can rise in and leave on scroll. */
export function Words({ text }: { text: string }) {
  const words = text.split(" ");
  return words.map((w, i) => (
    <span key={i}>
      <span className="mask">
        <span className="wo">
          <span className="wi">{w}</span>
        </span>
      </span>
      {i < words.length - 1 ? " " : null}
    </span>
  ));
}
export function Lines({ lines }: { lines: string[] }) {
  return lines.map((l) => (
    <span key={l} className="block">
      <Words text={l} />{" "}
    </span>
  ));
}

export function Roll({ children, tone }: { children: ReactNode; tone?: string }) {
  return (
    <span className="roll" style={tone ? ({ "--roll": tone } as React.CSSProperties) : undefined}>
      <span>{children}</span>
      <span aria-hidden>{children}</span>
    </span>
  );
}

export function Go({ to, children, className, onClick, ...rest }: { to: string; onClick?: () => void } & Omit<React.ComponentProps<"a">, "href" | "onClick">) {
  return (
    <a
      href={`#${to}`}
      className={className}
      onClick={(e) => {
        e.preventDefault();
        onClick?.();
        go(to);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}

/** Isometric chip carrying a short code, drawn once per technology. */
export function Chip({ code }: { code: string }) {
  const size = code.length > 3 ? 11 : code.length > 2 ? 13 : 18;
  return (
    <svg viewBox="0 0 100 78" className="chip h-full w-auto" aria-hidden>
      <g fill="none" stroke="#5f9dff" strokeWidth="1" strokeLinejoin="round">
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <line x1={17 + i * 8} y1={43 + i * 4.6} x2={11 + i * 8} y2={46.4 + i * 4.6} />
            <line x1={83 - i * 8} y1={43 + i * 4.6} x2={89 - i * 8} y2={46.4 + i * 4.6} />
            <line x1={17 + i * 8} y1={33 - i * 4.6} x2={11 + i * 8} y2={29.6 - i * 4.6} />
            <line x1={83 - i * 8} y1={33 - i * 4.6} x2={89 - i * 8} y2={29.6 - i * 4.6} />
          </g>
        ))}
        <path className="face" d="M12 36 50 14 88 36v8L50 66 12 44z" fill="#0b2a78" />
        <path className="face" d="M12 36 50 58 88 36 50 14z" fill="#123fae" />
        <path d="M50 58v8" />
        <path d="M22 36 50 19.8 78 36 50 52.2z" strokeOpacity=".55" />
      </g>
      <text transform="matrix(.866 .5 -.866 .5 50 36)" textAnchor="middle" dominantBaseline="central" fontSize={size} fontWeight="700" letterSpacing="-.5" fill="#eaf2ff" fontFamily="var(--font-sans)">
        {code}
      </text>
    </svg>
  );
}

export const GitHubIcon = () => (
  <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden>
    <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
  </svg>
);
export const LinkedInIcon = () => (
  <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden>
    <path fillRule="evenodd" d="M1.6.5h12.8c.6 0 1.1.5 1.1 1.1v12.8c0 .6-.5 1.1-1.1 1.1H1.6c-.6 0-1.1-.5-1.1-1.1V1.6C.5 1 1 .5 1.6.5zM2.8 6.2v7h2.3v-7zM3.95 2.7a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6zM6.5 6.2v7h2.3V9.7c0-1 .4-1.6 1.2-1.6s1.1.6 1.1 1.6v3.5h2.3V9.1c0-2-1-3.1-2.6-3.1-1 0-1.700.5-2 1.100v-.9z" />
  </svg>
);
export const MailIcon = () => (
  <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden>
    <path d="M1.500 2h13c.8 0 1.500.7 1.500 1.500v.6L8.600 9.300a1 1 0 0 1-1.200 0L0 4.100v-.6C0 2.700.7 2 1.500 2zM0 5.900l6.600 4.600c.8.6 2 .6 2.800 0L16 5.900v6.600c0 .8-.7 1.500-1.500 1.500h-13C.7 14 0 13.300 0 12.500z" />
  </svg>
);
