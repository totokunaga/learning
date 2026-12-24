import { useMemo, useState } from "react";
import { ThreeView } from "../../../components/ThreeView";
import { T, useT, type Bi } from "../../../i18n";
import { BOOK_PERSON, FORMATS, TAGS, breakdown, encode, hex, type Byte, type FieldName, type FormatId, type Role } from "./formats";
import { buildBytes, type BytesView } from "./bytesScene";

/** Product names, the same in both languages. */
export const FORMAT_NAME: Readonly<Record<FormatId, string>> = {
  json: "JSON",
  msgpack: "MessagePack",
  thriftBinary: "Thrift BinaryProtocol",
  thriftCompact: "Thrift CompactProtocol",
  protobuf: "Protocol Buffers",
  avro: "Avro",
};

export const ROLE_NAME: Readonly<Record<Role, Bi>> = {
  name: { en: "field names", ja: "フィールド名" },
  tag: { en: "tags and types", ja: "タグと型" },
  length: { en: "lengths", ja: "長さ" },
  value: { en: "values", ja: "値" },
  structure: { en: "structure", ja: "構造" },
};
export const ROLES: readonly Role[] = ["name", "tag", "length", "value", "structure"];

const FIELDS: readonly FieldName[] = ["userName", "favoriteNumber", "interests"];

const ABOUT: Readonly<Record<FormatId, Bi>> = {
  json: {
    en: "JSON writes every field name in full, as text, in every record. Numbers are text too, so 1337 takes 4 bytes.",
    ja: "JSONは、どのレコードにもフィールド名を文字のまま全部書きます。数も文字なので、1337は4バイトになります。",
  },
  msgpack: {
    en: "MessagePack is a binary version of JSON. It drops the quotes and brackets but still writes every field name.",
    ja: "MessagePackはJSONのバイナリ版です。引用符やかっこはなくなりますが、フィールド名は全部書きます。",
  },
  thriftBinary: {
    en: "Thrift replaces each field name with a field tag, the number from the schema. BinaryProtocol gives every number a fixed width, so 1337 takes 8 bytes.",
    ja: "Thriftは、フィールド名のかわりにフィールドタグ（スキーマに書いた番号）を使います。BinaryProtocolは数をいつも同じ幅で書くので、1337は8バイトになります。",
  },
  thriftCompact: {
    en: "CompactProtocol packs the field tag and the type into one byte. It writes numbers as variable-length integers, which use fewer bytes for smaller numbers, so 1337 fits in 2 bytes.",
    ja: "CompactProtocolは、フィールドタグと型を1バイトにまとめます。数は可変長の整数（小さい数ほど少ないバイトで書く方式）で書くので、1337は2バイトに収まります。",
  },
  protobuf: {
    en: "Protocol Buffers also uses field tags and variable-length integers. A list is the same tag repeated once for each item.",
    ja: "Protocol Buffersも、フィールドタグと可変長の整数を使います。リストは、同じタグを項目の数だけくり返して書きます。",
  },
  avro: {
    en: "Avro writes no names and no tags. Apart from one type marker for favoriteNumber, it writes only lengths and values in the order the schema lists them. To read the bytes, the reader must know the exact schema the writer used.",
    ja: "Avroは名前もタグも書きません。favoriteNumberの型の印を1つのぞけば、スキーマに並んだ順に長さと値だけを書きます。このバイトを読むには、書いた側が使ったスキーマを正確に知っている必要があります。",
  },
};

function describe(b: Byte): Bi {
  const f = b.field ?? "";
  switch (b.detail) {
    case "branch":
      return { en: "Avro's choice marker for a field that may be empty. 1 means favoriteNumber is not null and holds a 64-bit integer, which Avro calls a long.", ja: "空でもよいフィールドのための、Avroの選択の印。1は、favoriteNumberがnullではなく、64ビットの整数（Avroではlong型と呼びます）を持つという意味です。" };
    case "intMarker":
      return { en: "A type marker. The next 2 bytes are an unsigned 16-bit integer.", ja: "型の印。次の2バイトが符号なし16ビット整数であることを示します。" };
    case "elementType":
      return { en: "The type of every item in the list. Here it is string.", ja: "リストの項目すべての型。ここでは文字列です。" };
    case "mapHeader":
      return { en: "A header. A map with 3 entries, like a JSON object with 3 fields, starts here.", ja: "見出し。ここから3項目のマップ（3つのフィールドを持つJSONのオブジェクトのようなもの）が始まります。" };
    case "end":
      return { en: "An end marker. Nothing more follows in this record or list.", ja: "終わりの印。このレコードやリストには、もう何も続きません。" };
    case undefined:
      break;
  }
  switch (b.role) {
    case "name":
      return { en: `Part of the field name ${f}, written out in this record and in every other one.`, ja: `フィールド名${f}の一部。このレコードにも、ほかのどのレコードにも書かれます。` };
    case "tag":
      return {
        en: `Says which field comes next, by its tag ${TAGS[b.field!]} in the schema, and what type it has.`,
        ja: `次にどのフィールドが来るかをスキーマのタグ${TAGS[b.field!]}で示し、その型も示します。`,
      };
    case "length":
      return { en: `How many bytes or items of ${f} come next.`, ja: `次に続く${f}のバイト数か項目数。` };
    case "value":
      return { en: `Part of the value of ${f}.`, ja: `${f}の値の一部。` };
    case "structure":
      return { en: "Punctuation that marks where objects, lists and strings start and end.", ja: "オブジェクト、リスト、文字列の始まりと終わりを示す記号。" };
  }
}

export function BytesLab() {
  const t = useT();
  const [format, setFormat] = useState<FormatId>("json");
  const [field, setField] = useState<FieldName | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const bytes = useMemo(() => encode(format, BOOK_PERSON), [format]);
  const view: BytesView = useMemo(() => ({ format, bytes, field, picked }), [format, bytes, field, picked]);
  const counts = breakdown(bytes);
  const pick = picked !== null ? bytes[picked] : undefined;

  return (
    <>
      <div className="enc-pills" role="radiogroup" aria-label={t({ en: "Encoding format", ja: "エンコード形式" })}>
        {FORMATS.map((f) => (
          <button
            key={f}
            type="button"
            role="radio"
            aria-checked={format === f}
            className={format === f ? "enc-pill on" : "enc-pill"}
            onClick={() => {
              setFormat(f);
              setPicked(null);
            }}
          >
            {FORMAT_NAME[f]}
          </button>
        ))}
      </div>
      <ThreeView
        build={buildBytes}
        state={view}
        view={{ position: [0, 0.8, 9], target: [0, 0, 0] }}
        height={330}
        onPick={(id) => setPicked(id?.startsWith("b:") ? Number(id.slice(2)) : null)}
        label={{
          en: `The record from the book encoded as ${FORMAT_NAME[format]}: ${bytes.length} bytes, one cube each. Text bytes show their letter, other bytes show their value in hexadecimal. Tap a cube to see what it means.`,
          ja: `本のレコードを${FORMAT_NAME[format]}でエンコードしたもの。${bytes.length}バイトを1つずつ立方体で表します。文字のバイトはその文字を、ほかのバイトは16進数の値を表示します。立方体をタップすると意味がわかります。`,
        }}
      />
      <div className="enc-legend" aria-live="polite">
        <span className="enc-total">
          <b className="mono">{bytes.length}</b> <T en="bytes" ja="バイト" />
        </span>
        {ROLES.map((r) => (
          <span key={r} className="enc-chip">
            <i className={`enc-swatch enc-${r}`} aria-hidden="true" />
            {t(ROLE_NAME[r])} <b className="mono">{counts[r]}</b>
          </span>
        ))}
      </div>
      <div className="enc-pills" role="radiogroup" aria-label={t({ en: "Highlight a field", ja: "目立たせるフィールド" })}>
        <button type="button" role="radio" aria-checked={field === null} className={field === null ? "enc-pill on" : "enc-pill"} onClick={() => setField(null)}>
          <T en="All fields" ja="すべてのフィールド" />
        </button>
        {FIELDS.map((f) => (
          <button key={f} type="button" role="radio" aria-checked={field === f} className={field === f ? "enc-pill on mono" : "enc-pill mono"} onClick={() => setField(f)}>
            {f}
          </button>
        ))}
      </div>
      <p className="enc-caption" aria-live="polite">
        {pick ? (
          <>
            <b className="mono">
              {t({ en: `Byte ${picked! + 1} of ${bytes.length}`, ja: `${bytes.length}バイト中${picked! + 1}バイトめ` })} · 0x{hex(pick.value)}
            </b>{" "}
            {t(describe(pick))}
            {format === "avro" && (pick.role === "length" || pick.detail === "branch") && (
              <>
                {" "}
                {t({
                  en: `Avro writes each count or choice number as twice its value (zigzag encoding), so 0x${hex(pick.value)} means ${pick.value / 2}.`,
                  ja: `Avroは数や選択の番号を2倍にして書く（ジグザグ符号化）ので、0x${hex(pick.value)}は${pick.value / 2}を表します。`,
                })}
              </>
            )}
          </>
        ) : (
          t(ABOUT[format])
        )}
      </p>
      <p className="enc-note">
        {t({
          en: "Cubes that are not letters show the byte's value in hexadecimal (base 16), so 0c is 12.",
          ja: "文字でない立方体は、バイトの値を16進数で表示しています。たとえば0cは12です。",
        })}
      </p>
    </>
  );
}
