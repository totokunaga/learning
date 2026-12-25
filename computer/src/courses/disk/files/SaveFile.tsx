import { T, useT, type Bi } from "../../../i18n";
import { apply, emptyFs, lookup, type Fs, type FsEvent } from "./fs";
import { FsPanels, look } from "./FsPanels";
import { usePlayback } from "./usePlayback";

const START: Fs = (() => {
  const r = apply(emptyFs(16, 6), { kind: "save", name: "notes.txt", blocks: 2 });
  if (!r.ok) throw new Error("the starting disk must fit notes.txt");
  return r.next;
})();

const FILES = [
  { name: "cat.jpg", blocks: 3 },
  { name: "song.mp3", blocks: 2 },
  { name: "essay.doc", blocks: 2 },
] as const;

type StepKind = "claim" | "write" | "inode" | "link";
const STEPS: readonly { kind: StepKind; text: Bi }[] = [
  { kind: "claim", text: { en: "Find free blocks in the bitmap and mark them used.", ja: "ビットマップで空きブロックを探し、使用中にする。", fr: "Trouver des blocs libres dans le bitmap et les marquer comme occupés." } },
  { kind: "write", text: { en: "Write the file's bytes into those blocks.", ja: "ファイルのバイトをそのブロックに書く。", fr: "Écrire les octets du fichier dans ces blocs." } },
  { kind: "inode", text: { en: "Write an inode that lists the blocks.", ja: "ブロックの一覧を書いたinodeを書く。", fr: "Écrire un inode qui liste les blocs." } },
  { kind: "link", text: { en: "Add the name to the directory, pointing at the inode.", ja: "ディレクトリに名前を加え、inodeを指すようにする。", fr: "Ajouter le nom au répertoire, en le faisant pointer vers l’inode." } },
];

const stepOf = (e: FsEvent | undefined): StepKind | null =>
  e && (e.kind === "claim" || e.kind === "write" || e.kind === "inode" || e.kind === "link") ? e.kind : null;

export function SaveFile() {
  const t = useT();
  const player = usePlayback(START);
  const current = stepOf(player.last);
  const done = !player.playing && current === "link";

  const save = (name: string, blocks: number) => {
    const r = apply(player.end, { kind: "save", name, blocks });
    if (r.ok) player.play(r.events);
  };

  return (
    <>
      <div className="controls fs-buttons">
        {FILES.map((f) => {
          const saved = lookup(player.end, f.name) !== null;
          return (
            <button key={f.name} type="button" className="btn" disabled={player.playing || saved} onClick={() => save(f.name, f.blocks)}>
              {look(f.name).icon} {t({ en: `Save ${f.name} (${f.blocks} blocks)`, ja: `${f.name}を保存（${f.blocks}ブロック）`, fr: `Enregistrer ${f.name} (${f.blocks} blocs)` })}
            </button>
          );
        })}
        <button type="button" className="btn" disabled={player.playing} onClick={() => player.reset(START)}>
          <T en="Start over" ja="最初から" fr="Recommencer" />
        </button>
      </div>
      <ol className="fs-steps">
        {STEPS.map((s) => (
          <li key={s.kind} className={s.kind === current ? "on" : undefined}>
            {t(s.text)}
          </li>
        ))}
      </ol>
      <FsPanels fs={player.fs} last={player.last} />
      <p className="fs-caption" aria-live="polite">
        {done ? (
          <T
            en="The file is saved. To open it later, the file system reads the records in the opposite order: the name, then the inode, then the blocks."
            ja="保存できました。あとでファイルを開くときは、ファイルシステムが記録を逆の順にたどります。名前からinodeを見つけ、inodeからブロックを見つけます。"
            fr="Le fichier est enregistré. Pour l’ouvrir plus tard, le système de fichiers lit les informations dans l’ordre inverse : le nom, puis l’inode, puis les blocs."
          />
        ) : player.playing ? (
          <T en="Writing…" ja="書き込み中…" fr="Écriture…" />
        ) : (
          <T en="notes.txt is already on the drive. Save another file and watch the order of the writes." ja="notes.txtはもうドライブにあります。別のファイルを保存して、書き込みの順番を見てみましょう。" fr="notes.txt est déjà sur le disque. Enregistrez un autre fichier et regardez l’ordre des écritures." />
        )}
      </p>
    </>
  );
}
