// Code as the site shows it: TSX colored with nsh.dev's code palette
// (keywords, strings, tags, attributes, calls, numbers, comments), line
// numbers in the gutter. A small tokenizer of the gallery's own, enough for
// the snippets the site shows, so their colors are the site's tokens.

import { Text, View } from "nsh";
import { type Kind, start, tokenize } from "./code-tokens";
import { site } from "./site";

/**
 * `text` as colored lines with their numbers. `size`: the type's size (line height 1.65 times it, or `lineHeight`).
 * `colors`: the site's, or a theme's (`code-colors.ts`). `count`: the lines the numbers leave room for, where `text` is
 * the start of a longer one.
 */
export function Code(props: {
  text: string;
  size?: number;
  lineHeight?: number;
  numbers?: boolean;
  count?: number;
  colors?: Omit<Record<Kind | "fg" | "faint", string>, "plain">;
}) {
  const c = () => props.colors ?? { ...site().code, faint: site().faint };
  const size = props.size ?? 12.5;
  const lh = props.lineHeight ?? Math.round(size * 1.65);
  const color = (k: Kind) => (k === "plain" ? c().fg : c()[k]);
  const lines = props.text.replace(/\n$/, "").split("\n");
  const state = start();
  const tokens = lines.map((line) => tokenize(line, state));
  const width = String(props.count ?? lines.length).length * size * 0.62 + 4;
  return (
    <View>
      {lines.map((line, n) => (
        <View class="flex-row">
          <If when={props.numbers !== false}>
            <Text
              class="font-mono"
              style={{ width, marginRight: 18, textAlign: "right", color: c().faint, fontSize: size, lineHeight: lh, opacity: 0.7 }}
            >
              {String(n + 1)}
            </Text>
          </If>
          <Text class="font-mono" style={{ fontSize: size, lineHeight: lh, color: c().fg }}>
            {line === "" ? " " : tokens[n].map(([k, t]) => (
              <Text style={{ color: color(k), fontStyle: k === "comment" ? "italic" : undefined }}>{t}</Text>
            ))}
          </Text>
        </View>
      ))}
    </View>
  );
}
