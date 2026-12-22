import type { Metadata } from "next";
import LeagueDemo from "./LeagueDemo";

export const metadata: Metadata = {
  title: "ApexUCL, live · Muhammad Anas",
  description:
    "The league engine from my ApexUCL desktop app, rebuilt for the browser. Change any 2025/26 Champions League score and watch the 36-club table re-rank.",
};

export default function ApexUCLPage() {
  return <LeagueDemo />;
}
