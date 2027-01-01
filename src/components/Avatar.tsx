const INK = "#1B1450";
const SHAPES = [
  "M30 6c18 0 25 12 25 27S46 57 30 57 5 48 5 33 12 6 30 6z",
  "M14 8h32q9 0 9 9v29q0 11-11 11H16Q5 57 5 46V17q0-9 9-9z",
  "M30 5q7 0 11 7l13 30q5 15-12 15H18Q1 57 6 42l13-30q4-7 11-7z",
  "M30 8c6-6 23-2 24 14 1 10 3 35-24 35S5 32 6 22C7 6 24 2 30 8z",
];

/** The same player always gets the same shape. */
const shapeOf = (id: string) => [...id].reduce((sum, c) => sum + c.charCodeAt(0), 0) % SHAPES.length;

/** A player's character. The leader's wears a crown. */
export function Avatar({
  id,
  colour,
  crown = false,
  className = "",
  ...box
}: {
  id: string;
  colour: string;
  crown?: boolean;
  className?: string;
} & Pick<React.SVGProps<SVGSVGElement>, "x" | "y" | "width" | "height">) {
  return (
    <svg viewBox="0 0 60 60" className={`avatar shrink-0 overflow-visible ${className}`} aria-hidden="true" {...box}>
      <path className="avatar-body" d={SHAPES[shapeOf(id)]} fill={colour} stroke={INK} strokeWidth="3.5" />
      <circle cx="21" cy="31" r="6.5" fill="#fff" />
      <circle cx="39" cy="31" r="6.5" fill="#fff" />
      <circle cx="22.5" cy="32" r="3.2" fill={INK} />
      <circle cx="40.5" cy="32" r="3.2" fill={INK} />
      <path d="M22 43q8 8 16 0" fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
      {crown && (
        <path d="M14 11L11-9l11 8 8-12 8 12 11-8-3 20z" fill="#FFC933" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      )}
    </svg>
  );
}
