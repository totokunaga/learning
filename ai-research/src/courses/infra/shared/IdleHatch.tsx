/** Thin diagonal lines that mark idle or waiting time on a timeline. Fill a shape with `url(#id)` to use them. */
export function IdleHatch({ id }: { id: string }) {
  return (
    <defs>
      <pattern id={id} width={6} height={6} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width={6} height={6} className="ix-hatch-bg" />
        <line x1={0} y1={0} x2={0} y2={6} className="ix-hatch-line" />
      </pattern>
    </defs>
  );
}
