// On a phone the gallery runs under the status bar and over the home bar:
// what the header and the page menu hold stays clear of both.

import { describe, expect, open, test } from "nsh/test";
import { box, FILTER, TIMEOUT } from "./gallery";

const TOP = 62;

describe("Safe area", () => {
  test("the header and the page menu start under the status bar", async () => {
    const app = await open("../App.tsx", { width: 402, height: 874, safeArea: { top: TOP, right: 0, bottom: 34, left: 0 } });
    expect(box(app, "role:button[Pages]").y).toBeGreaterThanOrEqual(TOP);
    await app.press("role:button[Pages]");
    await app.waitFor(FILTER);
    expect(box(app, FILTER).y).toBeGreaterThanOrEqual(TOP);
  }, TIMEOUT);
});
