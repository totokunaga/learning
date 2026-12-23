import { useState } from "react";
import { T, useT, type Bi } from "../../../i18n";
import { useTicker } from "../../../components/ui";
import { count } from "../pages/block";
import { create, freeBlocks, RESERVE, run, step, uniform, writeAmplification, type Frame, type Ftl, type FtlEvent } from "./ftl";
import { Legend } from "./MapTable";

const CONFIG = { blocks: 6, pagesPerBlock: 6, logical: 20, leveling: false } as const;
const START = run(create(CONFIG), Array.from({ length: CONFIG.logical }, (_, i) => i));
const WORK = uniform(20000, CONFIG.logical, 2024);

type Sim = {
  /** What the student sees right now. */
  shown: Ftl;
  /** The newest state, ahead of `shown` while a garbage collection replays. */
  latest: Ftl;
  queue: readonly Frame[];
  event: FtlEvent | null;
  victim: number | null;
  next: number;
};

const fresh = (): Sim => ({ shown: START, latest: START, queue: [], event: null, victim: null, next: 0 });

function enqueue(sim: Sim, writes: number): Sim {
  let latest = sim.latest;
  let queue = sim.queue;
  for (let k = 0; k < writes; k++) {
    const { next, frames } = step(latest, WORK[(sim.next + k) % WORK.length]!);
    latest = next;
    queue = [...queue, ...frames.filter((f) => f.event.kind !== "open")];
  }
  return { ...sim, latest, queue, next: sim.next + writes };
}

function advance(sim: Sim): Sim {
  const [frame, ...rest] = sim.queue;
  if (!frame) return sim;
  const { event, after } = frame;
  const victim = event.kind === "collect" ? event.block : event.kind === "write" ? null : sim.victim;
  return { ...sim, shown: after, queue: rest, event, victim: event.kind === "erase" ? event.block : victim };
}

function describe(event: FtlEvent | null, shown: Ftl): Bi {
  switch (event?.kind) {
    case undefined:
    case "open":
      return {
        en: "Every logical block is written once. Write more and watch the free blocks run out.",
        ja: "どの論理ブロックも1回ずつ書いてあります。さらに書いて、空きブロックが減っていくのを見てみましょう。",
      };
    case "write":
      return {
        en: `The computer writes LBA ${event.lba}. It goes to block ${event.to.block}, page ${event.to.page}.`,
        ja: `コンピュータが LBA ${event.lba} を書きます。ブロック ${event.to.block} のページ ${event.to.page} に入ります。`,
      };
    case "collect": {
      const invalid = count(shown.blocks[event.block]!.pages, "invalid");
      return {
        en: `Fewer than ${RESERVE} free blocks are left. Block ${event.block} has the most invalid pages (${invalid}). The controller copies its ${event.valid} valid ${event.valid === 1 ? "page" : "pages"} out first.`,
        ja: `空きブロックが ${RESERVE} 個より少なくなりました。無効なページがいちばん多いのはブロック ${event.block}（${invalid} ページ）です。先に、有効な ${event.valid} ページを写し出します。`,
      };
    }
    case "copy":
      return {
        en: `The controller copies LBA ${event.lba} from block ${event.from.block} to block ${event.to.block}. The computer never asked for this extra write.`,
        ja: `LBA ${event.lba} をブロック ${event.from.block} からブロック ${event.to.block} へ写します。これは、コンピュータが頼んでいない余分な書き込みです。`,
      };
    case "erase":
      return {
        en: `The controller erases block ${event.block}. All ${CONFIG.pagesPerBlock} of its pages are free again.`,
        ja: `ブロック ${event.block} を消去します。${CONFIG.pagesPerBlock} ページすべてが、また空きになりました。`,
      };
  }
}

export function GcSim() {
  const t = useT();
  const [sim, setSim] = useState<Sim>(fresh);
  const [auto, setAuto] = useState(false);
  const head = sim.queue[0];
  const busy = head !== undefined;
  const pace = head === undefined ? 160 : head.event.kind === "write" ? 140 : 450;
  useTicker(busy || auto, pace, () => setSim((s) => advance(s.queue.length > 0 ? s : enqueue(s, 1))));

  const { shown, event, victim } = sim;
  const wa = writeAmplification(shown);
  const add = (n: number) => setSim((s) => advance(enqueue(s, n)));

  return (
    <>
      <div className="ftl-gc" data-testid="ftl-gc">
        {shown.blocks.map((b, i) => (
          <div
            key={i}
            className={["ftl-gc-block", i === shown.active ? "active" : "", i === victim ? "victim" : ""].join(" ")}
            data-testid={`ftl-gc-block-${i}`}
          >
            <div className="ftl-gc-head">B{i}</div>
            {b.pages.map((p, k) => (
              <div key={k} className={`ftl-gc-page ${p.kind}`} data-kind={p.kind}>
                {p.kind === "free" ? "" : p.data}
              </div>
            ))}
            <div className="ftl-gc-foot">
              <T en="erased" ja="消去" /> {b.erases}×
            </div>
          </div>
        ))}
      </div>
      <Legend />
      <div className="ftl-meters">
        <div>
          <span>
            <T en="computer writes" ja="コンピュータからの書き込み" />
          </span>
          <b data-testid="ftl-host">{shown.hostWrites}</b>
        </div>
        <div>
          <span>
            <T en="flash writes" ja="フラッシュへの書き込み" />
          </span>
          <b data-testid="ftl-flash">{shown.flashWrites}</b>
        </div>
        <div className="wa">
          <span>
            <T en="write amplification" ja="書き込み増幅" />
          </span>
          <b data-testid="ftl-wa">×{wa.toFixed(2)}</b>
        </div>
        <div>
          <span>
            <T en="free blocks" ja="空きブロック" />
          </span>
          <b>{freeBlocks(shown)}</b>
        </div>
      </div>
      <div className="controls">
        <button type="button" className="btn primary" onClick={() => add(1)} disabled={busy || auto}>
          <T en="Write one" ja="1回書く" />
        </button>
        <button type="button" className="btn" onClick={() => add(10)} disabled={busy || auto}>
          <T en="Write 10" ja="10回書く" />
        </button>
        <button type="button" className="btn" onClick={() => setAuto((a) => !a)}>
          {auto ? <T en="Pause" ja="止める" /> : <T en="Keep writing" ja="書き続ける" />}
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setAuto(false);
            setSim(fresh());
          }}
        >
          <T en="Reset" ja="最初から" />
        </button>
      </div>
      <p className="ftl-caption" aria-live="polite">
        {t(describe(event, shown))}
      </p>
    </>
  );
}
