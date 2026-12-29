import { Seal } from "./Seal";

export function Envelope({ open = false }: { open?: boolean }) {
  return (
    <div className="envelope" data-open={open} aria-hidden>
      <svg viewBox="0 0 600 380">
        <defs>
          <linearGradient id="papier" x2=".3" y2="1">
            <stop offset="0" stopColor="#fbf6ec" />
            <stop offset="1" stopColor="#ddd0b8" />
          </linearGradient>
          <linearGradient id="rabat" x2="0" y2="1">
            <stop offset="0" stopColor="#efe6d5" />
            <stop offset="1" stopColor="#fffaf0" />
          </linearGradient>
          <linearGradient id="doublure" x2="1" y2="1">
            <stop offset="0" stopColor="#8d6a35" />
            <stop offset=".5" stopColor="#f0d6a0" />
            <stop offset="1" stopColor="#9a7540" />
          </linearGradient>
          <filter id="ombre" x="-10%" y="-10%" width="120%" height="130%">
            <feDropShadow dy="4" stdDeviation="6" floodColor="#2a1208" floodOpacity=".4" />
          </filter>
        </defs>
        <rect width="600" height="380" rx="3" fill="url(#doublure)" />
        <path className="flap-open" d="M0 0h600L318-205q-18-12-36 0Z" fill="url(#doublure)" />
        <g className="envelope-card">
          <rect x="30" y="20" width="540" height="330" fill="#fffaf0" />
          <rect x="42" y="32" width="516" height="306" fill="none" stroke="#b08c50" />
        </g>
        <path d="M0 0 300 215 600 0v377a3 3 0 0 1-3 3H3a3 3 0 0 1-3-3Z" fill="url(#papier)" />
        <path d="M0 380 262 188M600 380 338 188" stroke="#b9a988" strokeWidth="1.2" />
        <path className="flap" d="M0 0h600L318 222q-18 14-36 0Z" fill="url(#rabat)" filter="url(#ombre)" />
      </svg>
      <Seal />
    </div>
  );
}
