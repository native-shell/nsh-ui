// The site's small tokenizers of TSX and Rust (no NSH), so the gallery's `Code`
// and the website color snippets alike: keywords, strings, tags, attributes,
// calls, numbers, comments.

/** What an example is written in. */
export type Language = "tsx" | "rust";
export const LANGUAGES: { id: Language; label: string }[] = [
  { id: "tsx", label: "TSX" },
  { id: "rust", label: "Rust" },
];
/** Where the site keeps the chosen one (`localStorage`), for the gallery and the home page. */
export const LANGUAGE_KEY = "nsh-ui:language";

export type Kind = "keyword" | "string" | "comment" | "fn" | "type" | "number" | "property" | "punct" | "plain";

const KEYWORDS = new Set([
  "import", "from", "export", "function", "const", "let", "return", "if", "else", "true", "false", "null",
  "undefined", "new", "type", "interface", "as", "async", "await", "for", "of", "in", "typeof",
]);

/** Where a line starts: what is open around it, outermost first, and the comment or template it continues. */
export interface State {
  /** `code` in braces or at the top, a tag's attributes (`open`, `close`), an element's `text`. */
  stack: ("code" | "open" | "close" | "text")[];
  within?: "comment" | "template" | "string";
}

/** The state a snippet starts in. */
export const start = (): State => ({ stack: ["code"] });

/** The tokens of one line; `state` moves on to the next one's start. */
export function tokenize(line: string, state: State, language: Language = "tsx"): [Kind, string][] {
  return language === "rust" ? tokenizeRust(line, state) : tokenizeTsx(line, state);
}

function tokenizeTsx(line: string, state: State): [Kind, string][] {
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

const RUST_KEYWORDS = new Set([
  "as", "async", "await", "break", "const", "continue", "crate", "else", "enum", "false", "fn", "for", "if", "impl", "in",
  "let", "loop", "match", "mod", "move", "mut", "pub", "ref", "return", "self", "static", "struct", "super", "true", "type",
  "use", "where", "while",
]);

/** What starts a line in Rust, tried in order: a kind and what it takes. A string left open goes on in the next line. */
const RUST: [Kind | ((word: string, after: string) => Kind), RegExp][] = [
  ["comment", /^\/\/.*/],
  ["string", /^b?"(?:[^"\\]|\\.)*(?:"|\\?$)/],
  // A character, not a lifetime.
  ["string", /^b?'(?:[^'\\]|\\.[^']*)'/],
  ["property", /^#!?\[[^\]]*\]/],
  ["type", /^'[a-z_]\w*/],
  ["number", /^\d[\d_]*(?:\.\d[\d_]*)?(?:[iuf](?:8|16|32|64|size))?/],
  [
    (word, after) =>
      RUST_KEYWORDS.has(word) ? "keyword" : /^[A-Z]/.test(word) ? "type" : /^(?:!|::<|\()/.test(after) ? "fn" : "plain",
    /^[A-Za-z_]\w*/,
  ],
  ["punct", /^[^\w\s"']/],
];

function tokenizeRust(line: string, state: State): [Kind, string][] {
  const out: [Kind, string][] = [];
  let i = 0;
  let space = "";
  const push = (kind: Kind, text: string) => {
    const last = out[out.length - 1];
    if (last && last[0] === kind) last[1] += space + text;
    else out.push([kind, space + text]);
    space = "";
    i += text.length;
  };
  while (i < line.length) {
    const rest = line.slice(i);
    const gap = /^\s+/.exec(rest);
    if (gap) {
      space += gap[0];
      i += gap[0].length;
      continue;
    }
    if (state.within === "string") {
      const end = /^(?:[^"\\]|\\.)*"/.exec(rest);
      if (end) state.within = undefined;
      push("string", end ? end[0] : rest);
      continue;
    }
    let taken = false;
    for (const [kind, pattern] of RUST) {
      const m = pattern.exec(rest);
      if (!m) continue;
      const is = typeof kind === "string" ? kind : kind(m[0], rest.slice(m[0].length));
      if (is === "string" && !/^b?(["']).*\1$/.test(m[0])) state.within = "string";
      push(is, m[0]);
      taken = true;
      break;
    }
    if (!taken) push("plain", rest[0]);
  }
  return out;
}
