import { useMemo, useState } from "react";
import { Canvas, Choice, Readout, Stats, toneColor, type Tone } from "../../../components/viz";
import { T, useT, type Bi } from "../../../i18n";
import { range } from "../../../lib/math";
import type { Net } from "../../dl/shared/net";
import { Training } from "../../nlp/shared/Training";
import { useTraining } from "../../nlp/shared/useTraining";
import { accuracy, BOX, CLASSES, classOf, K, LEFT_OUT, PER_CLASS, size, STUDENT, T as TEMP, TEACHER, TEACHER_STEPS, teacherTrainer, trainStudent, transferSet, type PerClass, type Point, type Targets } from "./distill";

const TARGETS: Readonly<Record<Targets, Bi>> = { hard: { en: "hard labels", ja: "ハードラベル" }, soft: { en: "the teacher's soft targets", ja: "教師のソフトターゲット" } };
type SetKind = "all" | "leave";
const SETS: Readonly<Record<SetKind, Bi>> = { all: { en: "all five classes", ja: "5つのクラスすべて" }, leave: { en: "no C at all", ja: "Cを1つも入れない" } };
const COUNTS = Object.fromEntries(PER_CLASS.map((n) => [String(n), { en: String(n), ja: String(n) }])) as Readonly<Record<`${PerClass}`, Bi>>;
const CELLS = 36;
const CENTER_AT = CLASSES.map((_, k) => [Math.cos((2 * Math.PI * k) / K + Math.PI / 2) * 1.55, Math.sin((2 * Math.PI * k) / K + Math.PI / 2) * 1.55] as const);

/** Each class has its own mark, so the points never depend on color alone. */
function shape(k: number, x: number, y: number, r = 5.5): string {
  if (k === 0) return `M ${x - r} ${y} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0`;
  if (k === 1) return `M ${x - r * 0.85} ${y - r * 0.85} h ${1.7 * r} v ${1.7 * r} h ${-1.7 * r} Z`;
  if (k === 2) return `M ${x} ${y - r * 1.1} L ${x + r} ${y + r * 0.75} L ${x - r} ${y + r * 0.75} Z`;
  if (k === 3) return `M ${x} ${y - r * 1.15} L ${x + r} ${y} L ${x} ${y + r * 1.15} L ${x - r} ${y} Z`;
  const q = r * 0.38;
  return `M ${x - q} ${y - r} h ${2 * q} v ${r - q} h ${r - q} v ${2 * q} h ${q - r} v ${r - q} h ${-2 * q} v ${q - r} h ${q - r} v ${-2 * q} h ${r - q} Z`;
}

/** A row that names each class next to its mark. */
function Key() {
  return (
    <div className="kd-key">
      {CLASSES.map((name, k) => (
        <span key={name}>
          <svg width={14} height={14} viewBox="0 0 14 14" aria-hidden>
            <g style={{ fill: toneColor((k + 1) as Tone) }}>
              <path d={shape(k, 7, 7)} />
            </g>
          </svg>
          {name}
        </span>
      ))}
    </div>
  );
}

/** One square of the plane, shaded by the class the net picks at each spot, with the student's points on top. */
function Panel({ net, set, left, top, side, title }: { net: Net; set: readonly Point[]; left: number; top: number; side: number; title: string }) {
  const px = (i: number) => Math.round(left + (side * i) / CELLS);
  const py = (i: number) => Math.round(top + (side * i) / CELLS);
  const sx = (x: number) => left + ((x + BOX) / (2 * BOX)) * side;
  const sy = (y: number) => top + ((BOX - y) / (2 * BOX)) * side;
  const runs = range(CELLS).flatMap((r) => {
    const out: { from: number; to: number; r: number; k: number }[] = [];
    for (let c = 0; c < CELLS; c++) {
      const x = -BOX + ((c + 0.5) / CELLS) * 2 * BOX;
      const y = BOX - ((r + 0.5) / CELLS) * 2 * BOX;
      const k = classOf(net, [x, y]);
      const last = out.at(-1);
      if (last && last.k === k) last.to = c + 1;
      else out.push({ from: c, to: c + 1, r, k });
    }
    return out;
  });
  return (
    <g>
      <text x={left} y={top - 8} className="kd-title">
        {title}
      </text>
      <g shapeRendering="crispEdges">
        {range(K).map((k) => (
          <g key={k} style={{ fill: toneColor((k + 1) as Tone) }}>
            {runs
              .filter((u) => u.k === k)
              .map((u) => (
                <rect key={`${u.r}-${u.from}`} x={px(u.from)} y={py(u.r)} width={px(u.to) - px(u.from)} height={py(u.r + 1) - py(u.r)} fillOpacity={0.3} />
              ))}
          </g>
        ))}
      </g>
      <g className="kd-region">
        {CLASSES.map((name, k) => (
          <text key={name} x={sx(CENTER_AT[k]![0])} y={sy(CENTER_AT[k]![1])} textAnchor="middle" dominantBaseline="central">
            {name}
          </text>
        ))}
      </g>
      {range(K).map((k) => (
        <g key={k} style={{ fill: toneColor((k + 1) as Tone) }} className="kd-dot">
          {set
            .filter((p) => p.y === k)
            .map((p, i) => (
              <path key={i} d={shape(k, sx(p.x[0]), sy(p.x[1]))} />
            ))}
        </g>
      ))}
      <rect x={left} y={top} width={side} height={side} className="kd-frame" />
    </g>
  );
}

const pct = (p: number) => `${Math.round(p * 100)}%`;

export function StudentStage() {
  const t = useT();
  const [targets, setTargets] = useState<Targets>("hard");
  const [kind, setKind] = useState<SetKind>("all");
  const [perClass, setPerClass] = useState<PerClass>(6);
  const { model: teacher, progress } = useTraining("align-distill-teacher", teacherTrainer, TEACHER_STEPS);
  const set = useMemo(() => transferSet(perClass, kind === "leave"), [perClass, kind]);
  const student = useMemo(() => (teacher ? trainStudent(teacher.net, set, targets) : null), [teacher, set, targets]);
  const scores = useMemo(() => (teacher && student ? { teacher: accuracy(teacher.net), student: accuracy(student), c: accuracy(student, LEFT_OUT) } : null), [teacher, student]);
  if (!teacher || !student || !scores) return <Training progress={progress} />;
  const ratio = (size(TEACHER) / size(STUDENT)).toFixed(0);
  const c = CLASSES[LEFT_OUT];

  return (
    <div>
      <Choice label={{ en: "Student learns from", ja: "生徒が学ぶもの" }} options={TARGETS} value={targets} onChange={setTargets} />
      <Choice label={{ en: "Transfer set has", ja: "転移セットの中身" }} options={SETS} value={kind} onChange={setKind} />
      <Choice label={{ en: "Points per class", ja: "クラスごとの点の数" }} options={COUNTS} value={`${perClass}`} onChange={(v) => setPerClass(Number(v) as PerClass)} />
      <Canvas
        height={(w) => (w < 480 ? 2 * Math.min(w, 320) + 56 : Math.min((w - 24) / 2, 340) + 30)}
        label={{ en: "The plane shaded by the class the teacher picks, and by the class the student picks, with the student's points", ja: "教師が選ぶクラスと、生徒が選ぶクラスで塗り分けた平面。生徒が学ぶ点も描いてある" }}
      >
        {({ w, narrow }) => {
          const side = narrow ? Math.min(w, 320) : Math.min((w - 24) / 2, 340);
          const titles = { teacher: { en: `Teacher, ${size(TEACHER)} numbers`, ja: `教師（${size(TEACHER)}個の数）` }, student: { en: `Student, ${size(STUDENT)} numbers`, ja: `生徒（${size(STUDENT)}個の数）` } };
          return (
            <>
              <Panel net={teacher.net} set={set} left={0} top={22} side={side} title={t(titles.teacher)} />
              <Panel net={student} set={set} left={narrow ? 0 : side + 24} top={narrow ? side + 50 : 22} side={side} title={t(titles.student)} />
            </>
          );
        }}
      </Canvas>
      <Key />
      <Stats
        items={[
          { name: { en: "teacher, right on test points", ja: "教師がテストで正解した割合" }, value: pct(scores.teacher) },
          { name: { en: "student, right on test points", ja: "生徒がテストで正解した割合" }, value: pct(scores.student) },
          { name: { en: `student, right on the ${c} points`, ja: `生徒が${c}の点で正解した割合` }, value: pct(scores.c) },
          { name: { en: "points the student learns from", ja: "生徒が学ぶ点の数" }, value: String(set.length) },
        ]}
      />
      <Readout>
        {kind === "leave" && targets === "hard" ? (
          <T
            en={`The student never saw a ${c}, and a hard label never mentions ${c}. So it has no reason to answer ${c} anywhere. It gets ${pct(scores.c)} of the ${c} points right, and the ${c} region is gone. Switch to soft targets.`}
            ja={`生徒は${c}を一度も見ておらず、ハードラベルも${c}にまったく触れません。そのため、どこでも${c}と答える理由がなく、${c}の点の正解は${pct(scores.c)}で、${c}の領域は消えています。ソフトターゲットに切り替えてみましょう。`}
          />
        ) : kind === "leave" ? (
          <T
            en={`The student still never saw a ${c}. But on the B and D points near the gap, the teacher's soft targets give ${c} some probability, so the student learns where ${c} must be. It gets ${pct(scores.c)} of the ${c} points right.`}
            ja={`生徒は、やはり${c}を一度も見ていません。しかし、すき間の近くにあるBとDの点で、教師のソフトターゲットは${c}にもいくらか確率を与えています。そのため生徒は、${c}がどこにあるはずかを学び、${c}の点の${pct(scores.c)}に正解します。`}
          />
        ) : targets === "hard" ? (
          <T
            en={`With ${perClass} points per class and hard labels, the student gets ${pct(scores.student)} of the test points right, against the teacher's ${pct(scores.teacher)}. With so few points, it draws its borders around a few noisy examples.`}
            ja={`クラスごとに${perClass}個の点とハードラベルで学ぶと、生徒はテストの点の${pct(scores.student)}に正解します。教師は${pct(scores.teacher)}です。点がこれだけ少ないと、生徒は、ばらつきの大きいわずかな例に合わせて境界を引いてしまいます。`}
          />
        ) : (
          <T
            en={`From the same ${perClass} points per class, soft targets bring the student to ${pct(scores.student)}, close to the teacher's ${pct(scores.teacher)}, with ${ratio} times fewer numbers. Each soft target, here at T = ${TEMP}, also tells how sure the teacher is, which a hard label hides.`}
            ja={`同じクラスごとに${perClass}個の点でも、ソフトターゲットで学ぶと、生徒の正解は${pct(scores.student)}になり、教師の${pct(scores.teacher)}に近づきます。数の個数は教師の${ratio}分の1です。ここではT = ${TEMP}のソフトターゲットを使っています。ソフトターゲットはそれぞれ、ハードラベルでは隠れてしまう、教師がどのくらい確信しているかも伝えます。`}
          />
        )}
      </Readout>
    </div>
  );
}
