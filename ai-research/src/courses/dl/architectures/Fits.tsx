import { T, useT, type Bi } from "../../../i18n";

const ROWS: readonly { name: Bi; assumes: Bi; suits: Bi }[] = [
  {
    name: { en: "MLP", ja: "MLP" },
    assumes: { en: "Nothing about order or place", ja: "順番や位置については何も仮定しない" },
    suits: { en: "Short lists of features, and a part inside most other networks", ja: "少数の特徴量を並べたデータ。ほかの多くのネットワークの部品としても使う" },
  },
  {
    name: { en: "CNN", ja: "CNN" },
    assumes: { en: "Nearby values belong together, and a pattern means the same anywhere", ja: "近くの値どうしは関係が深く、同じ模様はどこにあっても同じ意味を持つ" },
    suits: { en: "Images, sound, and other data on a grid", ja: "画像や音など、格子状に並んだデータ" },
  },
  {
    name: { en: "RNN, LSTM", ja: "RNN、LSTM" },
    assumes: { en: "Order matters, and a fixed-size summary of the past is enough", ja: "順番に意味があり、過去は決まった大きさの要約で足りる" },
    suits: { en: "Sequences, above all when data arrives live and memory is small", ja: "系列データ。とくに、データが次々に届き、使えるメモリが少ない場合" },
  },
  {
    name: { en: "Transformer", ja: "Transformer" },
    assumes: { en: "Little. Any position may matter to any other", ja: "仮定は少ない。どの位置も、ほかのどの位置とも関係しうる" },
    suits: { en: "Text, and nearly everything else when there is a lot of data", ja: "文章。データが大量にあれば、ほかのほとんどのデータにも使える" },
  },
];

/** Which design fits which data. It scrolls inside its own box on a phone. */
export function Fits() {
  const t = useT();
  return (
    <div className="ar-table">
      <table>
        <thead>
          <tr>
            <th scope="col">
              <T en="Design" ja="設計" />
            </th>
            <th scope="col">
              <T en="What it assumes" ja="仮定していること" />
            </th>
            <th scope="col">
              <T en="Where it fits" ja="向いているデータ" />
            </th>
          </tr>
        </thead>
        <tbody>
          {ROWS.map((r) => (
            <tr key={r.name.en}>
              <th scope="row">{t(r.name)}</th>
              <td>{t(r.assumes)}</td>
              <td>{t(r.suits)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
