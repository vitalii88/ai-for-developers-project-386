import AxeBuilder from '@axe-core/playwright'
import { expect, type Page } from '@playwright/test'

// Only color-contrast: the other axe rules are not in the spec; failures name the elements, so a missed WCAG fix shows by text
export async function expectContrast(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withRules('color-contrast').analyze()
  expect(violations.flatMap((v) => v.nodes.map((n) => `${n.target}: ${n.failureSummary}`))).toEqual([])
}
