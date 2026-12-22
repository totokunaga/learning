/** A small crown drawn around (0, 0), about 20 units wide. */
export function Crown({ scale = 1 }: { scale?: number }) {
  return (
    <path
      transform={`scale(${scale})`}
      d="M -10 6 L -10 -4 L -5 1 L 0 -8 L 5 1 L 10 -4 L 10 6 Z"
      className="fr-crown"
    />
  );
}
