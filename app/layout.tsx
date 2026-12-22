import type { Metadata, Viewport } from "next";
import "@fontsource-variable/archivo/wdth.css";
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
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
