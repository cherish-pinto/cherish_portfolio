import type { Metadata, Viewport } from "next";
import "@fontsource-variable/host-grotesk";
import "@fontsource-variable/space-grotesk";
import "./globals.css";
import { hero, person } from "@/lib/content";

const title = `${person.name} | ${person.roles.join(", ")}`;

export const metadata: Metadata = {
  title,
  description: hero.text,
  openGraph: { title, description: hero.text, type: "profile" },
};
export const viewport: Viewport = { themeColor: "#010207", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <noscript>
          <style>{`.loader{display:none!important}.beat{position:relative!important;opacity:1!important;min-height:100vh}#journey{height:auto!important}#journey>div{position:relative!important;height:auto!important}`}</style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
