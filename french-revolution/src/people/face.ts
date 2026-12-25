import type { CSSProperties } from "react";
import type { Person } from "./people";

/**
 * The CSS variables a portrait frame crops with: `--x` and `--y` put the sitter's face at the crop's anchor, and
 * `--zoom` enlarges a full-length portrait around it. A portrait with no `face` is framed from 20% down.
 */
export function faceCrop(person: Person): CSSProperties {
  const face = person.face ?? { x: 50, y: 20, zoom: 1 };
  return { "--x": `${face.x}%`, "--y": `${face.y}%`, "--zoom": face.zoom } as CSSProperties;
}
