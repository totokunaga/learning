import { useT, type Bi } from "../../i18n";
import { PlayerControls, Readout, usePlayer } from "./controls";

export type CodeStep = {
  /** First and last line, counting from 1. */
  lines: readonly [number, number];
  note: Bi;
};

const TOKEN = /(#.*$)|("[^"]*"|'[^']*')|\b(import|from|as|def|class|return|for|in|if|else|elif|while|with|not|and|or|lambda|None|True|False)\b|\b(\d[\d_.]*(?:e-?\d+)?)\b/g;

function highlight(line: string) {
  const out = [];
  let last = 0;
  for (const m of line.matchAll(TOKEN)) {
    out.push(line.slice(last, m.index));
    out.push(
      <span key={m.index} className={m[1] ? "c" : m[2] ? "s" : m[3] ? "k" : "n"}>
        {m[0]}
      </span>,
    );
    last = m.index + m[0].length;
  }
  out.push(line.slice(last));
  return out;
}

/** Code the student steps through, a few lines at a time, with a note for each step. */
export function CodeWalk({ code, steps }: { code: string; steps: readonly CodeStep[] }) {
  const t = useT();
  const player = usePlayer(steps.length, 2600);
  const step = steps[player.i]!;
  return (
    <div>
      <pre className="codewalk" tabIndex={0}>
        {code
          .trim()
          .split("\n")
          .map((line, i) => (
            <span key={i} className={i + 1 >= step.lines[0] && i + 1 <= step.lines[1] ? "codewalk-line on" : "codewalk-line"}>
              <span className="codewalk-n" aria-hidden>
                {i + 1}
              </span>
              <code>{highlight(line)}</code>
            </span>
          ))}
      </pre>
      <Readout>{t(step.note)}</Readout>
      <PlayerControls player={player} />
    </div>
  );
}
