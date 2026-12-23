import type { Metadata } from "next";
import KinnectDemo from "../mobile/KinnectDemo";

export const metadata: Metadata = {
  title: "Kinnect, live · Muhammad Anas",
  description: "Try my Android social app in the browser: feed, reactions, comments, stories, chat, calls and marketplace.",
};

export default function KinnectPage() {
  return <KinnectDemo />;
}
