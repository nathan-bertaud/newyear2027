import { CATEGORIES } from "@/data/ceremony";
import { winnersOf, type Tally } from "@/lib/steps";

export function Awards({ results }: { results: Record<string, Tally> }) {
  return (
    <ol className="awards">
      {CATEGORIES.map((category) => (
        <li key={category.id}>
          <span>{category.title}</span>
          <strong>{winnersOf(category, results[category.id]).map((n) => n.name).join(" et ") || "Personne"}</strong>
        </li>
      ))}
    </ol>
  );
}
