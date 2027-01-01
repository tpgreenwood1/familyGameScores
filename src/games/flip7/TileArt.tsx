// Seven different cards in a fan: what every player is hoping for.
const CARDS = [
  { n: 3, colour: "#FF7A6B" },
  { n: 9, colour: "#5BB5FF" },
  { n: 5, colour: "#4CC38A" },
  { n: 12, colour: "#FFFFFF" },
  { n: 1, colour: "#FF8AC2" },
  { n: 8, colour: "#C48BFF" },
  { n: 6, colour: "#FF9F40" },
];

export function TileArt() {
  return (
    <svg viewBox="-28 8 376 126" className="w-full" aria-hidden="true">
      {CARDS.map(({ n, colour }, i) => (
        <g key={n} transform={`rotate(${(i - 3) * 11} 160 330)`}>
          <rect x="129" y="16" width="62" height="92" rx="10" fill={colour} stroke="#14213D" strokeWidth="4" />
          <text x="160" y="64" textAnchor="middle" fontSize="32" fontWeight="800" fill="#14213D">{n}</text>
        </g>
      ))}
    </svg>
  );
}
