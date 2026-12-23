import type { Metadata, Viewport } from "next";
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource-variable/big-shoulders-display";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource/silkscreen/400.css";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";

export const metadata: Metadata = {
  title: "Muhammad Anas, designer and frontend engineer",
  description:
    "Portfolio of Muhammad Anas: data stories, client websites and Android apps, designed and built in Islamabad.",
};

export const viewport: Viewport = {
  themeColor: "#0a3a2b",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Runs before the page paints: turns on scroll animations, skips the intro on repeat visits and sets the light or dark theme.
            These change the <html> tag before React loads, hence suppressHydrationWarning above. */}
        <script dangerouslySetInnerHTML={{ __html: "var d=document.documentElement;d.classList.add('js');try{if(sessionStorage.getItem('ma-seen'))d.classList.add('seen');var t=localStorage.getItem('ma-theme');if(!t)t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';d.dataset.theme=t}catch(e){}" }} />
      </head>
      <body>
        {children}
        {/* Vercel Web Analytics: page views and visitors, no cookies */}
        <Analytics />
      </body>
    </html>
  );
}
