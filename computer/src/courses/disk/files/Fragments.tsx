import { useState } from "react";
import { motion } from "motion/react";
import { useTicker } from "../../../components/ui";
import { T, useT } from "../../../i18n";
import { apply, emptyFs, extents, lookup, type Fs, type Op } from "./fs";
import { look } from "./FsPanels";

const BLOCKS = 24;
const TURNS = 4;
const START = emptyFs(BLOCKS, 4);
const FILES = ["video.mp4", "game.zip"] as const;
const CELL = 25;

function turnOps(turn: number): Op[] {
  return FILES.map((name) => (turn === 0 ? { kind: "save", name, blocks: 2 } : { kind: "grow", name, blocks: 2 }));
}

function run(fs: Fs, ops: readonly Op[]): Fs {
  return ops.reduce((s, op) => {
    const r = apply(s, op);
    return r.ok ? r.next : s;
  }, fs);
}

type Frame = { readonly head: number; readonly lit: boolean; readonly jump: boolean };

/** The HDD head visits the file's blocks in order. Reaching a block that is not next door is a jump. */
function headFrames(blocks: readonly number[]): readonly Frame[] {
  return blocks.flatMap((block, i): Frame[] => {
    const jump = i > 0 && block !== blocks[i - 1]! + 1;
    return jump ? [{ head: block, lit: false, jump: true }, { head: block, lit: true, jump: false }] : [{ head: block, lit: true, jump: false }];
  });
}

function Strip({ fs, lit, head }: { fs: Fs; lit: ReadonlySet<number>; head: number | null }) {
  return (
    <svg viewBox={`0 0 ${BLOCKS * CELL} 46`} className="fs-strip" aria-hidden>
      {fs.bitmap.map((_, b) => (
        <rect key={b} x={b * CELL + 1} y={14} width={CELL - 2} height={30} rx={3} fill="var(--panel-2)" stroke="var(--line)" />
      ))}
      {fs.dir.flatMap(({ name, inode }) =>
        fs.inodes[inode]!.blocks.map((b, part) => (
          <motion.g key={`${name}#${part}`} initial={false} animate={{ x: b * CELL }} transition={{ type: "spring", stiffness: 140, damping: 20 }}>
            <rect x={1} y={14} width={CELL - 2} height={30} rx={3} fill={look(name).color} opacity={lit.has(b) ? 1 : 0.45} />
            {lit.has(b) && <rect x={1} y={14} width={CELL - 2} height={30} rx={3} fill="none" stroke="#fff" strokeWidth={2} />}
          </motion.g>
        )),
      )}
      {head !== null && (
        <motion.path d="M-7 0 H7 L0 11 Z" fill="var(--warn)" initial={false} animate={{ x: head * CELL + CELL / 2 }} transition={{ type: "spring", stiffness: 220, damping: 22 }} />
      )}
    </svg>
  );
}

export function Fragments() {
  const t = useT();
  const [turn, setTurn] = useState(0);
  const [fs, setFs] = useState(START);
  const [frame, setFrame] = useState(-1);
  const [packed, setPacked] = useState(false);

  const video = lookup(fs, "video.mp4");
  const blocks = video?.inode.blocks ?? [];
  const frames = headFrames(blocks);
  const reading = frame >= 0 && frame < frames.length - 1;
  const readDone = frames.length > 0 && frame === frames.length - 1;
  useTicker(reading, 300, () => setFrame((f) => f + 1));

  const seen = frame >= 0 ? frames.slice(0, frame + 1) : [];
  const hddLit = new Set(seen.filter((f) => f.lit).map((f) => f.head));
  const jumps = seen.filter((f) => f.jump).length;
  const ssdLit = new Set(frame >= 0 ? blocks : []);

  const grow = () => {
    setFs(run(fs, turnOps(turn)));
    setTurn(turn + 1);
    setFrame(-1);
    setPacked(false);
  };
  const defrag = () => {
    const r = apply(fs, { kind: "defrag" });
    if (r.ok) setFs(r.next);
    setFrame(-1);
    setPacked(true);
  };
  const reset = () => {
    setFs(START);
    setTurn(0);
    setFrame(-1);
    setPacked(false);
  };

  return (
    <>
      <div className="controls fs-buttons">
        <button type="button" className="btn" disabled={turn >= TURNS || reading} onClick={grow}>
          ⬇️ {turn === 0 ? <T en="Start both downloads" ja="2つのダウンロードを始める" fr="Lancer les deux téléchargements" /> : <T en="Download 2 more blocks of each" ja="それぞれをあと2ブロックダウンロード" fr="Télécharger 2 blocs de plus pour chacun" />}
        </button>
        <button type="button" className="btn primary" disabled={!video || reading} onClick={() => setFrame(0)}>
          ▶️ <T en="Read video.mp4" ja="video.mp4を読む" fr="Lire video.mp4" />
        </button>
        <button type="button" className="btn" disabled={!video || reading || packed} onClick={defrag}>
          🧹 <T en="Defragment" ja="デフラグする" fr="Défragmenter" />
        </button>
        <button type="button" className="btn" disabled={reading} onClick={reset}>
          <T en="Start over" ja="最初から" fr="Recommencer" />
        </button>
      </div>
      <div className="fs-frag">
        <div className="fs-frag-row">
          <div className="fs-frag-label">
            <strong>HDD</strong>
            <span>{t({ en: `head jumps: ${jumps}`, ja: `ヘッドのジャンプ: ${jumps}回`, fr: `sauts de la tête : ${jumps}` })}</span>
          </div>
          <Strip fs={fs} lit={hddLit} head={video ? (frame >= 0 ? frames[frame]!.head : blocks[0]!) : null} />
        </div>
        <div className="fs-frag-row">
          <div className="fs-frag-label">
            <strong>SSD</strong>
            <span>{t({ en: "no head to move", ja: "動かすヘッドはない", fr: "aucune tête à déplacer" })}</span>
          </div>
          <Strip fs={fs} lit={ssdLit} head={null} />
        </div>
      </div>
      <ul className="fs-pieces">
        {FILES.map((name) => {
          const f = lookup(fs, name);
          const n = f ? extents(f.inode.blocks).length : 0;
          return (
            <li key={name}>
              <i style={{ background: look(name).color }} /> {look(name).icon} {name}{t({ en: ":", ja: ":", fr: "\u00a0:" })}{" "}
              {f ? t({ en: `${f.inode.blocks.length} blocks in ${n} ${n === 1 ? "piece" : "pieces"}`, ja: `${f.inode.blocks.length}ブロック、${n}つのかけら`, fr: `${f.inode.blocks.length} blocs en ${n} ${n === 1 ? "morceau" : "morceaux"}` }) : t({ en: "not started", ja: "まだ始まっていない", fr: "pas encore commencé" })}
            </li>
          );
        })}
      </ul>
      <p className="fs-caption" aria-live="polite">
        {readDone
          ? jumps > 0
            ? t({
                en: `The HDD head jumped ${jumps} times to reach the pieces of video.mp4. Each jump means moving the head and waiting for the platter to turn. The SSD has no head, so scattered pieces cost it almost nothing.`,
                ja: `video.mp4のかけらを読むために、HDDのヘッドは${jumps}回ジャンプしました。ジャンプのたびに、ヘッドを動かし、プラッタが回ってくるのを待ちます。SSDにはヘッドがないので、かけらが散らばっていてもほとんど遅くなりません。`,
                fr: `La tête du disque dur a sauté ${jumps} fois pour atteindre les morceaux de video.mp4. Chaque saut veut dire déplacer la tête et attendre que le plateau tourne. Le SSD n’a pas de tête, donc des morceaux dispersés ne lui coûtent presque rien.`,
              })
            : t({
                en: "video.mp4 is in one piece, so the HDD head read it straight through without jumping.",
                ja: "video.mp4は1つにつながっているので、HDDのヘッドはジャンプせずに端から順に読みました。",
                fr: "video.mp4 est d’un seul tenant, donc la tête du disque dur l’a lu d’une traite, sans sauter.",
              })
          : turn === 0
            ? t({ en: "Two downloads are about to save files at the same time. Each file grows by 2 blocks at a time.", ja: "2つのダウンロードが同時に保存を始めます。どちらのファイルも2ブロックずつ大きくなります。", fr: "Deux téléchargements vont enregistrer des fichiers en même temps. Chaque fichier grandit de 2 blocs à la fois." })
            : t({ en: "Each time a file grows, the file system gives it the first free blocks it finds, so the two files alternate along the drive.", ja: "ファイルが大きくなるたびに、ファイルシステムは最初に見つけた空きブロックをあたえます。そのため2つのファイルは、ドライブの上で交互に並びます。", fr: "Chaque fois qu’un fichier grandit, le système de fichiers lui donne les premiers blocs libres qu’il trouve, donc les deux fichiers alternent le long du disque." })}
      </p>
    </>
  );
}
