import axe from "axe-core";
import { expect } from "vitest";

// jsdom can't compute colour; contrast is covered by packages/tokens/test/contrast.test.ts.
export async function expectNoAxeViolations(node: Element) {
  const result = await axe.run(node, {
    runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
    rules: { "color-contrast": { enabled: false } },
  });
  const summary = result.violations.map(
    (v) => `${v.id}: ${v.nodes.map((n) => n.html).join(" | ")}`,
  );
  expect(summary).toEqual([]);
}
