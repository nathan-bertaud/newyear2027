import type { Metadata } from "next";
import { Statuettes } from "@/components/Statuettes";

export const metadata: Metadata = { title: "Les statuettes", robots: { index: false } };

export default function Page() {
  return <Statuettes />;
}
