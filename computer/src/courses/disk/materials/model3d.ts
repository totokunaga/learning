import { Mesh, MeshStandardMaterial, type BufferGeometry, type Group, type Object3D } from "three";

/** A drive built in millimeters, with every mesh tagged by the part it belongs to. */
export type DriveModel = {
  readonly root: Group;
  /** Poses the moving parts as they would be `seconds` after the drive started. */
  readonly tick: (seconds: number) => void;
};

export type Look = { readonly color: number; readonly metalness?: number; readonly roughness?: number };

/** A mesh for part `id` with its own material, so lighting up one part leaves the others alone. */
export function partMesh(id: string, geometry: BufferGeometry, look: Look): Mesh {
  const mesh = new Mesh(
    geometry,
    new MeshStandardMaterial({ color: look.color, metalness: look.metalness ?? 0, roughness: look.roughness ?? 0.6 }),
  );
  mesh.userData.part = id;
  return mesh;
}

/** The part that `object` or one of its parents belongs to. */
export function partAt<Id extends string>(object: Object3D | null, ids: readonly Id[]): Id | null {
  for (let o = object; o; o = o.parent) {
    const id = o.userData.part;
    if (ids.includes(id)) return id as Id;
  }
  return null;
}

export function meshesByPart<Id extends string>(root: Object3D, ids: readonly Id[]): Map<Id, Mesh[]> {
  const map = new Map<Id, Mesh[]>(ids.map((id) => [id, []]));
  root.traverse((o) => {
    const id = partAt(o, ids);
    if (id && o instanceof Mesh) map.get(id)!.push(o);
  });
  return map;
}

/** How brightly a part glows and how solid it looks. */
export type PartLook = { readonly glow: number; readonly opacity: number };

/** While a part is selected, every other part fades so the selected one stands out. */
export const FADED_OPACITY = 0.15;

export function partLook<Id extends string>(id: Id, selected: Id | null, hovered: Id | null): PartLook {
  if (id === selected) return { glow: 0.32, opacity: 1 };
  const glow = id === hovered ? 0.16 : 0;
  if (selected === null) return { glow, opacity: 1 };
  return { glow, opacity: id === hovered ? 0.4 : FADED_OPACITY };
}
