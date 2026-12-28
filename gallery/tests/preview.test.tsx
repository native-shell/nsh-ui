// The phone preview's switch by a page's title, and what it leaves on the
// page. The phone's own screen is a frame that loads the app again: in a
// test that second page takes the test's session over, so nothing is
// checked once it runs, and the test that brings the phone out is the last.

import { describe, expect, open, test } from "nsh/test";
import { HEIGHT, openPage, TIMEOUT } from "./gallery";

const PHONE = "role:radio[Mobile]";

describe("Phone preview", () => {
  test("a window as narrow as a phone has no switch", async () => {
    const app = await open("../App.tsx", { width: 600, height: HEIGHT });
    await app.press("role:link[Browse components]");
    await app.waitFor("text:Components");
    expect(app.count(PHONE)).toBe(0);
  }, TIMEOUT);

  test("a page to read has no switch", async () => {
    expect((await openPage("Agent skill")).count(PHONE)).toBe(0);
    expect((await openPage("Colors")).count(PHONE)).toBe(0);
  }, TIMEOUT);

  test("the switch takes a page's sections off the page and leaves its head", async () => {
    const app = await openPage("Button");
    expect(app.count("text:Sizes")).toBe(1);
    await app.press(PHONE);
    expect(app.count("text:Sizes")).toBe(0);
    // The sidebar's entry and the title.
    expect(app.count("text:Button")).toBe(2);
    expect(app.count(PHONE)).toBe(1);
  }, TIMEOUT);
});
