/** Statuette maison : chapeau pointu et bouteille de champagne. */
export function Statuette({ className = "" }: { className?: string }) {
  return (
    <svg className={`statuette ${className}`} viewBox="0 -4 120 264" aria-hidden>
      <defs>
        <linearGradient id="or" x1="0" x2="1">
          <stop offset="0" stopColor="#8f5a14" />
          <stop offset=".35" stopColor="#ffe39a" />
          <stop offset=".6" stopColor="#dda032" />
          <stop offset="1" stopColor="#7d4a0d" />
        </linearGradient>
      </defs>
      <g fill="url(#or)">
        <path d="M60 2 76 42H44Z" />
        <circle cx="60" cy="3" r="5" />
        <ellipse cx="60" cy="54" rx="15" ry="18" />
        <path d="M53 68h14v10H53z" />
        <path d="M30 88q30-20 60 0l-8 46q-4 14-4 28l-3 46H63l-3-52-3 52H45l-3-46q0-14-4-28Z" />
        <path d="M32 86q-14 22-4 44l22 8 3-9-16-8q-4-14 4-26Z" />
        <path d="M88 86q14 22 4 44l-22 8-3-9 16-8q4-14-4-26Z" />
        <path d="M42 206h36v9H42z" />
      </g>
      <path d="M56 92h8v20q7 5 7 14v30H49v-30q0-9 7-14Z" fill="#1f4a34" />
      <path d="M55 88h10v12H55z" fill="#f6ead0" />
      <path d="M49 130h22v14H49z" fill="#f6ead0" />
      <path d="M34 215h52l6 41H28Z" fill="#1c0508" />
      <path d="M40 228h40v13H40z" fill="url(#or)" />
    </svg>
  );
}
