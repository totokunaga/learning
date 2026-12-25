import { useState } from "react";
import { motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { apply, carve, emptyFs, lookup, type Fs, type FsEvent, type Op } from "./fs";
import { FsPanels } from "./FsPanels";
import { usePlayback } from "./usePlayback";

function run(fs: Fs, ...ops: Op[]): Fs {
  return ops.reduce((s, op) => {
    const r = apply(s, op);
    if (!r.ok) throw new Error(`the starting disk refused ${op.kind}`);
    return r.next;
  }, fs);
}

const START = run(emptyFs(10, 4), { kind: "save", name: "notes.txt", blocks: 2 }, { kind: "save", name: "cat.jpg", blocks: 3 });
const CAT = "cat.jpg";
const CAT_PARTS = 3;

/** A 12 × 9 pixel cat, stored as three strips of three rows: one strip per block. */
const CAT_PIXELS = [
  "..o......o..",
  ".ooo....ooo.",
  ".oooooooooo.",
  "ooeoooooeooo",
  "oooooooooooo",
  "oooooppooooo",
  ".oooooooooo.",
  "..oooooooo..",
  "...oooooo...",
];
const PIXEL: Record<string, string> = { o: "#fbbf24", e: "#0b1020", p: "#f472b6" };

function CatPicture({ found }: { found: readonly boolean[] }) {
  const t = useT();
  const count = found.filter(Boolean).length;
  return (
    <svg viewBox="0 0 120 90" width={120} className="fs-cat" role="img" aria-label={t({ en: `Recovered cat.jpg: ${count} of 3 blocks`, ja: `復元したcat.jpg。3つのうち${count}つ`, fr: `cat.jpg récupéré : ${count} blocs sur 3` })}>
      {CAT_PIXELS.flatMap((row, y) =>
        [...row].map((ch, x) => {
          const ok = found[Math.floor(y / 3)];
          const fill = ok ? (PIXEL[ch] ?? "#1e293b") : (x + y) % 2 ? "#334155" : "#475569";
          return <rect key={`${x}-${y}`} x={x * 10} y={y * 10} width={10} height={10} fill={fill} />;
        }),
      )}
    </svg>
  );
}

type Drive = "hdd" | "ssd";

function resultText(found: number, drive: Drive): Bi {
  if (found === CAT_PARTS)
    return {
      en: "The recovery tool scanned every block and found all 3 blocks of cat.jpg. Deleting only changed the records, so the photo is back.",
      ja: "復元ツールがすべてのブロックを調べ、cat.jpgの3つのブロックを全部見つけました。削除で変わったのは記録だけなので、写真は元にもどりました。",
      fr: "L’outil de récupération a parcouru chaque bloc et a retrouvé les 3 blocs de cat.jpg. La suppression n’a changé que les informations, donc la photo est de retour.",
    };
  if (found > 0)
    return {
      en: `Only ${found} of the 3 blocks ${found === 1 ? "is" : "are"} left. song.mp3 wrote over the other blocks, so no tool can get those bytes back.`,
      ja: `残っていたのは、3つのブロックのうち${found}つだけです。ほかのブロックにはsong.mp3が上書きしたので、そのバイトはもうもどりません。`,
      fr: `${found === 1 ? "Il ne reste qu’un des 3 blocs" : `Il ne reste que ${found} des 3 blocs`}. song.mp3 a écrit par-dessus les autres blocs, donc aucun outil ne peut récupérer ces octets.`,
    };
  return drive === "ssd"
    ? {
        en: "Nothing is left. TRIM told the SSD the blocks were free, and garbage collection later erased them.",
        ja: "何も残っていません。TRIMでSSDにブロックが空いたことを伝え、しばらくしてガベージコレクションが消去しました。",
        fr: "Il ne reste rien. TRIM a indiqué au SSD que les blocs étaient libres, et le ramasse-miettes les a ensuite effacés.",
      }
    : { en: "Nothing is left. New files reused every block.", ja: "何も残っていません。新しいファイルがすべてのブロックを使いました。", fr: "Il ne reste rien. De nouveaux fichiers ont réutilisé chaque bloc." };
}

const LAST_TEXT: Partial<Record<FsEvent["kind"], Bi>> = {
  unlink: { en: "Removing the name from the directory…", ja: "ディレクトリから名前を消しています…", fr: "Retrait du nom dans le répertoire…" },
  "free-inode": { en: "Freeing the inode…", ja: "inodeを空きにしています…", fr: "Libération de l’inode…" },
  release: { en: "Clearing the blocks' bits in the bitmap. The bytes stay where they are.", ja: "ビットマップでブロックのビットを0にしています。バイトはそのまま残ります。", fr: "Mise à 0 des bits des blocs dans le bitmap. Les octets restent où ils sont." },
  trim: { en: "The operating system sends TRIM to tell the SSD that no file uses these blocks anymore.", ja: "OSがTRIMを送り、もうどのファイルも使っていないブロックをSSDに伝えます。", fr: "Le système d’exploitation envoie TRIM pour dire au SSD qu’aucun fichier n’utilise plus ces blocs." },
  erase: { en: "Garbage collection erases the trimmed pages.", ja: "ガベージコレクションが、TRIMされたページを消去します。", fr: "Le ramasse-miettes efface les pages signalées par TRIM." },
};

export function DeleteRecover() {
  const t = useT();
  const [drive, setDrive] = useState<Drive>("hdd");
  const [scan, setScan] = useState<readonly (number | null)[] | null>(null);
  const player = usePlayback(START);
  const end = player.end;
  const catSaved = lookup(end, CAT) !== null;
  const songSaved = lookup(end, "song.mp3") !== null;

  const pickDrive = (d: Drive) => {
    setDrive(d);
    setScan(null);
    player.reset(START);
  };
  const del = () => {
    const r = apply(end, { kind: "delete", name: CAT });
    if (!r.ok) return;
    const trim = drive === "ssd" ? apply(r.next, { kind: "trim" }) : null;
    setScan(null);
    player.play([...r.events, ...(trim?.ok ? trim.events : [])]);
  };
  const saveSong = () => {
    const r = apply(end, { kind: "save", name: "song.mp3", blocks: 2 });
    if (!r.ok) return;
    setScan(null);
    player.play(r.events);
  };
  const found = scan?.filter((b) => b !== null).length ?? 0;

  return (
    <>
      <div className="fs-pills" role="radiogroup" aria-label={t({ en: "Kind of drive", ja: "ドライブの種類", fr: "Type de disque" })}>
        {(["hdd", "ssd"] as const).map((d) => (
          <button key={d} type="button" role="radio" aria-checked={d === drive} className={d === drive ? "fs-pill on" : "fs-pill"} onClick={() => pickDrive(d)}>
            {d === "hdd" ? "HDD" : t({ en: "SSD with TRIM", ja: "TRIMを使うSSD", fr: "SSD avec TRIM" })}
          </button>
        ))}
      </div>
      <div className="controls fs-buttons">
        <button type="button" className="btn" disabled={player.playing || !catSaved} onClick={del}>
          🗑️ <T en="Delete cat.jpg" ja="cat.jpgを削除" fr="Supprimer cat.jpg" />
        </button>
        <button type="button" className="btn primary" disabled={player.playing || catSaved} onClick={() => setScan(carve(end, CAT, CAT_PARTS))}>
          🔍 <T en="Run a recovery tool" ja="復元ツールを使う" fr="Lancer un outil de récupération" />
        </button>
        <button type="button" className="btn" disabled={player.playing || catSaved || songSaved} onClick={saveSong}>
          🎵 <T en="Save song.mp3 (2 blocks)" ja="song.mp3を保存（2ブロック）" fr="Enregistrer song.mp3 (2 blocs)" />
        </button>
        <button type="button" className="btn" disabled={player.playing} onClick={() => pickDrive(drive)}>
          <T en="Start over" ja="最初から" fr="Recommencer" />
        </button>
      </div>
      <FsPanels fs={player.fs} last={player.last} ssd={drive === "ssd"} />
      <div className="fs-recover" aria-live="polite">
        {scan ? (
          <motion.div key={scan.join()} className="fs-recover-result" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <CatPicture found={scan.map((b) => b !== null)} />
            <p>{t(resultText(found, drive))}</p>
          </motion.div>
        ) : (
          <p className="fs-caption">
            {player.playing && player.last
              ? t(LAST_TEXT[player.last.kind] ?? { en: "Writing…", ja: "書き込み中…", fr: "Écriture…" })
              : catSaved
                ? t({ en: "cat.jpg owns blocks 2, 3, and 4. Delete it and watch which records change.", ja: "cat.jpgはブロック2、3、4を使っています。削除して、どの記録が変わるかを見てみましょう。", fr: "cat.jpg occupe les blocs 2, 3 et 4. Supprimez-le et regardez quelles informations changent." })
                : t({ en: "cat.jpg is gone from the directory. Are its bytes gone too? Run the recovery tool to find out.", ja: "cat.jpgはディレクトリから消えました。バイトも消えたのでしょうか。復元ツールで確かめましょう。", fr: "cat.jpg a disparu du répertoire. Ses octets ont-ils disparu aussi ? Lancez l’outil de récupération pour le savoir." })}
          </p>
        )}
      </div>
    </>
  );
}
