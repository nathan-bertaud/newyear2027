import { CATEGORIES } from "@/data/ceremony";
import type { Honours as HonoursData, Leader } from "@/lib/protocol";

const list = new Intl.ListFormat("fr");
const MAX_NAMES = 2;

function names({ names }: Leader) {
  const others = names.length - MAX_NAMES;
  if (others <= 0) return list.format(names);
  return list.format([...names.slice(0, MAX_NAMES), `${others} autre${others > 1 ? "s" : ""}`]);
}

const count = (n: number, one: string, many: string) => `${n} ${n > 1 ? many : one}`;

/** Podium du mini-jeu et mentions calculées pendant la soirée. */
export function Honours({ honours }: { honours: HonoursData }) {
  const { runners, picks, changes, claps } = honours;
  const mentions = [
    picks && { title: "Meilleur pronostic", who: names(picks), detail: `${count(picks.value, "gagnant trouvé", "gagnants trouvés")} sur ${CATEGORIES.length}` },
    changes && { title: "Le plus hésitant", who: names(changes), detail: count(changes.value, "vote modifié", "votes modifiés") },
    claps && { title: "Meilleur public", who: names(claps), detail: count(claps.value, "applaudissement", "applaudissements") },
  ].filter((m) => m !== null);

  if (!runners.length && !mentions.length) return <p>Aucune mention ce soir.</p>;
  return (
    <div className="honours">
      {runners.length > 0 && (
        <div>
          <p className="counter">Meilleur coureur</p>
          <ol className="podium">
            {runners.map((r, i) => (
              <li key={r.name} data-rank={i + 1}>
                <strong>{r.name}</strong>
                <span>{r.meters} m</span>
                <b>{i + 1}</b>
              </li>
            ))}
          </ol>
        </div>
      )}
      {mentions.length > 0 && (
        <ul className="awards">
          {mentions.map((m) => (
            <li key={m.title}>
              <span>{m.title}</span>
              <strong>{m.who}</strong>
              <span>{m.detail}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
