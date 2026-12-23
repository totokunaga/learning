import { MotionConfig } from "motion/react";
import { T } from "../../i18n";

export default function PartitioningLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T en="This lesson is being written." ja="このレッスンは準備中です。" />
      </p>
    </MotionConfig>
  );
}
