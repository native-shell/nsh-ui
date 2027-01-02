// The charts' pages in a browser. Their overview, which lays texts out as the headless engine does not: labels centered
// on their ticks while a stream scrolls, a range and a goal dragged and moved by the keys, the tooltip. Then each
// type's page: its examples' cards, and the dialog one opens in.

import { describe, expect, test } from "nsh/test";
import type { AccessibilityNode, App } from "nsh/test";
import { box, FILTER, openGallery, type Options, TIMEOUT } from "./gallery";

const middle = (b: { x: number; width: number }) => b.x + b.width / 2;

/** What the title of an example's card is called. */
const OPENS = ", larger and with its code";

/** The names of the buttons on screen, in the page's order. */
function buttons(app: App): string[] {
  const under = (n: AccessibilityNode): string[] => [...(n.role === "button" ? [n.name] : []), ...n.children.flatMap(under)];
  const root = app.accessibility();
  return root ? under(root) : [];
}

const cards = (app: App) => buttons(app).filter((b) => b.endsWith(OPENS)).map((b) => b.slice(0, -OPENS.length));

/** Opens the gallery at a charts' page: `name` is what the sidebar's entry is called, `ready` what the page shows. */
async function openChart(name: string, ready: string, options: Options = {}): Promise<App> {
  const app = await openGallery(options);
  await app.type(FILTER, "chart");
  await app.press(`role:button[${name}]`);
  await app.waitFor(ready);
  return app;
}

/** Opened large, an example is alone in its dialog; on the page others may show the same words. */
const LARGE = "role:dialog >> ";

/** The labels along the large stream on screen: each second and its middle. */
function seconds(app: App): [number, number][] {
  const out: [number, number][] = [];
  for (let s = 0; s <= 80; s += 5) {
    if (!app.shows(`${LARGE}text:${s}s`)) continue;
    const at = app.layout(`${LARGE}text:${s}s`);
    if (at) out.push([s, middle(at)]);
  }
  return out;
}

describe("The examples", () => {
  test("a stream's labels keep their distance at the plot's edges", async () => {
    const app = await openChart("Live Chart", "label:Load");
    await app.press(`role:button[Live, and paused${OPENS}]`);
    await app.waitFor(`${LARGE}text:20s`);
    const plot = box(app, `${LARGE}label:Load`);
    for (let i = 0; i < 12; i++) {
      const all = seconds(app);
      expect(all.length).toBeGreaterThan(2);
      const [first, at] = all[0];
      // The labels are read one by one while the view goes on: how far it went.
      const again = app.layout(`${LARGE}text:${first}s`);
      if (!again) continue;
      const moved = Math.abs(middle(again) - at);
      for (const [s, x] of all) {
        // 40 seconds across the plot.
        expect(Math.abs(x - at - ((s - first) * plot.width) / 40)).toBeLessThan(1 + moved);
      }
      await app.wait(350);
    }
  }, TIMEOUT);

  test("a range and a goal are dragged, and moved by the keys", async () => {
    const app = await openChart("Chart Interaction", "text:Jun 4 to Jun 9: 49.0k steps");
    // The range's chart is the page's first of these, and the goal's the second.
    const plot = box(app, "label:Steps by day >> nth=0");
    // The page's first range zooms the chart over it.
    await app.drag("label:Range end >> nth=1", { x: (plot.width / 11) * 2, y: 0 });
    await app.waitFor("text:Jun 4 to Jun 11: 66.5k steps");
    await app.keyboard.press("left");
    const goal = box(app, "label:Steps by day >> nth=1");
    await app.waitFor("text:7 of 12 days reached 8.0k steps");
    // The scale ends at 12k.
    await app.drag("label:Goal", { x: 0, y: -goal.height / 6 });
    await app.waitUntil(() => app.texts().some((t) => /^[12] of 12 days reached (9\.9|10\.0|10\.1)k steps$/.test(t)));
  }, TIMEOUT);

  test("a goal's tag stands beside the bars", async () => {
    const app = await openChart("Chart Interaction", "text:Goal 8.0k");
    const plot = box(app, "label:Steps by day >> nth=1");
    const words = box(app, "text:Goal 8.0k");
    // The tag is 8 points wider than its words on each side.
    expect(words.x - 8).toBeGreaterThan(plot.x + plot.width);
  }, TIMEOUT);

  test("the light is on the row that is asked for, and goes to the pointer's row and back", async () => {
    const title = `role:button[A row to light${OPENS}]`;
    const app = await openChart("Chart Interaction", title);
    await app.press(title);
    await app.waitFor(`${LARGE}text:10.2k`);
    await app.press(`${LARGE}text:Lowest`);
    await app.waitFor(`${LARGE}text:5.3k`);
    expect(app.shows(`${LARGE}text:10.2k`)).toBe(false);
    await app.hover(`${LARGE}label:Steps by day`);
    // The sixth or the seventh of the twelve days.
    await app.waitUntil(() => app.shows(`${LARGE}text:10.2k`) || app.shows(`${LARGE}text:9.7k`));
    expect(app.shows(`${LARGE}text:5.3k`)).toBe(false);
    await app.hover("role:button[Next example]");
    await app.waitFor(`${LARGE}text:5.3k`);
  }, TIMEOUT);

  test("the pointer shows a row's values", async () => {
    const app = await openChart("Chart Overview", "label:Visits by device");
    expect(app.shows("text:58")).toBe(false);
    await app.hover("label:Visits by device");
    // April, the middle one of the seven.
    await app.waitFor("text:58");
    expect(app.accessibility("label:Visits by device")?.value).toBe("Apr, Desktop 173, Mobile 190, Tablet 58");
  }, TIMEOUT);
});

describe("Open a row", () => {
  /** The chart, whose name goes on with the rows that are open. */
  const chart = (...path: string[]) => `label:${["Orders of 2026", ...path].join(", ")}`;
  const title = (...path: string[]) => `text:${["2026", ...path].join(" / ")}`;
  /** The row the keys are on. */
  const row = (app: App, ...path: string[]) => app.accessibility(chart(...path))?.value ?? "";

  /**
   * A click in the middle of the chart: on June, the third of its weeks, or that week's Thursday. The middle of the
   * year is between two months: the mouse goes up a little before it.
   */
  async function click(app: App, on: string): Promise<void> {
    await app.hover(on);
    await app.drag(on, { x: -3, y: 0 });
  }

  test("a press opens a month, a week in it, and Back leaves them", async () => {
    const app = await openChart("Chart Interaction", title());
    expect(app.enabled("role:button[Back]")).toBe(false);
    await click(app, chart());
    await app.waitFor(title("Jun"));
    await app.waitFor("text:Week 27");
    // The press opened the row, not the example.
    expect(app.count("role:button[Next example]")).toBe(0);
    await click(app, chart("Jun"));
    await app.waitFor(title("Jun", "Week 25"));
    await app.waitFor("text:Sun 21");
    // A day has nothing inside.
    await click(app, chart("Jun", "Week 25"));
    await app.wait(300);
    expect(app.shows(title("Jun", "Week 25"))).toBe(true);
    await app.press("role:button[Back]");
    await app.waitFor(title("Jun"));
    await app.press("role:button[Back]");
    await app.waitFor(title());
    expect(app.enabled("role:button[Back]")).toBe(false);
  }, TIMEOUT);

  test("the keys go on from a press, which leaves the focus on the chart", async () => {
    const app = await openChart("Chart Interaction", title());
    await click(app, chart());
    await app.waitFor(title("Jun"));
    // No Tab in between: only what has the focus hears these.
    await app.keyboard.press("home");
    await app.waitUntil(() => row(app, "Jun").startsWith("Week 23"));
    await app.keyboard.press("right");
    await app.waitUntil(() => row(app, "Jun").startsWith("Week 24"));
    await app.keyboard.press("enter");
    await app.waitFor(title("Jun", "Week 24"));
    await app.keyboard.press("escape");
    await app.waitFor(title("Jun"));
    // On the row it came out of.
    await app.waitUntil(() => row(app, "Jun").startsWith("Week 24"));
    await app.keyboard.press("escape");
    await app.waitFor(title());
    await app.waitUntil(() => row(app).startsWith("Jun"));
    await app.keyboard.press("enter");
    await app.waitFor(title("Jun"));
  }, TIMEOUT);

  test("in the dialog Escape goes up a level before it closes", async () => {
    const app = await openChart("Chart Interaction", title());
    await app.press(`role:button[Open a row${OPENS}]`);
    await app.waitFor(LARGE + title());
    await click(app, LARGE + chart());
    await app.waitFor(LARGE + title("Jun"));
    await app.keyboard.press("escape");
    await app.waitFor(LARGE + title());
    expect(app.shows("role:button[Next example]")).toBe(true);
  }, TIMEOUT);
});

/** The types with a page of their own, as the sidebar names them. Each is walked in a test of its own: together they take over a minute. */
const TYPES = ["Line Chart", "Area Chart", "Bar Chart", "Live Chart", "Chart Interaction"];

describe("A type's page", () => {
  test("every type is walked below, and found by the filter", async () => {
    const app = await openChart("Chart Overview", "text:Parts");
    expect(buttons(app).filter((b) => / Chart$|^Chart (?!Overview)/.test(b))).toEqual(TYPES);
    for (const type of TYPES) expect(app.count(`role:link[${type}]`)).toBe(1);
  }, TIMEOUT);

  for (const type of TYPES) {
    test(`${type}: each example opens with its code`, async () => {
      // A step waits for the page to come to rest, 2 s at most, which it never does under a running stream: on a
      // manual clock no rows come between the steps.
      const app = await openChart(type, `text:${type}`, { clock: {} });
      await app.waitUntil(() => cards(app).length > 1);
      const examples = cards(app);
      expect(new Set(examples).size).toBe(examples.length);
      await app.press(`role:button[${examples[0]}${OPENS}]`);
      for (const [i, title] of examples.entries()) {
        await app.waitFor(`text:${i + 1} of ${examples.length}`);
        expect(app.count(`text:${title}`)).toBeGreaterThan(0);
        expect(app.texts().some((t) => t.includes("export function"))).toBe(true);
        await app.press("role:button[Next example]");
      }
      // Past the last is the first again.
      await app.waitFor(`text:1 of ${examples.length}`);
      await app.keyboard.press("left");
      await app.waitFor(`text:${examples.length} of ${examples.length}`);
      await app.keyboard.press("escape");
      await app.waitFor("role:button[Next example]", { state: "gone" });
    }, TIMEOUT);
  }

  test("a click on a chart opens it, and a drag over it does not", async () => {
    const chart = "label:Visits by device";
    const app = await openChart("Bar Chart", chart);
    await app.drag(chart, { x: 80, y: 0 });
    expect(app.count("role:button[Next example]")).toBe(0);
    // A click: a chart is no button to press by its name.
    await app.hover(chart);
    await app.drag(chart, { x: 1, y: 0 });
    await app.waitFor("role:button[Next example]");
  }, TIMEOUT);
});
