import { MotionConfig } from "motion/react";
import { Callout } from "../components/ui";
import { RealPhotos } from "../components/RealPhotos";
import { CacheDemo } from "./memory/CacheDemo";
import { FetchRace } from "./memory/FetchRace";
import { Latch } from "./memory/Latch";
import { Register } from "./memory/Register";

export default function MemoryLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        Every gate so far has no memory. Its output depends only on its inputs <em>right now</em>. Let go of the input
        and the answer is gone. But a CPU has to remember things, like the number it just added or where it is in your
        program. How can wires and switches store a bit?
      </p>

      <h2>Storing a bit in a loop</h2>
      <p>
        Feed a gate's output back into its own input. Below, Q comes out of the AND gate and loops back into the OR
        gate. Once Q is 1, the OR keeps seeing a 1, so it keeps outputting 1, so Q stays 1. The circuit holds itself on.
        This is called a <strong>latch</strong>, and it has two buttons: <strong>Set</strong> stores a 1 and{" "}
        <strong>Reset</strong> stores a 0.
      </p>
      <Latch />
      <Callout kind="idea">
        <p>
          The bit isn't kept in any one part. The bit is the signal going around the loop. Cut the power and the loop
          stops. That is why this kind of memory loses everything when you turn the computer off.
        </p>
      </Callout>
      <RealPhotos ids={["core-memory-plane"]} />

      <h2>From one bit to a register</h2>
      <p>
        A CPU adds a clock to the latch. The result is a <strong>flip-flop</strong>. It has one data input, called D, and
        it copies that input only at the instant the clock ticks. The rest of the time it ignores the input and holds what
        it has. Put 8, 32, or 64 flip-flops side by side and you get a <strong>register</strong>, a tiny named storage
        slot inside the CPU that holds one number. A modern core has a few dozen of them.
      </p>
      <Register />
      <RealPhotos ids={["ls273-register-chip"]} />

      <h2>The memory hierarchy</h2>
      <p>
        Registers are the fastest memory, but there are only a few dozen of them. Your programs need billions of bytes,
        so computers use layers of memory: small and fast close to the core, big and slow further away. Main memory is
        called <strong>RAM</strong>. The small, fast layers between the core and RAM are called{" "}
        <strong>caches</strong>. The time to get a value is measured in clock <strong>cycles</strong>.
      </p>
      <FetchRace />
      <Callout kind="analogy">
        <p>
          Picture yourself doing homework. A register is a note already on your desk. L1 is your desk drawer, L2 the
          bookshelf, L3 the storeroom down the hall. RAM is a trip to the library across town. The SSD is like ordering
          a book from a library in another city. If grabbing the note takes 1 second, the trip across town takes about 2
          minutes, and the book from another city takes more than a day.
        </p>
      </Callout>
      <RealPhotos ids={["ddr5-ram-stick", "m2-ssd-flash"]} />

      <h2>Why caches work</h2>
      <p>
        When the CPU needs something from RAM, it keeps a copy in the cache on the way back. If the program asks for
        the same thing again soon, the cache returns the copy in a few cycles. That is a <strong>cache hit</strong>. If
        it isn't there, the CPU has to wait for RAM. That is a <strong>cache miss</strong>. Programs reuse the same data
        all the time, for example in a loop that goes over a list, so most loads end up as hits.
      </p>
      <CacheDemo />
      <Callout kind="fact">
        <p>
          In real programs, the L1 cache already has what the CPU asks for more than 95% of the time. When the cache
          is full, the usual rule is to throw out whatever was used longest ago, as in the demo above.
        </p>
      </Callout>
      <RealPhotos ids={["zen4-die-cache"]} />
    </MotionConfig>
  );
}
