import type { Graph } from "./cascade";

/** Shared services that many companies rent. */
export const PROVIDERS = ["storage", "dns", "payments"] as const;
/** Each company's app. */
export const APPS = ["shop", "photos", "chat", "news", "status", "tickets"] as const;

export type Provider = (typeof PROVIDERS)[number];
export type App = (typeof APPS)[number];
/** One face stands for one group of an app's users. */
export type Face = `${App}-${0 | 1 | 2}`;
export type BlastId = Provider | App | Face;

export const USES: Readonly<Record<App, readonly Provider[]>> = {
  shop: ["dns", "storage", "payments"],
  photos: ["dns", "storage"],
  chat: ["dns"],
  news: ["dns", "storage"],
  status: ["dns", "storage"],
  tickets: ["dns", "payments"],
};

export const facesOf = (app: App): readonly Face[] => [`${app}-0`, `${app}-1`, `${app}-2`];

export const FACES: readonly Face[] = APPS.flatMap(facesOf);

/** Every app needs all of its providers, and every face needs its app. */
export const BLAST = Object.fromEntries([
  ...PROVIDERS.map((p) => [p, []] as const),
  ...APPS.map((a) => [a, USES[a].map((p) => [p])] as const),
  ...APPS.flatMap((a) => facesOf(a).map((f) => [f, [[a]]] as const)),
]) as Graph<BlastId>;
