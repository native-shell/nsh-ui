// The gallery of nsh-ui: every component, the theme editor and the
// foundation, built with the library itself.

import { mount, platform, untracked } from "nsh";
import { Window } from "nsh/desktop";
import { pages } from "./catalog";
import { Embed, embedOf, launchAddress } from "./embed";
import { followPage, framed, frameDrawn, goFromFrame, hostPreview, restoreViewport } from "./preview";
import { handNavigation, launchParams, navigate, route, startRouter } from "./router";
import { restoreTheme, shareTheme } from "./sync";
import { type Appearance, appearance, choosePreset, colorPresets, densityPreset, followTheme, openLook } from "./theme";
import { followChartColors } from "./ui/chart-scope";
import { Shell } from "./ui/shell";

// On the web: the theme chosen earlier on the site, then the address, which
// names the page and may choose the theme shown (links to a look,
// screenshots). An address under `embed/` is one of the website's demos,
// which the website embeds (`embed.tsx`).
const embed = embedOf(launchAddress());
restoreTheme();
if (!embed) startRouter(pages.map((p) => p.id), launchAddress());
restoreViewport();
// An address may name a preset the library no longer has: the theme stays as it was.
const preset = embed ? embed.preset : launchParams.preset;
if (colorPresets.some((p) => p.id === preset)) choosePreset(preset);
// A look made in the theme studio (`?look=a3Hv`).
if (launchParams.look) openLook(launchParams.look);
if (launchParams.density) densityPreset.set(launchParams.density);
if (launchParams.appearance) appearance.set(launchParams.appearance as Appearance);

function App() {
  followChartColors();
  followTheme();
  shareTheme(embed?.page);
  if (framed()) {
    // The phone preview's frame: the page around it says what to show, and follows the links pressed here.
    handNavigation(goFromFrame);
    followPage((id) => route.set(id));
    setTimeout(() => frameDrawn(untracked(route)), 50);
  } else if (!embed) hostPreview(route, navigate);
  return embed ? <Embed name={embed.name} page={embed.page} /> : <Shell />;
}

mount(() => (
  <Window id="main" titleBar={platform.os === "macos" ? { style: "hidden", height: 56 } : undefined}>
    {App}
  </Window>
));
