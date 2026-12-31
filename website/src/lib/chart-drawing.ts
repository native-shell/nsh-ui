// The drawing at the head of the Charts page: a year of visitors as the parts of a chart, a layer each. No DOM: the
// page is built with it, so the whole chart shows without JavaScript, and the browser draws it again at its own size
// (`chart-hero.ts`).

export type Kind = 'area' | 'line' | 'bar';
export type PartId = 'grid' | 'axis' | 'mark' | 'tip' | 'legend';

export const KINDS: Kind[] = ['area', 'line', 'bar'];
export const MARKS: Record<Kind, string> = { area: 'ChartArea', line: 'ChartLine', bar: 'ChartBar' };

/** The chart's parts, from the back layer to the front one, in the order of its code. */
export const PARTS: { id: PartId; name: (kind: Kind) => string; props?: string }[] = [
  { id: 'grid', name: () => 'ChartGrid' },
  { id: 'axis', name: () => 'ChartAxis', props: '{...months}' },
  { id: 'mark', name: (kind) => MARKS[kind] },
  { id: 'tip', name: () => 'ChartTooltip' },
  { id: 'legend', name: () => 'ChartLegend' },
];

/** The chart's opening lines, before its parts. */
export const HEAD = ['<Chart', '    data={visitors}', '    x="week"', '    series={series}', '>'];

/** The chart's code with the parts that are `on`, as the page shows it. */
export const chartCode = (kind: Kind, on: (id: PartId) => boolean) =>
  [...HEAD, ...PARTS.filter((p) => on(p.id)).map((p) => `    <${p.name(kind)}${p.props ? ` ${p.props}` : ''} />`), '</Chart>'].join('\n');

// ---------------------------------------------------------------- the rows

export const WEEKS = 52;
/** The week the tooltip rests on. */
export const REST = 40;

const bump = (x: number, middle: number, width: number) => Math.exp(-((x - middle) ** 2) / (2 * width * width));
/** Evenly spread numbers from 0 to 1, the same in every build. */
const even = (i: number) => ((i * 16807 + 97) % 101) / 101;

const row = (i: number) => {
  const u = i / (WEEKS - 1);
  return {
    thisYear: 2100 + 3300 * u + 1900 * bump(u, 0.34, 0.07) + 2500 * bump(u, 0.78, 0.08) + 520 * Math.sin(i * 1.1) * (0.4 + u * 0.6) + 300 * (even(i) - 0.5),
    lastYear: 1700 + 1900 * u + 900 * bump(u, 0.45, 0.12) + 260 * Math.sin(i * 0.9) + 200 * (even(i + 60) - 0.5),
  };
};
const rows = Array.from({ length: WEEKS }, (_, i) => row(i));
export const SERIES = [
  { label: 'This year', values: rows.map((r) => Math.round(r.thisYear)), color: 'var(--first)', fill: 'var(--first-fill)' },
  { label: 'Last year', values: rows.map((r) => Math.round(r.lastYear)), color: 'var(--second)', fill: 'var(--second-fill)' },
];
export const TOTAL = SERIES[0].values.reduce((a, b) => a + b, 0);

export const weekName = (i: number) =>
  new Date(Date.UTC(2026, 0, 1 + i * 7)).toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric' });
/** The week in the middle of each month. */
const MONTHS = Array.from({ length: 12 }, (_, m) => Math.round((Date.UTC(2026, m, 15) - Date.UTC(2026, 0, 1)) / 864e5 / 7));
export const count = (v: number) => Math.round(v).toLocaleString('en-US');

/** The shown chart as a file that runs: its imports and its data around the code on the page, under what the code cannot say itself, where its colors come from. */
export function chartFile(kind: Kind, on: (id: PartId) => boolean): string {
  const names = ['Chart', ...PARTS.filter((p) => on(p.id)).map((p) => p.name(kind))].sort();
  const numbers = (values: number[]) => `[\n  ${values.join(', ').replace(/((?:\d+, ){13})/g, '$1\n  ').replace(/ \n/g, '\n')},\n]`;
  const chart = chartCode(kind, on)
    .replace('\n>', '\n    class="h-96"\n>')
    .split('\n')
    .map((line) => line.replace(/^ {4}/, '  '))
    .map((line) => `    ${line}`)
    .join('\n');
  const axis = on('axis')
    ? `// A label in the middle of each month.\nconst months = {\n  tickValues: [${MONTHS.join(', ')}],\n  format: (row: number) => visitors[row].week.slice(0, 3),\n};\n`
    : '';
  return `// The colors are your theme's chart-1 and chart-2. The site opens in this one: https://ui.nsh.dev/r/nsh.json
import { ${names.join(', ')} } from "nsh-ui";

const thisYear = ${numbers(SERIES[0].values)};
const lastYear = ${numbers(SERIES[1].values)};
const week = (i: number) =>
  new Date(Date.UTC(2026, 0, 1 + i * 7)).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const visitors = thisYear.map((count, i) => ({ week: week(i), thisYear: count, lastYear: lastYear[i] }));
const series = [
  { key: "thisYear", label: "This year" },
  { key: "lastYear", label: "Last year" },
];
${axis}
export function Visitors() {
  return (
${chart}
  );
}
`;
}

// ---------------------------------------------------------------- the drawing

const TOP = 10;
const BOTTOM = 26;
const SIDE = 2;
const STEP = 2000;
const MAX = 8000;

export interface Scale {
  width: number;
  height: number;
  band: boolean;
  x(i: number): number;
  y(value: number): number;
}

export function scaleOf(kind: Kind, width: number, height: number): Scale {
  const w = width - 2 * SIDE;
  const h = height - TOP - BOTTOM;
  const band = kind === 'bar';
  return {
    width,
    height,
    band,
    x: (i) => SIDE + (band ? ((i + 0.5) * w) / WEEKS : (i * w) / (WEEKS - 1)),
    y: (value) => TOP + h * (1 - value / MAX),
  };
}

/** The week under `x`, a place across the plot. */
export function weekAt(scale: Scale, x: number): number {
  const u = (x - SIDE) / (scale.width - 2 * SIDE);
  const i = scale.band ? Math.floor(u * WEEKS) : Math.round(u * (WEEKS - 1));
  return Math.min(WEEKS - 1, Math.max(0, i));
}

const n = (v: number) => +v.toFixed(2);

/** The slopes at `points` of a curve through them that never overshoots them. */
function tangentsOf(points: [number, number][]): number[] {
  const slopes = points.slice(1).map(([x, y], i) => (y - points[i][1]) / (x - points[i][0]));
  return points.map((_, i) => {
    if (i === 0) return slopes[0];
    if (i === points.length - 1) return slopes[i - 1];
    const [a, b] = [slopes[i - 1], slopes[i]];
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
}

function curve(points: [number, number][]): string {
  const tangents = tangentsOf(points);
  return points
    .map(([x, y], i) => {
      if (!i) return `M${n(x)},${n(y)}`;
      const [px, py] = points[i - 1];
      const third = (x - px) / 3;
      return `C${n(px + third)},${n(py + tangents[i - 1] * third)} ${n(x - third)},${n(y - tangents[i] * third)} ${n(x)},${n(y)}`;
    })
    .join('');
}

const gradient = (id: string, color: string, from: number, to: number) =>
  `<linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop stop-color="${color}" stop-opacity="${from}"/><stop offset="1" stop-color="${color}" stop-opacity="${to}"/></linearGradient>`;

/** The first area's texture: hairlines that fade toward the bottom. */
const texture = (fill: string, { width, height }: Scale) =>
  `<defs><pattern id="hero-lines" width="5" height="10" patternUnits="userSpaceOnUse"><rect width="1" height="10" fill="#fff"/></pattern>
  <linearGradient id="hero-down" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity=".12"/></linearGradient>
  <mask id="hero-texture"><rect width="${width}" height="${height}" fill="url(#hero-lines)"/></mask>
  <mask id="hero-fade"><rect width="${width}" height="${height}" fill="url(#hero-down)"/></mask></defs>
  <g mask="url(#hero-fade)"><path d="${fill}" fill="var(--first-fill)" opacity=".6" mask="url(#hero-texture)"/></g>`;

function marks(kind: Kind, scale: Scale): string {
  const floor = scale.y(0);
  if (kind === 'bar') {
    const slot = (scale.width - 2 * SIDE) / WEEKS;
    const width = Math.max(1, slot * 0.34);
    const bars = SERIES.map(({ values }, s) =>
      values
        .map((v, i) => {
          const left = scale.x(i) + (s ? 0.5 : -0.5 - width);
          const r = Math.min(3, width / 2.6);
          return `<path class="hero-bar" data-week="${i}" style="--w:${i}" d="M${n(left)},${n(floor)}V${n(scale.y(v) + r)}q0,${-r} ${r},${-r}h${n(width - 2 * r)}q${r},0 ${r},${r}V${n(floor)}Z" fill="url(#hero-bar-${s})"/>`;
        })
        .join(''),
    ).join('');
    return `<defs>${SERIES.map((s, i) => gradient(`hero-bar-${i}`, s.fill, 1, 0.35)).join('')}</defs>${bars}`;
  }
  const drawn = SERIES.map(({ values, color }, s) => {
    const line = curve(values.map((v, i) => [scale.x(i), scale.y(v)]));
    const fill = `${line}V${n(floor)}H${n(scale.x(0))}Z`;
    const area = kind === 'area' ? `<path d="${fill}" fill="url(#hero-area-${s})"/>${s ? '' : texture(fill, scale)}` : '';
    const glow = s ? '' : `<path class="hero-line hero-line--glow" d="${line}" stroke="${color}"/>`;
    return `${area}${glow}<path class="hero-line" d="${line}" stroke="${color}"/>`;
  });
  return `<defs>${gradient('hero-area-0', SERIES[0].fill, 0.42, 0)}${gradient('hero-area-1', SERIES[1].fill, 0.32, 0)}</defs><g class="hero-wipe">${drawn.reverse().join('')}</g>`;
}

/** Each layer's drawing (the legend's is text). */
export function layers(kind: Kind, scale: Scale): { grid: string; axis: string; mark: string } {
  let grid = '';
  for (let v = 0; v <= MAX; v += STEP) grid += `<line x1="${SIDE}" x2="${scale.width - SIDE}" y1="${n(scale.y(v))}" y2="${n(scale.y(v))}" stroke="var(--grid)"/>`;
  let axis = '';
  for (const i of MONTHS) {
    axis += `<text x="${n(scale.x(i))}" y="${scale.height - 4}" text-anchor="middle">${weekName(i).slice(0, 3)}</text>`;
  }
  return { grid, axis, mark: marks(kind, scale) };
}

/** Each series' slope at each week, in its values. */
const SLOPES = SERIES.map(({ values }) => tangentsOf(values.map((v, i) => [i, v])));

/** Where the line and each series' dot are at `at`, a place among the weeks, also between two of them: on the curve. */
export function weekPlaces(scale: Scale, at: number) {
  const i = Math.min(Math.floor(at), WEEKS - 2);
  const t = at - i;
  const u = 1 - t;
  const dots = SERIES.map(({ values }, s) => {
    const [from, to] = [values[i], values[i + 1]];
    const [a, b] = [from + SLOPES[s][i] / 3, to - SLOPES[s][i + 1] / 3];
    return n(scale.y(u * u * u * from + 3 * u * u * t * a + 3 * u * t * t * b + t * t * t * to));
  });
  return { line: n(scale.x(at)), dots };
}

/** The week's place on a layer: the line, and the dots. */
function weekOn(scale: Scale, i: number, draw: (dots: string) => string): string {
  if (scale.band) return '';
  const { line, dots } = weekPlaces(scale, i);
  const circles = SERIES.map((s, k) => `<circle cy="${dots[k]}" r="4.5" fill="${s.color}" stroke="var(--surface)" stroke-width="2"/>`);
  return `<g class="hero-week" transform="translate(${line})">${draw(circles.join(''))}</g>`;
}

/** The dots at week `i`: the mark's own, on its layer, so that they are on its curves also while the layers stand apart. */
export const weekDots = (scale: Scale, i: number) => weekOn(scale, i, (dots) => `<g class="hero-dots">${dots}</g>`);

/** The tooltip's line at week `i`. Put together it is over the marks, and must not cross their dots: it has them again, which show only then. */
export const weekLine = (scale: Scale, i: number) =>
  weekOn(
    scale,
    i,
    (dots) => `<line y1="${TOP}" y2="${n(scale.y(0))}" stroke="var(--rule)" stroke-dasharray="3 3"/><g class="hero-dots-over">${dots}</g>`,
  );

export const swatch = (color: string) => `<i class="hero-swatch" style="background:${color}"></i>`;

/** The tooltip's words at week `i`. */
export const tooltip = (i: number) =>
  `<em>${weekName(i)}</em>${SERIES.map((s) => `<div>${swatch(s.color)}${s.label}<b>${count(s.values[i])}</b></div>`).join('')}`;

/** Where a tooltip of `width` by `height` goes for week `i`: beside its point, in the plot. */
export function tooltipAt(scale: Scale, i: number, width: number, height: number): [number, number] {
  const x = scale.x(i);
  const left = x + 14 + width > scale.width ? x - width - 14 : x + 14;
  const top = scale.y(SERIES[0].values[i]) - height - 12;
  return [n(Math.max(0, Math.min(left, scale.width - width))), n(Math.max(0, Math.min(top, scale.height - height)))];
}
