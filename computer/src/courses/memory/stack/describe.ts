import type { Bi } from "../../../i18n";
import type { Event } from "./machine";
import { frameLabel } from "./StackView";

/** What just happened on the stack, in words. `brief` keeps it to one sentence for a fast replay. */
export function describe(event: Event, brief = false): Bi {
  switch (event.kind) {
    case "call": {
      const f = frameLabel(event.frame);
      if (brief && event.frame.fn !== "main")
        return { en: `${f} is called and pushes a new frame. SP moves down.`, ja: `${f} が呼ばれ、新しいフレームをプッシュします。SPは下へ動きます。`, fr: `${f} est appelée et empile un nouveau cadre. SP descend.` };
      if (event.frame.fn === "main")
        return {
          en: "The start code calls main. main's frame holds a return address and room for its local variable r, which has no value yet.",
          ja: "起動コードが main を呼びます。main のフレームには、戻りアドレスと、ローカル変数 r の場所があります。r にはまだ値が入っていません。",
          fr: "Le code de démarrage appelle main. Le cadre de main contient une adresse de retour et la place de sa variable locale r, qui n’a pas encore de valeur.",
        };
      const reuse: Bi =
        event.overwrote > 0
          ? {
              en: ` The new frame goes exactly where the last frame was and writes over ${event.overwrote} old values.`,
              ja: `新しいフレームは、前のフレームとまったく同じ場所に置かれ、古い値${event.overwrote}つを上書きします。`,
              fr: ` Le nouveau cadre se place exactement là où était le précédent et écrase ${event.overwrote} anciennes valeurs.`,
            }
          : { en: "", ja: "", fr: "" };
      return {
        en: `${f} is called. Its frame is pushed below the caller's: a return address first, then its variables. SP moves down.${reuse.en}`,
        ja: `${f} が呼ばれます。呼んだ関数のフレームの下に、新しいフレームがプッシュされます。最初に戻りアドレス、次に変数です。SPは下へ動きます。${reuse.ja}`,
        fr: `${f} est appelée. Son cadre est empilé sous celui de l’appelant : d’abord une adresse de retour, puis ses variables. SP descend.${reuse.fr}`,
      };
    }
    case "set":
      return { en: `${event.name} is now ${event.value}.`, ja: `${event.name} の値が ${event.value} になります。`, fr: `${event.name} vaut maintenant ${event.value}.` };
    case "return": {
      const from = frameLabel(event.from);
      if (!event.to)
        return {
          en: `main returns ${event.value} to the start code, and the program ends. SP is back at the top. The old values are still in RAM, but nothing uses them.`,
          ja: `main が起動コードに ${event.value} を返し、プログラムが終わります。SPはいちばん上に戻りました。古い値はまだRAMに残っていますが、もう使われません。`,
          fr: `main renvoie ${event.value} au code de démarrage, et le programme se termine. SP est revenu en haut. Les anciennes valeurs sont toujours en RAM, mais plus rien ne les utilise.`,
        };
      const to = frameLabel(event.to);
      if (brief)
        return { en: `${from} returns ${event.value} to ${to}, and its frame is popped.`, ja: `${from} が ${to} に ${event.value} を返し、フレームがポップされます。`, fr: `${from} renvoie ${event.value} à ${to}, et son cadre est dépilé.` };
      const use: Bi = event.into
        ? { en: `${to} stores it in ${event.into}.`, ja: `${to} はその値を ${event.into} に入れます。`, fr: `${to} range cette valeur dans ${event.into}.` }
        : { en: `${to} uses it to work out its own answer.`, ja: `${to} はその値を使って、自分の答えを計算します。`, fr: `${to} s’en sert pour calculer son propre résultat.` };
      return {
        en: `${from} returns ${event.value}. Its frame is popped, and SP moves back up to where it was before the call. ${use.en} The popped values stay in RAM, faded, until another call writes over them.`,
        ja: `${from} が ${event.value} を返します。フレームがポップされ、SPは呼び出す前の位置まで戻ります。${use.ja}ポップされた値は、次の呼び出しで上書きされるまで、薄い色でRAMに残っています。`,
        fr: `${from} renvoie ${event.value}. Son cadre est dépilé, et SP remonte là où il était avant l’appel. ${use.fr} Les valeurs dépilées restent en RAM, en pâle, jusqu’à ce qu’un autre appel les écrase.`,
      };
    }
    case "overflow":
      return {
        en: `There is no room for ${frameLabel(event)}. Its frame would overlap the guard below the stack, so the operating system stops the program. Stack overflow!`,
        ja: `${frameLabel(event)} のフレームを置く場所がありません。フレームがスタックの下にあるガードに重なるので、OSがプログラムを止めます。スタックオーバーフローです！`,
        fr: `Il n’y a pas de place pour ${frameLabel(event)}. Son cadre empiéterait sur la page de garde sous la pile : le système d’exploitation arrête donc le programme. Débordement de pile !`,
      };
  }
}
