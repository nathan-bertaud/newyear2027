import { CATEGORIES } from "@/data/ceremony";
import { namesOf, winnersOf, type Tally } from "@/lib/steps";

export function Awards({ results }: { results: Record<string, Tally> }) {
  return (
    <ol className="awards">
      {CATEGORIES.map((category) => (
        <li key={category.id}>
          <span>{category.title}</span>
          <strong>{namesOf(winnersOf(category, results[category.id])).join(" et ") || "Personne"}</strong>
        </li>
      ))}
    </ol>
  );
}
