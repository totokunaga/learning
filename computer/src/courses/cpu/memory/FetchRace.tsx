import { useEffect, useState, type CSSProperties } from "react";
import { Stage } from "../../../components/ui";
import { T, useT } from "../../../i18n";
import { HIERARCHY, MEMORY, humanTime } from "./logic";

const MS_PER_CYCLE = 15;
const RACE_MS = 5400;

function useRaceClock(startedAt: number | null): number {
  const [frame, setFrame] = useState({ startedAt, elapsed: 0 });
  useEffect(() => {
    if (startedAt === null) return;
    let id = 0;
    const loop = (t: number) => {
      const elapsed = Math.max(0, Math.min(t - startedAt, RACE_MS));
      setFrame({ startedAt, elapsed });
      if (elapsed < RACE_MS) id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [startedAt]);
  return frame.startedAt === startedAt ? frame.elapsed : 0;
}

const head: CSSProperties = { color: "var(--muted)", fontSize: ".78rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".05em" };

export function FetchRace() {
  const t = useT();
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const elapsed = useRaceClock(startedAt);
  const cycles = elapsed / MS_PER_CYCLE;
  const running = startedAt !== null && elapsed < RACE_MS;
  const over = startedAt !== null && elapsed >= RACE_MS;
  const ssd = MEMORY.ssd;
  const ssdShare = ((RACE_MS / MS_PER_CYCLE / ssd.cycles) * 100).toFixed(2);
  const ssdEta = humanTime((ssd.cycles * MS_PER_CYCLE) / 1000);

  return (
    <Stage
      title={{ en: "Race to the data", ja: "データまでの競争", fr: "La course aux données" }}
      hint={{
        en: "Press the button. The CPU asks every level for a value at the same moment. Reading a value from memory is called a load.",
        ja: "ボタンを押すと、CPUがすべての階層へ同時に値を取りに行きます。メモリから値を読み込むことを「ロード」といいます。",
        fr: "Appuyez sur le bouton. Le processeur demande une valeur à tous les niveaux au même moment. Aller chercher une valeur en mémoire s’appelle une lecture (load).",
      }}
    >
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "4px 12px", marginBottom: 12 }}>
        <span style={{ color: "var(--muted)", whiteSpace: "nowrap" }}>
          <T en="Cycles waited:" ja="待ったサイクル数：" fr="Cycles d’attente :" />
        </span>
        <span style={{ fontFamily: "var(--mono)", fontSize: "1.8rem", fontWeight: 800, color: "var(--accent)", minWidth: "4ch" }}>
          {Math.floor(cycles)}
        </span>
        <span style={{ color: "var(--muted)", fontSize: ".85rem" }}>
          <T
            en={`This race runs in slow motion. Here one cycle lasts ${MS_PER_CYCLE} ms. On a real 3 GHz CPU, it lasts ⅓ of a nanosecond.`}
            ja={`このレースはスロー再生です。ここでは1サイクルが${MS_PER_CYCLE}\u00a0msですが、3\u00a0GHzの本物のCPUでは⅓ナノ秒です。`}
            fr={`Cette course est au ralenti. Ici, un cycle dure ${MS_PER_CYCLE} ms. Sur un vrai processeur à 3 GHz, il dure ⅓ de nanoseconde.`}
          />
        </span>
      </div>
      <div style={{ overflowX: "auto", contain: "inline-size" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "120px minmax(220px, 1fr) 96px 220px",
            columnGap: 16,
            rowGap: 10,
            alignItems: "center",
            minWidth: 680,
          }}
        >
          <span style={head}>
            <T en="Level" ja="階層" fr="Niveau" />
          </span>
          <span style={head}>
            <T en="CPU → data" ja="CPU → データ" fr="CPU → donnée" />
          </span>
          <span style={head}>
            <T en="Cycles" ja="サイクル数" fr="Cycles" />
          </span>
          <span style={head}>
            <T en="If 1 cycle were 1 second" ja="1サイクルが1秒だとしたら" fr="Si 1 cycle durait 1 seconde" />
          </span>
          {HIERARCHY.map((id) => {
            const level = MEMORY[id];
            const progress = Math.min(1, cycles / level.cycles);
            const arrived = startedAt !== null && progress >= 1;
            const color = arrived ? "var(--good)" : "var(--accent)";
            return (
              <div key={id} style={{ display: "contents" }}>
                <div style={{ lineHeight: 1.2 }}>
                  <div style={{ fontWeight: 700 }}>{t(level.name)}</div>
                  <div style={{ fontSize: ".78rem", color: "var(--muted)" }}>{level.size}</div>
                </div>
                <div style={{ position: "relative", height: 14, borderRadius: 99, background: "var(--off)" }}>
                  <div
                    style={{
                      position: "absolute",
                      inset: "0 auto 0 0",
                      width: `${progress * 100}%`,
                      borderRadius: 99,
                      background: color,
                      boxShadow: startedAt === null ? "none" : `0 0 10px ${color}`,
                    }}
                  />
                  {startedAt !== null && (
                    <span
                      aria-hidden
                      style={{
                        position: "absolute",
                        left: `${progress * 100}%`,
                        top: "50%",
                        transform: "translate(-50%, -50%)",
                        fontSize: "1.1rem",
                      }}
                    >
                      {arrived ? "✅" : "📦"}
                    </span>
                  )}
                </div>
                <div style={{ fontFamily: "var(--mono)", color: arrived ? "var(--good)" : "var(--text)" }}>
                  ≈{level.cycles.toLocaleString("en-US")}
                  {level.atLeast ? "+" : ""}
                </div>
                <div style={{ fontSize: ".9rem" }}>
                  <span aria-hidden>{level.icon}</span> {t(level.place)}
                  <div style={{ color: "var(--muted)", fontSize: ".8rem" }}>{t(humanTime(level.cycles))}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="controls">
        <button className="btn primary" onClick={() => setStartedAt(performance.now())} disabled={running}>
          🏁 {over ? t({ en: "Race again", ja: "もう一度", fr: "Relancer la course" }) : t({ en: "Load a value!", ja: "値をロード！", fr: "Lire une valeur !" })}
        </button>
        {over && (
          <span style={{ color: "var(--warn)" }}>
            <T
              en={`The value from the SSD has covered only ${ssdShare}% of the way. At this speed, it would take ${ssdEta.en} to arrive.`}
              ja={`SSDからの値は、まだ道のりの${ssdShare}%しか進んでいません。この速さだと、届くまでに${ssdEta.ja}かかります。`}
              fr={`La valeur venue du SSD n’a parcouru que ${ssdShare.replace(".", ",")} % du chemin. À cette vitesse, elle mettrait ${t(ssdEta)} à arriver.`}
            />
          </span>
        )}
      </div>
    </Stage>
  );
}
