import { useEffect, useRef, useState } from "react";
import { useT } from "../../../i18n";
import { createBuildScene, type BuildScene } from "./buildScene";
import type { PartKind } from "./game";

export default function Workbench({ parts, label }: { parts: readonly PartKind[]; label: string }) {
  const t = useT();
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<BuildScene | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    try {
      scene.current = createBuildScene(host.current!, matchMedia("(prefers-reduced-motion: reduce)").matches);
    } catch {
      setFailed(true);
    }
    return () => {
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  useEffect(() => scene.current?.show(parts), [parts]);

  return (
    <div ref={host} className="build-scene" role="img" aria-label={label}>
      {failed && (
        <p className="build-failed">
          {t({
            en: "This browser can't show 3D graphics (WebGL).",
            ja: "このブラウザでは3Dグラフィックス（WebGL）を表示できません。",
            fr: "Ce navigateur ne peut pas afficher de graphismes 3D (WebGL).",
          })}
        </p>
      )}
    </div>
  );
}
