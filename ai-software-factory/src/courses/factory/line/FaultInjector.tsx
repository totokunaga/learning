import { useState } from "react";
import { useReducedMotion } from "motion/react";
import { useTicker } from "../../../components/ui";
import { T, useT } from "../../../i18n";
import { Belt, Token } from "./Belt";
import { FLAWS, follow, SWITCHES, type FlawId, type SwitchId } from "./faults";
import { indexOf, type StationId } from "./stations";
import { FLAW_WORDS, FOUND_WORDS, RESULT_WORDS } from "./words";

const isSwitch = (id: StationId): id is SwitchId => (SWITCHES as readonly StationId[]).includes(id);

export function FaultInjector() {
  const t = useT();
  const still = useReducedMotion();
  const [flaw, setFlaw] = useState<FlawId | null>(null);
  const [off, setOff] = useState<ReadonlySet<SwitchId>>(new Set());
  /** How many stops of the trip the student has seen. */
  const [seen, setSeen] = useState(1);

  const trip = flaw && follow(flaw, off);
  const total = trip?.stops.length ?? 0;
  const shown = still ? total : Math.min(seen, total);
  const done = trip !== null && shown === total;
  useTicker(trip !== null && !done, 600, () => setSeen((n) => n + 1));

  const drop = (id: FlawId) => {
    setFlaw(id);
    setSeen(1);
  };
  const flip = (id: SwitchId) => {
    const next = new Set(off);
    if (!next.delete(id)) next.add(id);
    setOff(next);
    setSeen(1);
  };

  const start = trip ? indexOf(trip.stops[0]!.station) : 0;
  const stopAt = (i: number) => (trip && i >= start && i < start + shown ? trip.stops[i - start] : undefined);
  const words = flaw && FLAW_WORDS[flaw];
  const maybe = trip?.stops.slice(0, shown).some((s) => s.result === "might");

  return (
    <div>
      <div className="line-flaws" role="group" aria-label={t({ en: "Flaws", ja: "欠陥" })}>
        {FLAWS.map((id) => (
          <button key={id} type="button" className={id === flaw ? "line-flaw on" : "line-flaw"} aria-pressed={id === flaw} onClick={() => drop(id)}>
            {t(FLAW_WORDS[id].name)}
          </button>
        ))}
      </div>

      <Belt
        machine={(s, i) => {
          const stop = stopAt(i);
          const isOff = isSwitch(s.id) && off.has(s.id);
          return (
            <div className={["line-machine", isOff && "off", stop?.result === "catches" && "caught"].filter(Boolean).join(" ")}>
              <span className="line-name">
                <span className="line-n">{i + 1}</span> {t(s.name)}
              </span>
              {isSwitch(s.id) ? (
                <button type="button" role="switch" aria-checked={!isOff} aria-label={t(s.name)} className="line-switch" onClick={() => flip(s.id as SwitchId)}>
                  <i aria-hidden /> {isOff ? <T en="off" ja="オフ" /> : <T en="on" ja="オン" />}
                </button>
              ) : (
                <span className="line-fixed">
                  <T en="always on" ja="常にオン" />
                </span>
              )}
            </div>
          );
        }}
        slot={(_, i) => {
          const stop = stopAt(i);
          return (
            <>
              {trip && i === start + shown - 1 && <Token id="line-bug" kind="bug" />}
              {stop && <span className={`line-result ${stop.result}`}>{t(RESULT_WORDS[stop.result])}</span>}
            </>
          );
        }}
      />

      <div className="line-story" aria-live="polite">
        {!trip || !words ? (
          <p>
            <T en="Pick a flaw to put it on the line." ja="欠陥を1つ選んで、ラインに流しましょう。" />
          </p>
        ) : (
          <>
            <p>{t(words.about)}</p>
            {maybe && <p className="line-maybe">{t(words.might)}</p>}
            {done && <p className="line-outcome">{t(trip.caughtAt && isSwitch(trip.caughtAt) ? words.caught[trip.caughtAt]! : words.never)}</p>}
          </>
        )}
      </div>

      <div className="line-found">
        <span className="line-found-label">
          <T en="When was it found?" ja="いつ見つかった？" />
        </span>
        <ol>
          {FOUND_WORDS.map((f) => (
            <li key={f.id} className={done && trip.found === f.id ? `on ${f.id}` : undefined}>
              {t(f.name)}
            </li>
          ))}
        </ol>
      </div>

      <div className="controls">
        <button type="button" className="btn" disabled={!flaw} onClick={() => setSeen(1)}>
          <T en="Run again" ja="もう一度流す" />
        </button>
        <button type="button" className="btn" disabled={off.size === 0} onClick={() => (setOff(new Set()), setSeen(1))}>
          <T en="Switch every station on" ja="すべての工程をオンにする" />
        </button>
      </div>
    </div>
  );
}
