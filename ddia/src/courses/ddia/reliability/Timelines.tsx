import { useState } from "react";
import { ThreeView } from "../../../components/ThreeView";
import { Steady } from "../../../components/ui";
import { T, useT, type Bi } from "../../../i18n";
import { ANA, APPROACHES, CELEBRITY, RING, TWITTER_2012, fanOutWrites, post, read, type Approach, type UserId, type Work } from "./fanout";
import { buildFanout, type FanoutView } from "./fanoutScene";

const NAME: Record<Approach, Bi> = {
  read: { en: "Build it when read", ja: "読むときに組み立てる" },
  write: { en: "Copy it when posted", ja: "投稿のときにコピーする" },
  hybrid: { en: "Hybrid", ja: "組み合わせ" },
};

const ABOUT: Record<Approach, Bi> = {
  read: {
    en: "A post goes into one table of all posts. Opening a timeline looks up the posts of every person the reader follows and merges them.",
    ja: "投稿は、すべての投稿を入れた1つの表に入ります。タイムラインを開くと、フォローしている全員の投稿を探して、まとめます。",
  },
  write: {
    en: "A post is copied into the timeline box of every follower. Opening a timeline reads one box that is already filled.",
    ja: "投稿は、フォロワー全員のタイムラインの箱にコピーされます。タイムラインを開くときは、もう中身の入った箱を1つ読むだけです。",
  },
  hybrid: {
    en: "Posts from most people are copied to followers. Posts from celebrities stay in the table, and each reader fetches them when opening a timeline.",
    ja: "ふつうの人の投稿はフォロワーにコピーします。有名人の投稿は表に置いたままにして、読む人がタイムラインを開くときに取りにいきます。",
  },
};

const fmt = (n: number) => n.toLocaleString("en-US");

type Action = "post-celebrity" | "post-ana" | "read";

export function Timelines() {
  const t = useT();
  const [approach, setApproach] = useState<Approach>("write");
  const [reader, setReader] = useState<UserId>(4);
  const [shot, setShot] = useState<FanoutView["shot"]>(null);
  const [last, setLast] = useState<Action | null>(null);

  const fire = (action: Action, work: Work, openBox: UserId | null) => {
    setLast(action);
    setShot({ id: (shot?.id ?? 0) + 1, hops: work.hops, openBox });
  };

  const choose = (a: Approach) => {
    setApproach(a);
    setLast(null);
  };

  const pick = (id: string | null) => {
    const u = Number(id);
    if (id !== null && u >= 1 && u <= RING) setReader(u);
  };

  const view: FanoutView = { reader, shot };
  const celeb = post(approach, CELEBRITY).writes;
  const ana = post(approach, ANA).writes;
  const reads = read(approach, reader).reads;

  return (
    <>
      <div className="rel-pills" role="radiogroup" aria-label={t({ en: "How to build timelines", ja: "タイムラインの作り方" })}>
        {APPROACHES.map((a) => (
          <button key={a} type="button" role="radio" aria-checked={approach === a} className={approach === a ? "rel-pill on" : "rel-pill"} onClick={() => choose(a)}>
            {t(NAME[a])}
          </button>
        ))}
      </div>
      <ThreeView
        build={buildFanout}
        state={view}
        view={{ position: [0, 6.6, 7.8], target: [0, 0.5, 0], fit: 5.7 }}
        height={360}
        onPick={pick}
        label={{
          en: "A celebrity floats over a table of all posts, with 24 followers in a ring around it. Each follower has a timeline box. Packets fly when someone posts or reads.",
          ja: "すべての投稿を入れた表の上に有名人が浮かび、そのまわりを24人のフォロワーが輪になって囲んでいます。フォロワーはそれぞれタイムラインの箱を持っています。だれかが投稿したり読んだりすると、データが飛びます。",
        }}
      />
      <div className="controls">
        <button type="button" className="btn primary" onClick={() => fire("post-celebrity", post(approach, CELEBRITY), null)}>
          <T en="Post as the celebrity" ja="有名人として投稿" />
        </button>
        <button type="button" className="btn" onClick={() => fire("post-ana", post(approach, ANA), null)}>
          <T en="Post as Ana" ja="アナとして投稿" />
        </button>
        <button type="button" className="btn" onClick={() => fire("read", read(approach, reader), approach === "read" ? null : reader)}>
          <T en="Open the reader's timeline" ja="読む人のタイムラインを開く" />
        </button>
      </div>
      <table className="rel-cost">
        <thead>
          <tr>
            <th />
            <th>
              <T en="Writes" ja="書き込み" />
            </th>
            <th>
              <T en="Reads" ja="読み取り" />
            </th>
          </tr>
        </thead>
        <tbody>
          <tr className={last === "post-celebrity" ? "on" : undefined}>
            <th>
              <T en="The celebrity posts (24 followers)" ja="有名人の投稿（フォロワー24人）" />
            </th>
            <td className="mono">{celeb}</td>
            <td className="mono">0</td>
          </tr>
          <tr className={last === "post-ana" ? "on" : undefined}>
            <th>
              <T en="Ana posts (3 followers)" ja="アナの投稿（フォロワー3人）" />
            </th>
            <td className="mono">{ana}</td>
            <td className="mono">0</td>
          </tr>
          <tr className={last === "read" ? "on" : undefined}>
            <th>
              <T en="The reader opens a timeline (follows 4)" ja="読む人がタイムラインを開く（4人をフォロー）" />
            </th>
            <td className="mono">0</td>
            <td className="mono">{reads}</td>
          </tr>
        </tbody>
      </table>
      <p className="rel-caption">
        <Steady all={APPROACHES.map((a) => t(ABOUT[a]))}>{t(ABOUT[approach])}</Steady>
      </p>
      <p className="rel-note">
        {t({
          en: `At Twitter's November 2012 load, copying at post time turned ${fmt(TWITTER_2012.postsPerSecond)} posts per second into ${fmt(fanOutWrites(TWITTER_2012.postsPerSecond, TWITTER_2012.averageFollowers))} timeline writes per second, because a post had ${TWITTER_2012.averageFollowers} followers on average. One post from an account with ${fmt(TWITTER_2012.mostFollowers)} followers meant ${fmt(TWITTER_2012.mostFollowers)} writes.`,
          ja: `2012年11月のTwitterの負荷では、投稿のときにコピーする方式だと、1秒に${fmt(TWITTER_2012.postsPerSecond)}件の投稿が、1秒に${fmt(fanOutWrites(TWITTER_2012.postsPerSecond, TWITTER_2012.averageFollowers))}回のタイムラインへの書き込みになりました。1件の投稿には平均${TWITTER_2012.averageFollowers}人のフォロワーがいたからです。フォロワーが${fmt(TWITTER_2012.mostFollowers)}人いるアカウントなら、1回の投稿で${fmt(TWITTER_2012.mostFollowers)}回の書き込みが必要でした。`,
        })}
      </p>
    </>
  );
}
