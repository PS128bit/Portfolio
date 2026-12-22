import type { Metadata, Viewport } from "next";
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource-variable/big-shoulders-display";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource/silkscreen/400.css";
import "./globals.css";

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
    <html lang="en">
      <head>
        {/* Turns on scroll animations only when JavaScript runs, so the page still shows without it */}
        <script dangerouslySetInnerHTML={{ __html: "var d=document.documentElement;d.classList.add('js');try{if(sessionStorage.getItem('ma-seen'))d.classList.add('seen')}catch(e){}" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
