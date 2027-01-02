//! `ChartHighlight`: the marks in pale shades of one color, and its full light on
//! the row that answers the question or the one the user asks about. Here is
//! which row and which series that is, and what stands there: the line, the dot
//! and the tag. What the light falls on is [`morph::glow`]'s.

use super::{morph::Of, *};
use crate::{foundation::motion, theme::semantic::FONT_WEIGHT_SEMIBOLD};

/// How much of the light's color what it is not on has, in light and in dark,
/// where a color is duller beside black.
type Shade = [f32; 2];
/// What is filled, by the series' place: a bar, an area in a stack. And lines.
const FILLS: [Shade; 5] = [
    [0.50, 0.60],
    [0.30, 0.40],
    [0.19, 0.27],
    [0.13, 0.19],
    [0.09, 0.14],
];
const LINES: [Shade; 5] = [
    [0.72, 0.85],
    [0.46, 0.58],
    [0.34, 0.43],
    [0.26, 0.33],
    [0.20, 0.26],
];
/// The only series that is filled.
const LONE: Shade = [0.28, 0.38];
/// The line on top of an area in a stack.
const TOP: Shade = [0.55, 0.75];
/// Under a line, from the line down.
const UNDER: [Shade; 2] = [[0.16, 0.20], [0.0, 0.0]];
/// The least contrast of the light's color where it is a line, or a dot on one.
const LINE_CONTRAST: f32 = 3.0;
/// How much more of a color as pale as the page a shade has.
const PALE: f32 = 0.3;

/// How much of the light's color the lit parts of a stack have.
pub(super) const PARTS: [f32; 5] = [1.0, 0.70, 0.46, 0.34, 0.26];
/// The fill of a lit area: in a stack, and from its line down.
pub(super) const PILED: f32 = 0.92;
pub(super) const AREA: [f32; 2] = [0.4, 0.05];

/// Between a bar and its tag, and between a point and its tag.
pub(super) const ABOVE_BAR: f32 = 7.0;
pub(super) const ABOVE_POINT: f32 = 20.0;
/// The room of the tag's words at its sides, above and below them.
const TAG_SIDES: f32 = 9.0;
/// What a bar that lies across has past its end, besides the words.
pub(super) const BESIDE_BAR: f32 = ABOVE_BAR + 2.0 * TAG_SIDES;
const TAG_ENDS: f32 = 4.0;
/// The halo around the dot, how much of the color it has, and the dot's ring.
const HALO: f32 = 20.0;
const HALO_ALPHA: f32 = 0.22;
const RING: f32 = 1.5;
/// How much of the line at the point shows at its upper end.
const LINE: f32 = 0.8;

/// What the light of a [`ChartHighlight`] is on.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, PropEnum)]
pub enum ChartHighlightScope {
    /// One row.
    #[default]
    Row,
    /// One series, all along it.
    Series,
}

/// The props of [`ChartHighlight`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct ChartHighlightProps {
    /// The key of the row that is lit while the user is on none: what `rowKey`
    /// says, or its text by `x`. Without it, or with a key that no row shown
    /// has, the row with the highest value; the newest where a
    /// [`ChartEndLabel`] says it, or while `live`.
    pub row: Prop<Option<SharedString>>,
    /// `row` (default): the light is on one row. `series`: it is on one series.
    #[prop(default)]
    pub scope: Prop<ChartHighlightScope>,
    /// The series the light falls on (default: every one; with the scope
    /// `series` the first, and the one under the pointer before it).
    pub series_key: Prop<Option<SharedString>>,
    /// Tailwind classes of the line from a point down to the plot's end
    /// (`bg-*`).
    pub line_class: Prop<Option<SharedString>>,
    /// The style of that line, merged last.
    #[prop(default)]
    pub line_style: Prop<Style>,
    /// Tailwind classes of the dot on the point.
    pub dot_class: Prop<Option<SharedString>>,
    /// The style of that dot, merged last.
    #[prop(default)]
    pub dot_style: Prop<Style>,
    /// Tailwind classes of the tag at the lit mark.
    pub tag_class: Prop<Option<SharedString>>,
    /// The style of the tag, merged last.
    #[prop(default)]
    pub tag_style: Prop<Style>,
    /// Tailwind classes of the row's name in the tag.
    pub name_class: Prop<Option<SharedString>>,
    /// The style of the row's name, merged last.
    #[prop(default)]
    pub name_style: Prop<TextPartStyle>,
    /// Tailwind classes of the value in the tag.
    pub value_class: Prop<Option<SharedString>>,
    /// The style of the value, merged last.
    #[prop(default)]
    pub value_style: Prop<TextPartStyle>,
}

/// A chart's highlight: what it is told to light.
#[derive(Clone, Copy)]
pub(super) struct HighlightEntry {
    id: u64,
    row: Prop<Option<SharedString>>,
    scope: Prop<ChartHighlightScope>,
    series_key: Prop<Option<SharedString>>,
}

impl PartialEq for HighlightEntry {
    fn eq(&self, other: &Self) -> bool {
        self.id == other.id
    }
}

impl HighlightEntry {
    /// The light of a chart without a [`ChartHighlight`]: what one that is told
    /// nothing has.
    pub(super) fn plain() -> Self {
        let ChartHighlightProps {
            row,
            scope,
            series_key,
            ..
        } = ChartHighlightProps::default();
        Self {
            id: 0,
            row,
            scope,
            series_key,
        }
    }
}

/// The row the light is on, and the mark there that the tag is about.
#[derive(Debug, Clone, PartialEq)]
pub(super) struct Lit {
    pub(super) row: usize,
    pub(super) id: u64,
    /// The mark the tag stands at: of a stack, the one at its end.
    pub(super) end: Of,
    /// The series whose value it says.
    of: Of,
    name: SharedString,
    value: f64,
    /// It is a point of a line.
    pub(super) curve: bool,
}

/// What the light is to be on.
#[derive(Debug, Default, PartialEq)]
pub(super) struct Aim {
    pub(super) on: Option<Lit>,
    /// The series it falls on.
    pub(super) lit: Vec<Of>,
}

/// A mark's series as the light finds its rows.
struct Reach {
    of: Of,
    curve: bool,
    dashed: bool,
    /// What the tag says at each row; NaN where there is nothing to light.
    values: Rc<[f64]>,
}

/// The marks' series the light may fall on: those of `key`, or all. Without a
/// `key` a stack counts as a whole, at its last part.
fn reaches(chart: ChartContext, key: Option<&SharedString>) -> Vec<Reach> {
    let is = |k: &SharedString| key.is_none_or(|key| key == k);
    let own = |k: &str| chart.data.values(k, |v| Rc::<[f64]>::from(v));
    let mut all = Vec::new();
    chart.bars.with(|bars| {
        for bar in bars.iter().filter(|b| is(&b.item.key)) {
            let own = own(&bar.item.key);
            let total = |b: &BarRows, row: usize| b.totals.get(row).copied().unwrap_or(f64::NAN);
            // A row whose bars are all 0 has none to light, and still says 0.
            let bare = |row: usize| {
                let mut stack = bars.iter().filter(|b| b.item.slot == bar.item.slot);
                !stack.any(|b| total(b, row).is_finite())
            };
            let values = match key {
                Some(_) => own,
                None => own
                    .iter()
                    .enumerate()
                    .map(|(row, own)| match *own == 0.0 && bare(row) {
                        true => 0.0,
                        false => total(bar, row),
                    })
                    .collect(),
            };
            all.push(Reach {
                of: (bar.item.mark.id, bar.item.key.clone()),
                curve: false,
                dashed: false,
                values,
            });
        }
    });
    if chart.vertical.get() {
        return all;
    }
    for mark in chart.data.marks.get() {
        if mark.kind == MarkKind::Bar {
            continue;
        }
        for (k, _) in chart.keys(mark.key).into_iter().filter(|(k, _)| is(k)) {
            let mut values = own(&k);
            if let (Some(stack), None) = (mark.stack(), key) {
                chart.areas.with(|areas| {
                    let mut later = areas.iter().filter(|a| a.stack == stack);
                    let Some(area) = later.find(|a| a.key == k) else {
                        return;
                    };
                    let later: Vec<_> = later.map(|a| own(&a.key)).collect();
                    let over = |row: usize| {
                        later
                            .iter()
                            .any(|v| v.get(row).is_some_and(|v| v.is_finite()))
                    };
                    values = values
                        .iter()
                        .zip(area.top.iter())
                        .enumerate()
                        .map(|(row, (own, top))| match own.is_nan() || over(row) {
                            true => f64::NAN,
                            false => *top,
                        })
                        .collect();
                });
            }
            all.push(Reach {
                of: (mark.id, k),
                curve: true,
                dashed: mark.dashed(),
                values,
            });
        }
    }
    all
}

/// What the light finds in row `row`: the highest of the values there, those of a
/// dashed line only where nothing else has one. A forecast is not the answer, but
/// where there is no more than it, it is. `up`: 1, or -1 where less is higher.
fn pick(all: &[Reach], row: usize, up: f64) -> Option<&Reach> {
    let value = |r: &Reach| r.values.get(row).copied().unwrap_or(f64::NAN);
    let best = |dashed: bool| {
        let there = all.iter().filter(|r| r.dashed == dashed);
        // The first of equal ones.
        let there = there.filter(|r| value(r).is_finite()).rev();
        there.max_by(|a, b| (up * value(a)).total_cmp(&(up * value(b))))
    };
    best(false).or_else(|| best(true))
}

/// The row the first of `highlights` names, if it is one of those shown.
pub(super) fn named_row(highlights: Signal<Vec<HighlightEntry>>, names: Names) -> Option<usize> {
    let row = highlights.with(|all| all.first().copied())?.row.get()?;
    names.keys(|keys, len| (0..len).find(|i| keys.text(*i).as_ref() == Some(&row)))
}

/// The row that is lit while the user is on none.
fn rest(chart: ChartContext, all: &[Reach], up: f64) -> Option<usize> {
    let has = |row: &usize| pick(all, *row, up).is_some();
    if let Some(own) = chart.named_row.get().filter(has) {
        return Some(own);
    }
    if chart.live.with(Option::is_some) {
        return (0..chart.rows.with(Rows::len)).rev().find(has);
    }
    let most = |dashed: bool| {
        let mut most = None::<(usize, f64)>;
        for reach in all.iter().filter(|r| r.dashed == dashed) {
            for (row, v) in reach.values.iter().map(|v| up * v).enumerate() {
                let more = |(at, most): (usize, f64)| v > most || v == most && row < at;
                if v.is_finite() && most.is_none_or(more) {
                    most = Some((row, v));
                }
            }
        }
        most.map(|(row, _)| row)
    };
    most(false).or_else(|| most(true))
}

/// What the light is to be on, `under` being the series under the pointer.
pub(super) fn aim(chart: ChartContext, under: Memo<Option<SharedString>>) -> Aim {
    let Some(entry) = chart.highlight().filter(|_| chart.made()) else {
        return Aim::default();
    };
    let own = entry.series_key.get();
    let whole = entry.scope.get() == ChartHighlightScope::Series;
    let key = match whole {
        true => {
            let first = || chart.all_keys().into_iter().next().map(|(key, _)| key);
            under.get().or(own).or_else(first)
        }
        false => own,
    };
    let all = reaches(chart, key.as_ref());
    let up = match chart.value_place.get().reverse {
        true => -1.0,
        false => 1.0,
    };
    let on = |row: usize| Some((row, pick(&all, row, up)?));
    let user = chart.hovered.get().and_then(on);
    let on = match chart.rests() {
        false => user,
        true => user.or_else(|| on(rest(chart, &all, up)?)),
    };
    let lit = all.iter().filter(|reach| {
        let dashed = on.is_some_and(|(row, on)| {
            on.dashed && reach.values.get(row).is_some_and(|v| v.is_finite())
        });
        key.is_some() || !reach.dashed || dashed
    });
    let lit = lit.map(|reach| reach.of.clone()).collect();
    let on = on.and_then(|(row, reach)| {
        Some(Lit {
            row,
            id: chart.ids.with(|ids| ids.get(row).copied())?,
            end: end_of(chart, reach, row),
            of: reach.of.clone(),
            name: match chart.numbered() {
                true => SharedString::default(),
                false => chart.names.get(row).unwrap_or_default(),
            },
            value: reach.values[row],
            curve: reach.curve,
        })
    });
    Aim { on, lit }
}

/// The bar at the end of the stack that `reach` is in at `row`: the tag is above
/// the stack, as over one of its parts it would hide another.
fn end_of(chart: ChartContext, reach: &Reach, row: usize) -> Of {
    if reach.curve {
        return reach.of.clone();
    }
    let falls = reach.values[row] < 0.0;
    chart.bars.with(|bars| {
        let own = |b: &&BarRows| (b.item.mark.id, &b.item.key) == (reach.of.0, &reach.of.1);
        let slot = bars.iter().find(own).map(|b| b.item.slot);
        let ends = |b: &&BarRows| {
            let total = b.totals.get(row).copied().unwrap_or(f64::NAN);
            Some(b.item.slot) == slot && total.is_finite() && (total < 0.0) == falls
        };
        let end = bars.iter().find(ends);
        end.map_or(reach.of.clone(), |b| (b.item.mark.id, b.item.key.clone()))
    })
}

impl ChartContext {
    /// What the chart lights: what the first [`ChartHighlight`] says, or what one
    /// that says nothing would. None where each series has its color.
    pub(super) fn highlight(&self) -> Option<HighlightEntry> {
        (self.variant.get() == ChartVariant::Default).then(|| {
            self.highlights
                .with(|all| *all.first().unwrap_or(&self.plain))
        })
    }

    /// The light is on a whole series.
    pub(super) fn lights_series(&self) -> bool {
        let scope = self.highlight().map(|entry| entry.scope.get());
        scope == Some(ChartHighlightScope::Series)
    }

    /// The plot has its size, which it gets once all the app's parts are there.
    /// What the light is on is not known before: they are made after the chart's
    /// own views, a `ChartHighlight` and a `ChartEndLabel` too.
    pub(super) fn made(&self) -> bool {
        self.plot.get().width.0 > 0.0
    }

    /// The light is on a row while the user is on none: unless something else is
    /// what is lit then, a series, the rows of a brush or the newest values.
    fn rests(&self) -> bool {
        let other = || self.brushed().is_some() || self.ends_said();
        !self.lights_series() && (self.named_row.get().is_some() || !other())
    }

    /// The newest values are what is lit, at least of the series that are.
    pub(super) fn lights_ends(&self) -> bool {
        self.highlight().is_some() && self.named_row.get().is_none() && self.brushed().is_none()
    }

    /// The ends of the first brush, along the plot.
    pub(super) fn brushed(&self) -> Option<[f64; 2]> {
        let brush = self.brushes.with(|all| all.first().copied());
        brush.and_then(|brush| brush.ends.get())
    }

    /// The rows are numbers on a scale of theirs, as a stream's seconds: no names
    /// to say beside a value.
    fn numbered(&self) -> bool {
        self.names.kind.get() == NameKind::Numbers && self.row_place.get().is_linear()
    }

    /// The light's tag is there while the user is on no row, and while they are on
    /// one: then not beside a tooltip, which says the same and more.
    fn tags_light(&self) -> [bool; 2] {
        let on_bars = self
            .data
            .marks
            .with(|all| all.iter().all(|m| m.kind == MarkKind::Bar));
        let says = !(on_bars && self.says());
        [
            says && self.rests(),
            says && self.interactive.get() && self.tooltips.get() == 0,
        ]
    }

    /// What is filled with a shade of the light's color: with more of a pale
    /// one, of which a quarter would not show on the page.
    fn tint(&self, [light, dark]: Shade) -> AdaptiveColor {
        let (page, color) = (self.t.color(BACKGROUND), self.t.color(CHART_HIGHLIGHT));
        let shade = |page: Hsla, color: Hsla, share: f32| {
            let missing = LINE_CONTRAST - page.contrast_ratio(color);
            let pale = (missing / (LINE_CONTRAST - 1.0)).clamp(0.0, 1.0);
            color.opacity(share + (1.0 - share) * PALE * pale)
        };
        AdaptiveColor {
            light: shade(page.light, color.light, light),
            dark: shade(page.dark, color.dark, dark),
        }
    }

    /// `color` on the page's, so that nothing behind it shows through.
    fn opaque(&self, color: AdaptiveColor) -> AdaptiveColor {
        let page = self.t.color(BACKGROUND);
        AdaptiveColor {
            light: page.light.blend(color.light),
            dark: page.dark.blend(color.dark),
        }
    }

    /// The place of series `index` among those that are `filled`, or among the
    /// lines, the dashed ones last; and how many those are.
    fn rank(&self, index: usize, filled: bool) -> (usize, usize) {
        let mut all: Vec<(bool, usize)> = Vec::new();
        for mark in self.data.marks.get() {
            if mark.filled() == filled {
                let dashed = mark.dashed();
                all.extend(self.keys(mark.key).into_iter().map(|(_, i)| (dashed, i)));
            }
        }
        all.sort_unstable();
        let mut order: Vec<usize> = Vec::new();
        for (_, i) in all {
            if !order.contains(&i) {
                order.push(i);
            }
        }
        let at = order.iter().position(|i| *i == index);
        (at.unwrap_or(index), order.len())
    }

    /// What the bars of series `index` are filled with, and an area in a stack.
    pub(super) fn fill(&self, index: usize) -> AdaptiveColor {
        if self.highlight().is_none() {
            return self.color(index);
        }
        // The grid's lines stay behind it.
        self.opaque(match self.rank(index, true) {
            (_, ..=1) => self.tint(LONE),
            (at, _) => self.tint(FILLS[at % FILLS.len()]),
        })
    }

    /// The line of series `index`; `piled`: on an area in a stack.
    pub(super) fn stroke(&self, index: usize, piled: bool) -> AdaptiveColor {
        match self.highlight() {
            None => self.color(index),
            Some(_) => {
                let [light, dark] = match piled {
                    true => TOP,
                    false => LINES[self.rank(index, false).0 % LINES.len()],
                };
                faded(self.line_light.get(), light, dark)
            }
        }
    }

    /// The background of the area of series `index`, fading toward the bottom.
    pub(super) fn under(&self, s: StyleRefinement, index: usize, piled: bool) -> StyleRefinement {
        match self.highlight() {
            None => fading(s, self.color(index)),
            Some(_) if piled => s.bg(self.fill(index)),
            Some(_) => {
                let [from, to] = UNDER.map(|shade| self.tint(shade));
                s.bg_linear_to_b().gradient_from(from).gradient_to(to)
            }
        }
    }

    /// What stands for series `index` in the legend and the tooltip: what it is
    /// drawn with.
    pub(super) fn sign(&self, morph: Option<morph::Morph>, index: usize) -> AdaptiveColor {
        if self.highlight().is_none() {
            return self.color(index);
        }
        let mark = self.data.marks.with(|marks| {
            let key = |m: &MarkEntry| self.keys(m.key).into_iter().find(|(_, i)| *i == index);
            marks.iter().find_map(|m| Some((*m, key(m)?.0)))
        });
        let Some((mark, key)) = mark else {
            return self.stroke(index, false);
        };
        let lit = || morph.is_some_and(|morph| morph.glow.lights(&(mark.id, key)));
        if self.lights_series() && lit() {
            return match mark.filled() {
                true => self.t.color(CHART_HIGHLIGHT),
                false => self.line_light.get(),
            };
        }
        match mark.filled() {
            true => self.fill(index),
            false => self.stroke(index, false),
        }
    }

    /// The same where a line would show through it: on the page's color.
    pub(super) fn solid(&self, index: usize) -> AdaptiveColor {
        if self.highlight().is_none() {
            return self.color(index);
        }
        self.opaque(self.stroke(index, false))
    }

    /// A `ChartEndLabel` says the newest values.
    fn ends_said(&self) -> bool {
        self.tags
            .with(|all| all.iter().any(|t| t.kind == TagKind::EndLabel))
    }

    /// The bars say their values at their ends: the light needs no tag there.
    fn says(&self) -> bool {
        let labels = |m: &MarkEntry| m.look.is_some_and(|look| look.label.get());
        !self.thin.get() && self.data.marks.with(|all| all.iter().any(labels))
    }

    /// The height of the light's tag.
    fn light_tag(&self) -> f32 {
        self.line() + 2.0 * TAG_ENDS
    }

    /// The room the tag needs above the plot, whichever row the light is on.
    pub(super) fn light_room(&self) -> f32 {
        if self.highlight().is_none() || self.vertical.get() || self.tags_light() == [false; 2] {
            return 0.0;
        }
        let marks = self.data.marks.get();
        match marks.iter().any(|m| m.kind != MarkKind::Bar) {
            true => self.light_tag() + ABOVE_POINT,
            false if marks.is_empty() => 0.0,
            false => self.light_tag() + ABOVE_BAR,
        }
    }
}

/// The light's color where it is a line or a dot: darker on a light page, and
/// lighter on a dark one, until it shows there, as a pale primary's would not.
/// As saturated as it is: toward black a pale green would turn gray.
pub(super) fn line_light(t: Theme) -> AdaptiveColor {
    let (page, color) = (t.color(BACKGROUND), t.color(CHART_HIGHLIGHT));
    let on = |page: Hsla, color: Hsla, end: f32| {
        (0..=20)
            .map(|step| color.lightness(color.l + (end - color.l) * step as f32 / 20.0))
            .find(|c| page.contrast_ratio(*c) >= LINE_CONTRAST)
            .unwrap_or(color.lightness(end))
    };
    AdaptiveColor {
        light: on(page.light, color.light, 0.0),
        dark: on(page.dark, color.dark, 1.0),
    }
}

impl MarkEntry {
    /// It fills its color, and is no line with an area under it.
    fn filled(&self) -> bool {
        match self.kind {
            MarkKind::Bar => true,
            MarkKind::Area => self.stack().is_some(),
            MarkKind::Line => false,
        }
    }

    fn dashed(&self) -> bool {
        self.variant
            .is_some_and(|v| v.get() == ChartLineVariant::Dashed)
    }
}

/// What the one light of a [`Chart`] is on, and its look: another row than the
/// one with the highest value, or a whole series. A chart without it has the
/// same light at these defaults, and goes to the row the user is on with either.
/// A tag there says the row's value.
#[component]
pub fn ChartHighlight(props: ChartHighlightProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let (Some(chart), Some(morph)) = (ChartContext::of("ChartHighlight"), morph::Morph::of())
    else {
        return view();
    };
    let (id, highlights) = (chart.id(), chart.highlights);
    let entry = HighlightEntry {
        id,
        row: props.row,
        scope: props.scope,
        series_key: props.series_key,
    };
    enter(highlights, entry);
    let warned = stored(false);
    effect(move || {
        if chart.variant.get() == ChartVariant::Colored && !warned.replace(true) {
            log::warn!("a `ChartHighlight` lights nothing in a `Chart` with `variant=\"colored\"`");
        }
    });
    cleanup(move || {
        if let Some(mut all) = highlights.try_get() {
            all.retain(|h| h.id != id);
            highlights.try_set(all);
        }
    });
    shown(chart, morph, id, props)
}

/// The light of a chart without a [`ChartHighlight`].
pub(super) fn plain(chart: ChartContext) -> View {
    match morph::Morph::of() {
        Some(morph) => shown(chart, morph, chart.plain.id, ChartHighlightProps::default()),
        None => view(),
    }
}

/// What stands at the lit mark, while the chart's light is the one of `id`.
fn shown(chart: ChartContext, morph: morph::Morph, id: u64, props: ChartHighlightProps) -> View {
    let first = computed(move || chart.highlight().is_some_and(|h| h.id == id));
    let glow = morph.glow;
    chart.texts.ask(id, move || {
        if !first.get() {
            return Vec::new();
        }
        let (aim, on) = (glow.aim.get(), glow.on.get());
        let value = aim.on.as_ref().or(on.as_ref()).map(|on| on.value);
        value.into_iter().collect()
    });
    let t = chart.t;
    let color = move || chart.line_light.get();
    // At rest the tag is words alone: what is lit says enough, and a page has
    // many charts.
    let rests = move || chart.hovered.with(Option::is_none);
    let words_in = move || match rests() {
        true => t.color(FOREGROUND),
        false => t.color(CHART_HIGHLIGHT_FOREGROUND),
    };
    let shine = computed(move || morph.shine(chart));
    let words = last_known(move || {
        let on = glow.on.get()?;
        let value = chart.value_text(on.value)?;
        let name = Some(on.name).filter(|name| on.curve && !name.is_empty());
        Some((on.curve, name, value))
    });
    let tagged = computed(move || {
        let (curve, _, value) = words.get();
        !value.is_empty() && (curve || !chart.says())
    });
    let speaks = computed(move || {
        let [rests, follows] = chart.tags_light();
        match chart.hovered.with(Option::is_none) {
            true => rests || follows,
            false => follows,
        }
    });
    let fade = hover::fade(chart, speaks);
    let line_style = move || {
        let look = StyleRefinement::default()
            .bg_linear_to_b()
            .gradient_from(faded(color(), LINE, LINE))
            .gradient_to(faded(color(), 0.0, 0.0));
        over(look, props.line_style.get())
    };
    // A point of a line that `nsh/base` draws: the scene does not have it.
    let rides = last_known(move || match morph.lines.get() {
        true => Some(false),
        false => glow.aim.with(|aim| Some(aim.on.as_ref()?.curve)),
    });
    let tag = move || {
        motion::timing(view().transition_colors(), t)
            .flex_none()
            .flex_row()
            .items_center()
            .bind_opacity(&fade)
            .app_class(props.tag_class)
            .inline_style(move || {
                let look = StyleRefinement::default()
                    .gap(px(6.0))
                    .px(px(TAG_SIDES))
                    .py(px(TAG_ENDS))
                    .rounded_full()
                    .bg(t.color(if rests() { BACKGROUND } else { CHART_HIGHLIGHT }));
                over(look, props.tag_style.get())
            })
            .on_layout(move |b: &Bounds<Points>| {
                let size = [b.size.width.0, b.size.height.0];
                if glow.tag.get_untracked() != size {
                    glow.tag.set(size);
                }
            })
            .child(when(
                move || words.get().1.is_some(),
                move || {
                    motion::timing(text(move || words.get().1.unwrap_or_default()), t)
                        .transition_colors()
                        .app_class(props.name_class)
                        .inline_style(move || {
                            let look = chart.text_look(words_in());
                            over(look.font_weight(FontWeight::MEDIUM), props.name_style.get())
                        })
                },
            ))
            .child(
                motion::timing(text(move || words.get().2), t)
                    .transition_colors()
                    .app_class(props.value_class)
                    .inline_style(move || {
                        let look = chart.text_look(words_in());
                        let weight = FontWeight(t.number(FONT_WEIGHT_SEMIBOLD) as u16);
                        let look = look.font_weight(weight).tabular_nums();
                        over(look, props.value_style.get())
                    }),
            )
    };
    layer()
        .pointer_events(PointerEvents::None)
        .z_index(12)
        .child(when(
            move || first.get() && rides.get(),
            move || {
                hover::ride(
                    chart,
                    move || {
                        let on = glow.aim.with(|aim| aim.on.clone())?;
                        Some((on.row, on.end))
                    },
                    move || glow.tag.get()[0],
                    move |ride| {
                        let at = || {
                            view()
                                .absolute()
                                .left(px(0.0))
                                .top(px(0.0))
                                .w(px(0.0))
                                .h(px(0.0))
                                .items_center()
                                .justify_center()
                                .pointer_events(PointerEvents::None)
                                .bind_opacity(&ride.fade)
                        };
                        let across = {
                            let half = glow.tag.get()[0] / 2.0;
                            let (from, to) = (half, chart.plot.get().width.0 - half);
                            match from < to {
                                true => ride.x.interpolate(&[from, to], &[from, to]),
                                false => ride.x,
                            }
                        };
                        let above = ABOVE_POINT + chart.light_tag() / 2.0;
                        layer()
                            .child(
                                view()
                                    .absolute()
                                    .left(px(-0.5))
                                    .top(px(0.0))
                                    .bottom(px(0.0))
                                    .w(px(1.0))
                                    .overflow_hidden()
                                    .bind_translate_x(&ride.x)
                                    .bind_opacity(&ride.fade)
                                    .child(
                                        view()
                                            .absolute()
                                            .top(px(0.0))
                                            .left(px(0.0))
                                            .w_full()
                                            .h_full()
                                            .bind_translate_y(&ride.y)
                                            .app_class(props.line_class)
                                            .inline_style(line_style),
                                    ),
                            )
                            .child(
                                at().bind_translate_x(&ride.x)
                                    .bind_translate_y(&ride.y)
                                    .child(halo(color))
                                    .child(dot(chart, color, props.dot_class, props.dot_style)),
                            )
                            .child(
                                at().bind_translate_x(&across)
                                    .bind_translate_y(&ride.top.sub(above))
                                    .child(tag()),
                            )
                    },
                )
            },
        ))
        .child(when(
            move || first.get() && !rides.get(),
            move || {
                layer()
                    .child(
                        morph::glow::stem(chart, shine)
                            .app_class(props.line_class)
                            .inline_style(line_style),
                    )
                    .child(
                        place(move || {
                            let shine = shine.get()?;
                            let shows = shine.point * shine.shows;
                            Some((shine.at.map(|v| v as f32), shows as f32))
                        })
                        .child(halo(color))
                        .child(dot(
                            chart,
                            color,
                            props.dot_class,
                            props.dot_style,
                        )),
                    )
                    .child(
                        place(move || {
                            let shine = shine.get()?;
                            let at = tag_at(chart, glow.tag.get(), shine);
                            Some((
                                at,
                                if tagged.get() {
                                    shine.shows as f32
                                } else {
                                    0.0
                                },
                            ))
                        })
                        .child(tag()),
                    )
            },
        ))
}

/// Where the middle of the tag goes: above the mark and what its line is beside
/// it, and inside the plot, clear of the axes beside it. Past a bar that lies
/// across, inside the chart.
fn tag_at(chart: ChartContext, [wide, _]: [f32; 2], shine: morph::Shine) -> [f32; 2] {
    let [x, y] = shine.at.map(|v| v as f32);
    let [top, right, bottom, left] = chart.room.get();
    let (size, tall) = (chart.plot.get(), chart.light_tag());
    let half = wide / 2.0;
    let within = |left: f32, right: f32| x.min(size.width.0 + right - half).max(half - left);
    if chart.vertical.get() {
        let x = within(left, right);
        let within = |y: f32| y.min(size.height.0 + bottom - tall / 2.0);
        return [x, within(y).max(tall / 2.0 - top)];
    }
    let x = within(0.0, 0.0);
    let above = ABOVE_BAR + (ABOVE_POINT - ABOVE_BAR) * shine.point as f32;
    // A value off the app's scale: its tag at the edge.
    let top = (shine.top as f32).clamp(0.0, size.height.0);
    [x, top - above - tall / 2.0]
}

/// A point of the plot without a size, its content centered on it.
fn place(at: impl Fn() -> Option<([f32; 2], f32)> + 'static) -> View {
    let at = computed(at);
    view()
        .absolute()
        .left(px(0.0))
        .top(px(0.0))
        .w(px(0.0))
        .h(px(0.0))
        .items_center()
        .justify_center()
        .pointer_events(PointerEvents::None)
        .style_with(move |s| match at.get() {
            Some(([x, y], shows)) => s.translate_x(px(x)).translate_y(px(y)).opacity(shows),
            None => s.opacity(0.0),
        })
}

fn halo(color: impl Fn() -> AdaptiveColor + 'static) -> View {
    let off = px(-HALO / 2.0);
    view()
        .absolute()
        .left(off)
        .top(off)
        .size(px(HALO))
        .rounded_full()
        .style_with(move |s| s.bg(faded(color(), HALO_ALPHA, HALO_ALPHA)))
}

fn dot(
    chart: ChartContext,
    color: impl Fn() -> AdaptiveColor + 'static,
    class: Prop<Option<SharedString>>,
    style: Prop<Style>,
) -> View {
    view().flex_none().app_class(class).inline_style(move || {
        let look = StyleRefinement::default()
            .size(chart.t.length(CHART_DOT_SIZE) + px(2.0 * RING))
            .rounded_full()
            .border(px(RING))
            .border_color(chart.t.color(BACKGROUND))
            .bg(color());
        over(look, style.get())
    })
}
