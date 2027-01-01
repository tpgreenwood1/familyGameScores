import { Avatar } from "@/components/Avatar";

const INK = "#1B1450";

// Seven different cards in a fan: what every player is hoping for.
const CARDS = [
  { n: 3, colour: "#FF6650" },
  { n: 9, colour: "#36A2FF" },
  { n: 5, colour: "#2ED08A" },
  { n: 12, colour: "#FFFFFF" },
  { n: 1, colour: "#FF9FCC" },
  { n: 8, colour: "#B47CFF" },
  { n: 6, colour: "#3DE0F5" },
];

export function TileArt() {
  return (
    <svg viewBox="0 0 330 276" className="mx-auto h-[clamp(11rem,33dvh,18rem)] max-w-full overflow-visible" aria-hidden="true">
      {CARDS.map(({ n, colour }, i) => (
        <g key={n} transform={`rotate(${(i - 3) * 10} 165 262)`}>
          <rect x="123" y="12" width="84" height="122" rx="14" fill={colour} stroke={INK} strokeWidth="5" />
          <text x="146" y="50" textAnchor="middle" fontSize="30" className="font-display" fill={INK}>{n}</text>
        </g>
      ))}
      <Avatar id="b" colour="#2ED08A" crown x="2" y="176" width="100" height="100" />
      <Avatar id="d" colour="#36A2FF" x="114" y="160" width="100" height="100" />
      <Avatar id="c" colour="#FF74B4" x="226" y="176" width="100" height="100" />
    </svg>
  );
}
