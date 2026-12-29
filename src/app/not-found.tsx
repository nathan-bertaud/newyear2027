import Link from "next/link";
import { Curtain } from "@/components/Curtain";
import { Statuette } from "@/components/Statuette";
import { JOKES } from "@/data/jokes";

export default function NotFound() {
  return (
    <main className="phone phone-center">
      <Curtain />
      <Statuette />
      <h1>Page introuvable</h1>
      <p>{JOKES.notFound}</p>
      <Link className="link" href="/">Retourner dans la salle</Link>
    </main>
  );
}
