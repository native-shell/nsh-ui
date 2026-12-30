// The language the examples' code shows in, TSX or Rust: one choice for every
// example, kept in the site's `localStorage` for the next page and visit. The
// home page keeps its own in the same key (`website/src/lib/client.ts`).

import { signal } from "nsh";
import { type Language, LANGUAGE_KEY } from "./code-tokens";

const storage = (globalThis as unknown as { localStorage?: { getItem(k: string): string | null; setItem(k: string, v: string): void } })
  .localStorage;

function saved(): Language {
  try {
    return storage?.getItem(LANGUAGE_KEY) === "rust" ? "rust" : "tsx";
  } catch {
    return "tsx";
  }
}

export const language = signal<Language>(saved());

export function chooseLanguage(value: Language) {
  language.set(value);
  try {
    storage?.setItem(LANGUAGE_KEY, value);
  } catch {}
}
