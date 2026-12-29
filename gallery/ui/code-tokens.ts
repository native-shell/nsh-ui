// The site's small TSX tokenizer (no NSH), so the gallery's `Code` and the
// website color snippets alike: keywords, strings, tags, attributes, calls,
// numbers, comments.

export type Kind = "keyword" | "string" | "comment" | "fn" | "type" | "number" | "property" | "punct" | "plain";

const KEYWORDS = new Set([
  "import", "from", "export", "function", "const", "let", "return", "if", "else", "true", "false", "null",
  "undefined", "new", "type", "interface", "as", "async", "await", "for", "of", "in", "typeof",
]);

/** Where a line starts: what is open around it, outermost first, and the comment or template it continues. */
export interface State {
  /** `code` in braces or at the top, a tag's attributes (`open`, `close`), an element's `text`. */
  stack: ("code" | "open" | "close" | "text")[];
  within?: "comment" | "template";
}

/** The state a snippet starts in. */
export const start = (): State => ({ stack: ["code"] });

/** The tokens of one line; `state` moves on to the next one's start. */
export function tokenize(line: string, state: State): [Kind, string][] {
  const out: [Kind, string][] = [];
  const { stack } = state;
  let i = 0;
  // Spaces go at the start of the token after them: a text's trailing
  // spaces are dropped, so a span of spaces alone would vanish.
  let space = "";
  const push = (k: Kind, t: string) => {
    const last = out[out.length - 1];
    if (last && last[0] === k) last[1] += space + t;
    else out.push([k, space + t]);
    space = "";
    i += t.length;
  };
  const pop = () => {
    if (stack.length > 1) stack.pop();
  };
  /** Takes up to the end of what `state.within` names, or the rest of the line. */
  const within = (kind: Kind, end: string, from: number) => {
    const at = line.indexOf(end, i + from);
    if (at >= 0) state.within = undefined;
    push(kind, line.slice(i, at < 0 ? line.length : at + end.length));
  };
  while (i < line.length) {
    const rest = line.slice(i);
    const at = stack[stack.length - 1];
    let m: RegExpExecArray | null;
    if ((m = /^\s+/.exec(rest))) {
      space += m[0];
      i += m[0].length;
    } else if (state.within === "comment") {
      within("comment", "*/", 0);
    } else if (state.within === "template") {
      within("string", "`", 0);
    } else if (at === "text" && (m = /^[^<{]+/.exec(rest))) {
      push("plain", m[0]);
    } else if ((m = /^\/\/.*/.exec(rest))) {
      push("comment", m[0]);
    } else if (rest.startsWith("/*")) {
      state.within = "comment";
      within("comment", "*/", 2);
    } else if (rest[0] === "`") {
      state.within = "template";
      within("string", "`", 1);
    } else if ((m = /^("[^"]*"|'[^']*')/.exec(rest))) {
      push("string", m[0]);
    } else if ((m = /^(<\/?)([A-Za-z][\w.]*)?/.exec(rest)) && (at === "text" || !/[\w)]/.test(line[i - 1] ?? "")) && (m[2] || /^<\/?>/.test(rest))) {
      // A tag's opening: the bracket as punctuation, the name as a type. A `<` right after a name is a type's argument.
      push("punct", m[1]);
      if (m[2]) push("type", m[2]);
      stack.push(m[1] === "<" ? "open" : "close");
    } else if ((at === "open" || at === "close") && (m = /^\/?>/.exec(rest))) {
      push("punct", m[0]);
      pop();
      if (at === "close") pop();
      else if (m[0] === ">") stack.push("text");
    } else if (rest[0] === "{") {
      push("punct", "{");
      stack.push("code");
    } else if (rest[0] === "}") {
      push("punct", "}");
      pop();
    } else if ((m = /^[A-Za-z_$][\w$]*/.exec(rest))) {
      const word = m[0];
      const after = rest.slice(word.length);
      if (at === "open") push("property", word);
      else if (KEYWORDS.has(word) && line[i - 1] !== ".") push("keyword", word);
      else if (/^\s*\(/.test(after)) push("fn", word);
      else if (/^[A-Z]/.test(word)) push("type", word);
      else push("plain", word);
    } else if ((m = /^\d+(\.\d+)?/.exec(rest))) {
      push("number", m[0]);
    } else if ((m = /^[()[\];,.=<>!&|?:+\-*/]/.exec(rest))) {
      push("punct", m[0]);
    } else {
      push("plain", rest[0]);
    }
  }
  return out;
}
