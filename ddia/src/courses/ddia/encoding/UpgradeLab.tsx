import { useMemo, useState } from "react";
import { ThreeView } from "../../../components/ThreeView";
import { useTicker } from "../../../components/ui";
import { T, useT, type Bi } from "../../../i18n";
import { BAD, CHANGES, REQUESTS, replay, type Change, type Outcome, type Request } from "./upgrade";
import { buildUpgrade, type UpgradeView } from "./upgradeScene";

const CHANGE_NAME: Readonly<Record<Change, Bi>> = {
  addOptional: { en: "Add an optional field", ja: "任意のフィールドを足す" },
  addRequired: { en: "Add a required field", ja: "必須のフィールドを足す" },
  changeTag: { en: "Change a tag number", ja: "タグ番号を変える" },
};

const CHANGE_ABOUT: Readonly<Record<Change, Bi>> = {
  addOptional: {
    en: "Version 2 adds photoURL with the new tag 4. Old records have no value for it.",
    ja: "バージョン2は、新しいタグ4でphotoURLを足します。古いレコードには、その値がありません。",
  },
  addRequired: {
    en: "Version 2 adds photoURL with the new tag 4 and marks it required, so decoding fails without it.",
    ja: "バージョン2は、新しいタグ4でphotoURLを足し、必須にします。値がないとデコードに失敗します。",
  },
  changeTag: {
    en: "Version 2 stores favoriteNumber under tag 4 instead of tag 2. The name in the schema stays the same.",
    ja: "バージョン2は、favoriteNumberをタグ2ではなくタグ4で保存します。スキーマ上の名前は同じままです。",
  },
};

const server = (r: Request) => "ABCD"[r.server]!;

function story(r: Request, change: Change): Bi {
  const who = { en: `Server ${server(r)} (v${r.version})`, ja: `サーバー${server(r)}（v${r.version}）` };
  const did: Bi =
    r.kind === "write"
      ? { en: `wrote record ${r.record}.`, ja: `がレコード${r.record}を書きました。` }
      : r.kind === "read"
        ? { en: `read record ${r.record}.`, ja: `がレコード${r.record}を読みました。` }
        : { en: `read record ${r.record}, changed userName, and wrote it back.`, ja: `がレコード${r.record}を読み、userNameを変えて書きもどしました。` };
  const field = change === "changeTag" ? "favoriteNumber" : "photoURL";
  const why: Readonly<Record<Outcome, Bi>> = {
    ok: { en: "Reader and data agree.", ja: "読む側とデータの形が一致しています。" },
    ignored: {
      en: `It does not know tag 4, so it skipped ${field}. Old code reading new data is forward compatibility.`,
      ja: `タグ4を知らないので、${field}を読み飛ばしました。古いコードが新しいデータを読めることを前方互換性といいます。`,
    },
    default: {
      en: `The record has no ${field}, so the new code used the default, null. New code reading old data is backward compatibility.`,
      ja: `レコードに${field}がないので、新しいコードは既定値のnullを使いました。新しいコードが古いデータを読めることを後方互換性といいます。`,
    },
    kept: {
      en: `It did not understand ${field} but carried those bytes along unchanged, so nothing was lost.`,
      ja: `${field}の意味はわかりませんでしたが、そのバイトをそのまま持ちはこんだので、何も消えていません。`,
    },
    lost:
      change === "changeTag"
        ? {
            en: `It looked for ${field} under its own tag number, found nothing, and wrote the record back without the value stored under the other tag. This is the trap the book warns about.`,
            ja: `自分のタグ番号で${field}を探しても見つからず、別のタグの下にあった値を持たないまま、レコードを書きもどしました。本が注意している落とし穴です。`,
          }
        : {
            en: `It decoded the record into its own objects, which have no place for ${field}, so writing them back dropped the value. This is the trap the book warns about.`,
            ja: `レコードを自分のオブジェクトにデコードしましたが、そこには${field}の置き場がないので、書きもどすと値が消えました。本が注意している落とし穴です。`,
          },
    missing: {
      en: `It looks for ${field} under its own tag number and finds nothing there. The value is stored, under a tag this code does not know.`,
      ja: `自分の知っているタグ番号で${field}を探しても、何も見つかりません。値は保存されていますが、このコードの知らないタグの下にあります。`,
    },
    gone: {
      en: `An earlier rewrite by old code dropped this record's ${field}, so the reader finds no value. The data is gone for good.`,
      ja: `前に古いコードが書きもどしたときに、このレコードの${field}が消えたので、読む側には値が見つかりません。データはもう戻りません。`,
    },
    error: {
      en: `The record was written before ${field} existed, and v2 requires it. Old records stay in the database after the upgrade, so this keeps failing.`,
      ja: `このレコードは${field}ができる前に書かれたもので、v2はそれを必須にしています。古いレコードはアップグレード後もデータベースに残るので、失敗は続きます。`,
    },
  };
  return { en: `${who.en} ${did.en} ${why[r.outcome].en}`, ja: `${who.ja}${did.ja}${why[r.outcome].ja}` };
}

export function UpgradeLab() {
  const t = useT();
  const [change, setChange] = useState<Change>("addOptional");
  const [keepUnknown, setKeepUnknown] = useState(false);
  const [shown, setShown] = useState(0);
  const [playing, setPlaying] = useState(false);
  const snapshot = useMemo(() => replay({ change, keepUnknown }, shown), [change, keepUnknown, shown]);
  const view: UpgradeView = useMemo(() => ({ change, snapshot }), [change, snapshot]);

  useTicker(playing, 1300, () => {
    if (shown >= REQUESTS) return setPlaying(false);
    setShown(shown + 1);
  });
  const restart = (apply: () => void) => {
    apply();
    setShown(0);
    setPlaying(false);
  };
  const c = snapshot.counts;
  const worked = c.ok + c.ignored + c.default + c.kept;
  const broke = [...BAD].reduce((n, o) => n + c[o], 0);
  const upgraded = snapshot.versions.filter((v) => v === 2).length;
  const done = shown >= REQUESTS;

  return (
    <>
      <div className="enc-pills" role="radiogroup" aria-label={t({ en: "What version 2 changes", ja: "バージョン2での変更" })}>
        {CHANGES.map((k) => (
          <button key={k} type="button" role="radio" aria-checked={change === k} className={change === k ? "enc-pill on" : "enc-pill"} onClick={() => restart(() => setChange(k))}>
            {t(CHANGE_NAME[k])}
          </button>
        ))}
      </div>
      <p className="enc-note enc-tight">{t(CHANGE_ABOUT[change])}</p>
      <ThreeView
        build={buildUpgrade}
        state={view}
        view={{ position: [0, 3.4, 9], target: [0, 1.45, 0] }}
        height={340}
        label={{
          en: `Four servers above one database during a rolling upgrade. ${upgraded} of 4 servers run version 2. Blue means version 1 and purple means version 2, for servers and for the records they wrote. A red record lost a field.`,
          ja: `ローリングアップグレード中の、1つのデータベースの上に並ぶ4台のサーバー。4台中${upgraded}台がバージョン2で動いています。青はバージョン1、紫はバージョン2を表し、サーバーにもそのサーバーが書いたレコードにも使います。赤いレコードはフィールドを失っています。`,
        }}
      />
      <div className="enc-legend">
        <span className="enc-chip">
          <i className="enc-swatch enc-v1" aria-hidden="true" />
          <T en="Version 1 server or record" ja="バージョン1のサーバーとレコード" />
        </span>
        <span className="enc-chip">
          <i className="enc-swatch enc-v2" aria-hidden="true" />
          <T en="Version 2 server or record" ja="バージョン2のサーバーとレコード" />
        </span>
        <span className="enc-chip">
          <i className="enc-swatch enc-lost" aria-hidden="true" />
          <T en="Record that lost a field" ja="フィールドを失ったレコード" />
        </span>
      </div>
      <label className="enc-check">
        <input type="checkbox" checked={keepUnknown} onChange={(e) => restart(() => setKeepUnknown(e.target.checked))} />
        <T en="Old code keeps fields it does not know when it writes a record back" ja="古いコードが、レコードを書きもどすときに知らないフィールドを残す" />
      </label>
      <div className="controls">
        <button
          type="button"
          className="btn primary"
          onClick={() => {
            if (done) setShown(0);
            setPlaying(done || !playing);
          }}
        >
          {playing ? <T en="Pause" ja="一時停止" /> : done ? <T en="Run it again" ja="もう一度動かす" /> : <T en="Run the upgrade" ja="アップグレードを動かす" />}
        </button>
        <button type="button" className="btn" disabled={done} onClick={() => setShown(shown + 1)}>
          <T en="Next request" ja="次のリクエスト" />
        </button>
        <button type="button" className="btn" onClick={() => restart(() => {})}>
          <T en="Reset" ja="リセット" />
        </button>
      </div>
      <div className="enc-readout" aria-live="polite">
        <span>
          <T en="Requests" ja="リクエスト" /> <b className="mono">{shown}</b> / {REQUESTS}
        </span>
        <span>
          <T en="On version 2" ja="バージョン2のサーバー" /> <b className="mono">{upgraded}</b> / 4
        </span>
        <span>
          <T en="Worked" ja="うまくいった" /> <b className="mono enc-good">{worked}</b>
        </span>
        <span>
          <T en="Broke" ja="壊れた" /> <b className="mono enc-bad">{broke}</b>
        </span>
      </div>
      <p className="enc-caption" aria-live="polite">
        {snapshot.last
          ? t(story(snapshot.last, change))
          : t({
              en: "Every server runs version 1, and the database holds three records it wrote. Run the upgrade to move the servers to version 2 one at a time while requests keep coming.",
              ja: "どのサーバーもバージョン1で動き、データベースにはそれが書いた3つのレコードがあります。アップグレードを動かすと、リクエストが届きつづけるなかで、サーバーが1台ずつバージョン2に移ります。",
            })}
      </p>
      <p className="enc-note">
        <T
          en="Simplified: real rolling upgrades send thousands of requests while each server restarts, and real systems check schemas before they deploy. The requests here follow a fixed script so that every pairing of old and new code shows up."
          ja="この図は単純にしています。本物のローリングアップグレードでは、各サーバーが再起動するあいだに何千ものリクエストが届き、本物のシステムはデプロイ前にスキーマを確かめます。ここのリクエストは、古いコードと新しいコードのすべての組み合わせが出てくるように、決まった台本どおりに届きます。"
        />
      </p>
    </>
  );
}
