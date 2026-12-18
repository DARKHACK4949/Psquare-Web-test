import { mindset } from "@/content/about";
import { RiseSteps } from "./RiseSteps";

/**
 * "What we believe." as a rise: three beliefs, each standing on a higher
 * column of light. The corner of each card says when that belief applies.
 */
export function MindsetSteps() {
  return (
    <RiseSteps
      title={mindset.title}
      lead={mindset.lead}
      steps={mindset.steps.map((s, i) => ({ ...s, top: `Belief ${i + 1}` }))}
      on={[4, 7, 10]}
      label="04 Mindset"
    />
  );
}
