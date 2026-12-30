// The examples' code (`layout.tsx`'s `Demo` with `code`): its box, what it copies and its colors.

import { beforeEach, describe, expect, test } from "nsh/test";
import type { App } from "nsh/test";
import samples from "../samples/button";
import { compose, looks, merge, type ThemeFile } from "../create";
import defaults from "../../themes/default.json";
import { codePalette, contrast } from "../ui/code-colors";
import { start, tokenize } from "../ui/code-tokens";
import { parseColor } from "../ui/color";
import { openPage, TIMEOUT } from "./gallery";

describe("an example's code", () => {
  let app: App;
  beforeEach(async () => {
    app = await openPage("Button");
  }, TIMEOUT);

  test("opens from its button, and copies the whole module", async () => {
    const all = Object.keys(samples).length;
    expect(await app.count("role:button[View Code]")).toBe(all);
    expect(await app.count("label:Copy the code")).toBe(0);
    await app.press("role:button[View Code] >> nth=0");
    await app.waitFor("label:Copy the code");
    expect(await app.count("role:button[View Code]")).toBe(all - 1);
    await app.press("label:Copy the code");
    await app.waitFor("label:Copied");
    // The page's first example.
    expect(app.clipboard()).toBe(samples.variants.tsx);
  }, TIMEOUT);

  test("shows in the chosen language, every example's at once", async () => {
    await app.press("role:button[View Code] >> nth=0");
    await app.waitFor("role:button[Rust]");
    const shows = (words: string) => app.texts().some((t) => t.includes(words));
    expect(shows("export function ButtonVariants")).toBe(true);
    await app.press("role:button[Rust]");
    await app.waitUntil(() => shows("pub fn ButtonVariants"));
    expect(shows("export function ButtonVariants")).toBe(false);
    await app.press("label:Copy the code");
    await app.waitFor("label:Copied");
    expect(app.clipboard()).toBe(samples.variants.rust);
    // The examples still closed start in it too.
    expect(shows("use nsh_ui::{ButtonVariant, IconName, Size, button};")).toBe(true);
    await app.press("role:button[TSX]");
    await app.waitUntil(() => shows("export function ButtonVariants"));
  }, TIMEOUT);
});

describe("the code's colors", () => {
  for (const look of looks) {
    for (const scheme of ["light", "dark"] as const) {
      test(`read on their ground in ${look.label}, ${scheme}`, () => {
        const vars = merge([(defaults as ThemeFile).cssVars, compose(look.choices)])[scheme] ?? {};
        const value = (name: string): string => vars[name].replace(/var\(--([a-z0-9-]+)\)/g, (_, n: string) => value(n));
        const read = (name: string) => parseColor(value(name))!;
        const { bg, faint, ...text } = codePalette(
          { primary: read("primary"), background: read("background"), foreground: read("foreground"), muted: read("muted") },
          scheme,
        );
        for (const color of Object.values(text)) expect(contrast(color, bg)).toBeGreaterThanOrEqual(4.5);
        expect(contrast(faint, bg)).toBeGreaterThanOrEqual(3);
      });
    }
  }
});

describe("the tokenizer", () => {
  const kinds = (text: string) => {
    const state = start();
    return text.split("\n").flatMap((line) => tokenize(line, state).map(([kind, t]) => `${kind}:${t.trim()}`));
  };

  test("leaves an element's words alone, over several lines", () => {
    const out = kinds("<Text>\n  The project for you. {count()}\n  Delete it\n</Text>");
    expect(out).toContain("plain:The project for you.");
    expect(out).toContain("fn:count");
    expect(out).toContain("plain:Delete it");
    expect(out.filter((t) => t === "type:Text").length).toBe(2);
  });

  const rust = (text: string) => {
    const state = start();
    return text.split("\n").flatMap((line) => tokenize(line, state, "rust").map(([kind, t]) => `${kind}:${t.trim()}`));
  };

  test("reads Rust: a macro and a call, a lifetime and a character, a string over two lines", () => {
    const out = rust('fn a<\'a>(x: &\'a str) {\n    format!("{x}")\n        .find(\'"\'); // it\'s\n    text("one \\\n        two").gap_2()\n}');
    expect(out).toContain("keyword:fn");
    expect(out).toContain("type:'a");
    expect(out).toContain("fn:format");
    expect(out).toContain("string:'\"'");
    expect(out).toContain("comment:// it's");
    expect(out).toContain('string:"one \\');
    expect(out).toContain('string:two"');
    expect(out).toContain("fn:gap_2");
  });

  test("reads an attribute without a value as one, and code after a tag as code", () => {
    const out = kinds("const a = <Button disabled icon={x} />;\nconst b = 1;");
    expect(out).toContain("property:disabled icon");
    expect(out).toContain("plain:x");
    expect(out.filter((t) => t === "keyword:const").length).toBe(2);
  });

  test("tells a type's argument from a tag", () => {
    expect(kinds("const r = signal<Ref>();")).toContain("type:Ref");
    expect(kinds("const r = signal<Ref>();\nconst b = 1;").filter((t) => t === "keyword:const").length).toBe(2);
  });

  test("carries comments and templates over lines", () => {
    const out = kinds("/* one\ntwo */ const a = `x\ny`;");
    expect(out).toContain("comment:two */");
    expect(out).toContain("keyword:const");
    expect(out).toContain("string:y`");
  });
});
