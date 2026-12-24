import { useMemo, useRef, useState } from "react";
import { ThreeView } from "../../../components/ThreeView";
import { T, useT } from "../../../i18n";
import { mulberry32 } from "../reliability/random";
import { PAGE_KEYS, depth, insert, lookup, startBTree, type BTree, type InsertResult } from "./btree";
import { BTREE_TARGET_Y, buildBTree, type BTreeAction, type BTreeView } from "./btreeScene";

/** Enough keys to grow a third level, few enough that every page fits on a phone screen. */
const MAX_KEYS = 13;

type Last = BTreeAction & {
  readonly kind: "insert" | "update" | "lookup";
  readonly split: boolean;
  /** How many keys one press inserted. The story describes the last of them. */
  readonly batch?: number;
};

const keysOf = (tree: BTree) => [...tree.pages.values()].flatMap((p) => p.keys).sort((a, b) => a - b);
const START = startBTree();

export function BTreeLab() {
  const t = useT();
  const rng = useRef(mulberry32(4));
  const [tree, setTree] = useState<BTree>(START);
  const [last, setLast] = useState<Last | null>(null);
  const keys = keysOf(tree);
  const full = keys.length >= MAX_KEYS;
  const view: BTreeView = useMemo(() => ({ tree, action: last }), [tree, last]);

  const pick = <V,>(xs: readonly V[]) => xs[Math.floor(rng.current() * xs.length)]!;
  const fresh = (have: readonly number[]) => pick(Array.from({ length: 99 }, (_, i) => i + 1).filter((k) => !have.includes(k)));
  const id = () => (last?.id ?? 0) + 1;

  const insertMany = (n: number) => {
    let next = tree;
    let done = 0;
    let step: { r: InsertResult; key: number } | null = null;
    for (; done < n && keysOf(next).length < MAX_KEYS; done++) {
      const key = fresh(keysOf(next));
      step = { r: insert(next, key), key };
      next = step.r.tree;
    }
    if (!step) return;
    setTree(next);
    setLast({ id: id(), kind: "insert", batch: done, path: step.r.path, written: step.r.written, split: step.r.split, key: step.key });
  };

  const update = () => {
    const key = pick(keys);
    const r = insert(tree, key);
    setTree(r.tree);
    setLast({ id: id(), kind: "update", path: r.path, written: r.written, split: false, key });
  };

  const find = () => {
    const key = pick(keys);
    const r = lookup(tree, key);
    setLast({ id: id(), kind: "lookup", path: r.path, written: [], split: false, key });
  };

  const s = tree.stats;
  return (
    <>
      <ThreeView
        build={buildBTree}
        state={view}
        view={{ position: [0, 2.9, 9], target: [0, BTREE_TARGET_Y, 0] }}
        height={340}
        label={{
          en: "A B-tree. Each tray is a page with room for three keys. The root is on top. A lookup lights the pages it reads on the way down, and an insert lights in red every page it rewrites.",
          ja: "B-tree。トレイ1つがキー3つ分のページです。いちばん上が根です。検索は下りながら読んだページを光らせ、挿入は書きなおしたページをすべて赤く光らせます。",
        }}
      />
      <div className="controls">
        <button type="button" className="btn primary" disabled={full} onClick={() => insertMany(1)}>
          <T en="Insert a new key" ja="新しいキーを挿入" />
        </button>
        <button type="button" className="btn" disabled={full} onClick={() => insertMany(5)}>
          <T en="Insert 5 keys" ja="キーを5つ挿入" />
        </button>
        <button type="button" className="btn" disabled={keys.length === 0} onClick={update}>
          <T en="Update a key in place" ja="キーをその場で更新" />
        </button>
        <button type="button" className="btn" disabled={keys.length === 0} onClick={find}>
          <T en="Look up a key" ja="キーを検索" />
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setTree(START);
            setLast(null);
          }}
        >
          <T en="Reset" ja="リセット" />
        </button>
      </div>
      <div className="st-readout" aria-live="polite">
        <span>
          <T en="Keys" ja="キー" /> <b className="mono">{keys.length}</b>
        </span>
        <span>
          <T en="Levels" ja="段数" /> <b className="mono">{depth(tree)}</b>
        </span>
        <span>
          <T en="Pages" ja="ページ" /> <b className="mono">{tree.pages.size}</b>
        </span>
        <span>
          <T en="Splits" ja="分割" /> <b className="mono">{s.splits}</b>
        </span>
        <span>
          <T en="Pages written" ja="書いたページ" /> <b className="mono st-warn">{s.pageWrites}</b>
        </span>
      </div>
      <p className="st-caption" aria-live="polite">
        {last?.batch && last.batch > 1 && !full
          ? t({ en: `Inserted ${last.batch} keys. The last was ${last.key}. `, ja: `キーを${last.batch}つ挿入しました。最後は${last.key}です。` })
          : null}
        {t(story(last, full, depth(tree)))}
      </p>
      <p className="st-note">
        {t({
          en: `Simplified: a page here holds ${PAGE_KEYS} keys. A real 4 KB page holds hundreds, so real trees stay only three or four levels deep. Every change is also written to a log first, so a crash halfway through a split can be repaired.`,
          ja: `この図は単純にしています。ここでは1ページにキーが${PAGE_KEYS}つですが、本物の4KBのページには数百入るので、本物の木は3〜4段の深さにとどまります。変更はすべて先にログにも書くので、分割の途中でクラッシュしても直せます。`,
        })}
      </p>
    </>
  );
}

function story(last: Last | null, full: boolean, levels: number) {
  if (full && (!last || last.kind === "insert"))
    return {
      en: `The tree holds ${MAX_KEYS} keys, as many as this view shows. Look up or update keys, or reset to grow it again.`,
      ja: `木にはこの図で見せられる最大の${MAX_KEYS}個のキーが入りました。検索や更新を試すか、リセットしてもう一度育てましょう。`,
    };
  if (!last)
    return {
      en: `The root page holds ${keysOf(START).length} keys and has room for ${PAGE_KEYS}. Insert a key to fill it. The key after that does not fit, so the page splits in two and the middle key moves up into a new root.`,
      ja: `根のページにはキーが${keysOf(START).length}つあり、${PAGE_KEYS}つまで入ります。キーを挿入して埋めましょう。その次のキーは入らないので、ページが2つに分かれ、まん中のキーが新しい根へ上がります。`,
    };
  const pages = last.path.length;
  if (last.kind === "lookup" && pages < levels)
    return {
      en: `Looking up ${last.key} read ${pages} ${pages === 1 ? "page" : "pages"}. The key sits in a page above the bottom level, so the search stopped there.`,
      ja: `${last.key}の検索で読んだページは${pages}つです。キーがいちばん下より上のページにあったので、そこで探すのをやめました。`,
    };
  if (last.kind === "lookup")
    return {
      en: `Looking up ${last.key} read ${pages} ${pages === 1 ? "page" : "pages"}, one per level. Each page says which child to read next, so a lookup never reads more pages than the tree has levels.`,
      ja: `${last.key}の検索で読んだページは${pages}つで、1段につき1ページです。各ページが次に読む子を教えるので、検索で読むページが段数より多くなることはありません。`,
    };
  if (last.kind === "update")
    return {
      en: `Updating ${last.key} rewrote its page where it lies. The key lives in exactly one page, so there are no old versions to clean up later.`,
      ja: `${last.key}の更新では、そのページをその場で書きなおしました。キーはちょうど1つのページにだけあるので、あとで片づける古い版はありません。`,
    };
  const written = last.written.length;
  return last.split
    ? {
        en: `The insert of ${last.key} overflowed a page. The page split in two and pushed its middle key up, so ${written} pages were rewritten for one new key.`,
        ja: `${last.key}の挿入でページがあふれました。ページが2つに分かれてまん中のキーを上へ押し上げたので、新しいキー1つのために${written}ページを書きなおしました。`,
      }
    : {
        en: `Key ${last.key} fit into its page, so one page was rewritten. A whole page is written even when only one key in it changed.`,
        ja: `キー${last.key}はページに収まったので、書きなおしたのは1ページです。変わったキーが1つでも、ページ全体を書きます。`,
      };
}
