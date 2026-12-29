const COLORS = ["#ffd36b", "#f6ead0", "#e0445c", "#d9a441", "#7fc4b0"];

// Dispersion déterministe : même rendu serveur et client.
const PIECES = Array.from({ length: 70 }, (_, i) => ({
  left: `${(i * 61.8) % 100}%`,
  background: COLORS[i % COLORS.length],
  animationDelay: `${((i * 37) % 100) / 40}s`,
  animationDuration: `${3 + ((i * 53) % 100) / 40}s`,
}));

export function Confetti() {
  return (
    <div className="confetti" aria-hidden>
      {PIECES.map((style, i) => (
        <i key={i} style={style} />
      ))}
    </div>
  );
}
