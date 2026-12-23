import type { Metadata } from "next";
import MeydanDemo from "../mobile/MeydanDemo";

export const metadata: Metadata = {
  title: "Meydan, live · Muhammad Anas",
  description: "Try my Android ground-booking app in the browser: the player app and the owner app, linked live.",
};

export default function MeydanPage() {
  return <MeydanDemo />;
}
