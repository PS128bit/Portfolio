import type { Metadata } from "next";
import "@fontsource-variable/archivo/wdth.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Muhammad Anas, designer and frontend engineer",
  description:
    "Portfolio of Muhammad Anas: data stories, client websites and Android apps, designed and built in Islamabad.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
