/**
 * ThreeView keeps a sphere of radius `fit` in view. On a wide canvas the sphere's height is the limit,
 * and a flat scene needs less of it, so wide screens get a smaller sphere and a closer camera.
 * Read once per mount, like the rest of `view`.
 */
export const wideFit = (wide: number, narrow: number) => (window.innerWidth >= 900 ? wide : narrow);
