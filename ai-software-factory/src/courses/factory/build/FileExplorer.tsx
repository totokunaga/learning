import { useRef, useState } from "react";
import { T, useT } from "../../../i18n";
import { FILES, markLines } from "./files";

const COMMENT = /^\s*(\/\*\*|\*|\/\/)/;

export function FileExplorer() {
  const t = useT();
  const [open, setOpen] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const code = useRef<HTMLPreElement>(null);
  const file = FILES[open]!;
  const lines = file.source.trimEnd().split("\n");
  const marks = markLines(file);

  const openFile = (i: number) => {
    setOpen(i);
    setPicked(null);
    code.current?.scrollTo({ top: 0, left: 0 });
  };
  const show = (mark: number) => {
    setPicked(mark);
    const box = code.current;
    const line = box?.querySelector<HTMLElement>(`[data-line="${marks[mark]}"]`);
    if (box && line) box.scrollTo({ top: line.offsetTop - box.clientHeight / 3, left: 0, behavior: "smooth" });
  };

  return (
    <div className="bld-files">
      <ul className="bld-tree mono" aria-label={t({ en: "Files", ja: "ファイル" })}>
        {FILES.map((f, i) => {
          const cut = f.path.lastIndexOf("/") + 1;
          return (
            <li key={f.path}>
              <button type="button" className={i === open ? "bld-file on" : "bld-file"} aria-current={i === open} onClick={() => openFile(i)}>
                <span className="bld-file-dir">{f.path.slice(0, cut)}</span>
                {f.path.slice(cut)}
              </button>
            </li>
          );
        })}
      </ul>
      <div className="bld-viewer">
        <p className="bld-what">{t(file.what)}</p>
        <ol className="bld-marks">
          {file.marks.map((m, i) => (
            <li key={m.find}>
              <button type="button" className={i === picked ? "bld-mark on" : "bld-mark"} aria-pressed={i === picked} onClick={() => show(i)}>
                <span className="bld-mark-n">{i + 1}</span>
                <span>{t(m.note)}</span>
              </button>
            </li>
          ))}
        </ol>
        <div className="bld-code-head mono">
          <span>{file.path}</span>
          <span>
            <T en={`${lines.length} lines`} ja={`${lines.length}行`} />
          </span>
        </div>
        <pre className="bld-code mono" ref={code} tabIndex={0} aria-label={file.path}>
          {lines.map((l, i) => {
            const mark = marks.indexOf(i);
            const tone = mark === -1 ? "" : mark === picked ? " marked picked" : " marked";
            return (
              <span key={i} data-line={i} className={`bld-line${tone}${COMMENT.test(l) ? " comment" : ""}`}>
                <span className="bld-line-n" aria-hidden>
                  {mark === -1 ? i + 1 : <b>{mark + 1}</b>}
                </span>
                {l || " "}
              </span>
            );
          })}
        </pre>
      </div>
    </div>
  );
}
