import type { Metadata } from "next";
import { BigScreen } from "@/components/BigScreen";

export const metadata: Metadata = { title: "Grand écran" };

export default function Page() {
  return <BigScreen />;
}
