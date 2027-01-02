// The gallery's theme pickers, one visual language wherever the theme is
// chosen (the header's Theme popover, the home page's stage, the theme
// studio): presets as tiles drawn in their own look (on the stage's glass, as
// round swatches of their primary), the chosen one in a ring set off from it
// by a gap, and the densities as a segmented control. The website's header
// draws the same (`website/src/components/Header.astro`).

import { Text, View, type JSX } from "nsh";
import { SlidersHorizontal } from "nsh-icon-lucide";
import { pickPreset } from "../sync";
import { colorPreset, colorPresets, customTile, densityPreset, densityPresets, isCustom, presetPrimary, presetTile, scheme, turn } from "../theme";
import { SiteGlyph } from "./icons";
import { SYSTEM, site } from "./site";
import { focusRing, ink, Segmented } from "./site-ui";

/** Where a picker sits: on the page's surfaces, or on the stage's colored glass. */
export type PickerTone = "surface" | "stage";

const ringColor = (tone: PickerTone, on: boolean) =>
  on ? (tone === "stage" ? "#ffffff" : site().ink) : "transparent";

/** A ring around `children`, a `gap` away from them, drawn while `on`. */
function Ring(props: { on: boolean; tone: PickerTone; radius: number; children?: JSX.Element }) {
  return (
    <View
      hoverStyle={props.on ? undefined : { borderColor: props.tone === "stage" ? "#ffffff66" : site().input }}
      style={{
        padding: 2.5,
        borderWidth: 1.5,
        borderRadius: props.radius + 4,
        borderColor: ringColor(props.tone, props.on),
      }}
    >
      {props.children}
    </View>
  );
}

/** One preset's swatch: its primary, solid, with a hairline inside and a faint light from the top. */
export function PresetSwatch(props: { id: string; size?: number; tone?: PickerTone }) {
  const side = props.size ?? 32;
  const edge = () => (props.tone === "stage" ? "#ffffff40" : scheme() === "dark" ? "#ffffff26" : "#0000001f");
  return (
    <View
      class="rounded-full"
      style={{
        width: side,
        height: side,
        backgroundColor: presetPrimary(props.id),
        backgroundImage: "linear-gradient(180deg, #ffffff2e 0%, #ffffff00 55%)",
        boxShadow: `inset 0 0 0 1px ${edge()}`,
      }}
    />
  );
}

/**
 * The presets as small round swatches of their primary, on the stage. `size`: a
 * swatch's side. `gap`: the space between them.
 */
export function PresetSwatches(props: { tone?: PickerTone; size?: number; gap?: number }) {
  const tone = props.tone ?? "surface";
  const size = props.size ?? 28;
  return (
    <View
      class="flex-row"
      style={{ gap: props.gap ?? 10 }}
      role="radiogroup"
      accessibilityLabel="Preset"
    >
      {colorPresets.map((p) => {
        const on = () => colorPreset() === p.id && !isCustom();
        return (
          <View
            class={`items-center gap-2 rounded-lg ${focusRing}`}
            style={{ cursor: "default" }}
            role="radio"
            accessibilityState={{ checked: on() }}
            accessibilityLabel={p.label}
            onPress={() => turn(() => pickPreset(p.id))}
          >
            <Ring on={on()} tone={tone} radius={size / 2}>
              <PresetSwatch id={p.id} size={size} tone={tone} />
            </Ring>
          </View>
        );
      })}
    </View>
  );
}

const TILE = 66;

/** A tile's face, `children` on it, with a hairline over them. */
function Face(props: { background: string; children?: JSX.Element }) {
  return (
    <View class="overflow-hidden" style={{ height: TILE, borderRadius: 10, backgroundColor: props.background }}>
      {props.children}
      <View class="absolute inset-0" style={{ borderRadius: 10, borderWidth: 1, borderColor: scheme() === "dark" ? "#ffffff2e" : "#00000026" }} />
    </View>
  );
}

/** A look in small: the corner of a card on its page, with its letters and its button, large enough for the corners and the type to tell. */
function LookFace(props: { look: ReturnType<typeof presetTile> }) {
  const t = () => props.look;
  return (
    <Face background={t().background}>
      <View
        class="absolute"
        style={{
          left: 11,
          top: 11,
          right: -20,
          bottom: -20,
          paddingLeft: 9,
          paddingTop: 6,
          gap: 5,
          borderRadius: t().cardRadius,
          backgroundColor: t().card,
          borderWidth: 1,
          borderColor: t().cardBorder,
          boxShadow: t().shadow ? "0 1px 4px #00000024" : undefined,
        }}
      >
        <Text style={{ fontFamily: t().font ?? SYSTEM, fontSize: 18, lineHeight: 21, fontWeight: "600", letterSpacing: -0.36, color: t().foreground }}>Aa</Text>
        <View style={{ width: 34, height: 13, borderRadius: t().buttonRadius, backgroundColor: t().primary }} />
      </View>
    </Face>
  );
}

function TileName(props: { on: boolean; children: string }) {
  return (
    <Text class="text-center" style={{ fontFamily: SYSTEM, fontSize: 12.5, lineHeight: 17, fontWeight: props.on ? "600" : "450", color: props.on ? site().ink : `${site().ink}c7` }}>
      {props.children}
    </Text>
  );
}

/**
 * The presets as tiles, four in a row over `width`, each drawn in its own look with its name under it. The eighth place
 * is the visitor's own look while there is one; with `onCustomize` it is always there, and leads to the theme studio.
 */
export function PresetTiles(props: { width: number; onCustomize?: () => void }) {
  const gap = 8;
  const width = Math.floor((props.width - gap * 3) / 4);
  return (
    <View>
      <View class="flex-row flex-wrap" style={{ columnGap: gap, rowGap: 14 }} role="radiogroup" accessibilityLabel="Preset">
        {colorPresets.map((p) => {
          const on = () => colorPreset() === p.id && !isCustom();
          return (
            <View
              class={`gap-1.5 rounded-lg ${focusRing}`}
              style={{ width, cursor: "default" }}
              role="radio"
              accessibilityState={{ checked: on() }}
              accessibilityLabel={p.label}
              onPress={() => turn(() => pickPreset(p.id))}
            >
              <Ring on={on()} tone="surface" radius={10}>
                <LookFace look={presetTile(p.id)} />
              </Ring>
              <TileName on={on()}>{p.label}</TileName>
            </View>
          );
        })}
      </View>
      <If when={isCustom() || props.onCustomize}>
        <View
          class={`absolute bottom-0 gap-1.5 rounded-lg ${focusRing}`}
          style={{ left: (width + gap) * 3, width, cursor: props.onCustomize ? "pointer" : "default" }}
          role={props.onCustomize ? "link" : undefined}
          accessibilityLabel={props.onCustomize ? "Open Theme Studio" : undefined}
          onPress={props.onCustomize}
        >
          <Ring on={isCustom()} tone="surface" radius={10}>
            {isCustom() ? (
              <LookFace look={customTile()} />
            ) : (
              <Face background={site().raised}>
                <View class="flex-1 items-center justify-center">
                  <SiteGlyph icon={SlidersHorizontal} size={18} class={ink(site().muted)} />
                </View>
              </Face>
            )}
          </Ring>
          <TileName on={isCustom()}>{isCustom() ? "Custom" : "Customize"}</TileName>
        </View>
      </If>
    </View>
  );
}

/** The chosen preset's name, or that the look is one of the visitor's own. */
export const presetLabel = () => (isCustom() ? "Custom" : (colorPresets.find((p) => p.id === colorPreset())?.label ?? ""));

/** The chosen density's name. */
export const densityLabel = () => densityPresets.find((p) => p.id === densityPreset())?.label ?? "";

/** The densities, one beside the other. */
export function DensitySwitch() {
  return (
    <Segmented
      accessibilityLabel="Density"
      segments={densityPresets.map((p) => ({ value: p.id, label: p.label }))}
      value={densityPreset()}
      onChange={(id) => turn(() => densityPreset.set(id))}
      size={24}
    />
  );
}
