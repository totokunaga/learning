import { useState } from "react";
import { T, useLang, useT, type Bi } from "../../../i18n";
import { useTicker } from "../../../components/ui";
import { create, run, uniform, writeAmplification, type Ftl } from "./ftl";

const BLOCKS = 12;
const LOGICAL = 64;
/** The first 16 logical blocks hold a file that is saved over and over. The other 48 never change. */
const HOT = 16;
const WRITES = 3000;
const PER_TICK = 40;

const ALL = Array.from({ length: LOGICAL }, (_, i) => i);
const WORK = uniform(WRITES, HOT, 7);
const filled = (leveling: boolean) => run(create({ blocks: BLOCKS, pagesPerBlock: 8, logical: LOGICAL, leveling }), ALL);

type Race = { off: Ftl; on: Ftl; done: number };
const start = (): Race => ({ off: filled(false), on: filled(true), done: 0 });

function advance(r: Race): Race {
  const batch = WORK.slice(r.done, r.done + PER_TICK);
  return { off: run(r.off, batch), on: run(r.on, batch), done: r.done + batch.length };
}

const erasesOf = (f: Ftl) => f.blocks.map((b) => b.erases);

function Heat({ ftl, title, scale, testId }: { ftl: Ftl; title: Bi; scale: number; testId: string }) {
  const t = useT();
  const lang = useLang();
  const erases = erasesOf(ftl);
  const most = Math.max(...erases);
  const least = Math.min(...erases);
  return (
    <div className="ftl-heat" data-testid={testId}>
      <div className="ftl-heat-title">{t(title)}</div>
      <div className="ftl-heat-grid">
        {erases.map((e, i) => (
          <div
            key={i}
            className="ftl-heat-cell"
            style={{ background: `color-mix(in srgb, var(--bad) ${Math.round((e / scale) * 85)}%, var(--panel-2))` }}
            title={t({ en: `Block ${i}: erased ${e} times`, ja: `ブロック ${i}：${e} 回消去`, fr: `Bloc ${i} : effacé ${e} fois` })}
          >
            {e}
          </div>
        ))}
      </div>
      <dl className="ftl-heat-stats">
        <div>
          <dt>
            <T en="most-worn block" ja="いちばんすり減ったブロック" fr="bloc le plus usé" />
          </dt>
          <dd data-testid={`${testId}-max`}>{most}</dd>
        </div>
        <div>
          <dt>
            <T en="least-worn block" ja="いちばんすり減っていないブロック" fr="bloc le moins usé" />
          </dt>
          <dd>{least}</dd>
        </div>
        <div>
          <dt>
            <T en="write amplification" ja="書き込み増幅" fr="amplification d’écriture" />
          </dt>
          <dd>×{writeAmplification(ftl).toLocaleString(lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</dd>
        </div>
      </dl>
    </div>
  );
}

export function WearMap() {
  const t = useT();
  const [race, setRace] = useState<Race>(start);
  const [running, setRunning] = useState(false);
  const finished = race.done >= WORK.length;
  useTicker(running && !finished, 60, () => setRace(advance));
  const scale = Math.max(1, ...erasesOf(race.off), ...erasesOf(race.on));

  return (
    <>
      <div className="ftl-heat-pair">
        <Heat ftl={race.off} title={{ en: "No wear leveling", ja: "ウェアレベリングなし", fr: "Sans répartition de l’usure" }} scale={scale} testId="ftl-heat-off" />
        <Heat ftl={race.on} title={{ en: "With wear leveling", ja: "ウェアレベリングあり", fr: "Avec répartition de l’usure" }} scale={scale} testId="ftl-heat-on" />
      </div>
      <div className="ftl-progress" aria-hidden>
        <div style={{ width: `${(race.done / WORK.length) * 100}%` }} />
      </div>
      <div className="controls">
        <button
          type="button"
          className="btn primary"
          disabled={finished}
          onClick={() => setRunning((r) => !r)}
        >
          {running && !finished ? <T en="Pause" ja="止める" fr="Pause" /> : <T en="Save the file 3,000 times" ja="ファイルを3,000回保存する" fr="Enregistrer le fichier 3 000 fois" />}
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setRunning(false);
            setRace(start());
          }}
        >
          <T en="Reset" ja="最初から" fr="Recommencer" />
        </button>
        <span className="ftl-label" data-testid="ftl-heat-done">
          {t({ en: `${race.done} of ${WORK.length} saves`, ja: `${WORK.length} 回中 ${race.done} 回`, fr: `${race.done} enregistrements sur ${WORK.length}` })}
        </span>
      </div>
      <p className="ftl-caption" aria-live="polite">
        {t(
          finished
            ? {
                en: `Without wear leveling, ${erasesOf(race.off).filter((e) => e === 0).length} blocks were never erased, and the most-worn block was erased ${Math.max(...erasesOf(race.off))} times. With wear leveling, every block was erased about the same number of times, and the most-worn block was erased ${Math.max(...erasesOf(race.on))} times. Moving the photos takes extra writes, so write amplification is higher.`,
                ja: `ウェアレベリングなしでは、${erasesOf(race.off).filter((e) => e === 0).length} 個のブロックが一度も消去されず、いちばんすり減ったブロックは ${Math.max(...erasesOf(race.off))} 回消去されました。ウェアレベリングありでは、どのブロックもほぼ同じ回数で、いちばんすり減ったブロックでも ${Math.max(...erasesOf(race.on))} 回です。写真を動かすのにも書き込みが必要なので、書き込み増幅は大きくなります。`,
                fr: `Sans répartition de l’usure, ${erasesOf(race.off).filter((e) => e === 0).length} blocs n’ont jamais été effacés, et le bloc le plus usé a été effacé ${Math.max(...erasesOf(race.off))} fois. Avec répartition de l’usure, chaque bloc a été effacé à peu près le même nombre de fois, et le bloc le plus usé l’a été ${Math.max(...erasesOf(race.on))} fois. Déplacer les photos demande des écritures en plus, donc l’amplification d’écriture est plus élevée.`,
              }
            : {
                en: "Each square is one erase block, and its number is how many times it was erased. 64 logical blocks are in use. 48 hold photos that never change. The other 16 hold one file that gets saved again and again. Darker red means more erases.",
                ja: "四角の1つ1つが消去ブロックで、数字はそのブロックを消去した回数です。論理ブロックを64個使っています。48個には、変わらない写真が入っています。残りの16個には、何度も保存し直すファイルが1つ入っています。赤が濃いほど、消去の回数が多いことを表します。",
                fr: "Chaque carré est un bloc d’effacement, et son nombre indique combien de fois il a été effacé. 64 blocs logiques sont utilisés. 48 contiennent des photos qui ne changent jamais. Les 16 autres contiennent un fichier enregistré encore et encore. Plus le rouge est foncé, plus il y a eu d’effacements.",
              },
        )}
      </p>
    </>
  );
}
