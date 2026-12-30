import { useState } from "react";
import { T } from "../../../i18n";
import { Bars, Readout, Slider } from "../../../components/viz";
import { MIXTRAL, PUBLISHED, stored, usedPerToken, type Design } from "./sizes";

const billions = (v: number) => `${(v / 1e9).toFixed(1)}B`;

export function SizeStage() {
  const [m, setM] = useState<Design>(MIXTRAL);
  const [all, used] = [stored(m), usedPerToken(m)];
  const mixtral = m.experts === MIXTRAL.experts && m.active === MIXTRAL.active && m.width === MIXTRAL.width;
  const gigabytes = (all * 2) / 1e9;

  return (
    <div>
      <div className="nl-two">
        <div>
          <Slider label={{ en: "experts in each block", ja: "ブロックごとのエキスパートの数" }} value={m.experts} min={1} max={64} step={1} onChange={(experts) => setM({ ...m, experts, active: Math.min(m.active, experts) })} />
          <Slider label={{ en: "experts used for each token", ja: "トークンごとに使うエキスパートの数" }} value={m.active} min={1} max={8} step={1} onChange={(active) => setM({ ...m, active, experts: Math.max(m.experts, active) })} />
          <Slider label={{ en: "width of one expert", ja: "エキスパート1つの幅" }} value={m.width} min={1024} max={28_672} step={1024} format={(v) => v.toLocaleString("en")} onChange={(width) => setM({ ...m, width })} />
          <div className="controls">
            <button type="button" className="btn" disabled={mixtral} onClick={() => setM(MIXTRAL)}>
              <T en="Back to Mixtral 8x7B" ja="Mixtral 8x7Bに戻す" />
            </button>
          </div>
        </div>
        <div>
          <p className="nl-cap">
            <T en="Parameters (B is a billion)" ja="パラメータ数（1Bは10億）" />
          </p>
          <Bars
            bars={[
              { id: "all", name: { en: "stored", ja: "保存する" }, value: all, tone: 2 },
              { id: "used", name: { en: "used for one token", ja: "1トークンで使う" }, value: used, tone: 1 },
            ]}
            max={Math.max(all, 47e9)}
            format={billions}
          />
          <p className="mo-memory">
            <b>{gigabytes.toFixed(0)} GB</b> <T en="of memory for the weights, at 2 bytes each" ja="が重みの保存に必要なメモリです（1個2バイトの場合）" />
          </p>
        </div>
      </div>
      <Readout>
        {mixtral ? (
          <T
            en={`This is Mixtral 8x7B, and the total matches the published ${billions(all)}. Each token uses ${Math.round((used / all) * 100)}% of the weights. But any token may call any expert, so all of them have to stay in memory.`}
            ja={`これはMixtral 8x7Bで、合計は公開されている${billions(all)}と一致します。1つのトークンが使うのは、重みの${Math.round((used / all) * 100)}%です。しかし、どのトークンがどのエキスパートを使うかはわからないので、すべてをメモリに置いておく必要があります。`}
          />
        ) : (
          <T
            en={`Each token uses ${billions(used)} of ${billions(all)}, or ${Math.round((used / all) * 100)}%. The number of experts only fills memory. The number used for each token, and their width, decide how much work a token costs.`}
            ja={`1つのトークンは、${billions(all)}のうち${billions(used)}（${Math.round((used / all) * 100)}%）を使います。エキスパートの数を増やしても、増えるのはメモリだけです。トークン1つの計算量を決めるのは、使うエキスパートの数と幅です。`}
          />
        )}
      </Readout>
      <p className="nl-cap mo-gap">
        <T en="Published models, in billions of parameters" ja="公開されているモデル（単位は10億パラメータ）" />
      </p>
      <div className="mo-scroll">
        <table className="mo-table">
          <thead>
            <tr>
              <th>
                <T en="model" ja="モデル" />
              </th>
              <th>
                <T en="year" ja="年" />
              </th>
              <th>
                <T en="stored" ja="保存" />
              </th>
              <th>
                <T en="used" ja="使用" />
              </th>
              <th>
                <T en="share used" ja="使う割合" />
              </th>
            </tr>
          </thead>
          <tbody>
            {PUBLISHED.map((p) => (
              <tr key={p.name}>
                <th scope="row">{p.name}</th>
                <td>{p.year}</td>
                <td>{p.total.toLocaleString("en")}</td>
                <td>{p.active}</td>
                <td>
                  <span className="mo-share" aria-hidden>
                    <span style={{ width: `${(p.active / p.total) * 100}%` }} />
                  </span>
                  {((p.active / p.total) * 100).toFixed(0)}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
