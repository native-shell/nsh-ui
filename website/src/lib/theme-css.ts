// The page's colors as CSS, written at build time from the same sources the
// gallery draws with, so the HTML around the demos and the posters under
// them match what the demos draw:
//
// - the site's own colors (`gallery/ui/site-colors.ts`) as `--s-*`, per
//   appearance (`html.dark`);
// - the library's tokens the posters use (`themes/default.json`, then each
//   preset's file in `registry/`) as `--ui-*`, per appearance and preset
//   (`html[data-preset="…"]`).
// - the hero's, per preset: its light (`backdrop.ts`, `nebula-colors.ts`) as
//   `--nebula-0` to `--nebula-4`, and its button and command as `--hero-*`.
//   The hero is dark in both appearances, so they are too: the theme's dark
//   values.
//
// A theme made in Theme Studio is no preset: the page writes the same
// variables for it in the browser (`lookVars`, `client.ts`).

import defaults from '../../../themes/default.json';
import { type Choices, compose, densities, looks, merge, type ThemeFile, type Vars } from '../../../gallery/create';
import { chartColors } from './chart-colors';
import { parseColor } from '../../../gallery/ui/color';
import { sites } from '../../../gallery/ui/site-colors';
import { evaluate } from '../../../gallery/morph';
import { SPACING, spacingHeight } from '../../../gallery/ui/hero-data';
import { nebulaColors } from './nebula-colors';

/** The presets, in the order the pickers show them (`gallery/create.ts`). */
export const presets: { id: string; label: string; file: ThemeFile | null }[] = looks.map((l) => ({
  id: l.id,
  label: l.label,
  file: { cssVars: compose(l.choices) },
}));

export { densities };

/** The library's colors the posters draw with (`libraryVars` adds the charts' light, and what words take of it). */
const COLORS = [
  'background', 'foreground', 'card', 'card-foreground', 'popover', 'popover-foreground', 'primary',
  'primary-foreground', 'secondary', 'secondary-foreground', 'muted', 'muted-foreground', 'accent',
  'accent-foreground', 'border', 'input', 'ring', 'destructive', 'success', 'card-border', 'input-background', 'input-border',
];
/** The corners the drawings of the components have (`drawings.ts`), each a preset's own. */
const CORNERS = [
  'card-radius', 'button-radius', 'input-radius', 'badge-radius', 'checkbox-radius', 'switch-radius', 'kbd-radius', 'toggle-radius',
  'filter-chip-radius', 'file-upload-radius', 'tree-item-radius',
];
/** The components' own colors in those drawings, where a preset may give one that is not the seed's. */
const PART_COLORS = [
  'kbd', 'kbd-foreground', 'toggle-pressed', 'toggle-pressed-foreground', 'filter-chip-applied', 'filter-chip-applied-border',
  'filter-chip-foreground', 'filter-chip-value-foreground', 'filter-chip-icon-foreground', 'radio-group-item', 'radio-group-item-border',
  'radio-group-item-dot', 'stepper-indicator', 'stepper-indicator-border', 'stepper-indicator-foreground', 'stepper-current-indicator',
  'stepper-current-indicator-foreground', 'stepper-connector', 'tree-item-selected', 'tree-item-selected-foreground', 'tree-guide',
  'file-upload', 'file-upload-border', 'file-upload-icon-foreground', 'empty-media', 'empty-media-foreground', 'calendar-range',
  'calendar-range-foreground', 'resizable-handle-thumb', 'resizable-handle-thumb-foreground', 'input-group-addon-foreground', 'toast-timer',
];
/** What the deck's cards (`data-look`) draw besides, so that each is the live card's twin in its theme: the two change places. */
const LOOK_COLORS = [
  'tabs-list', 'tabs-list-border', 'tabs-trigger-foreground', 'tabs-trigger-selected', 'tabs-trigger-selected-foreground',
  'tabs-trigger-selected-border', 'badge-secondary', 'badge-secondary-foreground', 'button-outline', 'button-outline-border', 'switch-checked-thumb',
];
const LOOK_CORNERS = ['tabs-list-radius', 'tabs-trigger-radius'];
/** Its seeds (lengths), which the posters derive their sizes from as the library does. */
const SEEDS = ['radius', 'spacing', 'text-control', 'control-height'];

const base = defaults as ThemeFile;

const block = (selector: string, vars: Vars) =>
  `${selector}{${Object.entries(vars).map(([k, v]) => `${k}:${v}`).join(';')}}`;

/** `--s-*` for each of the site's colors (`code` as `--s-code-*`). */
function siteVars(s: (typeof sites)['light']): Vars {
  const out: Vars = {};
  for (const [k, v] of Object.entries(s)) {
    if (typeof v === 'string') out[`--s-${k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`] = v;
    else for (const [ck, cv] of Object.entries(v)) out[`--s-code-${ck}`] = cv;
  }
  return out;
}

function libraryVars(scheme: 'light' | 'dark', file: ThemeFile | null, names = COLORS): Vars {
  const out: Vars = {};
  for (const name of names) {
    const v = file?.cssVars[scheme]?.[name] ?? base.cssVars[scheme]?.[name];
    if (v) out[`--ui-${name}`] = v.replace(/var\(--/g, 'var(--ui-');
  }
  if (names === COLORS) {
    const light = resolve(file, scheme, 'chart-highlight');
    const { line, fills } = chartColors(light, resolve(file, scheme, 'background'), scheme);
    out['--ui-chart-highlight'] = light;
    out['--ui-chart-highlight-line'] = line;
    fills.forEach((fill, i) => (out[`--ui-chart-fill-${i + 1}`] = fill));
  }
  out['--ui-font'] = fontOf(file) ?? 'var(--sans)';
  return out;
}

type Scheme = 'light' | 'dark';

/** `file`'s font, by the name the page has it under when it ships it. */
const fontOf = (file: ThemeFile | null) => file?.cssVars.theme?.['font-sans']?.replace(/^(Figtree|Geist|Inter),/, '"$1 Variable",');

/** `file`'s value of token `name` (or the library's), the tokens it refers to written out. */
const resolve = (file: ThemeFile | null, scheme: Scheme, name: string): string =>
  (file?.cssVars[scheme]?.[name] ?? file?.cssVars.theme?.[name] ?? base.cssVars[scheme]?.[name] ?? base.cssVars.theme?.[name] ?? '0')
    .replace(/var\(--([a-z0-9-]+)\)/g, (_, ref: string) => resolve(file, scheme, ref));

/** The hero's light in `file`'s colors: a preset's own set while the primary is the preset's. */
export function heroLight(file: ThemeFile | null): string[] {
  const primary = resolve(file, 'light', 'primary');
  return nebulaColors(presets.find((p) => resolve(p.file, 'light', 'primary') === primary)?.id, parseColor(primary));
}

function heroVars(file: ThemeFile | null): Vars {
  return {
    ...Object.fromEntries(heroLight(file).map((c, i) => [`--nebula-${i}`, c])),
    '--hero-primary': resolve(file, 'dark', 'primary'),
    '--hero-primary-foreground': resolve(file, 'dark', 'primary-foreground'),
    '--hero-button-radius': resolve(file, 'dark', 'button-radius'),
    '--hero-field-radius': resolve(file, 'dark', 'input-radius'),
  };
}

/** The spacing of the hero's sheet in `file`'s look, and half of what it is lower by than in the roomiest preset (`spare` in `hero-demo.tsx`). */
function sheetVars(file: ThemeFile | null, among: (ThemeFile | null)[] = presets.map((p) => p.file)): Vars {
  const lengthOf = (f: ThemeFile | null) => (name: string) => evaluate(resolve(f, 'light', name));
  const height = (f: ThemeFile | null) => spacingHeight(lengthOf(f));
  return {
    ...Object.fromEntries(SPACING.map((name) => [`--sheet-${name}`, `${lengthOf(file)(name)}px`])),
    '--sheet-spare': `${Math.max(0, Math.max(...among.map(height)) - height(file)) / 2}px`,
  };
}

/**
 * What the hero's poster draws of a look beside its spacing: the tokens the live components read, so that the demo takes
 * its place in the same corners, weights and colors. The sizes stay the library's own, as in the demo (`evenMeasures`).
 */
const POSTER_SHAPES = [
  'card-radius', 'input-radius', 'button-radius', 'switch-radius', 'avatar-radius', 'progress-radius', 'slider-histogram-radius',
  'slider-bubble-radius', 'font-weight-semibold', 'button-font-weight', 'label-font-weight',
];
const POSTER_COLORS = [
  'card-border', 'input-background', 'input-border', 'button-default', 'button-default-foreground', 'button-outline',
  'button-outline-border', 'button-outline-foreground', 'switch-checked', 'switch-checked-thumb', 'slider-track', 'slider-range',
  'slider-thumb', 'slider-thumb-border', 'slider-histogram-bar', 'slider-histogram-bar-active', 'progress',
  'progress-indicator',
];
/** The shadows it draws, by the page's own of that level; a look at level 0 has none. */
const POSTER_SHADOWS = {
  'input-shadow': 'var(--shadow-ui-control)',
  'button-outline-shadow': 'var(--shadow-ui-control)',
  'slider-thumb-shadow': '0 1px 3px var(--black-10), 0 1px 2px -1px var(--black-10)',
};

function posterVars(look: ThemeFile | null, scheme: Scheme): Vars {
  // The bar is as high as in every preset, and its corners follow that height.
  const { 'progress-height': _, ...theme } = look?.cssVars.theme ?? {};
  const file: ThemeFile = { cssVars: { ...look?.cssVars, theme } };
  return {
    ...Object.fromEntries([...POSTER_SHAPES, ...POSTER_COLORS].map((name) => [`--sheet-${name}`, resolve(file, scheme, name)])),
    ...Object.fromEntries(
      Object.entries(POSTER_SHADOWS).map(([name, shadow]) => [`--sheet-${name}`, evaluate(resolve(file, scheme, name)) > 0 ? shadow : 'none']),
    ),
  };
}

const partVars = (file: ThemeFile | null, scheme: Scheme): Vars =>
  Object.fromEntries(PART_COLORS.map((name) => [`--ui-${name}`, resolve(file, scheme, name)]));

/** The look's corners. Its other seeds are left out: the demos wear every preset at one size (`evenMeasures`) but for the hero's spacing (`sheetVars`), and so do their posters. */
function cornerVars(file: ThemeFile | null, names = CORNERS): Vars {
  const radius = file?.cssVars.theme?.radius;
  const corner = (name: string): string =>
    (file?.cssVars.theme?.[name] ?? base.cssVars.theme?.[name] ?? '0px').replace(/var\(--([a-z0-9-]+)\)/g, (_, ref: string) =>
      ref === 'radius' ? 'var(--ui-radius)' : corner(ref),
    );
  return { ...(radius ? { '--ui-radius': radius } : {}), ...Object.fromEntries(names.map((name) => [`--ui-${name}`, corner(name)])) };
}

/** What the visitor's theme is made of (`gallery/sync.ts`). */
export interface Made {
  preset: string;
  density: string;
  choices: Partial<Choices>;
  edits: ThemeFile['cssVars'];
}

/** `made` as one file, as the gallery puts it together (`currentTheme`). */
export function madeFile({ preset, density, choices, edits }: Made): ThemeFile {
  const look = looks.find((l) => l.id === preset) ?? looks[0];
  return { cssVars: merge([compose({ ...look.choices, ...choices }), densities.find((d) => d.id === density)?.file?.cssVars, edits]) };
}

/** The variables of a theme that is no preset, over the stylesheet's, and those of its tile in the menu. */
export function lookVars(made: Made, scheme: Scheme): { page: Vars; tile: Vars } {
  const file = madeFile(made);
  return {
    page: {
      ...libraryVars(scheme, file),
      ...cornerVars(file),
      ...heroVars(file),
      ...posterVars(file, scheme),
      ...partVars(file, scheme),
      // The presets with the visitor's edits, as the demo goes through them.
      ...sheetVars(file, looks.map((l) => madeFile({ ...made, preset: l.id, choices: {} }))),
    },
    tile: tileVars(file),
  };
}

/** The stylesheet: the site's colors, then each preset's in each appearance. */
export function themeCss(): string {
  const rules: string[] = [];
  const seeds: Vars = {};
  for (const name of SEEDS) seeds[`--ui-${name}`] = base.cssVars.theme?.[name] ?? '';
  rules.push(block(':root', { ...siteVars(sites.light), ...seeds }));
  rules.push(block('html.dark', siteVars(sites.dark)));
  // The hero is dark in both appearances (its light, `light.ts`), and so is the header over it.
  rules.push(block('.on-dark', siteVars(sites.dark)));
  // Its menus lie over the page, in the page's appearance: a light theme's tiles would glare in a dark one.
  rules.push(block('.on-dark .menu', siteVars(sites.light)));
  rules.push(block('html.dark .on-dark .menu', siteVars(sites.dark)));
  for (const p of presets) {
    const sel = p.id === 'neutral' ? ':root' : `html[data-preset="${p.id}"]`;
    const darkSel = p.id === 'neutral' ? 'html.dark' : `html.dark[data-preset="${p.id}"]`;
    // `data-look`: a part of the page in this preset's colors, whatever the page's is (the deck of cards).
    rules.push(block(`${sel},[data-look="${p.id}"]`, libraryVars('light', p.file)));
    rules.push(block(sel, { ...cornerVars(p.file), ...heroVars(p.file), ...sheetVars(p.file), ...posterVars(p.file, 'light'), ...partVars(p.file, 'light') }));
    rules.push(block(darkSel, { ...posterVars(p.file, 'dark'), ...partVars(p.file, 'dark') }));
    // Its corners from the radius around it, the page's slider's, as the live card takes them.
    const { '--ui-radius': _, ...corners } = cornerVars(p.file, [...CORNERS, ...LOOK_CORNERS]);
    rules.push(block(`[data-look="${p.id}"]`, { ...corners, ...libraryVars('light', p.file, LOOK_COLORS) }));
    rules.push(block(`${darkSel},html.dark [data-look="${p.id}"]`, libraryVars('dark', p.file)));
    rules.push(block(`html.dark [data-look="${p.id}"]`, libraryVars('dark', p.file, LOOK_COLORS)));
  }
  for (const d of densities) {
    if (!d.file) continue;
    const vars: Vars = {};
    for (const [k, v] of Object.entries(d.file.cssVars.theme ?? {})) vars[`--ui-${k}`] = v;
    rules.push(block(`html[data-density="${d.id}"]`, vars));
  }
  return rules.join('\n');
}

/** Each preset's primary in each appearance, for the swatches (as hex, which every browser reads). */
export function swatches(): { id: string; label: string; light: string; dark: string }[] {
  const hex = (v: string | undefined) => v ?? '';
  return presets.map((p) => ({
    id: p.id,
    label: p.label,
    light: hex(p.file?.cssVars.light?.primary ?? base.cssVars.light?.primary),
    dark: hex(p.file?.cssVars.dark?.primary ?? base.cssVars.dark?.primary),
  }));
}

/** What a preset's tile draws (`gallery/ui/theme-picker.tsx`'s `PresetTile`), as CSS variables for both appearances. */
function tileVars(file: ThemeFile | null): Vars {
  const colors = { page: 'background', ink: 'card-foreground', card: 'card', edge: 'card-border', fill: 'primary' };
  const vars: Vars = {
    '--t-card-r': resolve(file, 'light', 'card-radius'),
    '--t-button-r': resolve(file, 'light', 'button-radius'),
    '--t-shadow': resolve(file, 'light', 'card-shadow') === '0' ? '0' : '1',
  };
  for (const [k, name] of Object.entries(colors)) {
    vars[`--t-${k}`] = resolve(file, 'light', name);
    vars[`--t-${k}-dark`] = resolve(file, 'dark', name);
  }
  const font = fontOf(file);
  if (font) vars['--t-font'] = font;
  return vars;
}

export const tiles = (): { id: string; label: string; style: string }[] =>
  presets.map((p) => ({
    id: p.id,
    label: p.label,
    style: Object.entries(tileVars(p.file)).map(([k, v]) => `${k}:${v}`).join(';'),
  }));
