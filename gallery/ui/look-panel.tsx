// The theme studio's choices: a row for each (its name, what is chosen and a
// drawing of it), which opens the list to choose from, with a lock that
// keeps the row through a shuffle. The rows are the site's, not the theme's,
// so the panel holds still while everything it shows changes.

import { Clipboard, reduceMotion, signal, Text, View, type JSX } from "nsh";
import { Select as BaseSelect } from "nsh/base";
import { Check, ChevronsUpDown, Link, Lock, LockOpen, Search, Shuffle } from "nsh-icon-lucide";
import { type Axis, axes, axisNames, shuffle, styles, swatch } from "../create";
import { choices, cssColor, lookCode, numberOf, raw, scheme, setChoice, setChoices, turn } from "../theme";
import { TURN } from "../morph";
import { lookUrl } from "../router";
import { Glyph, SiteGlyph } from "./icons";
import { SYSTEM, site } from "./site";
import { focusRing, ink, SiteButton } from "./site-ui";

const locked = signal<Axis[]>([]);
const toggleLock = (axis: Axis) =>
  locked.set(locked().includes(axis) ? locked().filter((a) => a !== axis) : [...locked(), axis]);

/** The colors drawn here turn with the theme (`turn`). */
const turning = () => ({ transitionProperty: "background-color", transitionDuration: reduceMotion() ? 0 : TURN, transitionTimingFunction: "ease-out" as const });

/** A round of `color`, or, with none, of the theme's primary. */
function Dot(props: { color: string | null }) {
  return (
    <View
      class="rounded-full"
      style={{
        width: 16,
        height: 16,
        backgroundColor: props.color ?? cssColor("primary"),
        boxShadow: `inset 0 0 0 1px ${scheme() === "dark" ? "#ffffff26" : "#0000001f"}`,
        ...turning(),
      }}
    />
  );
}

/** What a row's choice looks like now, at the row's end. Called in a binding, so it follows the theme. */
function drawing(axis: Axis): JSX.Element {
  const line = () => site().muted;
  if (axis === "base") return <Dot color={swatch("base", choices().base, scheme()) ?? cssColor("muted-foreground")} />;
  if (axis === "accent") return <Dot color={null} />;
  if (axis === "chart") {
    return (
      <View class="flex-row items-end" style={{ gap: 2, height: 14 }}>
        {[1, 2, 3, 4].map((n) => (
          <View style={{ width: 3, height: 4 + n * 2.5, borderRadius: 1, backgroundColor: cssColor(`chart-${n + 1}`), ...turning() }} />
        ))}
      </View>
    );
  }
  if (axis === "font") return <Text style={{ fontFamily: raw("font-sans") ?? SYSTEM, color: line(), fontSize: 14 }}>Aa</Text>;
  const box = (style: Record<string, unknown>) => <View style={{ width: 20, height: 14, borderColor: line(), ...style }} />;
  if (axis === "radius" || axis === "style") {
    return box({ width: 16, height: 16, borderWidth: 1.5, borderRadius: Math.min(8, numberOf("card-radius") / 2) });
  }
  if (axis === "button") return box({ backgroundColor: line(), borderRadius: Math.min(7, numberOf("button-radius") / 2) });
  if (axis === "field") {
    return box({ borderWidth: 1.5, borderRadius: 4, backgroundColor: cssColor("input-background"), borderColor: cssColor("input-border") });
  }
  if (axis === "depth") {
    return box({ borderRadius: 4, borderWidth: 1, backgroundColor: site().card, boxShadow: numberOf("card-shadow") > 0 ? `0 2px 4px ${line()}` : undefined });
  }
  if (axis === "icon") return <Glyph icon={Search} class={ink(line())} />;
  return box({ borderRadius: 4, backgroundColor: cssColor("menu-item-focus") });
}

function Row(props: { axis: Axis }) {
  const { axis } = props;
  const { label, options } = axes[axis];
  const value = () => choices()[axis];
  const isLocked = () => locked().includes(axis);
  const title = () => options.find((o) => o.id === value())?.label ?? "";
  return (
    <View class="flex-row items-center gap-1">
      <View class="flex-1 min-w-0">
        <BaseSelect
          items={options.map((o) => ({ value: o.id, title: o.label }))}
          value={value()}
          onChange={(e) => e.value && turn(() => setChoice(axis, e.value!))}
          accessibilityLabel={label}
          cover={false}
          offset={4}
          popupClass="p-1"
          popupStyle={{ backgroundColor: site().card, borderWidth: 1, borderColor: site().border, borderRadius: 12, boxShadow: "0 12px 32px -8px #00000040", minWidth: 280 }}
          itemClass="min-h-8 flex-row items-center px-2.5 py-1.5"
          itemStyle={{ borderRadius: 8 }}
          renderItem={(entry) => (
            <View class="flex-1 flex-row items-center gap-2.5">
              {swatch(axis, entry.value, scheme()) ? <Dot color={swatch(axis, entry.value, scheme())} /> : null}
              <View class="flex-1 gap-0.5">
                <Text style={{ fontFamily: SYSTEM, color: site().ink, fontSize: 13.5 }}>{entry.title}</Text>
                {axis === "style" ? (
                  <Text style={{ fontFamily: SYSTEM, color: site().muted, fontSize: 12 }}>{styles.find((s) => s.id === entry.value)?.line ?? ""}</Text>
                ) : null}
              </View>
              <If when={entry.value === value()}>
                <SiteGlyph icon={Check} size={14} class={ink(site().ink)} />
              </If>
            </View>
          )}
          trigger={
            <View
              class={`h-12 flex-row items-center gap-3 px-3 ${focusRing}`}
              style={{ borderRadius: 10, borderWidth: 1, borderColor: site().line, backgroundColor: site().card, cursor: "default" }}
              hoverStyle={{ borderColor: site().input }}
            >
              <View class="flex-1 min-w-0">
                <Text style={{ fontFamily: SYSTEM, color: site().muted, fontSize: 11.5, lineHeight: 15 }}>{label}</Text>
                <Text class="truncate" style={{ fontFamily: SYSTEM, color: site().ink, fontSize: 13.5, lineHeight: 18, fontWeight: "550" }}>{title()}</Text>
              </View>
              {(() => drawing(axis))()}
              <SiteGlyph icon={ChevronsUpDown} size={13} class={ink(site().faint)} />
            </View>
          }
        />
      </View>
      <View
        class={`size-8 items-center justify-center rounded-lg ${focusRing}`}
        style={{ cursor: "default" }}
        hoverStyle={{ backgroundColor: site().hover }}
        role="button"
        accessibilityLabel={`Keep ${label} when shuffling`}
        accessibilityState={{ selected: isLocked() }}
        onPress={() => toggleLock(axis)}
      >
        <SiteGlyph icon={isLocked() ? Lock : LockOpen} size={13} class={ink(isLocked() ? site().ink : site().faint)} />
      </View>
    </View>
  );
}

/** The rows, in groups: the shape, the colors, the type, the details. */
export function LookPanel() {
  const groups: Axis[][] = [["style"], ["base", "accent", "chart"], ["font", "radius"], ["button", "field", "depth", "menu", "icon"]];
  return (
    <View class="gap-4">
      {groups.map((group) => (
        <View class="gap-2">
          {group.map((axis) => (
            <Row axis={axis} />
          ))}
        </View>
      ))}
    </View>
  );
}

const linked = signal(false);

async function copyLink() {
  await Clipboard.writeText(lookUrl(lookCode()));
  linked.set(true);
  setTimeout(() => linked.set(false), 1600);
}

/** Shuffle what is not locked, and copy the look's address. */
export function LookActions(): JSX.Element {
  return (
    <View class="flex-row gap-2">
      <SiteButton
        size="md"
        variant="secondary"
        icon={Shuffle}
        label="Shuffle"
        onPress={() => locked().length < axisNames.length && turn(() => setChoices(shuffle(choices(), locked())))}
      />
      <SiteButton size="md" variant="secondary" icon={linked() ? Check : Link} label={linked() ? "Link copied" : "Copy link"} onPress={copyLink} />
    </View>
  );
}
