// Seven different cards in a fan: what every player is hoping for.
const CARDS = [
  { n: 3, colour: "#FF6650" },
  { n: 9, colour: "#36A2FF" },
  { n: 5, colour: "#22C07A" },
  { n: 12, colour: "#FFFFFF" },
  { n: 1, colour: "#FF74B4" },
  { n: 8, colour: "#B47CFF" },
  { n: 6, colour: "#FF9A1F" },
];

export function TileArt() {
  return (
    <svg viewBox="-28 8 376 126" className="w-full" aria-hidden="true">
      {CARDS.map(({ n, colour }, i) => (
        <g key={n} transform={`rotate(${(i - 3) * 11} 160 330)`}>
          <rect x="129" y="16" width="62" height="92" rx="10" fill={colour} stroke="#15194A" strokeWidth="4" />
          <text x="160" y="64" textAnchor="middle" fontSize="32" fontWeight="800" fill="#15194A">{n}</text>
        </g>
      ))}
    </svg>
  );
}
