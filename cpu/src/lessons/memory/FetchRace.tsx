import { useEffect, useState, type CSSProperties } from "react";
import { Stage } from "../../components/ui";
import { HIERARCHY, MEMORY, humanTime } from "./logic";

const MS_PER_CYCLE = 30;
const RACE_MS = 4500;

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
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const elapsed = useRaceClock(startedAt);
  const cycles = elapsed / MS_PER_CYCLE;
  const running = startedAt !== null && elapsed < RACE_MS;
  const over = startedAt !== null && elapsed >= RACE_MS;
  const ssd = MEMORY.ssd;

  return (
    <Stage title={{ en: "The fetch race", ja: "The fetch race" }} hint={{ en: "Press the button. The CPU asks every level for a value at the same moment.", ja: "Press the button. The CPU asks every level for a value at the same moment." }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginBottom: 12 }}>
        <span style={{ color: "var(--muted)" }}>Cycles waited:</span>
        <span style={{ fontFamily: "var(--mono)", fontSize: "1.8rem", fontWeight: 800, color: "var(--accent)", minWidth: "4ch" }}>
          {Math.floor(cycles)}
        </span>
        <span style={{ color: "var(--muted)", fontSize: ".85rem" }}>This race is slowed down. One cycle here is {MS_PER_CYCLE} ms, and a real one is ⅓ of a nanosecond.</span>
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
          <span style={head}>Level</span>
          <span style={head}>CPU → data</span>
          <span style={head}>Cycles</span>
          <span style={head}>If 1 cycle were 1 second</span>
          {HIERARCHY.map((id) => {
            const level = MEMORY[id];
            const progress = Math.min(1, cycles / level.cycles);
            const arrived = startedAt !== null && progress >= 1;
            const color = arrived ? "var(--good)" : "var(--accent)";
            return (
              <div key={id} style={{ display: "contents" }}>
                <div style={{ lineHeight: 1.2 }}>
                  <div style={{ fontWeight: 700 }}>{level.name}</div>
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
                  <span aria-hidden>{level.icon}</span> {level.place}
                  <div style={{ color: "var(--muted)", fontSize: ".8rem" }}>{humanTime(level.cycles)}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="controls">
        <button className="btn primary" onClick={() => setStartedAt(performance.now())} disabled={running}>
          🏁 {over ? "Race again" : "Fetch a value!"}
        </button>
        {over && (
          <span style={{ color: "var(--warn)" }}>
            The SSD value has traveled only {((RACE_MS / MS_PER_CYCLE / ssd.cycles) * 100).toFixed(2)}% of the way. At this
            speed it would arrive in {humanTime((ssd.cycles * MS_PER_CYCLE) / 1000)}.
          </span>
        )}
      </div>
    </Stage>
  );
}
