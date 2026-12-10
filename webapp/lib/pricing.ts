/* What the models cost, so the control room can put a dollar figure beside tokens. List prices in US dollars
   per million tokens on Anthropic's own API, from Anthropic's model table as of 3 November 2026. Check them
   against https://platform.claude.com/docs/en/about-claude/pricing when changing AI_MODEL, and update this
   table if they have moved.

   Haiku 5.5's price is for prompts up to 100,000 tokens; the tool's prompts are far shorter. A reply that a
   model declines may be retried on another model (lib/claude.ts), priced differently; that is rare and is
   not counted here. */

export type Price = { name: string; input: number; output: number };

const PRICES: Record<string, Price> = {
  "claude-fable-5-2": { name: "Claude Fable 5.2", input: 8, output: 40 },
  "claude-fable-5-1": { name: "Claude Fable 5.1", input: 10, output: 50 },
  "claude-fable-5": { name: "Claude Fable 5", input: 10, output: 50 },
  "claude-opus-5-5": { name: "Claude Opus 5.5", input: 4, output: 20 },
  "claude-opus-5": { name: "Claude Opus 5", input: 5, output: 25 },
  "claude-opus-4-8": { name: "Claude Opus 4.8", input: 5, output: 25 },
  "claude-sonnet-5-5": { name: "Claude Sonnet 5.5", input: 2, output: 10 },
  "claude-sonnet-5": { name: "Claude Sonnet 5", input: 2, output: 10 },
  "claude-sonnet-4-6": { name: "Claude Sonnet 4.6", input: 3, output: 15 },
  "claude-haiku-5-5": { name: "Claude Haiku 5.5", input: 0.1, output: 0.5 },
  "claude-haiku-4-5": { name: "Claude Haiku 4.5", input: 1, output: 5 },
};

/* The model's price, or null for a model not in the table: the control room then shows tokens only. */
export function priceFor(model: string): Price | null {
  return PRICES[model] || null;
}

/* The share of a session's tokens that are input. Measured on 3 December 2026: two replies and two checks
   come to about 2,300 tokens in and 650 out. Once a session has calls, its own share is used instead. */
export const TYPICAL_INPUT_SHARE = 0.78;

/* Dollars for a number of tokens, split between input and output in the given share. */
export function dollarsFor(tokens: number, price: Price, inputShare = TYPICAL_INPUT_SHARE): number {
  return (tokens * (inputShare * price.input + (1 - inputShare) * price.output)) / 1_000_000;
}

/* Dollars for tokens already counted in and out. */
export function dollarsSpent(tokensIn: number, tokensOut: number, price: Price): number {
  return (tokensIn * price.input + tokensOut * price.output) / 1_000_000;
}
