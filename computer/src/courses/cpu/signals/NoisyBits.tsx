import { useMemo, useState } from "react";
import { useReducedMotion } from "motion/react";
import { BitSwitch, useTicker } from "../../../components/ui";
import { T, useT } from "../../../i18n";

const HIGH = 0.9;
const LOW = 0.1;
const READ_HIGH = 0.7;
const READ_LOW = 0.3;
const X0 = 70;
const X1 = 620;
const POINTS = 12;
const vy = (v: number) => 228 - v * 180;
const plotY = (v: number) => vy(Math.max(-0.12, Math.min(1.12, v)));

type Reading = "1" | "0" | "?";
const read = (v: number): Reading => (v >= READ_HIGH ? "1" : v <= READ_LOW ? "0" : "?");

function random(seed: number) {
  let s = (seed % 2147483646) + 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function noisyWave(bits: readonly boolean[], noise: number, seed: number): number[] {
  const rand = random(seed);
  return bits.flatMap((bit, i) => {
    const level = bit ? HIGH : LOW;
    const prev = (bits[i - 1] ?? bit) ? HIGH : LOW;
    return Array.from({ length: POINTS }, (_, k) => {
      const ideal = k < 2 ? prev + ((level - prev) * (k + 1)) / 3 : level;
      return ideal + (rand() * 2 - 1) * noise;
    });
  });
}

export function NoisyBits() {
  const t = useT();
  const [bits, setBits] = useState<readonly boolean[]>([true, false, true, true, false, false, true, false]);
  const [noise, setNoise] = useState(0.12);
  const [seed, setSeed] = useState(1);
  const reduce = useReducedMotion();
  useTicker(!reduce && noise > 0, 140, () => setSeed((s) => s + 1));

  const wave = useMemo(() => noisyWave(bits, noise, seed), [bits, noise, seed]);
  const bitW = (X1 - X0) / bits.length;
  const step = bitW / POINTS;
  const xAt = (i: number) => X0 + (i + 0.5) * step;
  const path = wave.map((v, i) => `${i ? "L" : "M"}${xAt(i).toFixed(1)} ${plotY(v).toFixed(1)}`).join(" ");
  const samples = bits.map((bit, i) => {
    const index = i * POINTS + POINTS / 2;
    const value = wave[index]!;
    const reading = read(value);
    return { x: xAt(index), value, reading, ok: reading === (bit ? "1" : "0") };
  });
  const wrong = samples.filter((s) => !s.ok).length;
  const status =
    noise === 0
      ? {
          en: "The signal has no noise, so every bit reads correctly.",
          ja: "信号にノイズがないので、すべてのビットを正しく読み取れます。",
          fr: "Le signal n’a pas de bruit : chaque bit est lu correctement.",
        }
      : wrong === 0
        ? {
            en: `All ${bits.length} bits read correctly, even though the wave is noisy.`,
            ja: `波にノイズが乗っていても、${bits.length}ビットすべてを正しく読み取れています。`,
            fr: `Les ${bits.length} bits sont tous lus correctement, même si l’onde est bruitée.`,
          }
        : {
            en: `${wrong} of ${bits.length} bits misread. The noise pushed the voltage past a threshold.`,
            ja: `${bits.length}ビット中${wrong}ビットを読み間違えました。ノイズで電圧がしきい値を越えたためです。`,
            fr: `${wrong} bits sur ${bits.length} mal lus. Le bruit a poussé la tension au-delà d’un seuil.`,
          };

  return (
    <>
      <svg viewBox="0 0 640 276" width="100%" role="img" aria-label={t({ en: `Noisy signal, ${wrong} bits misread`, ja: `ノイズのある信号、読み間違い${wrong}ビット`, fr: `Signal bruité, ${wrong} bits mal lus` })}>
        <rect x={X0} y={vy(1.12)} width={X1 - X0} height={vy(READ_HIGH) - vy(1.12)} fill="var(--accent)" opacity={0.08} />
        <rect x={X0} y={vy(READ_HIGH)} width={X1 - X0} height={vy(READ_LOW) - vy(READ_HIGH)} fill="var(--warn)" opacity={0.08} />
        <rect x={X0} y={vy(READ_LOW)} width={X1 - X0} height={vy(-0.12) - vy(READ_LOW)} fill="var(--off)" opacity={0.25} />
        {[READ_HIGH, READ_LOW].map((v) => (
          <line key={v} x1={X0} x2={X1} y1={vy(v)} y2={vy(v)} stroke="var(--warn)" strokeDasharray="5 5" opacity={0.6} />
        ))}
        {bits.map((_, i) => (
          <line key={i} x1={X0 + i * bitW} x2={X0 + i * bitW} y1={vy(1.12)} y2={vy(-0.12)} stroke="var(--line)" opacity={i ? 0.7 : 0} />
        ))}
        <text x={34} y={vy(0.9)} dy="0.35em" textAnchor="middle" fontSize={22} fontWeight={800} fill="var(--accent)">
          1
        </text>
        <text x={34} y={vy(0.5)} dy="0.35em" textAnchor="middle" fontSize={20} fontWeight={800} fill="var(--warn)">
          ?
        </text>
        <text x={34} y={vy(0.1)} dy="0.35em" textAnchor="middle" fontSize={22} fontWeight={800} fill="var(--muted)">
          0
        </text>
        <text x={34} y={vy(READ_HIGH)} dy="0.35em" textAnchor="middle" fontSize={10} fill="var(--warn)">
          0.7 V
        </text>
        <text x={34} y={vy(READ_LOW)} dy="0.35em" textAnchor="middle" fontSize={10} fill="var(--warn)">
          0.3 V
        </text>
        <text x={8} y={18} fontSize={12} fill="var(--muted)">
          <T en="sent" ja="送った値" fr="envoyé" />
        </text>
        <text x={8} y={268} fontSize={12} fill="var(--muted)">
          <T en="read" ja="読んだ値" fr="lu" />
        </text>
        {bits.map((bit, i) => (
          <text key={i} x={X0 + (i + 0.5) * bitW} y={18} textAnchor="middle" fontSize={14} fontFamily="var(--mono)" fill="var(--muted)">
            {bit ? 1 : 0}
          </text>
        ))}
        <path d={path} fill="none" stroke="var(--accent)" strokeWidth={2.5} strokeLinejoin="round" />
        {samples.map((s, i) => (
          <g key={i}>
            <circle cx={s.x} cy={plotY(s.value)} r={5.5} fill={s.ok ? "var(--good)" : "var(--bad)"} stroke="var(--panel)" strokeWidth={2} />
            <text x={s.x} y={268} textAnchor="middle" fontSize={16} fontWeight={800} fontFamily="var(--mono)" fill={s.ok ? "var(--good)" : "var(--bad)"}>
              {s.reading}
            </text>
          </g>
        ))}
      </svg>
      <p className={wrong ? "sg-status bad" : "sg-status"}>{t(status)}</p>
      <div className="controls">
        <span className="sg-label">
          <T en="Bits to send" ja="送るビット" fr="Bits à envoyer" />
        </span>
        {bits.map((bit, i) => (
          <BitSwitch key={i} value={bit} onToggle={() => setBits(bits.map((b, j) => (j === i ? !b : b)))} />
        ))}
      </div>
      <div className="controls">
        <label className="sg-slider">
          <T en="Noise" ja="ノイズ" fr="Bruit" />
          <input type="range" min={0} max={0.5} step={0.01} value={noise} onChange={(e) => setNoise(Number(e.target.value))} />
          <span className="sg-value">±{noise.toFixed(2)} V</span>
        </label>
      </div>
    </>
  );
}
