import { describe, expect, it } from "vitest";
import { BoxGeometry, Group, Mesh, MeshBasicMaterial, PerspectiveCamera, Vector3 } from "three";
import { approach, disposeTree, fitPoints, fitView, labelCorner, project, viewDirection } from "./sceneModel";

/** A wide, flat slab like a cross-section, off the origin so centering matters. */
function slab() {
  const root = new Group();
  const mesh = new Mesh(new BoxGeometry(12, 4, 2), new MeshBasicMaterial());
  mesh.position.set(3, -1, 0);
  root.add(mesh);
  return root;
}

function cameraFor(azimuth: number, elevation: number, aspect: number, fit: number) {
  const points = fitPoints(slab());
  const camera = new PerspectiveCamera(30, aspect, 0.1, 1000);
  const { target, distance } = fitView(points, viewDirection(azimuth, elevation), 30, aspect, fit);
  camera.position.copy(viewDirection(azimuth, elevation).multiplyScalar(distance).add(target));
  camera.lookAt(target);
  camera.updateMatrixWorld();
  return { camera, points };
}

describe("fitting the camera", () => {
  it.each([
    ["a wide canvas", 16 / 9],
    ["a narrow phone canvas", 340 / 280],
    ["a tall canvas", 0.6],
  ])("keeps every point of the model inside the frame on %s, and fills it", (_, aspect) => {
    const fit = 0.9;
    const { camera, points } = cameraFor(24, 16, aspect, fit);
    let widest = 0;
    for (const p of points) {
      const ndc = p.clone().project(camera);
      expect(Math.abs(ndc.x)).toBeLessThanOrEqual(fit + 1e-6);
      expect(Math.abs(ndc.y)).toBeLessThanOrEqual(fit + 1e-6);
      widest = Math.max(widest, Math.abs(ndc.x), Math.abs(ndc.y));
    }
    expect(widest).toBeGreaterThan(fit - 0.08);
  });
});

describe("placing labels", () => {
  const camera = new PerspectiveCamera(30, 2, 0.1, 100);
  camera.position.set(0, 0, 10);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();
  const point = (x: number, y: number, z: number) => {
    const g = new Group();
    g.position.set(x, y, z);
    g.updateMatrixWorld();
    return g;
  };

  it("puts the point the camera looks at in the middle of the canvas", () => {
    expect(project(point(0, 0, 0), camera, 800, 400)).toEqual({ x: 400, y: 200 });
  });

  it("hides labels whose point is behind the camera or off the canvas", () => {
    expect(project(point(0, 0, 20), camera, 800, 400)).toBeNull();
    expect(project(point(100, 0, 0), camera, 800, 400)).toBeNull();
  });

  it("keeps a label near the edge fully inside the canvas", () => {
    const canvas = { w: 300, h: 200 };
    const size = { w: 120, h: 20 };
    for (const side of ["center", "above", "below", "left", "right"] as const)
      for (const at of [
        { x: 2, y: 2 },
        { x: 298, y: 198 },
      ]) {
        const c = labelCorner(at, size, side, canvas);
        expect(c.x).toBeGreaterThanOrEqual(0);
        expect(c.y).toBeGreaterThanOrEqual(0);
        expect(c.x + size.w).toBeLessThanOrEqual(canvas.w);
        expect(c.y + size.h).toBeLessThanOrEqual(canvas.h);
      }
  });

  it("puts a label above its point when asked", () => {
    const c = labelCorner({ x: 150, y: 100 }, { w: 40, h: 20 }, "above", { w: 300, h: 200 });
    expect(c.x + 20).toBe(150);
    expect(c.y + 20).toBeLessThan(100);
  });
});

describe("easing", () => {
  it("lands exactly on the target after a while, and jumps there under reduced motion or on the first frame", () => {
    let v = 0;
    for (let i = 0; i < 120; i++) v = approach(v, 1, 1 / 60, false);
    expect(v).toBe(1);
    expect(approach(0, 1, 1 / 60, true)).toBe(1);
    expect(approach(0, 1, 0, false)).toBe(1);
    const halfway = approach(0, 1, 1 / 60, false);
    expect(halfway).toBeGreaterThan(0);
    expect(halfway).toBeLessThan(1);
  });
});

describe("disposing", () => {
  it("frees a geometry and a material shared by several meshes", () => {
    const geometry = new BoxGeometry();
    const material = new MeshBasicMaterial();
    const root = new Group().add(new Mesh(geometry, material), new Mesh(geometry, material));
    let freed = 0;
    geometry.addEventListener("dispose", () => freed++);
    material.addEventListener("dispose", () => freed++);
    disposeTree(root);
    expect(freed).toBe(2);
  });
});

describe("the camera's direction", () => {
  it("starts in front at azimuth 0 and moves toward +x and up as the angles grow", () => {
    expect(viewDirection(0, 0).distanceTo(new Vector3(0, 0, 1))).toBeLessThan(1e-9);
    expect(viewDirection(90, 0).distanceTo(new Vector3(1, 0, 0))).toBeLessThan(1e-9);
    expect(viewDirection(0, 90).distanceTo(new Vector3(0, 1, 0))).toBeLessThan(1e-9);
  });
});
