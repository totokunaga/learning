import { useState } from "react";
import { T, useT, type Bi } from "../../i18n";
import { downAt } from "./cascade";
import { APPS, BLAST, FACES, PROVIDERS, facesOf, type App, type BlastId, type Provider } from "./blast";
import { CascadeGraph, useNarrow, type GraphNode } from "./CascadeGraph";

const NAME: Record<Provider | App, { icon: string; label: Bi }> = {
  storage: { icon: "🗄️", label: { en: "Storage", ja: "ストレージ" } },
  dns: { icon: "📖", label: { en: "DNS", ja: "DNS" } },
  payments: { icon: "💳", label: { en: "Payments", ja: "決済" } },
  shop: { icon: "🛒", label: { en: "Shop", ja: "ショップ" } },
  photos: { icon: "📷", label: { en: "Photos", ja: "写真" } },
  chat: { icon: "💬", label: { en: "Chat", ja: "チャット" } },
  news: { icon: "📰", label: { en: "News", ja: "ニュース" } },
  status: { icon: "🚦", label: { en: "Status page", ja: "状況ページ" } },
  tickets: { icon: "🎫", label: { en: "Tickets", ja: "チケット" } },
};

type Layout = { width: number; height: number; nodes: readonly GraphNode<BlastId>[] };

/** Faces on top, apps in the middle, shared providers at the bottom. */
function wide(): Layout {
  const appX = (i: number) => 70 + i * 116;
  const providerX: Record<Provider, number> = { storage: 200, dns: 360, payments: 520 };
  return {
    width: 720,
    height: 320,
    nodes: [
      ...APPS.flatMap((a, i) => facesOf(a).map((f, k) => ({ id: f, x: appX(i) + (k - 1) * 32, y: 30, icon: "" }))),
      ...APPS.map((a, i) => ({ id: a, x: appX(i), y: 150, ...NAME[a] })),
      ...PROVIDERS.map((p) => ({ id: p, x: providerX[p], y: 280, w: 130, shared: true, ...NAME[p] })),
    ],
  };
}

/** Faces on the left, apps in the middle, shared providers on the right. */
function tall(): Layout {
  const appY = (i: number) => 44 + i * 82;
  const providerY: Record<Provider, number> = { storage: 168, dns: 250, payments: 332 };
  return {
    width: 360,
    height: 500,
    nodes: [
      ...APPS.flatMap((a, i) => facesOf(a).map((f, k) => ({ id: f, x: 22 + k * 32, y: appY(i), icon: "" }))),
      ...APPS.map((a, i) => ({ id: a, x: 178, y: appY(i), w: 96, ...NAME[a] })),
      ...PROVIDERS.map((p) => ({ id: p, x: 308, y: providerY[p], w: 96, shared: true, ...NAME[p] })),
    ],
  };
}

function caption(broken: ReadonlySet<BlastId>): Bi {
  if (broken.size === 0)
    return {
      en: "Every app works, and every face is happy. Each face stands for a crowd of that app's users. Click any box to break it.",
      ja: "どのアプリも動いていて、みんな笑顔です。顔の1つ1つが、そのアプリを使う大勢のユーザーを表しています。どれかの箱をクリックして、壊してみましょう。",
    };
  const down = downAt(BLAST, broken);
  const apps = APPS.filter((a) => down.has(a)).length;
  const faces = FACES.filter((f) => down.has(f)).length;
  const base: Bi = {
    en: `${apps} of ${APPS.length} apps are down, and ${faces} of ${FACES.length} faces are unhappy.`,
    ja: `アプリは${APPS.length}個のうち${apps}個が止まり、顔は${FACES.length}個のうち${faces}個が困っています。`,
  };
  const statusDark = down.has("status") && !broken.has("status");
  if (!statusDark) return base;
  return {
    en: `${base.en} The status page is down too, so users cannot even find out what is wrong. AWS had this problem in 2017.`,
    ja: `${base.ja}状況ページも止まったので、ユーザーは何が起きているのかを知ることさえできません。2017年のAWSでも、同じことが起きました。`,
  };
}

export function BlastRadius() {
  const t = useT();
  const narrow = useNarrow();
  const [broken, setBroken] = useState<ReadonlySet<BlastId>>(new Set());
  const layout = narrow ? tall() : wide();
  const toggle = (id: BlastId) =>
    setBroken((b) => {
      const next = new Set(b);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  return (
    <>
      <div className="og-legend" aria-hidden>
        <span>
          <T en="🙂 users" ja="🙂 ユーザー" />
        </span>
        <span>
          <span className="og-key" />
          <T en="apps run by different companies" ja="別々の会社のアプリ" />
        </span>
        <span>
          <span className="og-key shared" />
          <T en="shared services the apps rent" ja="各アプリが借りている共通のサービス" />
        </span>
      </div>
      <CascadeGraph
        graph={BLAST}
        nodes={layout.nodes}
        width={layout.width}
        height={layout.height}
        broken={broken}
        onToggle={toggle}
        label={{ en: "Apps, the services they share, and their users", ja: "アプリと、共通のサービスと、ユーザー" }}
      />
      <div className="controls">
        <button type="button" className="btn" onClick={() => setBroken(new Set())} disabled={broken.size === 0}>
          <T en="Fix everything" ja="すべて直す" />
        </button>
      </div>
      <p className="og-caption" aria-live="polite">
        {t(caption(broken))}
      </p>
    </>
  );
}
