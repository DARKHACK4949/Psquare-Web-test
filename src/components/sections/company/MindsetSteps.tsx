import { mindset } from "@/content/about";
import { RiseSteps } from "./RiseSteps";

/**
 * "Built from the inside out." as a rise: values, then mission, then vision,
 * each standing on a higher column of light. The corner of each card counts
 * what that step holds.
 */
export function MindsetSteps() {
  const meta = [
    `${mindset.values.length} values`,
    `${mindset.capabilities.length} capabilities`,
    `${mindset.products.length} products, ${mindset.vision.arms.length} arms`,
  ];
  return (
    <RiseSteps
      title={mindset.title}
      lead={mindset.lead}
      steps={mindset.steps.map((s, i) => ({ ...s, top: `Step ${i + 1}`, meta: meta[i] }))}
      on={[4, 7, 10]}
      label="04 Mindset"
    />
  );
}
