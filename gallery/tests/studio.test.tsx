// The theme studio: every option of every choice makes a theme NSH takes
// (`setTheme` throws on one it does not, which fails the step), a choice
// makes the look the visitor's own, and a preset puts it back.

import { expect, open, test } from "nsh/test";
import { axes, axisNames, compose, decode, encode, looks, plain, seriesToken, shownOption, shuffle } from "../create";
import { cornersFrom, themeBetween } from "../morph";
import { box, FILTER, HEIGHT, TIMEOUT, WIDTH } from "./gallery";

test("a look's code gives the look and its density back", () => {
  let n = 7;
  // A fixed sequence, so a failure repeats.
  const random = () => (n = (n * 16807) % 2147483647) / 2147483647;
  for (const { choices } of looks) expect(decode(encode(choices))).toEqual({ choices, density: "default" });
  for (let i = 0; i < 200; i++) {
    const choices = shuffle(plain, [], random);
    expect(decode(encode(choices, "compact"))).toEqual({ choices, density: "compact" });
  }
  // Every choice at its last option still fits.
  const last = Object.fromEntries(axisNames.map((axis) => [axis, axes[axis].options.at(-1)!.id])) as typeof looks[0]["choices"];
  expect(decode(encode(last, "compact"))).toEqual({ choices: last, density: "compact" });
  for (const code of ["", "b", "a0", "b-1", "bzzzzzzzz", "b0000000000"]) expect(decode(code)).toBe(null);
});

test("the codes of links already shared stay", () => {
  expect(looks.map((l) => `${l.id} ${encode(l.choices)}`)).toEqual([
    "neutral b1NFH",
    "nsh b16C9",
    "longbridge b2CI",
    "violet b1fS4",
    "blue b4sb",
    "paper bdXi",
    "mono bqDF",
  ]);
  // The presets as they were first shared: the look a link names stays the look it was made of.
  const { style, base, accent, menuAccent } = decode("b2UrKPwCS")!.choices;
  expect([style, base, accent, menuAccent]).toEqual(["crisp", "slate", "blue", "bold"]);
  expect(decode("b3Hv")!.choices).toEqual({ ...plain, style: "soft", base: "mauve", accent: "violet" });
  expect(decode("bcNy")!.choices).toEqual({ ...plain, style: "editorial", base: "sand", accent: "clay", font: "serif" });
  expect(decode("b0")!.choices).toEqual(plain);
});

test("a shuffle keeps what is locked", () => {
  const { choices } = looks[2];
  expect(shuffle(choices, axisNames)).toEqual(choices);
  expect(shuffle(choices, ["accent"]).accent).toBe(choices.accent);
});

test("a look turns into the next by its colors and lengths", () => {
  const theme = (id: string) => ({ cssVars: compose(looks.find((l) => l.id === id)!.choices) });
  const at = themeBetween(theme("blue"), theme("mono"));
  const [start, middle, end] = [0, 0.5, 1].map((k) => at(k).cssVars);
  // From Showcase's 36 (its `control-height`) to the library's own 32, which Sharp leaves alone.
  expect([start, middle, end].map((v) => v.theme!["control-height"])).toEqual(["36px", "34px", "32px"]);
  // A capsule starts to square off at once.
  expect([start, middle, end].map((v) => v.theme!["button-radius"])).toEqual(["18px", "9px", "0px"]);
  // A font has no middle: it is the next one's from the start.
  expect([start, middle, end].map((v) => v.theme!["font-sans"])).toEqual(Array(3).fill(theme("mono").cssVars.theme!["font-sans"]));
  expect("font-sans" in (themeBetween(theme("mono"), theme("blue"))(0).cssVars.theme ?? {})).toBe(false);
  // A gray in the middle has some of the blue left.
  const chroma = (v: typeof start) => Number(v.light!.primary.split(" ")[1]);
  expect(chroma(start) > chroma(middle) && chroma(middle) > chroma(end)).toBe(true);
});

test("every choice of charts changes a chart of one series", () => {
  const drawn = (chart: string) => {
    const { light } = compose({ ...looks[0].choices, chart });
    return light?.[seriesToken(chart)];
  };
  const colors = axes.chart.options.map((o) => drawn(o.id));
  expect(new Set(colors).size).toBe(colors.length);
});

test("a chosen radius replaces every corner of the style", () => {
  const look = (id: string) => looks.find((l) => l.id === id)!.choices;
  const corners = (vars: ReturnType<typeof compose>) => Object.keys(vars.theme ?? {}).filter((name) => name.endsWith("radius"));
  // Sharp's square switch and badge, and Console's own corners, go with it.
  expect(corners(compose({ ...look("mono"), radius: "large" }))).toEqual(["radius"]);
  expect(corners(compose({ ...look("violet"), radius: "small" }))).toEqual(["radius"]);
  expect(compose({ ...look("violet"), radius: "none" }).theme?.["card-radius"]).toBe("0px");
  expect(compose({ ...look("violet"), radius: "none" }).theme?.["switch-radius"]).toBe("0px");
});

test("corners chosen under the hero win over every preset's own", () => {
  const px = (v: string) => parseFloat(v);
  for (const { id, choices } of looks) {
    const theme = { cssVars: compose(choices) };
    const own = cornersFrom(theme, 0, (o) => o);
    const sharp = cornersFrom(theme, 4, Math.min);
    const round = cornersFrom(theme, 24, Math.max);
    for (const name of ["card-radius", "button-radius", "input-radius"]) {
      expect(`${id} ${name} ${px(sharp[name]) <= Math.min(8, px(own[name]))}`).toBe(`${id} ${name} true`);
      expect(`${id} ${name} ${px(round[name]) >= Math.max(22, px(own[name]))}`).toBe(`${id} ${name} true`);
    }
    expect("switch-radius" in sharp).toBe(false);
  }
});

test("a row says what its first option comes to", () => {
  const look = (id: string) => looks.find((l) => l.id === id)!.choices;
  const shown = (id: string) => axisNames.map((axis) => shownOption(axis, look(id)).label);
  expect(shown("neutral")).toEqual(["shadcn", "Neutral", "Neutral", "Neutral", "Geist", "Geist", "Lucide", "10 px", "Solid", "Subtle"]);
  expect(shown("nsh").slice(0, 6)).toEqual(["NSH", "NSH", "NSH", "NSH", "Figtree", "Figtree"]);
  expect(shown("paper").slice(0, 6)).toEqual(["Editorial", "Parchment", "Ink blue", "Ink blue", "Serif", "Serif"]);
});

test("a menu takes the other appearance's colors, and what the page has stays", () => {
  const blue = looks.find((l) => l.id === "blue")!.choices;
  const solid = compose(blue);
  const inverted = compose({ ...blue, menu: "inverted" });
  for (const [here, there] of [["light", "dark"], ["dark", "light"]] as const) {
    expect(inverted[here]!.menu).toBe(solid[there]!.popover);
    expect(inverted[here]!["menu-item-focus"]).toBe(solid[there]!.accent);
    expect(inverted[here]!.popover).toBe(solid[here]!.popover);
    // Bold is the menu's appearance's primary: the page's would not read on it.
    expect(compose({ ...blue, menu: "inverted", menuAccent: "bold" })[here]!["menu-item-focus"]).toBe(solid[there]!.primary);
  }
  expect(compose({ ...blue, menu: "translucent" }).theme!["menu-backdrop-blur"]).toBe("24px");
  // Of a look without colors of its own, the library's.
  expect("menu" in compose({ ...looks[0].choices, menu: "inverted" }).light!).toBe(true);
});

test(
  "NSH takes every option, and a preset puts the look back",
  async () => {
    // At once, so each theme is shown as it is, not only on the way to it.
    const app = await open("../App.tsx", { width: WIDTH, height: HEIGHT, reducedMotion: true });
    await app.press("role:link[Browse components]");
    await app.waitFor(FILTER);
    await app.press("role:link[Theme Studio] >> nth=0");
    await app.waitFor("text:Make it yours.");
    for (const { label } of looks) await app.press(`role:radio[${label}] >> nth=0`);
    for (const axis of axisNames) {
      for (const option of axes[axis].options.slice(1)) {
        await app.press(`label:${axes[axis].label} >> nth=0`);
        await app.waitFor(`role:option[${option.label}]`);
        await app.press(`role:option[${option.label}]`);
        await app.waitUntil(() => app.count(`role:option[${option.label}]`) === 0);
      }
    }
    await app.waitFor("text:Custom look");
    await app.press("role:button[Shuffle]");
    await app.press("role:radio[Neutral] >> nth=0");
    await app.waitFor("text:No changes");
  },
  TIMEOUT * 2,
);

test(
  "a look, a density or a shuffle turns the preview",
  async () => {
    const app = await open("../App.tsx", { width: WIDTH, height: HEIGHT, clock: {} });
    await app.press("role:link[Browse components]");
    await app.waitFor(FILTER);
    await app.press("role:link[Theme Studio] >> nth=0");
    await app.waitFor("text:Make it yours.");
    // A card's content starts at its padding: Shadcn's 16 to Sharp's 20, then Editorial's 28.
    const left = () => box(app, "role:button[Sign in]").x;
    const start = left();
    // Only headless holds the clock through a press; a browser's runs until the preview is still again.
    let held = true;
    try {
      await app.clock!.pause();
    } catch {
      held = false;
    }
    for (const [choice, from, to] of [["Mono", 0, 4], ["Paper", 4, 12]] as const) {
      await app.press(`role:radio[${choice}] >> nth=0`);
      if (held) {
        await app.clock!.runFor(80);
        const x = left() - start;
        expect(x > Math.min(from, to) && x < Math.max(from, to)).toBe(true);
      }
      await app.clock!.runFor(400);
      expect(left() - start).toBe(to);
    }
    await app.press("role:radio[Compact] >> nth=0");
    await app.clock!.runFor(400);
    // One after another, each taking over from the one before in its middle, and then a preset.
    for (let i = 0; i < 5; i++) {
      await app.press("role:button[Shuffle]");
      await app.clock!.runFor(100);
    }
    await app.press("role:radio[Neutral] >> nth=0");
    await app.clock!.runFor(400);
    expect(app.count("text:No changes") > 0).toBe(true);
    expect(left()).toBe(start);
  },
  TIMEOUT,
);

test(
  "the link has the density, and a locked choice stays in a shuffle",
  async () => {
    const app = await open("../App.tsx", { width: WIDTH, height: HEIGHT });
    await app.press("role:link[Browse components]");
    await app.waitFor(FILTER);
    await app.press("role:link[Theme Studio] >> nth=0");
    await app.waitFor("text:Make it yours.");
    await app.press("role:radio[Violet] >> nth=0");
    await app.press("role:radio[Compact] >> nth=0");
    await app.press("role:button[Keep Style when shuffling]");
    await app.press("role:button[Keep Theme when shuffling]");
    const link = async () => {
      await app.press("role:button[Copy link]");
      await app.waitFor("text:Link copied");
      const look = decode(app.clipboard()!.split("look=")[1])!;
      await app.waitUntil(() => app.count("text:Copy link") === 1);
      return look;
    };
    expect(await link()).toEqual({ choices: looks.find((l) => l.id === "violet")!.choices, density: "compact" });
    for (let i = 0; i < 3; i++) await app.press("role:button[Shuffle]");
    const { choices, density } = await link();
    expect([choices.style, choices.accent, density]).toEqual(["console", "violet", "compact"]);
  },
  TIMEOUT,
);

test(
  "the home page's hero moves the theme on, and a choice in the middle of it wins",
  async () => {
    const app = await open("../App.tsx", { width: WIDTH, height: HEIGHT, clock: {} });
    await app.waitFor("role:button[Pause the demo]");
    const chosen = (label: string) => String(app.accessibility(`role:radio[${label}] >> nth=0`)?.checked);
    // A run ends with the next preset.
    await app.clock!.runFor(13_000);
    expect(chosen("NSH")).toBe("true");
    expect(app.count("text:Large gray panels, capsules")).toBe(1);
    // The next one's spacing and corners are on their way, not yet the preset: another choice starts from there and stays.
    await app.clock!.runFor(9500);
    await app.press("role:radio[Blue] >> nth=0");
    await app.clock!.runFor(12_000);
    expect(chosen("Blue")).toBe("true");
    expect(app.count("role:button[Play the demo]")).toBe(1);
    // Named beside the sheet, with the loop stopped too.
    expect(app.count("text:Round tiles, capsules, soft shadows")).toBe(1);
  },
  TIMEOUT,
);
