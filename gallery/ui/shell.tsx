// The gallery's frame: the header (the title bar on macOS), the sidebar
// (behind a button in a sheet below 900 points), the page and its pager.
// The header is the site's, drawn as nsh.dev's: NSH's mark and the name
// (with the way back to Native Shell) and the link to the components, then
// the theme, the appearance and GitHub.

import { computed, keymap, openUrl, platform, safeArea, Scroll, signal, Text, untracked, View, type JSX, type ViewRef, windowSize } from "nsh";
import { TitleBar, Sheet } from "nsh/base";
import { Head } from "nsh/web";
import {
  Button,
  DropdownMenu,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  Input,
  type InputRef,
  Kbd,
  Popover,
  ThemeScope,
  Tooltip,
} from "nsh-ui";
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown, ChevronsUpDown } from "nsh-icon-lucide";
import { catalog, componentPages, type PageEntry, pageById, titleOf } from "../catalog";
import { framed, previewing, reportSection, startSections } from "../preview";
import { navigate, openCharts, route, solo } from "../router";
import { appearance, type Appearance, chooseAppearance, colorPreset, cssColor, numberOf } from "../theme";
import { Brand, Logo, PRODUCT, StageBadge } from "./brand";
import { GalleryToaster } from "./toaster";
import { kinds, pageKind } from "./kinds";
import { PhonePane, StatusBar } from "./phone";
import { BAR, NavigationBar, phoneGround } from "./phone-app";
import { compact, keyboardUsed, narrow, PAGE_WIDTH, pagePadding, pageScroll, pageTop, SIDEBAR_WIDTH, tiny, topInset } from "./screen";
import { GitHub, SiteGlyph, Menu, Monitor, Moon, Search, Sun } from "./icons";
import { densityLabel, DensitySwitch, PresetSwatch, presetLabel, PresetTiles } from "./theme-picker";
import { DISPLAY, NSH_SITE, REPOSITORY, site, SYSTEM } from "./site";
import { focusRing, ink, Segmented } from "./site-ui";

export { REPOSITORY };

const macos = platform.os === "macos";
/** The site around the gallery, with the pages it has none of (Charts), is on the web alone. */
const website = platform.os === "web";

/** The pages drawn edge to edge on the site's ground, without the sidebar: the home page and the theme studio. */
const fullBleed = (id: string) => id === "home" || id === "customize";

/** One project of the NSH family, as the brand's menu lists it. */
function Project(props: { name: string; line: string; label?: string; current?: boolean; external?: boolean; onPress: () => void }) {
  return (
    <View
      class={`flex-row items-center gap-3 px-2.5 py-2 ${focusRing}`}
      style={{
        // A menu's row: concentric with the popover across its padding and edge (`menu-item-radius`).
        borderRadius: numberOf("menu-item-radius"),
        backgroundColor: props.current ? site().hover : undefined,
        cursor: "pointer",
      }}
      hoverStyle={{ backgroundColor: site().hover }}
      role="link"
      accessibilityLabel={props.label ?? props.name}
      onPress={props.onPress}
    >
      <Logo size={28} />
      <View class="flex-1 gap-0.5">
        <Text style={{ fontFamily: SYSTEM, color: site().ink, fontSize: 13.5, fontWeight: "600", letterSpacing: -0.2 }}>{props.name}</Text>
        <Text style={{ fontFamily: SYSTEM, color: site().muted, fontSize: 12 }}>{props.line}</Text>
      </View>
      <If when={props.external}>
        <SiteGlyph icon={ArrowUpRight} size={14} class={ink(site().faint)} />
      </If>
    </View>
  );
}

/**
 * The brand: "NSH / UI". The mark and "NSH" lead to nsh.dev, the
 * family's site; "UI" opens a menu of the family (this library, and
 * Native Shell). Narrow, the mark stands for "NSH".
 */
function BrandMenu() {
  const open = signal(false);
  const go = (f: () => void) => {
    open.set(false);
    f();
  };
  return (
    <View class="flex-row items-center">
      <View
        class={`h-8 flex-row items-center ${focusRing}`}
        style={{ paddingHorizontal: 8, borderRadius: 8, cursor: "pointer" }}
        hoverStyle={{ backgroundColor: site().hover }}
        role="link"
        accessibilityLabel="NSH, nsh.dev"
        onPress={() => openUrl(NSH_SITE)}
      >
        <Brand name={!tiny()} />
      </View>
      <Text style={{ fontFamily: DISPLAY, color: site().slash, fontSize: 20, fontWeight: "300", marginHorizontal: 2 }} accessible={false}>
        /
      </Text>
      <Popover
        open={open()}
        onOpenChange={(e) => open.set(e.open)}
        placement="bottom"
        align="start"
        class="w-[360px] gap-0"
        style={{ padding: numberOf("menu-padding"), backgroundColor: site().card, borderColor: site().border }}
        trigger={
          <View
            class={`h-8 flex-row items-center ${focusRing}`}
            style={{ gap: 8, paddingLeft: 8, paddingRight: 7, borderRadius: 8, cursor: "default", backgroundColor: open() ? site().hover : undefined }}
            hoverStyle={{ backgroundColor: site().hover }}
            role="button"
            accessibilityLabel={`${PRODUCT}, other projects`}
          >
            <Text style={{ fontFamily: DISPLAY, color: site().ink, fontSize: 15, fontWeight: "500" }}>UI</Text>
            <SiteGlyph icon={ChevronsUpDown} size={14} class={ink(site().muted)} />
          </View>
        }
      >
        <Project
          name={PRODUCT}
          line="Components and design tokens for NSH"
          label={`${PRODUCT}, home`}
          current
          onPress={() => go(() => navigate("home"))}
        />
        <Project
          name="Native Shell"
          line="One native UI framework, every platform"
          external
          onPress={() => go(() => openUrl(NSH_SITE))}
        />
      </Popover>
    </View>
  );
}

/** A page the header links, as nsh.dev's links its sections; lit there. Phones reach the pages from the menu button. */
function NavLink(props: { label: string; current: boolean; first?: boolean; onPress: () => void }) {
  return (
    <View
      class={`h-8 flex-row items-center ${focusRing}`}
      style={{
        // The first, 10 from the brand's menu, as the site's home page puts it: the row's `gap-1` and 6.
        marginLeft: props.first ? 6 : 0,
        paddingHorizontal: 10,
        borderRadius: 8,
        cursor: "pointer",
        backgroundColor: props.current ? site().hover : undefined,
      }}
      hoverStyle={{ backgroundColor: site().hover }}
      role="link"
      accessibilityLabel={props.label}
      onPress={props.onPress}
    >
      <Text style={{ fontFamily: SYSTEM, color: props.current ? site().ink : site().muted, fontSize: 13.5, fontWeight: props.current ? "600" : "520" }}>
        {props.label}
      </Text>
    </View>
  );
}

/** "Components", lit on each component's page too, then "Charts" and "Theme Studio" where the row has room for them. */
function NavLinks() {
  return (
    <>
      <NavLink
        label="Components"
        first
        current={route() === "components" || [...componentPages, ...charts.pages].some((p) => p.id === route())}
        onPress={() => navigate("components")}
      />
      <If when={website && windowSize().width >= 720}>
        <NavLink label="Charts" current={false} onPress={openCharts} />
      </If>
      <If when={windowSize().width >= (website ? 860 : 800)}>
        <NavLink label="Theme Studio" current={route() === "customize"} onPress={() => navigate("customize")} />
      </If>
    </>
  );
}

/** The theme shown: the color preset and the density, behind one button. */
function ThemeMenu(props: { iconOnly?: boolean }) {
  const open = signal(false);
  const studio = () => {
    open.set(false);
    navigate("customize");
  };
  // Within the window on a phone, 8 from its sides.
  const width = () => Math.min(388, windowSize().width - 16);
  const s = () => site();
  return (
    <Popover
      open={open()}
      onOpenChange={(e) => open.set(e.open)}
      placement="bottom"
      align="end"
      class="gap-0 p-0"
      style={{ width: width(), backgroundColor: s().card, borderColor: s().border }}
      trigger={
        <View
          class={`h-8 flex-row items-center gap-2 rounded-lg ${focusRing}`}
          style={{ paddingLeft: props.iconOnly ? 0 : 8, paddingRight: props.iconOnly ? 0 : 6, width: props.iconOnly ? 32 : undefined, justifyContent: "center", cursor: "default" }}
          hoverStyle={{ backgroundColor: s().hover }}
          role="button"
          accessibilityLabel={`Theme: ${presetLabel()}, ${densityLabel()}`}
        >
          <PresetSwatch id={colorPreset()} size={14} />
          <If when={!props.iconOnly}>
            <Text style={{ fontFamily: SYSTEM, color: s().ink, fontSize: 13.5, fontWeight: "500" }}>Theme</Text>
            <SiteGlyph icon={ChevronDown} size={14} class={ink(s().faint)} />
          </If>
        </View>
      }
    >
      <View style={{ paddingHorizontal: 14, paddingTop: 14, paddingBottom: 16 }}>
        <PresetTiles width={width() - 30} onCustomize={studio} />
      </View>
      <View class="flex-row items-center justify-between pr-3 pl-4" style={{ height: 52, borderTopWidth: 1, borderColor: s().line }}>
        <Text style={{ fontFamily: SYSTEM, color: s().ink, fontSize: 13, fontWeight: "500" }}>Density</Text>
        <DensitySwitch />
      </View>
    </Popover>
  );
}

const appearances: { value: Appearance; label: string; icon: string }[] = [
  { value: "system", label: "System", icon: Monitor },
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
];

/** System, light or dark, as nsh.dev's header switches them: three icons in a segmented control. */
function AppearanceSwitch() {
  return (
    <Segmented
      accessibilityLabel="Appearance"
      segments={appearances}
      value={appearance()}
      onChange={(v) => chooseAppearance(v as Appearance)}
      size={24}
    />
  );
}

/** The same choice from one button, where the header has no room for three (phones). */
function AppearanceMenu() {
  const current = () => appearances.find((a) => a.value === appearance()) ?? appearances[0];
  return (
    <DropdownMenu
      align="end"
      size="sm"
      contentClass="w-36"
      trigger={
        <Button variant="ghost" size="md" class="px-0 w-8" accessibilityLabel={`Appearance: ${current().label}`}>
          <SiteGlyph icon={current().icon} class={ink(site().muted)} />
        </Button>
      }
    >
      <DropdownMenuRadioGroup value={appearance()} onChange={(e) => chooseAppearance(e.value as Appearance)}>
        {appearances.map((a) => (
          <DropdownMenuRadioItem value={a.value}>
            <Text>{a.label}</Text>
          </DropdownMenuRadioItem>
        ))}
      </DropdownMenuRadioGroup>
    </DropdownMenu>
  );
}

function GitHubButton() {
  return (
    <Button
      variant="ghost"
      size="md"
      class="px-0 w-8"
      accessibilityLabel="GitHub"
      onPress={() => openUrl(REPOSITORY)}
      tooltip={
        <Tooltip placement="bottom">
          <Text>Source on GitHub</Text>
        </Tooltip>
      }
    >
      <SiteGlyph icon={GitHub} class={ink(site().ink)} />
    </Button>
  );
}

/**
 * The header: the brand, "Components" and "Theme Studio", then the theme, the appearance and
 * GitHub, on the site's ground under a hairline, as nsh.dev's, on every page.
 */
function Header(props: { onMenu: () => void }) {
  // The same inset at both ends (on macOS the start is beside the window's buttons): the brand's mark and GitHub's
  // the same distance from the window's edges.
  const inset = () => (narrow() ? 8 : compact() ? pagePadding() : 16);
  const content = () => (
    <View class="flex-1 flex-row items-center justify-between gap-2" style={{ paddingLeft: macos ? 8 : inset(), paddingRight: inset() }}>
      <View class="flex-row items-center gap-1">
        <If when={compact()}>
          <Button variant="ghost" size="md" class="px-0 w-8" accessibilityLabel="Pages" onPress={props.onMenu}>
            <SiteGlyph icon={Menu} />
          </Button>
        </If>
        <BrandMenu />
        <If when={!narrow()}>
          {/* On macOS the window's buttons take its room below the sidebar's width. */}
          <If when={!(macos && compact())}>
            <StageBadge />
          </If>
          <NavLinks />
        </If>
      </View>
      <View class="flex-row items-center gap-2">
        <ThemeMenu iconOnly={narrow()} />
        {narrow() ? <AppearanceMenu /> : <AppearanceSwitch />}
        <GitHubButton />
      </View>
    </View>
  );
  // The header is the site's, not a demo: its library buttons keep the default height (32, square) whatever density
  // the gallery shows, as the brand's and the theme's buttons beside them do.
  return (
    <ThemeScope tokens={{ "control-height": "32px" }}>
      <View style={{ paddingTop: topInset(), backgroundColor: site().ground, borderBottomWidth: 1, borderColor: site().line, boxShadow: `inset 0 1px 0 ${site().highlight}` }}>
        {macos ? (
          <TitleBar class="h-14 items-center">{content()}</TitleBar>
        ) : (
          <View class="h-14 flex-row items-center">{content()}</View>
        )}
      </View>
    </ThemeScope>
  );
}

/** How far the filter's shortcut key is from the field's edge: centered in its height, as far from its end. */
const keyInset = () => (numberOf("control-height-sm") - numberOf("kbd-height")) / 2;

const [overview, , charts, foundation] = catalog;

/**
 * The sidebar's groups: the overview, the components by kind (as the home page lists them), the charts, the foundation.
 * The Chart component is the charts' overview, not one of its kind here.
 */
const navGroups: { title: string; pages: PageEntry[] }[] = [
  overview,
  ...kinds.map((k) => ({ title: k, pages: componentPages.filter((p) => p.id !== "chart" && pageKind(p.id) === k) })),
  { title: charts.title, pages: [{ ...pageById("chart"), label: "Overview", title: "Chart Overview" }, ...charts.pages] },
  foundation,
];

/** Every page in the sidebar's order: the pager's. */
const navPages = navGroups.flatMap((g) => g.pages);

/** A page's entry in the sidebar: the quiet ink; the current one in the page's ink on a lit row, with a green dot. */
function NavItem(props: { page: PageEntry; onPress: () => void }) {
  const current = () => route() === props.page.id;
  const s = () => site();
  return (
    <View
      // An address may open a page whose entry is further down than the list shows.
      ref={(r: ViewRef) => {
        if (untracked(current)) r.reveal({ vertical: "nearest", animated: false });
      }}
      class={`h-[30px] flex-row items-center gap-2 ${focusRing}`}
      style={{
        paddingHorizontal: 10,
        borderRadius: 8,
        cursor: "pointer",
        backgroundColor: current() ? s().card : undefined,
        boxShadow: current() ? `0 0 0 1px ${s().line}, ${s().raisedShadow}` : undefined,
      }}
      hoverStyle={current() ? undefined : { backgroundColor: s().hover }}
      role="button"
      accessibilityLabel={titleOf(props.page)}
      accessibilityState={{ selected: current() }}
      onPress={props.onPress}
    >
      <Text
        class="flex-1 truncate"
        style={{ color: current() ? s().ink : s().muted, fontSize: 13.5, fontWeight: current() ? "560" : "450", letterSpacing: -0.1 }}
      >
        {props.page.label}
      </Text>
      <If when={current()}>
        <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: s().citrusFill }} />
      </If>
    </View>
  );
}

/** `sheet`: it is as tall as the window, from under the status bar to over the home bar. */
function Sidebar(props: { onSelect?: () => void; class?: string; sheet?: boolean }) {
  const query = signal("");
  const field = signal<InputRef>();
  keymap.bind("mod+k", () => field()?.focus(), { when: "always" });
  const matches = (p: PageEntry) => titleOf(p).toLowerCase().includes(query().trim().toLowerCase());
  const groups = () =>
    navGroups.map((g) => ({ title: g.title, pages: g.pages.filter(matches) })).filter((g) => g.pages.length > 0);
  const select = (id: string) => {
    navigate(id);
    props.onSelect?.();
  };
  const s = () => site();
  return (
    <View class={props.class ?? ""} style={{ backgroundColor: s().sidebar, paddingTop: props.sheet ? topInset() : 0 }}>
      <View class="px-3 pt-4 pb-3">
        <ThemeScope
          tokens={{
            "input-padding-x-sm": "30px",
            // The shortcut's key concentric with the field, as far from its end as from its top and bottom.
            "kbd-radius": `${Math.max(0, numberOf("input-radius") - keyInset())}px`,
          }}
        >
          <View>
            <Input
              ref={field}
              size="sm"
              placeholder="Filter"
              accessibilityLabel="Filter pages"
              value={query()}
              onChange={(e) => query.set(e.value)}
              onSubmit={() => {
                const first = groups()[0]?.pages[0];
                if (first) select(first.id);
              }}
            />
            <View class="absolute left-2.5 top-0 bottom-0 justify-center pointer-events-none">
              <SiteGlyph icon={Search} size={14} class="text-muted-foreground" />
            </View>
            <If when={query() === ""}>
              <View
                class="absolute top-0 bottom-0 justify-center pointer-events-none"
                style={{ right: keyInset() }}
              >
                <Kbd>
                  <Text>{keymap.label("mod+k")}</Text>
                </Kbd>
              </View>
            </If>
          </View>
        </ThemeScope>
      </View>
      <Scroll class="flex-1" contentClass="px-3 pt-2 gap-6" contentStyle={{ paddingBottom: 40 + (props.sheet ? safeArea().bottom : 0) }}>
        <Each of={groups()} key={(g) => g.title}>
          {(group) => (
            <View class="gap-px">
              <Text style={{ paddingHorizontal: 10, paddingBottom: 6, color: s().faint, fontSize: 12, fontWeight: "550" }}>
                {group().title}
              </Text>
              <Each of={group().pages} key={(p) => p.id}>
                {(p) => <NavItem page={p()} onPress={() => select(p().id)} />}
              </Each>
            </View>
          )}
        </Each>
        <If when={groups().length === 0}>
          <Text style={{ paddingHorizontal: 10, color: s().muted, fontSize: 13 }}>No pages match.</Text>
        </If>
        <If when={narrow() && website}>
          <View
            class={`h-[30px] flex-row items-center ${focusRing}`}
            style={{ paddingHorizontal: 10, borderRadius: 8, cursor: "pointer" }}
            hoverStyle={{ backgroundColor: s().hover }}
            role="link"
            accessibilityLabel="Charts"
            onPress={openCharts}
          >
            <Text style={{ fontFamily: SYSTEM, color: s().muted, fontSize: 13.5 }}>Charts</Text>
          </View>
        </If>
        <If when={narrow()}>
          <View
            class={`h-[30px] flex-row items-center gap-2 ${focusRing}`}
            style={{ paddingHorizontal: 10, borderRadius: 8, cursor: "pointer" }}
            hoverStyle={{ backgroundColor: s().hover }}
            role="link"
            accessibilityLabel="GitHub"
            onPress={() => openUrl(REPOSITORY)}
          >
            <SiteGlyph icon={GitHub} size={14} class={ink(s().muted)} />
            <Text style={{ fontFamily: SYSTEM, color: s().muted, fontSize: 13.5 }}>GitHub</Text>
          </View>
        </If>
      </Scroll>
    </View>
  );
}

/** One way on from the page's foot: the page before or after, in the sidebar's order. */
function PagerLink(props: { page: PageEntry; next?: boolean }) {
  const s = () => site();
  return (
    <View
      class={`flex-1 gap-1 ${props.next ? "items-end" : "items-start"} ${focusRing}`}
      style={{ paddingHorizontal: 16, paddingVertical: 14, borderRadius: 12, borderWidth: 1, borderColor: s().border, cursor: "pointer" }}
      hoverStyle={{ backgroundColor: s().hover }}
      role="link"
      accessibilityLabel={`${props.next ? "Next" : "Previous"}: ${titleOf(props.page)}`}
      onPress={() => navigate(props.page.id)}
    >
      <Text style={{ fontFamily: SYSTEM, color: s().faint, fontSize: 12, fontWeight: "500" }}>{props.next ? "Next" : "Previous"}</Text>
      <View class="flex-row items-center gap-1.5">
        <If when={!props.next}>
          <SiteGlyph icon={ArrowLeft} size={14} class={ink(s().muted)} />
        </If>
        <Text style={{ fontFamily: SYSTEM, color: s().ink, fontSize: 14.5, fontWeight: "550", letterSpacing: -0.1 }}>{titleOf(props.page)}</Text>
        <If when={props.next}>
          <SiteGlyph icon={ArrowRight} size={14} class={ink(s().muted)} />
        </If>
      </View>
    </View>
  );
}

/** The pages before and after the current one, for reading in order. */
function Pager(props: { id: string }) {
  const index = () => navPages.findIndex((p) => p.id === props.id);
  const prev = () => navPages[index() - 1];
  const next = () => navPages[index() + 1];
  return (
    <View class="flex-row gap-4">
      {prev() ? <PagerLink page={prev()!} /> : <View class="flex-1" />}
      {next() ? <PagerLink page={next()!} next /> : <View class="flex-1" />}
    </View>
  );
}

/** The pages before and after, as the two ends of one line: the pager in the phone preview's column. */
function PagerLine(props: { id: string }) {
  const index = () => navPages.findIndex((p) => p.id === props.id);
  const link = (page: PageEntry | undefined, next: boolean) =>
    page ? (
      <View
        class={`gap-0.5 rounded-md ${next ? "items-end" : "items-start"} ${focusRing}`}
        role="link"
        accessibilityLabel={`${next ? "Next" : "Previous"}: ${titleOf(page)}`}
        style={{ cursor: "pointer" }}
        hoverStyle={{ opacity: 0.7 }}
        onPress={() => navigate(page.id)}
      >
        <Text style={{ color: site().faint, fontSize: 12 }}>{next ? "Next" : "Previous"}</Text>
        <View class="flex-row items-center gap-1.5">
          <If when={!next}>
            <SiteGlyph icon={ArrowLeft} size={13} class={ink(site().muted)} />
          </If>
          <Text style={{ color: site().ink, fontSize: 13.5, fontWeight: "550" }}>{titleOf(page)}</Text>
          <If when={next}>
            <SiteGlyph icon={ArrowRight} size={13} class={ink(site().muted)} />
          </If>
        </View>
      </View>
    ) : (
      <View />
    );
  return (
    <View class="flex-row justify-between gap-3">
      {(() => link(navPages[index() - 1], false))()}
      {(() => link(navPages[index() + 1], true))()}
    </View>
  );
}

/** The current page's head beside the phone that shows the rest of it, which stays as the visitor moves between pages. */
function PreviewContent() {
  return (
    <PhonePane left={compact() ? 0 : SIDEBAR_WIDTH} foot={<PagerLine id={route()} />}>
      {(() => {
        const Current = pageById(route()).page;
        return <Current />;
      })()}
    </PhonePane>
  );
}

function Content() {
  return (
    <>
      {(() => {
        const entry = pageById(route());
        const Current = entry.page;
        pageScroll.set(0);
        if (framed()) startSections();
        // The theme studio lays out its own scrolling panes, on the site's ground.
        if (entry.id === "customize") {
          return (
            <View class="flex-1" style={{ backgroundColor: site().ground }}>
              <Current />
            </View>
          );
        }
        // The home page draws its own background and margins, edge to edge.
        if (entry.id === "home") {
          return (
            <Scroll
              class="flex-1"
              style={{ backgroundColor: site().ground }}
              scrollEventThrottle={100}
              onScroll={(e) => pageScroll.set(e.offset.y)}
            >
              <Current />
            </Scroll>
          );
        }
        return (
          <Scroll
            class="flex-1"
            style={{ backgroundColor: framed() ? phoneGround() : site().ground }}
            contentClass="items-center"
            scrollEventThrottle={100}
            onScroll={(e) => {
              pageScroll.set(e.offset.y);
              if (framed()) reportSection(safeArea().top + BAR, e.offset.y > 0 && e.offset.y + e.size.height >= e.contentSize.height - 2);
            }}
          >
            <View
              class="w-full"
              style={{
                maxWidth: entry.wide ? 1280 : PAGE_WIDTH,
                paddingHorizontal: pagePadding(),
                paddingTop: pageTop(),
                paddingBottom: 64,
              }}
            >
              <Current />
              <If when={!solo()}>
                <View style={{ marginTop: 96 }}>
                  <Pager id={entry.id} />
                </View>
              </If>
            </View>
          </Scroll>
        );
      })()}
    </>
  );
}

/**
 * The tab's title on the web, as the site's build writes it into each page's
 * own file (`website/scripts/gallery-heads.ts`): "Button · NSH UI",
 * the name alone at home. It follows `route()`, so it changes in the same turn
 * as the address and each entry of the browser's history keeps its page's
 * title.
 */
const tabTitle = (id: string) => (id === "home" ? PRODUCT : `${titleOf(pageById(id))} · ${PRODUCT}`);

export function Shell(): JSX.Element {
  const menu = signal(false);
  // Computed, so the phone stays as the page changes: made again, its frame would load the app again.
  const onPhone = computed(() => previewing() && !fullBleed(route()));
  return (
    <View class="flex-1" style={{ backgroundColor: framed() ? phoneGround() : site().ground }} onKeyDown={() => keyboardUsed.set(true)}>
      <Head title={tabTitle(route())} />
      <If when={!solo()}>
        <Header onMenu={() => menu.set(true)} />
      </If>
      <If when={framed()}>
        <StatusBar />
        {/* The studio's app has a head of its own. */}
        <If when={route() !== "customize"}>
          <NavigationBar />
        </If>
      </If>
      <View class="flex-1 flex-row">
        <If when={!solo() && !compact() && !fullBleed(route())}>
          <View style={{ width: SIDEBAR_WIDTH, borderRightWidth: 1, borderColor: site().line }}>
            <Sidebar class="flex-1" />
          </View>
        </If>
        {onPhone() ? <PreviewContent /> : <Content />}
      </View>
      <If when={!solo() && compact()}>
        <Sheet
          side="left"
          open={menu()}
          onOpenChange={(e) => menu.set(e.open)}
          accessibilityLabel="Pages"
          popupClass={`w-72 h-full border-r border-[${site().line}] bg-[${site().sidebar}] shadow-lg`}
          backdropStyle={{ backgroundColor: cssColor("overlay") }}
        >
          <Sidebar sheet class="flex-1 w-full" onSelect={() => menu.set(false)} />
        </Sheet>
      </If>
      <GalleryToaster />
    </View>
  );
}
