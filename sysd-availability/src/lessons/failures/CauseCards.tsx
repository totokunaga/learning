import { motion } from "motion/react";
import { useT, type Bi } from "../../i18n";

type Cause = { icon: string; name: Bi; text: Bi };

const CAUSES: readonly Cause[] = [
  {
    icon: "🔩",
    name: { en: "Hardware wears out", ja: "ハードウェアの故障" },
    text: {
      en: "Disks, memory, fans, and power supplies break. A 2007 Google study of more than 100,000 disk drives found that 1.7% to over 8.6% of them failed each year, depending on their age. In a building with 100,000 disks, that is about 5 to 24 dead disks every day.",
      ja: "ディスクもメモリもファンも電源装置も、いつかは壊れます。2007年にGoogleが10万台をこえるディスクを調べた研究では、1年間に故障する割合は、使用年数によって1.7%から8.6%以上でした。ディスクが10万台ある建物なら、毎日およそ5台から24台が壊れる計算です。",
    },
  },
  {
    icon: "🐛",
    name: { en: "Software bugs", ja: "ソフトウェアのバグ" },
    text: {
      en: "Code does something its authors did not plan for. CrowdStrike's Falcon software tried to read a 21st value when only 20 existed.",
      ja: "プログラムが、作った人の想定していない動きをします。CrowdStrikeのFalconは、20個しかない値の21番目を読もうとしました。",
    },
  },
  {
    icon: "⌨️",
    name: { en: "Human and configuration mistakes", ja: "操作ミスと設定ミス" },
    text: {
      en: "A person types a wrong value, or runs a change that does more than they meant. The S3 typo and Facebook's backbone command were both mistakes of this kind.",
      ja: "人がまちがった値を入力したり、思った以上の変更をしてしまったりします。S3の入力ミスも、Facebookのバックボーンを切ったコマンドも、この種類のミスでした。",
    },
  },
  {
    icon: "🔗",
    name: { en: "Dependencies", ja: "依存先の障害" },
    text: {
      en: "A system works only while the services it uses work. In 2017, websites that kept their files in S3 broke even though nothing was wrong with their own servers.",
      ja: "システムは、自分が使っているサービスが動いているあいだしか動けません。2017年には、S3にファイルを置いていたウェブサイトが、自分のサーバーには何の問題もないのに止まりました。",
    },
  },
  {
    icon: "🌊",
    name: { en: "Overload", ja: "過負荷" },
    text: {
      en: "More requests arrive than the servers can answer. Failed requests make people and apps try again, which adds even more load. During the Facebook outage, Cloudflare's DNS servers got 30 times their usual number of requests.",
      ja: "サーバーが処理しきれないほどのリクエストが届きます。失敗すると人もアプリもやり直すので、負荷はさらに増えます。Facebookの障害のときには、CloudflareのDNSサーバーにふだんの30倍のリクエストが届きました。",
    },
  },
  {
    icon: "⚡",
    name: { en: "Power and environment", ja: "電源と環境" },
    text: {
      en: "Data centers need steady power, cooling, and network cables. On 29 June 2012, a storm cut the power to two AWS data centers in Northern Virginia. In one of them, the backup generators started but could not supply steady power. The servers ran on batteries until the batteries ran out.",
      ja: "データセンターには、安定した電力、冷却、ネットワークの配線が欠かせません。2012年6月29日、嵐のためにバージニア州北部にあるAWSの2つのデータセンターが停電しました。そのうち1つでは、予備の発電機は動き出したものの、安定した電気を送れませんでした。サーバーは電池で動き続けましたが、電池が切れたところで止まりました。",
    },
  },
];

/** The kinds of cause, as a grid of cards that appear one after another. */
export function CauseCards() {
  const t = useT();
  return (
    <ul className="fl-causes">
      {CAUSES.map((c, i) => (
        <motion.li
          key={c.icon}
          className="fl-cause"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ delay: i * 0.08 }}
        >
          <span className="fl-cause-icon" aria-hidden>
            {c.icon}
          </span>
          <div>
            <div className="fl-cause-name">{t(c.name)}</div>
            <p>{t(c.text)}</p>
          </div>
        </motion.li>
      ))}
    </ul>
  );
}
