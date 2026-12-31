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
    const plot = box(app, "label:Steps, with a range");
    // The page's first range zooms the chart over it.
    await app.drag("label:Range end >> nth=1", { x: (plot.width / 11) * 2, y: 0 });
    await app.waitFor("text:Jun 4 to Jun 11: 66.5k steps");
    await app.keyboard.press("left");
    const goal = box(app, "label:Steps, with a goal");
    await app.waitFor("text:7 of 12 days reached 8.0k steps");
    // The scale ends at 12k.
    await app.drag("label:Goal", { x: 0, y: -goal.height / 6 });
    await app.waitUntil(() => app.texts().some((t) => /^[12] of 12 days reached (9\.9|10\.0|10\.1)k steps$/.test(t)));
  }, TIMEOUT);

  test("a goal's tag stands beside the bars", async () => {
    const app = await openChart("Chart Interaction", "text:Goal 8.0k");
    const plot = box(app, "label:Steps, with a goal");
    const words = box(app, "text:Goal 8.0k");
    // The tag is 8 points wider than its words on each side.
    expect(words.x - 8).toBeGreaterThan(plot.x + plot.width);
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
