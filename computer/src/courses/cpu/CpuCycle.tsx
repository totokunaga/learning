import { useEffect, useState, type ReactNode } from "react";
import { motion, MotionConfig, useReducedMotion } from "motion/react";
import { BitSwitch, Callout, Stage, Term, useTicker } from "../../components/ui";
import { GLOSSARY } from "../../glossary";
import { RealPhotos } from "../../components/RealPhotos";
import { T, useT, type Bi } from "../../i18n";
import { bits, decode, encode, MEM_SIZE, mnemonic, OPCODES, type Instruction, type Op } from "./cpu/isa";
import { boot, current, PHASE_OF, step, upcoming, type CpuEvent, type CpuState, type Phase } from "./cpu/machine";
import { assemble, PROGRAMS, type Program } from "./cpu/programs";
import "./CpuCycle.css";

const OPS = Object.keys(OPCODES) as Op[];

/** Notation that reads the same in every language. */
const same = (s: string): Required<Bi> => ({ en: s, ja: s, fr: s });

const SAYS: Record<Op, (a: number) => Bi> = {
  LOAD: (a) => ({
    en: `Copy the number stored at address ${a} into register A.`,
    ja: `アドレス${a}に入っている数を、レジスタAにコピーします。`,
    fr: `Copier le nombre rangé à l’adresse ${a} dans le registre A.`,
  }),
  ADD: (a) => ({
    en: `Add the number stored at address ${a} to register A.`,
    ja: `アドレス${a}に入っている数を、レジスタAに足します。`,
    fr: `Ajouter au registre A le nombre rangé à l’adresse ${a}.`,
  }),
  SUB: (a) => ({
    en: `Subtract the number stored at address ${a} from register A.`,
    ja: `レジスタAから、アドレス${a}に入っている数を引きます。`,
    fr: `Soustraire du registre A le nombre rangé à l’adresse ${a}.`,
  }),
  STORE: (a) => ({
    en: `Copy register A into RAM at address ${a}.`,
    ja: `レジスタAの値を、RAMのアドレス${a}にコピーします。`,
    fr: `Copier le registre A dans la RAM, à l’adresse ${a}.`,
  }),
  JMP: (a) => ({
    en: `Jump to address ${a}. The CPU puts ${a} into the PC, so the next instruction comes from address ${a}.`,
    ja: `アドレス${a}へジャンプします。PCに${a}を入れるので、次の命令はアドレス${a}から取ってきます。`,
    fr: `Sauter à l’adresse ${a}. Le processeur met ${a} dans le PC, donc l’instruction suivante vient de l’adresse ${a}.`,
  }),
  JZ: (a) => ({
    en: `If the last ALU result was zero, jump to address ${a}. Otherwise go on to the next instruction.`,
    ja: `直前のALUの結果が0なら、アドレス${a}へジャンプします。0でなければ、そのまま次の命令へ進みます。`,
    fr: `Si le dernier résultat de l’UAL valait zéro, sauter à l’adresse ${a}. Sinon, passer à l’instruction suivante.`,
  }),
  JNZ: (a) => ({
    en: `If the last ALU result was NOT zero, jump to address ${a}. Otherwise go on to the next instruction.`,
    ja: `直前のALUの結果が0で「なければ」、アドレス${a}へジャンプします。0なら、そのまま次の命令へ進みます。`,
    fr: `Si le dernier résultat de l’UAL ne valait PAS zéro, sauter à l’adresse ${a}. Sinon, passer à l’instruction suivante.`,
  }),
  HALT: () => ({
    en: "Stop. The program is finished. The CPU ignores the operand bits.",
    ja: "停止します。プログラムはここで終わりです。オペランドのビットは無視されます。",
    fr: "Arrêter. Le programme est terminé. Le processeur ignore les bits d’opérande.",
  }),
};

const DOES: Record<Op, (a: number | string) => Required<Bi>> = {
  LOAD: (a) => same(`A ← RAM[${a}]`),
  ADD: (a) => same(`A ← A + RAM[${a}]`),
  SUB: (a) => same(`A ← A − RAM[${a}]`),
  STORE: (a) => same(`RAM[${a}] ← A`),
  JMP: (a) => same(`PC ← ${a}`),
  JZ: (a) => ({ en: `if Z=1, PC ← ${a}`, ja: `Z=1 なら PC ← ${a}`, fr: `si Z=1, PC ← ${a}` }),
  JNZ: (a) => ({ en: `if Z=0, PC ← ${a}`, ja: `Z=0 なら PC ← ${a}`, fr: `si Z=0, PC ← ${a}` }),
  HALT: () => ({ en: "stop", ja: "停止", fr: "arrêt" }),
};

const PHASE_COLOR: Record<Phase, string> = {
  fetch: "var(--electron)",
  decode: "var(--accent-2)",
  execute: "var(--accent)",
};

const PHASE_NAME: Record<Phase, Bi> = {
  fetch: { en: "fetch", ja: "フェッチ", fr: "chargement" },
  decode: { en: "decode", ja: "デコード", fr: "décodage" },
  execute: { en: "execute", ja: "実行", fr: "exécution" },
};

const nibbles = (byte: number) => `${bits(byte >> 4, 4)} ${bits(byte, 4)}`;
const addrOf = (ins: Instruction) => (ins.op === "HALT" ? 0 : ins.addr);

export default function CpuCycleLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en="This lesson brings together everything so far: transistors, gates, adders, and memory. A CPU runs a program by repeating one tiny routine billions of times a second:"
          ja="このレッスンでは、ここまでに学んだトランジスタ、ゲート、加算器、メモリをすべて組み合わせます。CPUは、たった1つの小さな手順を1秒間に何十億回もくり返して、プログラムを実行します。その手順は、次の3つのステップでできています。"
          fr="Cette leçon rassemble tout ce que vous avez vu jusqu’ici : transistors, portes, additionneurs et mémoire. Un processeur exécute un programme en répétant une toute petite routine des milliards de fois par seconde :"
        />
      </p>
      <ol>
        <li>
          <T
            en={<><b style={{ color: PHASE_COLOR.fetch }}>Fetch</b>: get the next instruction from memory.</>}
            ja={<><b style={{ color: PHASE_COLOR.fetch }}>フェッチ</b>：メモリから次の命令を取ってきます。</>}
            fr={<><b style={{ color: PHASE_COLOR.fetch }}>Chargement</b> (fetch) : aller chercher en mémoire l’instruction suivante.</>}
          />
        </li>
        <li>
          <T
            en={<><b style={{ color: PHASE_COLOR.decode }}>Decode</b>: work out what it means.</>}
            ja={<><b style={{ color: PHASE_COLOR.decode }}>デコード</b>：その命令が何を意味するのかを読み解きます。</>}
            fr={<><b style={{ color: PHASE_COLOR.decode }}>Décodage</b> : comprendre ce qu’elle signifie.</>}
          />
        </li>
        <li>
          <T
            en={<><b style={{ color: PHASE_COLOR.execute }}>Execute</b>: do it.</>}
            ja={<><b style={{ color: PHASE_COLOR.execute }}>実行</b>：命令のとおりに動きます。</>}
            fr={<><b style={{ color: PHASE_COLOR.execute }}>Exécution</b> : l’effectuer.</>}
          />
        </li>
      </ol>
      <p>
        <T
          en="That is all a CPU does. Every app you have ever used runs on this same three-step loop."
          ja="CPUがしていることは、これだけです。これまでに使ってきたどのアプリも、この3ステップのくり返しで動いています。"
          fr="C’est tout ce que fait un processeur. Toutes les applications que vous avez utilisées tournent sur cette même boucle en trois étapes."
        />
      </p>

      <h2>
        <T en="Instructions are just numbers" ja="命令はただの数" fr="Les instructions ne sont que des nombres" />
      </h2>
      <p>
        <T
          en={
            <>
              A program is a list of instructions stored in RAM as plain binary numbers. Each instruction in our toy
              CPU is 8 bits, which is one byte. The first 4 bits, the <b>opcode</b>, say <i>what to do</i>. The last 4 bits, the{" "}
              <b>operand</b>, say <i>which <Term def={GLOSSARY.address}>memory address</Term></i> to use. Flip the bits and see which instruction you get.
            </>
          }
          ja={
            <>
              プログラムとは命令を並べたもので、RAMの中にただの2進数として入っています。このおもちゃのCPUでは、1つの命令が8ビット、つまり1バイトです。前半の4ビットは<b>オペコード</b>で、「何をするか」を表します。後半の4ビットは<b>オペランド</b>で、「どの<Term def={GLOSSARY.address}>メモリアドレス</Term>を使うか」を表します。ビットを切り替えて、どんな命令になるか見てみましょう。
            </>
          }
          fr={
            <>
              Un programme est une liste d’instructions rangées dans la RAM sous forme de simples nombres binaires. Dans notre
              processeur jouet, chaque instruction fait 8 bits, soit un octet. Les 4 premiers bits, le <b>code opération</b>{" "}
              (opcode), disent <i>quoi faire</i>. Les 4 derniers bits, l’<b>opérande</b>, disent quelle{" "}
              <i><Term def={GLOSSARY.address}>adresse mémoire</Term></i> utiliser. Basculez les bits et regardez quelle
              instruction vous obtenez.
            </>
          }
        />
      </p>
      <InstructionEncoder />

      <h2>
        <T en="Meet the parts" ja="CPUの部品を知ろう" fr="Les composants" />
      </h2>
      <ul>
        <li>
          <T
            en={<><b>PC (program counter)</b>: a register that holds the <i>address</i> of the next instruction to fetch.</>}
            ja={<><b>PC（プログラムカウンタ）</b>：次にフェッチする命令のアドレスを持つレジスタです。</>}
            fr={<><b>PC (compteur de programme)</b> : un registre qui contient l’<i>adresse</i> de la prochaine instruction à charger. On l’appelle aussi compteur ordinal.</>}
          />
        </li>
        <li>
          <T
            en={<><b>IR (instruction register)</b>: a register that holds the instruction being worked on right now.</>}
            ja={<><b>IR（命令レジスタ）</b>：いま処理している命令を持つレジスタです。</>}
            fr={<><b>IR (registre d’instruction)</b> : un registre qui contient l’instruction en cours de traitement.</>}
          />
        </li>
        <li>
          <T
            en={<><b>Control unit</b>: decodes the instruction and tells every other part what to do. It is not a register. It is mostly gates, plus a small counter that remembers which step of fetch, decode, execute it is on.</>}
            ja={<><b>制御装置</b>：命令をデコードして、ほかのすべての部品に何をするかを指示します。レジスタではありません。ほとんどがゲートでできていて、いまフェッチ・デコード・実行のどの段階かを覚えておく小さなカウンタが加わっています。</>}
            fr={<><b>Unité de contrôle</b> : elle décode l’instruction et dit à chaque autre composant quoi faire. Ce n’est pas un registre. Elle est faite surtout de portes, plus un petit compteur qui retient l’étape en cours : chargement, décodage ou exécution.</>}
          />
        </li>
        <li>
          <T
            en={
              <>
                <b>Registers A and B</b>: small, fast storage slots inside the CPU, built from flip-flops like the ones in the last lesson. A is called the "accumulator". It
                keeps the running result. B holds the second number for the ALU.
              </>
            }
            ja={
              <>
                <b>レジスタAとB</b>：CPUの中にある、小さくて速い記憶場所です。前のレッスンで見たフリップフロップでできています。Aは「アキュムレータ」と呼ばれ、計算の途中の結果を持ち続けます。Bは、ALUで使う2つめの数を持ちます。
              </>
            }
            fr={
              <>
                <b>Registres A et B</b> : de petits emplacements de stockage rapides dans le processeur, faits de bascules comme
                celles de la leçon précédente. A s’appelle l’« accumulateur ». Il garde le résultat en cours. B contient le
                second nombre pour l’UAL.
              </>
            }
          />
        </li>
        <li>
          <T
            en={<><b>ALU (arithmetic logic unit)</b>: does the math. It is not a register. It is built from gates and adders like the one in Lesson 5, so it stores nothing and works out an answer from whatever is on its inputs right now.</>}
            ja={<><b>ALU（算術論理演算装置）</b>：計算をする部分です。レジスタではありません。ゲートと、レッスン5で見たような加算器でできているので、何も記憶せず、いま入力に来ている値から答えを出します。</>}
            fr={<><b>UAL (unité arithmétique et logique)</b> : elle fait les calculs. Ce n’est pas un registre. Elle est faite de portes et d’additionneurs comme celui de la leçon 5 : elle ne stocke donc rien, et calcule une réponse à partir de ce qui se trouve sur ses entrées à cet instant.</>}
          />
        </li>
        <li>
          <T
            en={
              <>
                <b>Flags</b>: 1-bit values that describe the last ALU result. Each flag is a one-bit register, so it keeps that fact until the next ALU result replaces it. Z means "the result was zero". C means
                "the result didn't fit in 8 bits". C becomes 1 when an addition carries past the top bit, or when a
                subtraction goes below 0.
              </>
            }
            ja={
              <>
                <b>フラグ</b>：直前のALUの結果を表す、1ビットの値です。フラグはそれぞれ1ビットのレジスタなので、次のALUの結果で書きかわるまで、その値を持ち続けます。Zは「結果が0だった」という意味です。Cは「結果が8ビットに収まらなかった」という意味です。Cは、足し算でいちばん上の桁から繰り上がりが出たときや、引き算の答えが0より小さくなるときに1になります。
              </>
            }
            fr={
              <>
                <b>Drapeaux</b> : des valeurs de 1 bit qui décrivent le dernier résultat de l’UAL. Chaque drapeau est un registre
                d’un bit : il garde cette information jusqu’à ce que le résultat suivant de l’UAL la remplace. Z signifie « le
                résultat valait zéro ». C signifie « le résultat ne tenait pas sur 8 bits ». C passe à 1 quand une addition
                produit une retenue au-delà du bit de poids fort, ou quand une soustraction passe sous 0.
              </>
            }
          />
        </li>
        <li>
          <T
            en={
              <>
                <b>Buses</b>: bundles of wires. The <span style={{ color: "var(--warn)" }}>address bus</span> says
                which RAM box the CPU wants to use. The <span style={{ color: "var(--electron)" }}>data bus</span> carries the
                number itself.
              </>
            }
            ja={
              <>
                <b>バス</b>：配線の束です。<span style={{ color: "var(--warn)" }}>アドレスバス</span>は、RAMのどの箱を使いたいかを伝えます。<span style={{ color: "var(--electron)" }}>データバス</span>は、数そのものを運びます。
              </>
            }
            fr={
              <>
                <b>Bus</b> : des faisceaux de fils. Le <span style={{ color: "var(--warn)" }}>bus d’adresses</span> indique
                quelle case de la RAM le processeur veut utiliser. Le <span style={{ color: "var(--electron)" }}>bus de données</span>{" "}
                transporte le nombre lui-même.
              </>
            }
          />
        </li>
      </ul>
      <p>
        <T
          en={
            <>
              You'll see short notes like <code>A ← RAM[14]</code>. Read the arrow as "gets a copy of". In this
              example, register A gets a copy of the number in RAM box 14.
            </>
          }
          ja={
            <>
              このあと <code>A ← RAM[14]</code> のような短い書き方が出てきます。矢印は「〜のコピーを受け取る」と読みます。この例では、レジスタAが、RAMの14番の箱に入っている値のコピーを受け取ります。
            </>
          }
          fr={
            <>
              Vous verrez de courtes notations comme <code>A ← RAM[14]</code>. Lisez la flèche comme « reçoit une copie de ».
              Dans cet exemple, le registre A reçoit une copie du nombre rangé dans la case 14 de la RAM.
            </>
          }
        />
      </p>

      <h2>
        <T en="Run a program" ja="プログラムを動かそう" fr="Exécuter un programme" />
      </h2>
      <ToyCpu />
      <RealPhotos ids={["core-i7-6700k-top", "core-i7-6700k-bottom", "mos-6502-die", "intel-4004-chip"]} />

      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                <b>Jumps are how loops and <Term def={GLOSSARY.ifStatement}>if-statements</Term> work.</b> A jump writes a new address into the PC, and that's
                all. The CPU has no concept of a loop. It just fetches the next instruction from whatever address the PC
                holds.
              </>
            }
            ja={
              <>
                <b>ループや<Term def={GLOSSARY.ifStatement}>if文</Term>は、ジャンプで作られています。</b>ジャンプ命令がするのは、PCに新しいアドレスを書き込むことだけです。CPU自体は、ループというものを知りません。CPUは、PCが指しているアドレスから次の命令をフェッチするだけです。
              </>
            }
            fr={
              <>
                <b>
                  Ce sont les sauts qui font marcher les boucles et les <Term def={GLOSSARY.ifStatement}>instructions if</Term>.
                </b>{" "}
                Un saut écrit une nouvelle adresse dans le PC, et c’est tout. Le processeur n’a aucune notion de boucle. Il charge
                simplement l’instruction suivante à l’adresse que contient le PC.
              </>
            }
          />
        </p>
      </Callout>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                Instructions and data sit side by side in the same RAM, and the CPU can't tell them apart. The byte{" "}
                <code>0010 1111</code> is the instruction ADD 15 when the PC points at it. When an instruction reads it
                as data, the same byte is the number 47. This design is called
                the <b>von Neumann architecture</b>, and almost every computer since the late 1940s uses it.
              </>
            }
            ja={
              <>
                命令とデータは同じRAMに並んで入っていて、CPUには両者の区別がつきません。<code>0010 1111</code>というバイトは、PCがそこを指せば、命令のADD 15になります。ほかの命令がデータとして読めば、同じバイトが数の47になります。このしくみは<b>フォン・ノイマン型アーキテクチャ</b>と呼ばれ、1940年代の終わりから今まで、ほとんどすべてのコンピュータがこの形をとっています。
              </>
            }
            fr={
              <>
                Les instructions et les données sont côte à côte dans la même RAM, et le processeur ne peut pas les distinguer.
                L’octet <code>0010 1111</code> est l’instruction ADD 15 quand le PC pointe dessus. Quand une instruction le lit
                comme une donnée, le même octet est le nombre 47. Cette conception s’appelle l’<b>architecture de von Neumann</b>,
                et presque tous les ordinateurs l’utilisent depuis la fin des années 1940.
              </>
            }
          />
        </p>
      </Callout>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                Our toy CPU needs 5 to 8 clock ticks per instruction. A real core ticks billions of times per second and can
                finish several instructions on each tick. Two tricks get it there. First, it overlaps the steps of
                different instructions, so about one instruction finishes every tick. This is called <b>pipelining</b>, and it is the topic of the next lesson.
                Second, it runs several pipelines side by side, so more than one instruction can finish on the same
                tick.
              </>
            }
            ja={
              <>
                このおもちゃのCPUは、1つの命令に5〜8ティックかかります。本物のコアでは1秒間に何十億ものティックがあり、1回のティックでいくつもの命令を完了させることができます。そのための工夫は2つあります。まず、別々の命令のステップを重ねて同時に進めます。これで、ほぼ毎ティック1つの命令が完了するようになります。これを<b>パイプライン</b>処理と呼び、次のレッスンで学びます。さらに、パイプラインを何本も並べて動かすので、同じティックに複数の命令が完了できます。
              </>
            }
            fr={
              <>
                Notre processeur jouet a besoin de 5 à 8 tics d’horloge par instruction. Un vrai cœur fait des milliards de tics
                par seconde et peut terminer plusieurs instructions à chaque tic. Deux astuces le permettent. D’abord, il fait se
                chevaucher les étapes de plusieurs instructions, si bien qu’environ une instruction se termine à chaque tic. C’est
                ce qu’on appelle le <b>pipeline</b>, sujet de la leçon suivante. Ensuite, il fait tourner plusieurs pipelines côte
                à côte, si bien que plus d’une instruction peut se terminer au même tic.
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}

function InstructionEncoder() {
  const t = useT();
  const [byte, setByte] = useState(encode({ op: "ADD", addr: 15 }));
  const ins = decode(byte);
  const setOpcode = (op: Op) => setByte((b) => (OPCODES[op] << 4) | (b & 0xf));
  const bitRow = (from: number) =>
    [3, 2, 1, 0].map((k) => (
      <BitSwitch
        key={k}
        label={String(1 << k)}
        value={((byte >> (from + k)) & 1) === 1}
        onToggle={() => setByte((b) => b ^ (1 << (from + k)))}
      />
    ));

  return (
    <Stage
      title={{ en: "Build an instruction", ja: "命令を作ってみよう", fr: "Construire une instruction" }}
      hint={{
        en: "Flip the bits, or click one of the opcode buttons below. The left 4 bits change what the instruction does, and the right 4 change which address it uses. On the buttons, n stands for that address, and ← means \"gets a copy of\". PC and Z are explained in the next section.",
        ja: "ビットを切り替えるか、下のオペコードのボタンを押してみましょう。左の4ビットで命令の種類が、右の4ビットで使うアドレスが変わります。ボタンのnはそのアドレスを表し、←は「〜のコピーを受け取る」という意味です。PCとZは、次の節で説明します。",
        fr: "Basculez les bits, ou cliquez sur l’un des boutons de code opération ci-dessous. Les 4 bits de gauche changent ce que fait l’instruction, et les 4 de droite l’adresse qu’elle utilise. Sur les boutons, n désigne cette adresse, et ← signifie « reçoit une copie de ». Le PC et Z sont expliqués dans la section suivante.",
      }}
    >
      <div style={{ display: "flex", flexWrap: "wrap", gap: 28, alignItems: "flex-end" }}>
        <BitGroup label={t({ en: "opcode: what to do", ja: "オペコード：何をするか", fr: "code opération : quoi faire" })} color="var(--accent-2)">
          {bitRow(4)}
        </BitGroup>
        <BitGroup label={t({ en: "operand: which address", ja: "オペランド：どのアドレスか", fr: "opérande : quelle adresse" })} color="var(--electron)">
          {bitRow(0)}
        </BitGroup>
      </div>

      <motion.div
        key={byte}
        initial={{ opacity: 0.4, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          marginTop: 16,
          padding: "12px 16px",
          borderRadius: 12,
          background: "var(--panel-2)",
          display: "flex",
          flexWrap: "wrap",
          gap: "6px 18px",
          alignItems: "baseline",
        }}
      >
        <span className="mono" style={{ fontSize: "1.3rem" }}>
          <span style={{ color: "var(--accent-2)" }}>{bits(byte >> 4, 4)}</span>{" "}
          <span style={{ color: "var(--electron)" }}>{bits(byte, 4)}</span>
        </span>
        <span aria-hidden style={{ color: "var(--muted)" }}>
          →
        </span>
        <span
          className="mono"
          style={{ fontSize: "1.3rem", fontWeight: 800, color: ins ? "var(--accent)" : "var(--bad)" }}
        >
          {ins ? mnemonic(ins) : "???"}
        </span>
        <span style={{ flexBasis: "100%", color: "var(--muted)" }}>
          {t(
            ins
              ? SAYS[ins.op](addrOf(ins))
              : {
                  en: `${bits(byte >> 4, 4)} isn't an opcode our toy CPU knows. If the CPU tried to run this instruction, it would stop.`,
                  ja: `${bits(byte >> 4, 4)} は、おもちゃのCPUが知らないオペコードです。CPUがこれを実行しようとすると、止まってしまいます。`,
                  fr: `${bits(byte >> 4, 4)} n’est pas un code opération que notre processeur jouet connaît. S’il essayait d’exécuter cette instruction, le processeur s’arrêterait.`,
                },
          )}
        </span>
      </motion.div>

      <div
        style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 8, marginTop: 14 }}
      >
        {OPS.map((op) => {
          const on = ins?.op === op;
          return (
            <button
              key={op}
              type="button"
              className="btn"
              onClick={() => setOpcode(op)}
              aria-pressed={on}
              style={{
                textAlign: "left",
                padding: "6px 10px",
                borderColor: on ? "var(--accent)" : undefined,
                background: on ? "color-mix(in srgb, var(--accent) 14%, var(--panel-2))" : undefined,
              }}
            >
              <span className="mono" style={{ color: "var(--accent-2)" }}>
                {bits(OPCODES[op], 4)}
              </span>{" "}
              <b className="mono">{op}</b>
              <span className="mono" style={{ display: "block", color: "var(--muted)", fontSize: ".85rem" }}>
                {t(DOES[op]("n"))}
              </span>
            </button>
          );
        })}
      </div>
    </Stage>
  );
}

function BitGroup({ label, color, children }: { label: string; color: string; children: ReactNode }) {
  return (
    <div>
      <div style={{ color, fontWeight: 700, fontSize: ".85rem", marginBottom: 6 }}>{label}</div>
      <div style={{ display: "flex", gap: 6, padding: 6, borderRadius: 14, border: `2px dashed ${color}` }}>
        {children}
      </div>
    </div>
  );
}

const SPEEDS: readonly { id: string; label: Bi; ms: number }[] = [
  { id: "slow", label: { en: "🐢 Slow", ja: "🐢 ゆっくり", fr: "🐢 Lent" }, ms: 1900 },
  { id: "normal", label: { en: "🚶 Normal", ja: "🚶 ふつう", fr: "🚶 Normal" }, ms: 1150 },
  { id: "fast", label: { en: "🐇 Fast", ja: "🐇 速い", fr: "🐇 Rapide" }, ms: 520 },
];

type Run = { cpu: CpuState; prev: CpuState; event: CpuEvent | null; n: number };

function fresh(program: Program, n: number): Run {
  const cpu = boot(assemble(program));
  return { cpu, prev: cpu, event: null, n };
}

function ToyCpu() {
  const t = useT();
  const [program, setProgram] = useState<Program>(PROGRAMS[0]!);
  const [run, setRun] = useState<Run>(() => fresh(PROGRAMS[0]!, 0));
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(SPEEDS[1]!);
  const reduce = useReducedMotion();
  const travelMs = reduce ? 0 : Math.round(speed.ms * 0.62);

  const [arrived, setArrived] = useState(0);
  useEffect(() => {
    const id = window.setTimeout(() => setArrived(run.n), travelMs);
    return () => window.clearTimeout(id);
  }, [run.n, travelMs]);
  const shown = arrived >= run.n ? run.cpu : run.prev;

  const advance = () =>
    setRun((r) => {
      const { next, event } = step(r.cpu);
      return event ? { cpu: next, prev: r.cpu, event, n: r.n + 1 } : r;
    });
  useTicker(playing && !run.cpu.halted, speed.ms, advance);
  useEffect(() => {
    if (run.cpu.halted) setPlaying(false);
  }, [run.cpu.halted]);

  const reset = (p: Program) => {
    setProgram(p);
    setPlaying(false);
    setRun((r) => fresh(p, r.n + 1));
  };

  const phase = run.event ? PHASE_OF[run.event.kind] : null;

  return (
    <Stage
      title={{ en: "A toy CPU", ja: "おもちゃのCPU", fr: "Un processeur jouet" }}
      hint={{
        en: 'Each press of Step is one clock tick. Pick "Count down" and watch the PC when JNZ runs.',
        ja: "「ステップ」を1回押すと、クロックが1ティック進みます。「カウントダウン」を選んで、JNZが動くときのPCに注目しましょう。",
        fr: "Chaque appui sur « Étape » correspond à un tic d’horloge. Choisissez « Compte à rebours » et regardez le PC quand JNZ s’exécute.",
      }}
    >
      <div className="controls" style={{ marginTop: 0 }}>
        {PROGRAMS.map((p) => (
          <button
            key={p.id}
            type="button"
            className={p.id === program.id ? "btn primary" : "btn"}
            onClick={() => reset(p)}
          >
            {p.icon} {t(p.title)}
          </button>
        ))}
      </div>
      <p style={{ color: "var(--muted)", margin: "8px 0 12px" }}>{t(program.blurb)}</p>

      <PhaseStrip phase={run.cpu.halted ? null : phase} />
      <CpuDiagram cpu={shown} event={run.event} n={run.n} program={program} travel={travelMs / 1000} />

      <div
        aria-live="polite"
        style={{
          marginTop: 12,
          padding: "10px 14px",
          minHeight: 64,
          borderRadius: 12,
          background: "var(--panel-2)",
          borderLeft: `4px solid ${phase ? PHASE_COLOR[phase] : "var(--line)"}`,
        }}
      >
        {run.event ? (
          <>
            <b
              style={{
                color: phase ? PHASE_COLOR[phase] : undefined,
                textTransform: "uppercase",
                fontSize: ".8rem",
                letterSpacing: ".06em",
              }}
            >
              {t(run.event.kind === "halt" ? { en: "halt", ja: "停止", fr: "arrêt" } : PHASE_NAME[PHASE_OF[run.event.kind]])}
            </b>{" "}
            {t(narrate(run.event))}
          </>
        ) : (
          <T
            en="Press Step to begin. The PC starts at 0, so the first instruction comes from address 0."
            ja="「ステップ」を押して始めましょう。PCは0から始まるので、最初の命令はアドレス0から取ってきます。"
            fr="Appuyez sur « Étape » pour commencer. Le PC part de 0, donc la première instruction vient de l’adresse 0."
          />
        )}
      </div>

      <div className="controls">
        <button type="button" className="btn primary" onClick={advance} disabled={run.cpu.halted || playing}>
          <T en="Step ›" ja="ステップ ›" fr="Étape ›" />
        </button>
        <button type="button" className="btn" onClick={() => setPlaying((p) => !p)} disabled={run.cpu.halted}>
          {playing ? <T en="❚❚ Pause" ja="❚❚ 一時停止" fr="❚❚ Pause" /> : <T en="▶ Play" ja="▶ 再生" fr="▶ Lecture" />}
        </button>
        <button type="button" className="btn" onClick={() => reset(program)}>
          <T en="↺ Reset" ja="↺ リセット" fr="↺ Réinitialiser" />
        </button>
        <span style={{ display: "inline-flex", gap: 4, marginLeft: 6 }}>
          {SPEEDS.map((s) => (
            <button
              key={s.id}
              type="button"
              className="btn"
              aria-pressed={s.id === speed.id}
              onClick={() => setSpeed(s)}
              style={{ padding: "6px 10px", borderColor: s.id === speed.id ? "var(--accent)" : undefined }}
            >
              {t(s.label)}
            </button>
          ))}
        </span>
        <span className="mono" style={{ marginLeft: "auto", color: "var(--muted)", fontSize: ".9rem" }}>
          {t({
            en: `clock ticks ${run.cpu.ticks} · instructions done ${run.cpu.retired}`,
            ja: `ティック ${run.cpu.ticks} · 完了した命令 ${run.cpu.retired}`,
            fr: `tics d’horloge ${run.cpu.ticks} · instructions terminées ${run.cpu.retired}`,
          })}
          {run.cpu.halted && t({ en: " · halted ✓", ja: " · 停止 ✓", fr: " · arrêté ✓" })}
        </span>
      </div>
    </Stage>
  );
}

function PhaseStrip({ phase }: { phase: Phase | null }) {
  const t = useT();
  const phases: Phase[] = ["fetch", "decode", "execute"];
  return (
    <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 10, flexWrap: "wrap" }}>
      {phases.map((p, i) => {
        const on = p === phase;
        return (
          <div key={p} style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <motion.span
              animate={{ scale: on ? 1.08 : 1, opacity: on ? 1 : 0.45 }}
              style={{
                padding: "4px 14px",
                borderRadius: 99,
                fontWeight: 800,
                fontSize: ".8rem",
                letterSpacing: ".08em",
                textTransform: "uppercase",
                border: `2px solid ${PHASE_COLOR[p]}`,
                color: on ? "var(--bg)" : PHASE_COLOR[p],
                background: on ? PHASE_COLOR[p] : "transparent",
              }}
            >
              {i + 1} {t(PHASE_NAME[p])}
            </motion.span>
            {i < phases.length - 1 && <span style={{ color: "var(--muted)" }}>→</span>}
          </div>
        );
      })}
      <span style={{ color: "var(--muted)", fontSize: ".85rem" }}>
        <T en="↻ repeat" ja="↻ くり返す" fr="↻ recommencer" />
      </span>
    </div>
  );
}

type Pt = readonly [number, number];
type Unit = "pc" | "ir" | "cu" | "a" | "b" | "alu" | "flags";
type PacketSpec = { route: readonly Pt[]; main: string; sub: string; color: string };
type AddrPath = "pc-ram" | "ir-ram" | "ir-pc" | null;
type Scene = { packets: PacketSpec[]; active: ReadonlySet<Unit>; row: number | null; addr: AddrPath; dataBus: boolean };

const ADDR_Y = 258;
const DATA_Y = 490;
const GUTTER_X = 642;
const rowY = (r: number) => 71 + 30 * r;
const toRam = (busY: number, r: number): Pt[] => [
  [GUTTER_X, busY],
  [GUTTER_X, rowY(r)],
  [680, rowY(r)],
];
const fromRam = (busY: number, r: number): Pt[] => toRam(busY, r).reverse();

const ROUTE = {
  pcToRam: (r: number): Pt[] => [[98, 228], [98, ADDR_Y], ...toRam(ADDR_Y, r)],
  irToRam: (r: number): Pt[] => [[388, 228], [388, ADDR_Y], ...toRam(ADDR_Y, r)],
  ramToIr: (r: number): Pt[] => [...fromRam(DATA_Y, r), [560, DATA_Y], [560, 196], [452, 196]],
  ramToA: (r: number): Pt[] => [...fromRam(DATA_Y, r), [48, DATA_Y], [48, 350]],
  ramToB: (r: number): Pt[] => [...fromRam(DATA_Y, r), [420, DATA_Y], [420, 322], [352, 322]],
  aToRam: (r: number): Pt[] => [[48, 354], [48, DATA_Y], ...toRam(DATA_Y, r)],
  aluToA: [
    [188, 438],
    [188, DATA_Y],
    [48, DATA_Y],
    [48, 350],
  ] as Pt[],
  irToPc: [
    [388, 228],
    [388, ADDR_Y],
    [98, ADDR_Y],
    [98, 228],
  ] as Pt[],
};

function scene(e: CpuEvent | null, t: ReturnType<typeof useT>): Scene {
  const s = (
    active: Unit[],
    packets: PacketSpec[] = [],
    row: number | null = null,
    addr: AddrPath = null,
    dataBus = false,
  ): Scene => ({
    packets,
    active: new Set(active),
    row,
    addr,
    dataBus,
  });
  const addr = (a: number, route: Pt[]): PacketSpec => ({
    route,
    main: t({ en: `addr ${a}`, ja: `アドレス ${a}`, fr: `adr ${a}` }),
    sub: bits(a, 4),
    color: "var(--warn)",
  });
  const data = (v: number, route: Pt[], main = String(v)): PacketSpec => ({
    route,
    main,
    sub: nibbles(v),
    color: "var(--electron)",
  });
  if (!e) return s([]);
  switch (e.kind) {
    case "fetch-addr":
      return s(["pc"], [addr(e.addr, ROUTE.pcToRam(e.addr))], e.addr, "pc-ram");
    case "fetch-read": {
      const ins = decode(e.byte);
      return s(["ir"], [data(e.byte, ROUTE.ramToIr(e.addr), ins ? mnemonic(ins) : "???")], e.addr, null, true);
    }
    case "pc-inc":
      return s(["pc"]);
    case "decode":
      return s(
        ["ir", "cu"],
        [
          {
            route: [
              [268, 164],
              [268, 126],
            ],
            main: bits(e.byte >> 4, 4),
            sub: t({ en: "opcode", ja: "オペコード", fr: "code op." }),
            color: "var(--accent-2)",
          },
          {
            route: [
              [388, 164],
              [388, 126],
            ],
            main: bits(e.byte, 4),
            sub: t({ en: "operand", ja: "オペランド", fr: "opérande" }),
            color: "var(--accent-2)",
          },
        ],
      );
    case "operand-addr":
      return s(["ir", "cu"], [addr(e.addr, ROUTE.irToRam(e.addr))], e.addr, "ir-ram");
    case "read":
      return s(
        [e.into],
        [data(e.value, e.into === "a" ? ROUTE.ramToA(e.addr) : ROUTE.ramToB(e.addr))],
        e.addr,
        null,
        true,
      );
    case "alu":
      return s(
        ["a", "b", "alu"],
        [
          data(e.x, [
            [98, 354],
            [98, 398],
          ]),
          data(e.y, [
            [278, 354],
            [278, 398],
          ]),
        ],
      );
    case "write-back":
      return s(["alu", "a", "flags"], [data(e.value, ROUTE.aluToA)], null, null, true);
    case "store":
      return s(["a"], [data(e.value, ROUTE.aToRam(e.addr))], e.addr, null, true);
    case "jump":
      return e.taken
        ? s(
            ["cu", "pc", ...(e.op === "JMP" ? [] : (["flags"] as const))],
            [addr(e.target, ROUTE.irToPc)],
            null,
            "ir-pc",
          )
        : s(["cu", "flags"]);
    case "halt":
      return s(["cu"]);
  }
}

function narrate(e: CpuEvent): Bi {
  switch (e.kind) {
    case "fetch-addr":
      return {
        en: `The PC holds ${e.addr}, so address ${e.addr} (${bits(e.addr, 4)}) travels along the address bus to RAM.`,
        ja: `PCは${e.addr}なので、アドレス${e.addr}（${bits(e.addr, 4)}）がアドレスバスを通ってRAMへ送られます。`,
        fr: `Le PC contient ${e.addr}, donc l’adresse ${e.addr} (${bits(e.addr, 4)}) part vers la RAM par le bus d’adresses.`,
      };
    case "fetch-read": {
      const ins = decode(e.byte);
      return {
        en: `RAM sends back the byte at address ${e.addr}: ${nibbles(e.byte)}${ins ? ` (${mnemonic(ins)})` : ""}. The IR now holds it.`,
        ja: `RAMがアドレス${e.addr}のバイト ${nibbles(e.byte)}${ins ? `（${mnemonic(ins)}）` : " "}を送り返します。これでIRにそのバイトが入りました。`,
        fr: `La RAM renvoie l’octet rangé à l’adresse ${e.addr} : ${nibbles(e.byte)}${ins ? ` (${mnemonic(ins)})` : ""}. L’IR le contient maintenant.`,
      };
    }
    case "pc-inc":
      return {
        en: `The CPU adds 1 to the PC (${e.from} → ${e.to}), so it already points at the next instruction.`,
        ja: `PCに1を足します（${e.from} → ${e.to}）。これでPCは、もう次の命令を指しています。`,
        fr: `Le processeur ajoute 1 au PC (${e.from} → ${e.to}), qui pointe donc déjà sur l’instruction suivante.`,
      };
    case "decode": {
      const op = bits(e.byte >> 4, 4);
      if (!e.ins) {
        return {
          en: `The control unit doesn't recognize opcode ${op}, so the CPU will stop.`,
          ja: `制御装置はオペコード ${op} を知らないので、CPUは止まります。`,
          fr: `L’unité de contrôle ne reconnaît pas le code opération ${op}, donc le processeur va s’arrêter.`,
        };
      }
      const plan = DOES[e.ins.op](addrOf(e.ins));
      return {
        en: `The control unit splits ${nibbles(e.byte)} into two parts. Opcode ${op} means ${e.ins.op}, and operand ${bits(e.byte, 4)} means ${addrOf(e.ins)}. Plan: ${plan.en}.`,
        ja: `制御装置が ${nibbles(e.byte)} を2つに分けます。オペコード ${op} は ${e.ins.op}、オペランド ${bits(e.byte, 4)} は ${addrOf(e.ins)} という意味です。これからすること：${plan.ja}。`,
        fr: `L’unité de contrôle sépare ${nibbles(e.byte)} en deux parties. Le code opération ${op} signifie ${e.ins.op}, et l’opérande ${bits(e.byte, 4)} signifie ${addrOf(e.ins)}. À faire : ${plan.fr}.`,
      };
    }
    case "operand-addr":
      return {
        en: `The instruction needs RAM box ${e.addr}, so the control unit puts address ${e.addr} on the address bus.`,
        ja: `この命令はRAMの${e.addr}番の箱を使うので、制御装置がアドレス${e.addr}をアドレスバスに乗せます。`,
        fr: `L’instruction a besoin de la case ${e.addr} de la RAM, donc l’unité de contrôle place l’adresse ${e.addr} sur le bus d’adresses.`,
      };
    case "read":
      return e.into === "a"
        ? {
            en: `RAM sends ${e.value} back along the data bus into register A.`,
            ja: `RAMが${e.value}をデータバスで送り返し、レジスタAがそれを受け取ります。`,
            fr: `La RAM renvoie ${e.value} par le bus de données, jusque dans le registre A.`,
          }
        : {
            en: `RAM sends ${e.value} back along the data bus into register B, ready for the ALU.`,
            ja: `RAMが${e.value}をデータバスで送り返し、レジスタBがそれを受け取ります。これでALUで計算する準備ができました。`,
            fr: `La RAM renvoie ${e.value} par le bus de données, jusque dans le registre B, prêt pour l’UAL.`,
          };
    case "alu": {
      const add = e.op === "ADD";
      const sum = `${e.x} ${add ? "+" : "−"} ${e.y} = ${e.result}`;
      return {
        en: `The ALU ${add ? "adds" : "subtracts"}: ${sum}.`,
        ja: `ALUが${add ? "足し算" : "引き算"}をします。${sum}。`,
        fr: `L’UAL ${add ? "additionne" : "soustrait"} : ${sum}.`,
      };
    }
    case "write-back":
      return {
        en: `The result ${e.value} goes back into A. Flags: Z = ${e.flags.z ? "1 (it's zero)" : "0 (not zero)"}, C = ${e.flags.c ? "1 (it didn't fit)" : "0"}.`,
        ja: `結果の${e.value}がAに戻ります。フラグは Z = ${e.flags.z ? "1（0になった）" : "0（0ではない）"}、C = ${e.flags.c ? "1（8ビットに収まらなかった）" : "0"} です。`,
        fr: `Le résultat ${e.value} retourne dans A. Drapeaux : Z = ${e.flags.z ? "1 (c’est zéro)" : "0 (pas zéro)"}, C = ${e.flags.c ? "1 (ça ne tenait pas)" : "0"}.`,
      };
    case "store":
      return {
        en: `The value in A, ${e.value}, travels along the data bus, and RAM stores it in box ${e.addr}.`,
        ja: `Aの値 ${e.value} がデータバスを通り、RAMがそれを${e.addr}番の箱にしまいます。`,
        fr: `La valeur de A, ${e.value}, passe par le bus de données, et la RAM la range dans la case ${e.addr}.`,
      };
    case "jump": {
      const z = e.flags.z ? 1 : 0;
      if (e.op === "JMP") {
        return {
          en: `JMP writes ${e.target} into the PC. The next fetch comes from address ${e.target}.`,
          ja: `JMPがPCに${e.target}を書き込みます。次のフェッチはアドレス${e.target}からです。`,
          fr: `JMP écrit ${e.target} dans le PC. Le prochain chargement se fera à l’adresse ${e.target}.`,
        };
      }
      return e.taken
        ? {
            en: `Z is ${z}, so ${e.op} jumps and the PC becomes ${e.target}. The next fetch comes from address ${e.target}, so the loop runs again.`,
            ja: `Zが${z}なので、${e.op}はジャンプし、PCは${e.target}になります。次のフェッチはアドレス${e.target}からなので、ループがもう一度回ります。`,
            fr: `Z vaut ${z}, donc ${e.op} saute et le PC devient ${e.target}. Le prochain chargement se fera à l’adresse ${e.target} : la boucle repart.`,
          }
        : {
            en: `Z is ${z}, so ${e.op} does not jump. The PC keeps pointing at the next instruction and the loop ends.`,
            ja: `Zが${z}なので、${e.op}はジャンプしません。PCは次の命令を指したままなので、ループはここで終わります。`,
            fr: `Z vaut ${z}, donc ${e.op} ne saute pas. Le PC continue de pointer sur l’instruction suivante, et la boucle se termine.`,
          };
    }
    case "halt":
      return e.ins
        ? {
            en: "The program is finished, so the CPU stops. Look in RAM for the answer!",
            ja: "プログラムが終わったので、CPUは止まります。RAMの中にある答えを見てみましょう！",
            fr: "Le programme est terminé, donc le processeur s’arrête. Cherchez la réponse dans la RAM !",
          }
        : {
            en: "That byte isn't an instruction, so the CPU stops.",
            ja: "そのバイトは命令ではないので、CPUは止まります。",
            fr: "Cet octet n’est pas une instruction, donc le processeur s’arrête.",
          };
  }
}

function CpuDiagram({
  cpu,
  event,
  n,
  program,
  travel,
}: {
  cpu: CpuState;
  event: CpuEvent | null;
  n: number;
  program: Program;
  travel: number;
}) {
  const t = useT();
  const sc = scene(event, t);
  const on = (u: Unit) => sc.active.has(u);
  const decoded = current(cpu);
  const finished = PHASE_OF[upcoming(cpu) ?? "halt"] === "fetch";
  const phase = event ? PHASE_OF[event.kind] : null;
  const glow = phase ? PHASE_COLOR[phase] : "var(--accent)";
  const labels = new Map(program.data.map((d) => [d.addr, d.label]));

  return (
    <div className="cpucyc-diagram" style={{ overflowX: "auto", contain: "inline-size" }}>
      <p className="cpucyc-scroll-cue">
        <T
          en="Scroll the diagram sideways to see all of it, including RAM on the right. →"
          ja="図は横にスクロールできます。右側のRAMまで見てみましょう。→"
          fr="Faites défiler le schéma sur le côté pour tout voir, y compris la RAM à droite. →"
        />
      </p>
      <svg
        viewBox="0 0 900 560"
        role="img"
        aria-label={t({
          en: "Toy CPU diagram with control unit, registers, ALU, buses and RAM",
          ja: "おもちゃのCPUの図。制御装置、レジスタ、ALU、バス、RAMがあります",
          fr: "Schéma du processeur jouet avec l’unité de contrôle, les registres, l’UAL, les bus et la RAM",
        })}
        style={{ minWidth: 640 }}
      >
        <defs>
          <filter id="cpu-glow" filterUnits="userSpaceOnUse" x={-40} y={-40} width={980} height={640}>
            <feGaussianBlur stdDeviation="5" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect x={8} y={8} width={612} height={544} rx={18} fill="none" stroke="var(--line)" strokeWidth={2} />
        <text x={24} y={32} fill="var(--muted)" fontSize={13} fontWeight={800} letterSpacing=".12em">
          CPU
        </text>
        <rect
          x={662}
          y={8}
          width={230}
          height={544}
          rx={18}
          fill="var(--panel-2)"
          stroke="var(--line)"
          strokeWidth={2}
        />
        <text x={678} y={34} fill="var(--muted)" fontSize={13} fontWeight={800} letterSpacing=".12em">
          RAM
        </text>
        <text x={884} y={34} fill="var(--muted)" fontSize={11} textAnchor="end">
          {t({ en: "▶ = where PC points", ja: "▶ = PCが指している場所", fr: "▶ = où pointe le PC" })}
        </text>

        <Wire d={`M98 228 V${ADDR_Y} H388`} color="var(--warn)" lit={sc.addr === "pc-ram" || sc.addr === "ir-pc"} />
        <Wire d={`M388 228 V${ADDR_Y}`} color="var(--warn)" lit={sc.addr === "ir-ram" || sc.addr === "ir-pc"} />
        <Wire
          d={`M388 ${ADDR_Y} H${GUTTER_X}`}
          color="var(--warn)"
          lit={sc.addr === "pc-ram" || sc.addr === "ir-ram"}
        />
        <Wire
          d={`M48 354 V${DATA_Y} H${GUTTER_X} M188 438 V${DATA_Y} M352 322 H420 V${DATA_Y} M560 ${DATA_Y} V266 A8 8 0 0 0 560 250 V196 H452`}
          color="var(--electron)"
          lit={sc.dataBus}
        />
        <Wire d={`M${GUTTER_X} ${rowY(0)} V${rowY(MEM_SIZE - 1)}`} color="var(--muted)" lit={sc.row !== null} />
        <Wire
          d="M98 354 V386 M278 354 V386 M290 412 H324 M268 164 V140 M388 164 V140"
          color="var(--muted)"
          lit={false}
        />
        <text x={470} y={ADDR_Y - 8} fill="var(--warn)" fontSize={11} fontWeight={700} letterSpacing=".08em">
          {t({ en: "ADDRESS BUS", ja: "アドレスバス", fr: "BUS D’ADRESSES" })}
        </text>
        <text x={448} y={DATA_Y + 20} fill="var(--electron)" fontSize={11} fontWeight={700} letterSpacing=".08em">
          {t({ en: "DATA BUS", ja: "データバス", fr: "BUS DE DONNÉES" })}
        </text>

        <Box x={28} y={44} w={572} h={96} lit={on("cu")} glow={glow}>
          <text x={44} y={66} fill="var(--text)" fontSize={13} fontWeight={800} letterSpacing=".08em">
            {t({ en: "CONTROL UNIT", ja: "制御装置", fr: "UNITÉ DE CONTRÔLE" })}
          </text>
          <text x={584} y={66} fill="var(--muted)" fontSize={12} textAnchor="end">
            {t(
              cpu.halted
                ? { en: "stopped", ja: "停止中", fr: "arrêté" }
                : !decoded
                  ? { en: "waiting for an instruction…", ja: "命令を待っています…", fr: "en attente d’une instruction…" }
                  : finished
                    ? { en: "finished ✓, fetching the next one", ja: "完了 ✓ 次の命令をフェッチします", fr: "terminé ✓, chargement de la suivante" }
                    : { en: "decoded ✓", ja: "デコード完了 ✓", fr: "décodé ✓" },
            )}
          </text>
          <DecodeCell
            x={44}
            label={t({ en: "opcode", ja: "オペコード", fr: "code opération" })}
            big={decoded ? decoded.op : "—"}
            small={decoded ? bits(OPCODES[decoded.op], 4) : ""}
          />
          <DecodeCell
            x={226}
            label={t({ en: "operand", ja: "オペランド", fr: "opérande" })}
            big={decoded && decoded.op !== "HALT" ? String(decoded.addr) : "—"}
            small={decoded ? bits(cpu.ir, 4) : ""}
          />
          <DecodeCell
            x={408}
            w={176}
            label={t({ en: "action", ja: "動作", fr: "action" })}
            big={decoded ? t(DOES[decoded.op](addrOf(decoded))) : "—"}
            small=""
            mono
          />
        </Box>

        <Box x={28} y={164} w={140} h={64} lit={on("pc")} glow={glow}>
          <RegTitle x={40} y={182} title="PC" sub={t({ en: "program counter", ja: "プログラムカウンタ", fr: "compteur ordinal" })} />
          <Value x={98} y={212} value={cpu.pc} width={4} />
          {event?.kind === "pc-inc" && (
            <motion.text
              key={n}
              x={150}
              y={196}
              fill="var(--good)"
              fontSize={16}
              fontWeight={800}
              initial={{ opacity: 1, y: 0 }}
              animate={{ opacity: 0, y: -18 }}
              transition={{ duration: 1 }}
            >
              +1
            </motion.text>
          )}
        </Box>

        <Box x={208} y={164} w={240} h={64} lit={on("ir")} glow={glow}>
          <RegTitle x={220} y={182} title="IR" sub={t({ en: "instruction register", ja: "命令レジスタ", fr: "registre d’instruction" })} />
          <line x1={328} y1={186} x2={328} y2={222} stroke="var(--line)" />
          <ValueText key={`op${cpu.ir}`} x={268} y={214} text={bits(cpu.ir >> 4, 4)} color="var(--accent-2)" />
          <ValueText key={`arg${cpu.ir}`} x={388} y={214} text={bits(cpu.ir, 4)} color="var(--electron)" />
        </Box>

        <Box x={28} y={290} w={140} h={64} lit={on("a")} glow={glow}>
          <RegTitle x={40} y={308} title="A" sub={t({ en: "accumulator", ja: "アキュムレータ", fr: "accumulateur" })} />
          <Value x={98} y={338} value={cpu.a} width={8} />
        </Box>
        <Box x={208} y={290} w={140} h={64} lit={on("b")} glow={glow}>
          <RegTitle x={220} y={308} title="B" sub={t({ en: "ALU helper", ja: "ALUの補助", fr: "aide de l’UAL" })} />
          <Value x={278} y={338} value={cpu.b} width={8} />
        </Box>

        <motion.polygon
          points="60,386 316,386 258,438 118,438"
          fill={on("alu") ? "color-mix(in srgb, var(--accent) 22%, var(--panel-2))" : "var(--panel-2)"}
          stroke={on("alu") ? glow : "var(--line)"}
          strokeWidth={on("alu") ? 3 : 2}
          filter={on("alu") ? "url(#cpu-glow)" : undefined}
        />
        <text
          x={188}
          y={404}
          fill="var(--muted)"
          fontSize={12}
          fontWeight={800}
          textAnchor="middle"
          letterSpacing=".1em"
        >
          {t({ en: "ALU", ja: "ALU", fr: "UAL" })}
        </text>
        {cpu.alu && (
          <motion.text
            key={`alu${n}`}
            x={188}
            y={428}
            fill="var(--accent)"
            fontSize={17}
            fontWeight={800}
            textAnchor="middle"
            className="mono"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            {cpu.alu.x} {cpu.alu.op === "ADD" ? "+" : "−"} {cpu.alu.y} = {cpu.alu.result}
          </motion.text>
        )}

        <Box x={324} y={384} w={84} h={56} lit={on("flags")} glow={glow}>
          <text
            x={366}
            y={398}
            fill="var(--muted)"
            fontSize={10}
            fontWeight={800}
            textAnchor="middle"
            letterSpacing=".1em"
          >
            {t({ en: "FLAGS", ja: "フラグ", fr: "DRAPEAUX" })}
          </text>
          <Flag x={332} label="Z" value={cpu.flags.z} />
          <Flag x={370} label="C" value={cpu.flags.c} />
        </Box>

        {Array.from({ length: MEM_SIZE }, (_, r) => {
          const byte = cpu.mem[r] ?? 0;
          const isCode = r < program.code.length;
          const label = labels.get(r);
          const ins = decode(byte);
          const meaning = isCode && ins ? mnemonic(ins) : label ? `${t(label)} = ${byte}` : "·";
          const selected = sc.row === r;
          return (
            <g key={r}>
              <rect
                x={668}
                y={rowY(r) - 13}
                width={218}
                height={26}
                rx={6}
                fill={selected ? "color-mix(in srgb, var(--warn) 22%, transparent)" : "transparent"}
                stroke={selected ? "var(--warn)" : "transparent"}
              />
              <text x={700} y={rowY(r) + 4} fill="var(--muted)" fontSize={12} textAnchor="end" className="mono">
                {r}
              </text>
              <motion.text
                key={`${r}-${byte}`}
                x={710}
                y={rowY(r) + 5}
                fontSize={13}
                className="mono"
                fill={isCode ? "var(--accent-2)" : label ? "var(--electron)" : "var(--off)"}
                initial={{ opacity: 0.2 }}
                animate={{ opacity: 1 }}
              >
                {nibbles(byte)}
              </motion.text>
              <text
                x={792}
                y={rowY(r) + 4}
                fontSize={12}
                fill={isCode ? "var(--text)" : label ? "var(--electron)" : "var(--off)"}
                className={isCode ? "mono" : undefined}
                fontWeight={label ? 700 : 400}
              >
                {meaning}
              </text>
            </g>
          );
        })}
        <motion.text
          x={674}
          fontSize={12}
          fill="var(--electron)"
          initial={false}
          animate={{ y: rowY(cpu.pc) + 4 }}
          transition={{ type: "spring", stiffness: 260, damping: 24 }}
        >
          ▶
        </motion.text>

        {travel > 0 && sc.packets.map((p, i) => <Packet key={`${n}-${i}`} spec={p} travel={travel} />)}
      </svg>
    </div>
  );
}

function Wire({ d, color, lit }: { d: string; color: string; lit: boolean }) {
  return (
    <motion.path
      d={d}
      fill="none"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      initial={false}
      animate={{ opacity: lit ? 1 : 0.35, strokeWidth: lit ? 5 : 3 }}
      filter={lit ? "url(#cpu-glow)" : undefined}
    />
  );
}

function Box({
  x,
  y,
  w,
  h,
  lit,
  glow,
  children,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  lit: boolean;
  glow: string;
  children: ReactNode;
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={12}
        fill={lit ? `color-mix(in srgb, ${glow} 16%, var(--panel-2))` : "var(--panel-2)"}
        stroke={lit ? glow : "var(--line)"}
        strokeWidth={lit ? 3 : 2}
        filter={lit ? "url(#cpu-glow)" : undefined}
        style={{ transition: "fill .25s, stroke .25s" }}
      />
      {children}
    </g>
  );
}

function RegTitle({ x, y, title, sub }: { x: number; y: number; title: string; sub: string }) {
  return (
    <text x={x} y={y} fontSize={13}>
      <tspan fill="var(--text)" fontWeight={800}>
        {title}
      </tspan>
      <tspan fill="var(--muted)" fontSize={11} dx={6}>
        {sub}
      </tspan>
    </text>
  );
}

function Value({ x, y, value, width }: { x: number; y: number; value: number; width: 4 | 8 }) {
  return (
    <motion.g
      key={value}
      initial={{ opacity: 0, scale: 1.35 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <text x={x - 6} y={y} fill="var(--text)" fontSize={20} fontWeight={800} textAnchor="end" className="mono">
        {value}
      </text>
      <text x={x + 2} y={y - 1} fill="var(--muted)" fontSize={11} className="mono">
        {width === 4 ? bits(value, 4) : nibbles(value)}
      </text>
    </motion.g>
  );
}

function ValueText({ x, y, text, color }: { x: number; y: number; text: string; color: string }) {
  return (
    <motion.text
      x={x}
      y={y}
      fill={color}
      fontSize={20}
      fontWeight={800}
      textAnchor="middle"
      className="mono"
      initial={{ opacity: 0, scale: 1.35 }}
      animate={{ opacity: 1, scale: 1 }}
    >
      {text}
    </motion.text>
  );
}

function DecodeCell({
  x,
  w = 170,
  label,
  big,
  small,
  mono,
}: {
  x: number;
  w?: number;
  label: string;
  big: string;
  small: string;
  mono?: boolean;
}) {
  return (
    <g>
      <rect x={x} y={78} width={w} height={52} rx={10} fill="var(--panel)" stroke="var(--line)" />
      <text x={x + 10} y={94} fill="var(--muted)" fontSize={10} fontWeight={700} letterSpacing=".1em">
        {label.toUpperCase()}
      </text>
      <motion.text
        key={big}
        x={x + 10}
        y={120}
        fill="var(--text)"
        fontSize={mono ? 15 : 19}
        fontWeight={800}
        className={mono ? "mono" : undefined}
        initial={{ opacity: 0, x: -8 }}
        animate={{ opacity: 1, x: 0 }}
      >
        {big}
      </motion.text>
      {small && (
        <text x={x + w - 10} y={120} fill="var(--accent-2)" fontSize={12} textAnchor="end" className="mono">
          {small}
        </text>
      )}
    </g>
  );
}

function Flag({ x, label, value }: { x: number; label: string; value: boolean }) {
  return (
    <g>
      <rect
        x={x}
        y={404}
        width={30}
        height={28}
        rx={7}
        fill={value ? "color-mix(in srgb, var(--accent) 30%, var(--panel))" : "var(--off)"}
        stroke={value ? "var(--accent)" : "var(--line)"}
        style={{ transition: "fill .25s, stroke .25s" }}
      />
      <text
        x={x + 15}
        y={423}
        textAnchor="middle"
        fontSize={12}
        fontWeight={800}
        fill={value ? "var(--accent)" : "var(--muted)"}
        className="mono"
      >
        {label}={value ? 1 : 0}
      </text>
    </g>
  );
}

function Packet({ spec, travel }: { spec: PacketSpec; travel: number }) {
  const { route } = spec;
  const lengths = route.slice(1).map((p, i) => Math.hypot(p[0] - route[i]![0], p[1] - route[i]![1]));
  const total = lengths.reduce((a, b) => a + b, 0) || 1;
  const times = [0];
  lengths.forEach((l) => times.push(times[times.length - 1]! + l / total));
  const hold = 0.28;
  const end = travel / (travel + hold);
  return (
    <motion.g
      initial={{ x: route[0]![0], y: route[0]![1], opacity: 0 }}
      animate={{ x: route.map((p) => p[0]), y: route.map((p) => p[1]), opacity: [0, 1, 1, 0] }}
      transition={{
        x: { duration: travel, times, ease: "linear" },
        y: { duration: travel, times, ease: "linear" },
        opacity: { duration: travel + hold, times: [0, 0.06, end, 1] },
      }}
      style={{ pointerEvents: "none" }}
    >
      <rect
        x={-40}
        y={-17}
        width={80}
        height={34}
        rx={9}
        fill="var(--bg)"
        stroke={spec.color}
        strokeWidth={2.5}
        filter="url(#cpu-glow)"
      />
      <text y={-1} textAnchor="middle" fontSize={13} fontWeight={800} fill={spec.color} className="mono">
        {spec.main}
      </text>
      <text y={12} textAnchor="middle" fontSize={9.5} fill="var(--muted)" className="mono">
        {spec.sub}
      </text>
    </motion.g>
  );
}
