import { MotionConfig } from "motion/react";
import { Callout } from "../components/ui";
import { RealPhotos } from "../components/RealPhotos";
import { BinaryCounter } from "./adder/BinaryCounter";
import { HalfAdder } from "./adder/HalfAdder";
import { RippleAdder } from "./adder/RippleAdder";

export default function AdderLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        A wire can only be on or off, so a computer writes every number with only two digits, 1 and 0. That's called{" "}
        <strong>binary</strong>. It works like the decimal numbers you know. The difference is that each column is worth{" "}
        <em>double</em> the one to its right instead of ten times as much: 1, 2, 4, 8, and so on.
      </p>

      <h2>Counting with bits</h2>
      <p>
        To read a binary number, add up the place values of the columns that hold a 1. So <code>1010</code> is 8 + 2 =
        10. Each 0-or-1 digit is called a <strong>bit</strong>.
      </p>
      <BinaryCounter />
      <Callout kind="idea">
        <p>
          In binary, <strong>1 + 1 = 10</strong>. That's not ten. It means "one 2 and no 1s", which is two. As with 9 + 1
          in decimal, the column fills up, so you write 0 and <em>carry</em> 1 into the next column.
        </p>
      </Callout>
      <RealPhotos ids={["odometer-rollover"]} />

      <h2>Adding two bits</h2>
      <p>
        Adding two single bits gives two answers: a <strong>sum</strong> bit for this column and a <strong>carry</strong>{" "}
        bit for the next. Look at the truth table below. The sum is 1 when the inputs <em>differ</em>. That's XOR. The
        carry is 1 only when <em>both</em> inputs are 1. That's AND. With two gates from the last lesson, we can add.
      </p>
      <HalfAdder />

      <h2>Adding whole numbers</h2>
      <p>
        Every column after the first has a third thing to add: the carry coming in from its right. A circuit that adds
        three bits is called a <strong>full adder</strong>, and it's two half adders plus an OR gate. Line up four of
        them and you can add 4-bit numbers. Each column passes its carry to the column on its left. The carry moves
        from right to left like a ripple, so this design is called a <strong>ripple-carry adder</strong>.
      </p>
      <RippleAdder />
      <RealPhotos ids={["adder-chip-7483"]} />
      <Callout kind="fact">
        <p>
          Real CPUs add 64-bit numbers, which go up to about 18 quintillion. They use extra shortcut circuits so they
          don't have to wait for the carry to ripple across all 64 columns. Overflow still happens, though. In 2014 the
          view counter on "Gangnam Style" passed 2,147,483,647. The counter had 32 bits, and one of them was saved for a
          minus sign, so that was the biggest number it could hold. YouTube had to switch to a 64-bit counter.
        </p>
      </Callout>
    </MotionConfig>
  );
}
