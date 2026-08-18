/**
 * TheMealDB instructions are inconsistently formatted: some entries use
 * one line per step, others inline numbering ("1. Do X 2. Do Y"), and
 * some are a single unbroken paragraph. Try each strategy in order and
 * fall back to treating the whole thing as one step.
 */
export function parseInstructionSteps(instructions: string): string[] {
  const trimmed = instructions.trim();
  if (!trimmed) return [];

  const byNewline = trimmed
    .split(/\r?\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (byNewline.length > 1) {
    return byNewline;
  }

  const byNumbering = trimmed
    .split(/(?=\d{1,2}\.\s)/)
    .map((chunk) => chunk.trim())
    .filter(Boolean);

  if (byNumbering.length > 1) {
    return byNumbering;
  }

  return [trimmed];
}
