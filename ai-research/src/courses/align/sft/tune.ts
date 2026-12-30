import { type Base, cloneModel, greedy, lossOn, nextProbs, tuner } from "../shared/tinyChat";
import { BOT, END, type Example, TUNED, USER } from "../shared/world";

/** Careful data has the right colors. Sloppy data has the same six chats, but two of them give a wrong color. */
export type Data = "careful" | "sloppy";
/** Which tuned things get a wrong color in the sloppy data, and which color they get instead. */
export const SLOPPY: Readonly<Record<number, number>> = { 1: 5, 3: 4 };
export const STEPS = 160;
export const EVERY = 8;
export const RATE = 0.003;

export type ProbeId = "tuned" | "held" | "sound";
export type Frame = {
  step: number;
  /** The loss on the answers of the chats it is trained on. */
  train: number;
  /** The loss on plain sentences of web text: colors and animal sounds. */
  web: number;
  answers: Readonly<Record<ProbeId, readonly string[]>>;
  /** How likely the right sound is after "the cow says", in plain text. */
  sound: number;
};

/** The probes, as indexes: the second tuned thing, the matching thing that was never in the chats, and the first animal. */
export const PROBE = { tuned: 1, held: 1 + TUNED, animal: 0 } as const;

export function chatsFor(base: Base, data: Data): Example[] {
  const { world } = base;
  return world.colors.slice(0, TUNED).map(([thing], i) => {
    const color = world.colors[data === "sloppy" && SLOPPY[i] !== undefined ? SLOPPY[i]! : i]![1];
    const prompt = [USER, ...world.say.question(thing), BOT];
    const answer = [...world.say.answer(color), END];
    return { ids: [...prompt, ...answer].map(world.id), learn: [...prompt.map(() => false), ...answer.map(() => true)] };
  });
}

/** Fine-tunes a copy of the base model and records a frame every few steps, starting with the base model itself. */
export function sftRun(base: Base, data: Data) {
  const { world } = base;
  const model = cloneModel(base.model);
  const chats = chatsFor(base, data);
  const web = [...world.colorFacts, ...world.soundFacts];
  const step = tuner(model, chats, RATE);
  const [animal, sound] = world.sounds[PROBE.animal]!;
  const plain = world.say.sound(animal, sound);
  const soundAt = plain.indexOf(sound);
  const ask = {
    tuned: world.say.question(world.colors[PROBE.tuned]![0]),
    held: world.say.question(world.colors[PROBE.held]![0]),
    sound: world.say.soundQuestion(animal),
  };
  const say = (q: readonly string[]) => greedy(model, world, world.ask(q)).map((i) => world.words[i]!);
  const frames: Frame[] = [];
  const record = (n: number) =>
    frames.push({
      step: n,
      train: lossOn(model, chats),
      web: lossOn(model, web),
      answers: { tuned: say(ask.tuned), held: say(ask.held), sound: say(ask.sound) },
      sound: nextProbs(model, plain.slice(0, soundAt).map(world.id))[world.id(sound)]!,
    });
  record(0);
  let done = 0;
  return {
    frames,
    step: () => {
      step();
      done++;
      if (done % EVERY === 0) record(done);
    },
  };
}
