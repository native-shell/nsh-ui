// What makes a page an app's on the phone (`preview.ts`): a ground its groups stand out from, and a navigation bar
// under the status bar, its title large at the top of the page and small in the bar once that one has scrolled away.
// All of it in the theme's colors: on the phone the page is the app, not the site.

import { Text, View } from "nsh";
import { ChevronLeft } from "nsh-icon-lucide";
import { pageById, titleOf } from "../catalog";
import { navigate, route } from "../router";
import { cssColor, scheme } from "../theme";
import { Glyph } from "./icons";
import { pageScroll } from "./screen";

/** The page's ground: a step from the groups' (`card`), darker in light, and the theme's background in dark. */
export const phoneGround = () => (scheme() === "dark" ? cssColor("background") : cssColor("muted"));

/** How far the page scrolls before its large title is under the bar. */
const TITLE_AWAY = 34;

/** The bar's height (`h-11`). */
export const BAR = 44;

export function NavigationBar() {
  const away = () => pageScroll() > TITLE_AWAY;
  return (
    <View
      class="h-11 flex-row items-center justify-center px-2"
      style={{ backgroundColor: phoneGround(), borderBottomWidth: 0.5, borderColor: away() ? cssColor("border") : "#00000000" }}
    >
      <View
        class="absolute left-2 top-0 h-11 w-11 items-center justify-center"
        role="link"
        accessibilityLabel="Components"
        activeStyle={{ opacity: 0.4 }}
        onPress={() => navigate("components")}
      >
        <Glyph icon={ChevronLeft} size={24} class="text-foreground" />
      </View>
      <Text
        class="text-foreground"
        accessibilityElementsHidden
        style={{ fontSize: 17, fontWeight: "600", letterSpacing: -0.3, opacity: away() ? 1 : 0, transitionProperty: "opacity", transitionDuration: 160 }}
      >
        {titleOf(pageById(route()))}
      </Text>
    </View>
  );
}

export function LargeTitle(props: { children: string; class?: string }) {
  return (
    <Text class={`px-4 text-foreground ${props.class ?? ""}`} style={{ fontSize: 32, lineHeight: 39, fontWeight: "700", letterSpacing: -0.8 }}>
      {props.children}
    </Text>
  );
}
