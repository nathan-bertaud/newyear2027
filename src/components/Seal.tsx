import { useId } from "react";

/** Sceau de cire frappé d'une étoile. */
export function Seal() {
  const id = useId();
  return (
    <svg className="seal" viewBox="0 0 100 100" aria-hidden>
      <defs>
        <radialGradient id={id} cx=".36" cy=".28" r=".85">
          <stop offset="0" stopColor="#d5323f" />
          <stop offset=".45" stopColor="#96121f" />
          <stop offset="1" stopColor="#4a060d" />
        </radialGradient>
      </defs>
      <path
        fill={`url(#${id})`}
        d="M50 3c10-2 15 5 24 8s17 5 19 15-1 14 2 24-1 17-7 23-7 14-17 18-14 0-23 4-17 0-24-6-15-6-18-16 2-14-1-23 1-17 7-23 6-14 15-18 13-4 23-6Z"
      />
      <circle cx="50" cy="50" r="32" fill="#7d0e19" stroke="#48060c" strokeWidth="2.5" />
      <path d="M22 66a32 32 0 0 0 56 0" fill="none" stroke="#e2606a" strokeWidth="1.6" opacity=".7" />
      <path
        fill="#a81a27"
        stroke="#52070e"
        strokeWidth="1.5"
        strokeLinejoin="round"
        d="m50 27 5.4 15.6 16.5.3-13.2 10 4.8 15.8L50 59.2l-13.5 9.5 4.8-15.8-13.2-10 16.5-.3Z"
      />
    </svg>
  );
}
