//! `Chart`: series over rows on `nsh/base/plot` (the scales, the marks, the
//! hover and its keys) with the library's look: axes whose labels get the
//! room they need, stacked areas and bars, a tooltip, a legend, a live view
//! that scrolls, reference lines, and a range of the rows the user drags.
//!
//! How the parts find their place: `Chart` places its children
//! inside the plot, where the marks, the grid, the axes and the tooltip draw;
//! what must sit outside it (the legend, and the sliders, which a plot, one
//! image to screen readers, would hide) registers a builder that `Chart` draws
//! beside the plot.

use std::{
    cell::RefCell,
    collections::{HashMap, HashSet},
    fmt,
    hash::{DefaultHasher, Hash, Hasher},
    ops::Range,
    rc::Rc,
};

use nsh_base::plot::{
    self as base, AreaY0, AxisLabelPlacement, AxisPlacement, BandScale, PlotAccessibilityValue,
    PlotMotion,
};
pub use nsh_base::plot::{Curve as ChartCurve, Scale as ChartScale, TickFormat as ChartTickFormat};
use nsh_base::{SliderThumbContext, SliderValue};
use nsh_core::{
    PointerType, SvgPaint, TouchEvent, TouchPhase,
    element::{
        Arg, Callback, IntoReactive, JsHost, JsIn, JsKind, JsOwned, JsValue, PropError,
        RowAccessor, RowText, Rows, Style, StyleRefinement, TextPartStyle, Timing, TsTypes,
    },
    geometry::Axis,
    overlay::Placement,
    prelude::*,
    time::{Instant, now},
};

mod drill;
mod highlight;
mod hover;
mod morph;

pub use self::drill::{ChartDrilldown, ChartDrilldownReason};
pub use self::highlight::{
    ChartHighlight, ChartHighlightElement, ChartHighlightProps, ChartHighlightScope,
    chart_highlight,
};
use self::{
    drill::{Act, Around, Asked, By, Drill, Inside, Keys, Named, User, keep_names},
    highlight::HighlightEntry,
    morph::{At, Notch},
};

use super::{
    CHART_AXIS_FOREGROUND, CHART_AXIS_GAP, CHART_BAR_GAP, CHART_BAR_RADIUS, CHART_DOT_SIZE,
    CHART_FONT_SIZE, CHART_GRID, CHART_HEIGHT, CHART_HIGHLIGHT, CHART_HIGHLIGHT_FOREGROUND,
    CHART_LINE_WIDTH,
};
use crate::{
    foundation::{
        class::Classes,
        labels::{self, Label},
        shadow,
        size::pointer,
        typography::line_height,
    },
    theme::{
        Theme, Token, kind,
        seeds::SPACING,
        semantic::{
            BACKGROUND, BORDER, BORDER_WIDTH, CARD, CHART_1, CHART_2, CHART_3, CHART_4, CHART_5,
            FOREGROUND, MUTED, MUTED_FOREGROUND, POPOVER, POPOVER_FOREGROUND, RADIUS_MD, RING,
            RING_WIDTH, TOUCH_TARGET,
        },
        theme,
    },
};

/// The series' colors, in order; a sixth series starts over.
const COLORS: [Token<kind::Color>; 5] = [CHART_1, CHART_2, CHART_3, CHART_4, CHART_5];

/// The widest a bar is: a few rows across a wide chart stay bars.
const BAR_MOST: f32 = 64.0;

/// The space around a bar's label that nothing else may take.
const LABEL_GAP: f32 = 4.0;

/// The thinnest bar that gets a label: over a thinner one nobody could tell
/// whose it is.
const LABELED_BAR: f64 = 2.0;

/// How far a reference line stays from the sides of a bar's label.
const LABEL_CLEAR: f64 = 2.0;

/// How far past the plot a reference line may be drawn, for its width.
const LINE_ROOM: f64 = 4.0;

/// The space between the plot, or the labels beside it, and a tag there.
const TAG_GAP: f32 = 8.0;

/// How many ticks a value axis has about, where the app asks for none.
const TICKS: u32 = 5;

/// A series of a [`Chart`]: a field of its rows. Its place in `series` gives
/// its shade, or in a `colored` chart its color (`chart-1` to `chart-5`).
#[derive(Debug, Clone, PartialEq)]
#[non_exhaustive]
pub struct ChartSeries {
    /// The rows' field with its values.
    pub key: SharedString,
    /// What the legend and the tooltip call it.
    pub label: SharedString,
}

impl ChartSeries {
    /// The series of field `key`, called `label`.
    pub fn new(key: impl Into<SharedString>, label: impl Into<SharedString>) -> Self {
        Self {
            key: key.into(),
            label: label.into(),
        }
    }
}

impl JsValue for ChartSeries {
    fn ts_type(types: &mut TsTypes) -> String {
        types.declare("ChartSeries", |_| {
            "/** A series of a chart: a field of its rows, and what the legend and the tooltip call it. */\n\
             export type ChartSeries = { key: string; label: string };\n"
                .to_owned()
        })
    }

    fn from_js(value: JsIn<'_>) -> Result<Self, PropError> {
        if value.kind() != JsKind::Object {
            return Err(value.expected("`{ key, label }`"));
        }
        let key = value.field("key")?;
        let label = value.field("label")?;
        let Some(key) = key.get().as_string() else {
            return Err(value.expected("a series' `key`, a string"));
        };
        let label = label.get().as_string().unwrap_or_else(|| key.clone());
        Ok(Self::new(key, label))
    }

    fn to_js<'a>(&self, host: &'a dyn JsHost) -> Result<JsOwned<'a>, PropError> {
        let o = JsOwned::new(host, host.new_object()?);
        for (name, text) in [("key", &self.key), ("label", &self.label)] {
            host.set_field(o.get().raw(), name, text.clone().to_js(host)?.into_raw())?;
        }
        Ok(o)
    }
}

/// The text of a value of a [`Chart`] (TS `(value: number) => string`). A
/// function of the app is called once per value, in the next JS turn, so it is
/// pure: the same value, the same text.
#[derive(Clone)]
pub struct ChartFormat(Format);

#[derive(Clone)]
enum Format {
    /// Behind an `Rc` of its own: clones of a prop are the same function, a
    /// function set again is another.
    Js(Rc<Callback<f64, SharedString>>),
    Rust(Rc<dyn Fn(f64) -> SharedString>),
}

impl ChartFormat {
    /// The text `f` gives a value (Rust).
    pub fn from_fn(f: impl Fn(f64) -> SharedString + 'static) -> Self {
        Self(Format::Rust(Rc::new(f)))
    }
}

impl fmt::Debug for ChartFormat {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(match self.0 {
            Format::Js(_) => "Js",
            Format::Rust(_) => "Rust",
        })
    }
}

/// The same function.
impl PartialEq for ChartFormat {
    fn eq(&self, other: &Self) -> bool {
        match (&self.0, &other.0) {
            (Format::Js(a), Format::Js(b)) => Rc::ptr_eq(a, b),
            (Format::Rust(a), Format::Rust(b)) => Rc::ptr_eq(a, b),
            _ => false,
        }
    }
}

impl JsValue for ChartFormat {
    fn ts_type(_types: &mut TsTypes) -> String {
        "(value: number) => string".into()
    }

    fn from_js(value: JsIn<'_>) -> Result<Self, PropError> {
        match value.kind() {
            JsKind::Function => <Callback<f64, SharedString> as Arg>::from_js(value)
                .map(|f| Self(Format::Js(Rc::new(f)))),
            _ => Err(value.expected("a function of a value")),
        }
    }

    fn to_js<'a>(&self, host: &'a dyn JsHost) -> Result<JsOwned<'a>, PropError> {
        // A function stays the app's: it is not handed back.
        Ok(JsOwned::new(host, host.undefined()))
    }
}

/// The field that says which row is which (TS `Extract<keyof T, string>`): its
/// text, or its number.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ChartRowKey(SharedString);

impl<S: Into<SharedString>> From<S> for ChartRowKey {
    fn from(field: S) -> Self {
        Self(field.into())
    }
}

impl JsValue for ChartRowKey {
    fn ts_type(_types: &mut TsTypes) -> String {
        "Extract<keyof T, string>".into()
    }

    fn from_js(value: JsIn<'_>) -> Result<Self, PropError> {
        match value.kind() {
            JsKind::String => <SharedString as JsValue>::from_js(value).map(Self),
            _ => Err(value.expected("a field of the rows")),
        }
    }

    fn to_js<'a>(&self, host: &'a dyn JsHost) -> Result<JsOwned<'a>, PropError> {
        self.0.clone().to_js(host)
    }
}

/// The edge runs along x.
fn along_x(placement: Placement) -> bool {
    matches!(placement, Placement::Bottom | Placement::Top)
}

/// How a [`ChartLine`] is drawn.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, PropEnum)]
pub enum ChartLineVariant {
    /// A solid line.
    #[default]
    Default,
    /// A dashed line: a forecast, a comparison.
    Dashed,
}

/// How a [`Chart`] is colored.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, PropEnum)]
pub enum ChartVariant {
    /// The marks in shades of the text's color, and one light on what matters,
    /// which a [`ChartHighlight`] chooses.
    #[default]
    Default,
    /// Each series in a color of its own, `chart-1` to `chart-5` by its place.
    Colored,
}

/// How a [`ChartArea`] is filled.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, PropEnum)]
pub enum ChartAreaVariant {
    /// The series' color, fading toward the baseline.
    #[default]
    Default,
    /// The series' color, even.
    Solid,
}

/// How a [`ChartBar`] is filled.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, PropEnum)]
pub enum ChartBarVariant {
    /// Whole bars.
    #[default]
    Default,
    /// Bars cut into even segments from their base.
    Segmented,
}

/// Where a [`ChartTooltip`] goes.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, PropEnum)]
pub enum ChartTooltipPlacement {
    /// Beside the pointer, wherever it is in the plot, and over a finger; for
    /// the keys, beside the row's value.
    #[default]
    Pointer,
    /// At the top of the plot, beside the row.
    Top,
}

/// Where a [`ChartLegend`] goes.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, PropEnum)]
pub enum ChartLegendPlacement {
    /// Above the plot.
    Top,
    /// Below it.
    #[default]
    Bottom,
}

// ---------------------------------------------------------------------------
// The scales

/// d3's tick step for `count` ticks over `lo..hi`.
fn tick_step(lo: f64, hi: f64, count: u32) -> f64 {
    let raw = (hi - lo) / f64::from(count.max(1));
    if !(raw.is_finite() && raw > 0.0) {
        return 1.0;
    }
    let power = 10f64.powf(raw.log10().floor());
    let error = raw / power;
    let factor = match error {
        e if e >= 50f64.sqrt() => 10.0,
        e if e >= 10f64.sqrt() => 5.0,
        e if e >= 2f64.sqrt() => 2.0,
        _ => 1.0,
    };
    power * factor
}

/// The multiples of `step` in `lo..=hi`.
fn multiples(lo: f64, hi: f64, step: f64) -> Vec<f64> {
    let (first, last) = ((lo / step - 1e-9).ceil(), (hi / step + 1e-9).floor());
    if !(first.is_finite() && last.is_finite()) || last - first > 1_000.0 {
        return Vec::new();
    }
    (0..=(last - first).max(0.0) as usize)
        .map(|i| nth(first + i as f64, step))
        .collect()
}

/// `value` as it is, its thousands grouped: the fewest digits that read back as
/// it, without what adding and scaling leave at the end of one
/// (0.30000000000000004). `step` is the value axis's: far below it, what is left
/// of a difference is 0.
fn exact_text(value: f64, step: f64) -> SharedString {
    let digits = |v: f64| {
        let text = format!("{v:e}");
        let mantissa = text.split('e').next().unwrap_or_default();
        mantissa.bytes().filter(u8::is_ascii_digit).count()
    };
    let size = value.abs();
    let size = match format!("{size:.14e}").parse::<f64>() {
        _ if size < step * 1e-13 => 0.0,
        // One of 16 or 17 digits that fifteen write with three fewer.
        Ok(short) if size.fract() != 0.0 && digits(size) >= digits(short) + 3 => short,
        _ => size,
    };
    let written = match size {
        v if v >= 1e15 || (v > 0.0 && v < 1e-6) => format!("{v:e}").replace('-', "\u{2212}"),
        v => grouped(&format!("{v}")),
    };
    match value < 0.0 && size > 0.0 {
        true => format!("\u{2212}{written}").into(),
        false => written.into(),
    }
}

/// The digits of `fixed` with a comma between the thousands.
fn grouped(fixed: &str) -> String {
    let whole = fixed.find('.').unwrap_or(fixed.len());
    let mut out = String::new();
    for (i, c) in fixed.chars().enumerate() {
        if i > 0 && i < whole && (whole - i).is_multiple_of(3) {
            out.push(',');
        }
        out.push(c);
    }
    out
}

/// How many decimals it takes to write `step`, but for a share of it as small as
/// `but`.
fn decimals(step: f64, but: f64) -> i32 {
    let whole = |p: &i32| {
        let scaled = step * 10f64.powi(*p);
        (scaled - scaled.round()).abs() <= but * scaled.abs()
    };
    (0..300).find(whole).unwrap_or(0)
}

/// `value` with the decimals `step` needs, its thousands grouped.
fn plain_text(value: f64, step: f64) -> SharedString {
    // So fine a scale is written as its values are elsewhere.
    if step < 1e-6 && value != 0.0 && value.abs() < 1e-4 {
        return exact_text(value, step);
    }
    let decimals = decimals(step, 1e-6).min(15) as usize;
    // Past what a number tells apart to the unit, its digits are not it.
    if value.abs() >= 1e15 {
        return format!("{value:e}").replace('-', "\u{2212}").into();
    }
    let fixed = format!("{:.*}", decimals, value.abs());
    let shown = fixed.bytes().any(|b| b.is_ascii_digit() && b != b'0');
    let sign = if value < 0.0 && shown { "\u{2212}" } else { "" };
    format!("{sign}{}", grouped(&fixed)).into()
}

/// The multiple `k` of `step`, as it is written: of whole numbers, and divided
/// last, so 3 steps of 0.1 are 0.3.
fn nth(k: f64, step: f64) -> f64 {
    let whole = 10f64.powi(decimals(step, 4.0 * f64::EPSILON));
    k * (step * whole).round() / whole
}

/// Which way the values of a scale lie, in a plot's points: `nsh/base`'s
/// scales, which a plot keeps to itself (NSH gaps).
#[derive(Debug, Clone, Copy, PartialEq)]
struct Place {
    scale: Lay,
    /// From the other end.
    reverse: bool,
}

#[derive(Debug, Clone, Copy, PartialEq)]
enum Lay {
    Point {
        len: usize,
    },
    Band {
        len: usize,
        inner: f64,
        outer: f64,
        /// The widest a band is.
        most: f64,
        /// Between the bars in a band, a share of each one's place.
        group: f64,
    },
    Linear {
        lo: f64,
        hi: f64,
    },
}

impl Place {
    fn linear([lo, hi]: [f64; 2], reverse: bool) -> Self {
        Self {
            scale: Lay::Linear { lo, hi },
            reverse,
        }
    }

    fn is_linear(self) -> bool {
        matches!(self.scale, Lay::Linear { .. })
    }

    /// The values at its ends, on a linear scale.
    fn ends(self) -> Option<[f64; 2]> {
        match self.scale {
            Lay::Linear { lo, hi } => Some([lo, hi]),
            _ => None,
        }
    }

    /// Where `value` (a row's index on a point or band scale) is along
    /// `length`, from its start.
    fn at(self, value: f64, length: f64) -> f64 {
        let at = match self.scale {
            Lay::Point { len: 0 | 1 } => length / 2.0,
            Lay::Point { len } => value / (len - 1) as f64 * length,
            Lay::Band { len, inner, .. } => {
                let step = self.step(length);
                (length - step * (len as f64 - inner)) / 2.0
                    + value * step
                    + step * (1.0 - inner) / 2.0
            }
            Lay::Linear { lo, hi } if hi > lo => (value - lo) / (hi - lo) * length,
            Lay::Linear { .. } => length / 2.0,
        };
        if self.reverse { length - at } else { at }
    }

    /// How far two rows next to each other are.
    fn step(self, length: f64) -> f64 {
        match self.scale {
            Lay::Point { len } => length / (len.max(2) - 1) as f64,
            Lay::Band {
                len, inner, outer, ..
            } => length / (len as f64 - inner + 2.0 * outer).max(1.0),
            Lay::Linear { .. } => length,
        }
    }

    /// How wide a band is.
    fn band(self, length: f64) -> f64 {
        match self.scale {
            Lay::Band { inner, most, .. } => (self.step(length) * (1.0 - inner)).min(most),
            _ => 0.0,
        }
    }

    /// Where bar `slot` of the `slots` in the band of `row` starts, and how
    /// thick it is.
    fn bar(self, row: usize, slot: usize, slots: usize, length: f64) -> Option<(f64, f64)> {
        let Lay::Band { group, .. } = self.scale else {
            return None;
        };
        let (width, count) = (self.band(length), slots as f64);
        let group = if slots > 1 { group } else { 0.0 };
        let step = width / (count - group).max(1.0);
        let start = self.at(row as f64, length) - width / 2.0;
        Some((start + slot as f64 * step, step * (1.0 - group)))
    }
}

// ---------------------------------------------------------------------------
// What the parts and the chart tell each other

#[derive(Debug, Clone, Copy, PartialEq)]
enum MarkKind {
    Line,
    Area,
    Bar,
}

/// A mark: what the value domain and the default scale follow.
#[derive(Clone, Copy)]
struct MarkEntry {
    id: u64,
    kind: MarkKind,
    key: Prop<Option<SharedString>>,
    stack: Option<Prop<Option<SharedString>>>,
    /// How a line or an area goes between its points.
    curve: Option<Prop<ChartCurve>>,
    /// How a line is drawn.
    variant: Option<Prop<ChartLineVariant>>,
    /// A `ChartBar`'s look: one mark draws the bars of all.
    look: Option<BarLook>,
}

impl PartialEq for MarkEntry {
    fn eq(&self, other: &Self) -> bool {
        self.id == other.id
    }
}

impl MarkEntry {
    fn stack(&self) -> Option<SharedString> {
        self.stack.and_then(|s| s.get())
    }
}

#[derive(Clone, Copy)]
struct BarLook {
    label: Prop<bool>,
    variant: Prop<ChartBarVariant>,
    bar_class: Prop<Option<SharedString>>,
    bar_style: Prop<Style>,
    label_class: Prop<Option<SharedString>>,
    label_style: Prop<TextPartStyle>,
}

/// An axis: the room its labels need.
#[derive(Clone, Copy, PartialEq)]
struct AxisEntry {
    id: u64,
    placement: Prop<Placement>,
    ticks: Prop<Option<u32>>,
    room: Memo<f32>,
    /// Its texts are known.
    ready: Memo<bool>,
}

/// A part `Chart` draws beside the plot.
#[derive(Clone)]
struct Outside {
    id: u64,
    build: Rc<dyn Fn() -> AnyElement>,
}

impl PartialEq for Outside {
    fn eq(&self, other: &Self) -> bool {
        self.id == other.id
    }
}

/// A move of the live view: how far it has to go, over how long.
#[derive(Debug, Clone, Copy, PartialEq)]
struct Live {
    /// The x values at the ends of the view.
    domain: [f64; 2],
    /// How long the view takes to get there, in milliseconds.
    ms: f32,
}

/// What the marks draw.
#[derive(Clone, Copy)]
struct Data {
    series: Prop<Vec<ChartSeries>>,
    /// The rows shown: the app's, or while a live chart is paused the ones
    /// it had then.
    rows: Memo<Rows>,
    marks: Signal<Vec<MarkEntry>>,
}

/// A bar of a series: its mark, its field, its place in `series`, and its
/// place among the bars side by side.
#[derive(Clone, PartialEq)]
struct BarItem {
    mark: MarkEntry,
    key: SharedString,
    index: usize,
    slot: usize,
}

impl Data {
    /// The series a mark draws: its own, or every one.
    fn keys(&self, key: Prop<Option<SharedString>>) -> Vec<(SharedString, usize)> {
        let own = key.get();
        self.series.with(|all| {
            all.iter()
                .enumerate()
                .filter(|(_, s)| own.as_ref().is_none_or(|k| *k == s.key))
                .map(|(i, s)| (s.key.clone(), i))
                .collect()
        })
    }

    /// `f` of the values of `key` row by row, NaN where it has none; of
    /// nothing where no row has the field.
    fn values<R>(&self, key: &str, f: impl FnOnce(&[f64]) -> R) -> R {
        self.rows
            .with(|rows| f(rows.column(key).unwrap_or_default()))
    }

    /// The newest value of `key`.
    fn newest(&self, key: &str) -> Option<f64> {
        self.values(key, |v| v.iter().rev().copied().find(|v| v.is_finite()))
    }

    /// The bars in the order of `series`, whichever mark draws each: marks in
    /// a component of the app's own come in the reverse of their order there.
    fn bars(&self) -> Vec<BarItem> {
        let mut drawn = Vec::new();
        for mark in self.marks.get() {
            if mark.kind == MarkKind::Bar {
                drawn.extend(self.keys(mark.key).into_iter().map(|(k, i)| (mark, k, i)));
            }
        }
        drawn.sort_by_key(|(_, _, index)| *index);
        // A slot per stack, one per bar outside any.
        let mut slots = Vec::<Option<SharedString>>::new();
        let mut out = Vec::new();
        for (mark, key, index) in drawn {
            let stack = mark.stack();
            let known = stack
                .as_ref()
                .and_then(|id| slots.iter().position(|s| s.as_ref() == Some(id)));
            let slot = known.unwrap_or_else(|| {
                slots.push(stack);
                slots.len() - 1
            });
            out.push(BarItem {
                mark,
                key,
                index,
                slot,
            });
        }
        out
    }

    /// The areas that pile up, each on what the ones of its stack before it, in
    /// the order of `series`, add up to: one pass over each stack.
    fn areas(&self) -> Vec<AreaRows> {
        let mut stacks = Vec::<(SharedString, HashSet<SharedString>)>::new();
        for m in self.marks.get() {
            let (MarkKind::Area, Some(stack)) = (m.kind, m.stack()) else {
                continue;
            };
            let keys = self.keys(m.key).into_iter().map(|(k, _)| k);
            match stacks.iter_mut().find(|(s, _)| *s == stack) {
                Some((_, members)) => members.extend(keys),
                None => stacks.push((stack, keys.collect())),
            }
        }
        let rows = self.rows.with(Rows::len);
        let mut out = Vec::new();
        for (stack, members) in stacks {
            let mut base: Rc<[f64]> = vec![0.0; rows].into();
            self.series.with(|all| {
                for s in all.iter().filter(|s| members.contains(&s.key)) {
                    // A row without a value has no thickness: the areas above
                    // it would otherwise join across it at another height.
                    let top: Rc<[f64]> = self.values(&s.key, |values| {
                        let of = |i: usize| values.get(i).copied().filter(|v| v.is_finite());
                        let sums = base.iter().enumerate();
                        sums.map(|(i, b)| b + of(i).unwrap_or(0.0)).collect()
                    });
                    out.push(AreaRows {
                        stack: stack.clone(),
                        key: s.key.clone(),
                        base: std::mem::replace(&mut base, top.clone()),
                        top,
                    });
                }
            });
        }
        out
    }

    /// The least and the most the marks draw in the rows `shows` tells, 0 for
    /// areas and bars; none where no row has a value.
    fn extent(&self, areas: &[AreaRows], shows: impl Fn(usize) -> bool) -> Option<[f64; 2]> {
        let mut span = None;
        let mut any = false;
        let mut zero = false;
        let marks = self.marks.get();
        for m in &marks {
            zero |= m.kind != MarkKind::Line;
            if m.kind == MarkKind::Bar {
                continue;
            }
            let stack = m.stack();
            for (key, _) in self.keys(m.key) {
                let own = self.values(&key, |v| {
                    let shown = v.iter().enumerate().filter(|(i, _)| shows(*i));
                    extent(shown.map(|(_, v)| *v))
                });
                any |= own.is_some();
                let stacked = areas
                    .iter()
                    .find(|a| Some(&a.stack) == stack.as_ref() && a.key == key);
                span = join(
                    span,
                    match stacked {
                        // The value alone does not show in a stack.
                        Some(area) => {
                            let shown = area.top.iter().enumerate().filter(|(i, _)| shows(*i));
                            extent(shown.map(|(_, v)| *v))
                        }
                        None => own,
                    },
                );
            }
        }
        if marks.iter().any(|m| m.kind == MarkKind::Bar) {
            // By slot: each row's total below and above 0.
            let rows = self.rows.with(Rows::len);
            let mut sums = HashMap::<usize, Vec<[f64; 2]>>::new();
            for bar in self.bars() {
                let row = sums.entry(bar.slot).or_insert_with(|| vec![[0.0; 2]; rows]);
                self.values(&bar.key, |values| {
                    for (i, (sum, v)) in row.iter_mut().zip(values).enumerate() {
                        if v.is_finite() && shows(i) {
                            any = true;
                            sum[usize::from(*v >= 0.0)] += v;
                        }
                    }
                });
            }
            for slot in sums.values() {
                span = join(span, extent(slot.as_flattened().iter().copied()));
            }
        }
        any.then(|| join(span, zero.then_some([0.0; 2]))).flatten()
    }
}

/// An area of a stack: each row's base and top.
#[derive(Clone, PartialEq)]
struct AreaRows {
    stack: SharedString,
    key: SharedString,
    base: Rc<[f64]>,
    top: Rc<[f64]>,
}

/// Both spans' ends.
fn join(a: Option<[f64; 2]>, b: Option<[f64; 2]>) -> Option<[f64; 2]> {
    match (a, b) {
        (Some([a, b]), Some([c, d])) => Some([a.min(c), b.max(d)]),
        (a, b) => a.or(b),
    }
}

/// How the rows are named: `x`'s texts, each made when something shows it
/// where that needs no JS.
#[derive(Clone, Copy)]
struct Names {
    /// The field that tells the rows apart; none, their names do.
    key: Prop<Option<ChartRowKey>>,
    x: Prop<RowText>,
    rows: Memo<Rows>,
    kind: Memo<NameKind>,
    /// The texts of a field of texts, or a JS function's answers.
    texts: Memo<Rc<[SharedString]>>,
    /// The app's function has not answered for these rows.
    waits: Memo<bool>,
}

#[derive(Debug, Clone, Copy, PartialEq)]
enum NameKind {
    /// A field with a number in every row.
    Numbers,
    /// A Rust function.
    Calls,
    Texts,
}

/// What a JS function said the rows' names are.
#[derive(Debug, Clone, PartialEq)]
struct Answer {
    run: u64,
    rows: Rows,
    texts: Rc<[SharedString]>,
}

impl Names {
    /// `answered`: a JS function's texts, and the run and the rows they are of;
    /// `run`, the last one asked.
    fn new(
        key: Prop<Option<ChartRowKey>>,
        x: Prop<RowText>,
        rows: Memo<Rows>,
        answered: Signal<Answer>,
        run: Signal<u64>,
    ) -> Self {
        let kind = computed(move || match x.get() {
            RowText::Rust(_) => NameKind::Calls,
            RowText::Js(_) => NameKind::Texts,
            RowText::Key(key) => rows.with(|r| match r.column(&key) {
                Some(numbers) if !numbers.iter().any(|n| n.is_nan()) => NameKind::Numbers,
                _ => NameKind::Texts,
            }),
        });
        let texts = computed(move || match (kind.get(), x.get()) {
            (NameKind::Texts, RowText::Js(_)) => answered.get().texts,
            (NameKind::Texts, x) => {
                let texts = x.texts_now(&rows.get()).unwrap_or_default();
                texts.iter().cloned().collect()
            }
            _ => Rc::from([]),
        });
        Self {
            key,
            x,
            rows,
            kind,
            texts,
            waits: computed(move || {
                // By the rows too: other ones are there before their run is.
                let old = |a: &Answer| a.run != run.get() || rows.with(|r| *r != a.rows);
                matches!(x.get(), RowText::Js(_)) && answered.with(old)
            }),
        }
    }

    fn keys<R>(&self, f: impl FnOnce(&Keys, usize) -> R) -> R {
        let (key, x) = (self.key.get(), self.x.get());
        let said = || Some(self.texts.get());
        self.rows
            .with(|rows| f(&Keys::of(key, x, rows, said), rows.len()))
    }

    /// Each row's id, inside row `around`.
    fn ids(&self, around: Option<u64>) -> Rc<[u64]> {
        self.keys(|keys, len| keys.ids(len, around))
    }

    /// The key of row `i`; none while the app's function has not answered.
    fn key(&self, i: usize) -> Option<SharedString> {
        if self.waits.get() {
            return None;
        }
        self.keys(|keys, len| keys.text(i).filter(|_| i < len))
    }

    /// The name of row `i`; none where there is no such row, or while the
    /// app's function has not answered.
    fn get(&self, i: usize) -> Option<SharedString> {
        if i >= self.rows.with(Rows::len) {
            return None;
        }
        match (self.kind.get(), self.x.get()) {
            (NameKind::Numbers, RowText::Key(key)) => {
                let n = self.rows.with(|r| Some(*r.column(&key)?.get(i)?))?;
                Some(number_text(n))
            }
            (NameKind::Calls, RowText::Rust(f)) => Some(f(i)),
            _ => self.texts.with(|t| t.get(i).cloned()),
        }
    }
}

/// `n` as `RowText` writes it: as JS does.
fn number_text(n: f64) -> SharedString {
    match n {
        0.0 => "0".into(),
        n if n.is_infinite() && n > 0.0 => "Infinity".into(),
        n if n.is_infinite() => "-Infinity".into(),
        n => format!("{n}").into(),
    }
}

/// What a tag beside the plot shows.
#[derive(Debug, Clone, Copy, PartialEq)]
enum TagKind {
    EndLabel,
    ReferenceLine,
}

/// A tag beside the plot: the width it needs, none while its texts are not
/// known.
#[derive(Clone, Copy, PartialEq)]
struct TagEntry {
    id: u64,
    kind: TagKind,
    width: Memo<Option<f32>>,
}

/// What is beside the plot, from its edge out: an axis's labels, the newest
/// values' tags, then the reference lines'. Each has its own column, so none
/// covers another.
#[derive(Debug, Clone, Copy, Default, PartialEq)]
struct Beside {
    /// The labels' room at the right and at the top.
    right: f32,
    top: f32,
    end_label: f32,
    reference_line: f32,
}

/// How far past the plot a line or an area may draw: at its sides, and at its
/// top and bottom.
#[derive(Debug, Clone, Copy, PartialEq)]
struct Bleed {
    sides: f32,
    ends: f32,
    /// The scale there shows less than the data, so what passes it is cut.
    cut: [bool; 2],
}

/// A brush, from its first end to its last, in points along the plot (`None`:
/// it draws nothing).
#[derive(Clone, Copy, PartialEq)]
struct BrushEntry {
    id: u64,
    ends: Memo<Option<[f64; 2]>>,
}

/// The labels and the lines a part has at the ticks of a scale, or at places of
/// its own, for the scene to move.
#[derive(Clone, Copy)]
struct NotchEntry {
    id: u64,
    all: Memo<Rc<Vec<Notch>>>,
    /// They are those of the scale as it is: none waits for its text.
    known: Memo<bool>,
}

impl PartialEq for NotchEntry {
    fn eq(&self, other: &Self) -> bool {
        self.id == other.id
    }
}

/// A reference line the automatic value scale has to hold.
#[derive(Clone, Copy, PartialEq)]
struct ReferenceEntry {
    id: u64,
    /// Where it was when the user last let go of it.
    rest: Memo<Option<f64>>,
}

#[derive(Clone, Copy)]
struct ChartContext {
    t: Theme,
    animated: Prop<bool>,
    interactive: Prop<bool>,
    vertical: Memo<bool>,
    /// The levels, of which the last one's rows are shown.
    drill: Drill,
    /// The row the user is on, and what is inside it.
    hovered: Memo<Option<usize>>,
    inside: Memo<Inside>,
    data: Data,
    series: Prop<Vec<ChartSeries>>,
    rows: Memo<Rows>,
    /// The rows' texts along their axis.
    names: Names,
    /// Each row's id.
    ids: Memo<Rc<[u64]>>,
    /// The rows' numbers on a `linear` scale.
    positions: Memo<Rc<[f64]>>,
    /// The areas that pile up.
    areas: Memo<Rc<Vec<AreaRows>>>,
    /// The reference lines' and the newest values' tags.
    tags: Signal<Vec<TagEntry>>,
    reference_lines: Signal<Vec<ReferenceEntry>>,
    /// The brushes: the marks outside the first one are dimmed.
    brushes: Signal<Vec<BrushEntry>>,
    beside: Memo<Beside>,
    notches: Signal<Vec<NotchEntry>>,
    axes: Signal<Vec<AxisEntry>>,
    legends: Signal<Vec<Outside>>,
    overlays: Signal<Vec<Outside>>,
    tooltips: Signal<u32>,
    next_id: Stored<u64>,
    /// Along the rows, along the values.
    row_place: Memo<Place>,
    value_place: Memo<Place>,
    /// The round values of the value scale.
    ticks: Memo<Rc<[f64]>>,
    /// No row has a value: the scale's own are nobody's.
    empty: Memo<bool>,
    /// The bars, row by row.
    bars: Memo<Rc<Vec<BarRows>>>,
    /// The room around the plot: top, right, bottom, left.
    room: Signal<[f32; 4]>,
    step: Memo<f64>,
    texts: Texts,
    plot: Signal<Size<Points>>,
    hover: hover::Hover,
    /// The dots at the row, one per line.
    dots: Signal<Vec<hover::DotEntry>>,
    variant: Prop<ChartVariant>,
    /// The light of a chart whose app says nothing about it.
    plain: HighlightEntry,
    /// The light's color where it is a line.
    line_light: Memo<AdaptiveColor>,
    /// The app's own, known once its parts are there (`made`).
    highlights: Signal<Vec<HighlightEntry>>,
    /// The row the first of them names.
    named_row: Memo<Option<usize>>,
    /// The mouse over the plot.
    hand: Signal<Option<hover::Hand>>,
    live: Signal<Option<Live>>,
    /// Where the lines and the areas are cut (`None`: nowhere).
    bleed: Memo<Option<Bleed>>,
    /// The bars are too thin for labels.
    thin: Memo<bool>,
}

/// Adds a part's `entry` to the chart's `list` once the part's body has run: a
/// write from the body would run the graph again from inside its run.
fn enter<T: Clone + 'static>(list: Signal<Vec<T>>, entry: T) {
    let entry = RefCell::new(Some(entry));
    effect(move || {
        if let Some(entry) = entry.borrow_mut().take() {
            untracked(|| list.update(|all| all.push(entry)));
        }
    });
}

impl ChartContext {
    fn of(part: &str) -> Option<Self> {
        let chart = use_context::<Self>();
        if chart.is_none() {
            log::warn!("a `{part}` draws only inside a `Chart`");
        }
        chart
    }

    fn id(&self) -> u64 {
        let id = self.next_id.get() + 1;
        self.next_id.replace(id);
        id
    }

    /// The series a mark draws: its own, or every one.
    fn keys(&self, key: Prop<Option<SharedString>>) -> Vec<(SharedString, usize)> {
        self.data.keys(key)
    }

    fn all_keys(&self) -> Vec<(SharedString, usize)> {
        self.keys(Prop::new(None))
    }

    /// The text of a value anywhere but on an axis.
    fn value_text(&self, value: f64) -> Option<SharedString> {
        self.texts.exact(value, self.step.get())
    }

    fn color(&self, index: usize) -> AdaptiveColor {
        self.t.color(COLORS[index % COLORS.len()])
    }

    /// The look of a text of the chart in `color`.
    fn text_look(&self, color: AdaptiveColor) -> StyleRefinement {
        let size = self.t.length(CHART_FONT_SIZE);
        StyleRefinement::default()
            .whitespace_nowrap()
            .text_size(size)
            .line_height(line_height(size))
            .text_color(color)
    }

    /// A dot in `color`.
    fn plain_dot(&self, color: usize) -> morph::DotLook {
        morph::DotLook {
            size: self.t.length(CHART_DOT_SIZE).0,
            edge: 1.5,
            ring: self.t.color(BACKGROUND),
            fill: self.solid(color),
        }
    }

    /// The look of a dot in `color`.
    fn dot_look(&self, color: usize) -> StyleRefinement {
        let dot = self.plain_dot(color);
        StyleRefinement::default()
            .rounded_full()
            .border(px(dot.edge))
            .size(px(dot.size))
            .bg(dot.fill)
            .border_color(dot.ring)
    }

    /// A tooltip marks its row in the plot. With a highlight that does.
    fn marks_row(&self) -> bool {
        self.tooltips.get() > 0 && self.highlight().is_none()
    }

    /// The dot at the row the user is on, with a tooltip.
    fn hover_dot_look(&self, color: usize) -> StyleRefinement {
        match self.marks_row() {
            true => self.dot_look(color),
            false => StyleRefinement::default(),
        }
    }

    /// The dot at the row on the line through `values`.
    fn add_dot(
        &self,
        color: impl Fn() -> usize + 'static,
        values: impl Fn() -> Rc<[f64]> + 'static,
        curve: Prop<ChartCurve>,
        (class, style): (Prop<Option<SharedString>>, Prop<Style>),
        line: (u64, Rc<dyn Fn() -> SharedString>),
    ) {
        let (id, dots) = (self.id(), self.dots);
        let entry = hover::DotEntry {
            id,
            color: Rc::new(color),
            values: Rc::new(values),
            curve,
            class,
            style,
            line,
        };
        enter(dots, entry);
        cleanup(move || {
            if let Some(mut all) = dots.try_get() {
                all.retain(|d| d.id != id);
                dots.try_set(all);
            }
        });
    }

    /// The look of a line in `color`.
    fn line_look(&self, color: AdaptiveColor, width: Points) -> StyleRefinement {
        StyleRefinement::default()
            .stroke_color(color)
            .stroke_width(width)
    }

    fn line(&self) -> f32 {
        line_height(self.t.length(CHART_FONT_SIZE)).0
    }

    /// The width of `text` in the labels' font, its digits all as wide as the
    /// widest: a stream's changing ones take the same room.
    fn width(&self, text: &str) -> f32 {
        let font = format!("400 {}px system-ui", self.t.length(CHART_FONT_SIZE).0);
        let text: String = text
            .chars()
            .map(|c| if c.is_ascii_digit() { '0' } else { c })
            .collect();
        measure_text(&font, &text).0
    }

    /// The plot's length along the rows, and along the values.
    fn lengths(&self) -> [f64; 2] {
        let size = self.plot.get();
        let (w, h) = (f64::from(size.width.0), f64::from(size.height.0));
        if self.vertical.get() { [h, w] } else { [w, h] }
    }

    /// Where `value` is along the value scale, from the plot's left or top.
    fn value_at(&self, value: f64) -> f64 {
        let length = self.lengths()[1];
        let at = self.value_place.get().at(value, length);
        if self.vertical.get() { at } else { length - at }
    }

    /// Whether `part`, which only a chart whose rows run across draws, may.
    /// Where it may not, it says so once.
    fn upright(&self, part: &'static str) -> Memo<bool> {
        let (vertical, warned) = (self.vertical, stored(false));
        computed(move || {
            let vertical = vertical.get();
            if vertical && !warned.replace(true) {
                log::warn!("a `{part}` draws nothing in a `Chart` with `layout=\"vertical\"`");
            }
            !vertical
        })
    }

    fn add_outside(
        &self,
        list: Signal<Vec<Outside>>,
        build: impl Fn() -> AnyElement + 'static,
    ) -> u64 {
        let id = self.id();
        let entry = Outside {
            id,
            build: Rc::new(build),
        };
        enter(list, entry);
        cleanup(move || {
            if let Some(mut all) = list.try_get() {
                all.retain(|e| e.id != id);
                list.try_set(all);
            }
        });
        id
    }

    fn add_mark(
        &self,
        kind: MarkKind,
        key: Prop<Option<SharedString>>,
        stack: Option<Prop<Option<SharedString>>>,
        curve: Option<Prop<ChartCurve>>,
        variant: Option<Prop<ChartLineVariant>>,
        look: Option<BarLook>,
    ) -> u64 {
        let (id, marks) = (self.id(), self.data.marks);
        let entry = MarkEntry {
            id,
            kind,
            key,
            stack,
            curve,
            variant,
            look,
        };
        enter(marks, entry);
        cleanup(move || {
            if let Some(mut all) = marks.try_get() {
                all.retain(|m| m.id != id);
                marks.try_set(all);
            }
        });
        id
    }

    /// The height of a tag.
    fn tag(&self) -> f32 {
        self.line() + 4.0
    }

    /// What part `id` has for the scene to move.
    fn add_notches(&self, id: u64, known: Memo<bool>, all: impl Fn() -> Vec<Notch> + 'static) {
        let list = self.notches;
        let all = computed(move || Rc::new(all()));
        enter(list, NotchEntry { id, all, known });
        cleanup(move || {
            if let Some(mut all) = list.try_get() {
                all.retain(|n| n.id != id);
                list.try_set(all);
            }
        });
    }

    /// The value the newest mark of `key` goes up to: its own, on what lies under
    /// it in its stack.
    fn newest_end(&self, key: &str) -> Option<f64> {
        let (row, own) = self.data.values(key, |v| {
            let row = v.iter().rposition(|v| v.is_finite())?;
            Some((row, v[row]))
        })?;
        let area = self.areas.with(|all| {
            let area = all.iter().find(|a| *a.key == *key)?;
            area.top.get(row).copied()
        });
        // Beside bars that pile up, the label is a line's where there is one.
        let line = || {
            let drawn = |m: &MarkEntry| {
                m.kind != MarkKind::Bar && self.data.keys(m.key).iter().any(|(k, _)| **k == *key)
            };
            self.data.marks.with(|all| all.iter().any(drawn))
        };
        let bar = || {
            self.bars.with(|all| {
                let bar = all.iter().find(|b| *b.item.key == *key)?;
                bar.spans.get(row).map(|span| span[1])
            })
        };
        let end = area.or_else(|| bar().filter(|v| v.is_finite() && !line()));
        Some(end.unwrap_or(own))
    }

    fn add_tag(&self, kind: TagKind, width: Memo<Option<f32>>) {
        let (id, tags) = (self.id(), self.tags);
        enter(tags, TagEntry { id, kind, width });
        cleanup(move || {
            if let Some(mut all) = tags.try_get() {
                all.retain(|t| t.id != id);
                tags.try_set(all);
            }
        });
    }

    /// The box of a line or an area: cut where the view scrolls or a scale
    /// shows less than the data.
    fn mark_box(&self, mark: impl IntoElement) -> AnyElement {
        self.cut_box(self.bleed, mark)
    }

    /// The box of an area's fill: where a line has room for its stroke past
    /// the scale's end, it ends at the end.
    fn fill_box(&self, mark: impl IntoElement) -> AnyElement {
        let of = self.bleed;
        let fill = computed(move || {
            of.get().map(|b| Bleed {
                sides: if b.cut[0] { 0.0 } else { b.sides },
                ends: if b.cut[1] { 0.0 } else { b.ends },
                ..b
            })
        });
        self.cut_box(fill, mark)
    }

    fn cut_box(&self, of: Memo<Option<Bleed>>, mark: impl IntoElement) -> AnyElement {
        let bleed = move || {
            let [sides, ends] = of.get().map_or([0.0; 2], |b| [b.sides, b.ends]);
            [px(sides), px(ends)]
        };
        any(view()
            .absolute()
            .style_with(move |s| {
                let [sides, ends] = bleed();
                let s = s.left(-sides).right(-sides).top(-ends).bottom(-ends);
                if of.with(Option::is_some) {
                    s.overflow_hidden()
                } else {
                    s
                }
            })
            .pointer_events(PointerEvents::BoxNone)
            .child(
                view()
                    .absolute()
                    .style_with(move |s| {
                        let [sides, ends] = bleed();
                        s.left(sides).right(sides).top(ends).bottom(ends)
                    })
                    .pointer_events(PointerEvents::BoxNone)
                    .child(mark),
            ))
    }
}

fn any(e: impl IntoElement) -> AnyElement {
    dynamic_once(e)
}

/// `e` as the one type the registered parts have.
fn dynamic_once(e: impl IntoElement) -> AnyElement {
    e.into_element()
}

fn reactive(style: impl Fn() -> Style + 'static) -> Prop<Style> {
    Prop::from(IntoReactive::<Style>::into_reactive(style))
}

/// The chart's texts of values: the app's `format`, its answers kept (a JS
/// function answers in the next JS turn), else the number.
#[derive(Clone, Copy)]
struct Texts {
    format: Prop<Option<ChartFormat>>,
    known: Signal<Rc<HashMap<u64, SharedString>>>,
    /// The values each part shows, by the part's id: their texts stay.
    wanted: Signal<Rc<HashMap<u64, Rc<[f64]>>>>,
}

/// How many texts are kept that nothing shows.
const KEPT_TEXTS: usize = 2_000;

impl Texts {
    fn new(format: Prop<Option<ChartFormat>>) -> Self {
        let (known, wanted) = (
            signal(Rc::<HashMap<u64, SharedString>>::default()),
            signal(Rc::<HashMap<u64, Rc<[f64]>>>::default()),
        );
        // The function the known texts are of.
        let of = stored(None::<ChartFormat>);
        effect(move || {
            let format = format.get();
            let wanted = wanted.get();
            let Some(ChartFormat(Format::Js(f))) = &format else {
                return;
            };
            // The texts of another function stay until this one has answered
            // for all that shows.
            let same = of.with(|of| *of == format);
            let mut asked = HashSet::new();
            let new: Vec<f64> = known.with_untracked(|known| {
                let all = wanted.values().flat_map(|v| v.iter().copied());
                all.filter(|v| v.is_finite() && !(same && known.contains_key(&v.to_bits())))
                    .filter(|v| asked.insert(v.to_bits()))
                    .collect()
            });
            if new.is_empty() {
                return;
            }
            // The answers end with this run (`spawn`), so a value counts as
            // asked only once it is answered: a run before that asks again.
            let answers: Vec<_> = new.iter().map(|&v| (v, f.call_async(v))).collect();
            let format = format.clone();
            spawn(async move {
                let mut got = Vec::with_capacity(answers.len());
                for (v, answer) in answers {
                    got.push((v.to_bits(), answer.await.unwrap_or_default()));
                }
                let mut all = match same {
                    true => known.with_untracked(|k| (**k).clone()),
                    false => HashMap::new(),
                };
                if all.len() > KEPT_TEXTS {
                    let shown = wanted.values().flat_map(|v| v.iter());
                    let shown: HashSet<u64> = shown.map(|v| v.to_bits()).collect();
                    all.retain(|v, _| shown.contains(v));
                }
                all.extend(got);
                of.replace(format);
                known.set(Rc::new(all));
            });
        });
        Self {
            format,
            known,
            wanted,
        }
    }

    /// The text of `value` on an axis with `step` between its ticks; `None`
    /// while the app's function has not answered.
    fn tick(&self, value: f64, step: f64) -> Option<SharedString> {
        self.get(value, |v| plain_text(v, step))
    }

    /// The text of `value` as it is, anywhere but on an axis.
    fn exact(&self, value: f64, step: f64) -> Option<SharedString> {
        self.get(value, |v| exact_text(v, step))
    }

    /// The text of `value`, by `plain` without a function of the app's.
    fn get(&self, value: f64, plain: impl Fn(f64) -> SharedString) -> Option<SharedString> {
        match self.format.get() {
            None => Some(plain(value)),
            Some(ChartFormat(Format::Rust(f))) => Some(f(value)),
            Some(ChartFormat(Format::Js(_))) => {
                self.known.with(|k| k.get(&value.to_bits()).cloned())
            }
        }
    }

    /// Asks for the texts of what `values` gives, as it changes, for as long
    /// as the current owner lives.
    fn ask(&self, id: u64, values: impl Fn() -> Vec<f64> + 'static) {
        let (format, wanted) = (self.format, self.wanted);
        let calls = computed(move || matches!(format.get(), Some(ChartFormat(Format::Js(_)))));
        effect(move || {
            let values: Rc<[f64]> = match calls.get() {
                true => values().into(),
                false => return,
            };
            untracked(|| {
                if wanted.with(|w| w.get(&id) != Some(&values)) {
                    wanted.update(|w| {
                        Rc::make_mut(w).insert(id, values);
                    });
                }
            });
        });
        cleanup(move || {
            if let Some(mut all) = wanted.try_get() {
                Rc::make_mut(&mut all).remove(&id);
                wanted.try_set(all);
            }
        });
    }
}

/// What `texts` gives, or while it gives none, what it gave last: a new value's
/// text comes a JS turn after it.
fn last_known<T: Clone + Default + PartialEq + 'static>(
    text: impl Fn() -> Option<T> + 'static,
) -> Memo<T> {
    let last = stored(T::default());
    computed(move || {
        if let Some(text) = text() {
            last.replace(text);
        }
        last.get()
    })
}

// ---------------------------------------------------------------------------
// Chart

/// The props of [`Chart`].
#[derive(Debug, Clone, PartialEq, Props)]
#[props(generic)]
pub struct ChartProps {
    /// The rows, each an object with a field per series and one for `x`.
    pub data: Prop<Rows>,
    /// What each row is along their axis: a field with a category's name or a
    /// date's text, or a function of a row and its index giving it (in Rust
    /// of the index alone); on a `linear` scale and while `live`, a field
    /// with a number (default: the field `x`).
    #[prop(default = RowText::key("x"))]
    pub x: Prop<RowText>,
    /// The series, each a field of the rows; its place gives its shade, or its color.
    pub series: Prop<Vec<ChartSeries>>,
    /// `default`: the marks in shades of the text's color, and one light on what
    /// matters. `colored`: each series in a color of its own.
    #[prop(default)]
    pub variant: Prop<ChartVariant>,
    /// Which way the rows go: `horizontal` (default), from left to right with
    /// the bars standing up, or `vertical`, from top to bottom with the bars
    /// lying across: for bars only.
    #[prop(default = Axis::Horizontal)]
    pub layout: Prop<Axis>,
    /// The scale along the rows: by default `band` with bars, `linear` while
    /// `live`, else `point`.
    pub x_scale: Prop<Option<ChartScale>>,
    /// The scale of the values: `linear`, by default over round values.
    pub y_scale: Prop<Option<ChartScale>>,
    /// The text of a value: on the value axis, in the tooltip, on a bar,
    /// beside the newest point and on a reference line.
    pub format: Prop<Option<ChartFormat>>,
    /// The rows are a stream: the view follows the newest one, scrolling
    /// evenly as rows arrive. Turned off again, it holds the rows it shows
    /// while more arrive.
    #[prop(default)]
    pub live: Prop<bool>,
    /// How much of the rows' axis a `live` chart shows, in its units; without
    /// it, all the rows but the oldest, which leaves past the edge. The value
    /// scale then holds the rows in view.
    pub window: Prop<Option<f64>>,
    /// The field that says which row is which when the data, the order or the
    /// marks change (default: the row's text by `x`).
    pub row_key: Prop<Option<ChartRowKey>>,
    /// The rows inside the row at a path of keys, with the fields of `data`:
    /// such a row opens when it is pressed. `null` while they are not loaded,
    /// `[]` where the row does not open. Not while `live`.
    pub drilldown: Prop<Option<ChartDrilldown>>,
    /// The keys of the open rows, the outermost first; none shows `data`
    /// (controlled).
    pub drilldown_path: Prop<Option<Vec<SharedString>>>,
    /// The rows open at first, while `drilldownPath` is left out.
    #[prop(default)]
    pub default_drilldown_path: Prop<Vec<SharedString>>,
    /// Whether the marks move to a change (default true); without it, and with
    /// reduced motion, each change is there at once.
    #[prop(default = true)]
    pub animated: Prop<bool>,
    /// Whether the pointer, a finger and the keys show a row (default true).
    #[prop(default = true)]
    pub interactive: Prop<bool>,
    /// What screen readers call the chart.
    pub accessibility_label: Prop<Option<SharedString>>,
    /// Tailwind classes of the line, or with bars the band, at the row the
    /// user is on.
    pub cross_line_class: Prop<Option<SharedString>>,
    /// The style of that line or band, merged last.
    #[prop(default)]
    pub cross_line_style: Prop<Style>,
    /// The parts: marks, axes, a grid, a tooltip, a legend, a brush, reference
    /// lines.
    pub children: Prop<Children>,
}

/// What a [`Chart`] reports.
#[derive(Debug, Clone, PartialEq, Event)]
#[non_exhaustive]
pub enum ChartEvent {
    /// The user moved to another row, its index in the rows shown (`data`, or
    /// the open row's), or to none (`null`).
    #[args(index)]
    HoverChange(Option<u32>),
    /// The user opened a row or went back: the keys of the rows open then.
    #[args(drilldown_path, reason)]
    DrilldownPathChange(Vec<SharedString>, ChartDrilldownReason),
}

/// Where the rows are on a `linear` scale: at the numbers of the field `x`
/// names, or in a row where it is a function.
fn numbers_of(x: &RowText, rows: &Rows) -> Vec<f64> {
    match x {
        RowText::Key(key) => rows.column(key).unwrap_or_default().to_vec(),
        _ => (0..rows.len()).map(|i| i as f64).collect(),
    }
}

/// Follows a stream: the domain the view shows, and how long it takes to
/// move there.
fn follow_stream(props: &ChartProps, held: Signal<Option<Rows>>, live: Signal<Option<Live>>) {
    let (data, x, on, window) = (props.data, props.x, props.live, props.window);
    // When the newest row came, and its x.
    let newest = stored(None::<(f64, Instant)>);
    let interval = stored(1_000.0_f32);
    let timed = stored(false);
    effect(move || {
        let rows = data.get();
        let key = x.get();
        let xs = numbers_of(&key, &rows);
        let last = xs.iter().rev().copied().find(|v| v.is_finite());
        let window = window.get();
        if !on.get() {
            untracked(|| {
                let Some(shown) = live.get() else { return };
                // Paused: the rows it had, until data that does not go on
                // from them comes.
                if last.is_none_or(|l| l < shown.domain[1]) {
                    live.set(None);
                    held.set(None);
                    newest.replace(None);
                }
            });
            return;
        }
        untracked(|| {
            let Some(last) = last else {
                live.set(None);
                return;
            };
            let mut first = xs.iter().copied().filter(|v| v.is_finite());
            let oldest = first.next().unwrap_or(last);
            let lo = match window {
                Some(w) if w > 0.0 => last - w,
                _ => first.next().unwrap_or(oldest),
            };
            let resumed = held.with(Option::is_some);
            held.set(None);
            let at = now();
            let ms = match newest.get() {
                _ if resumed => 300.0,
                Some((was, when)) if last > was => {
                    let ms = at.duration_since(when).as_secs_f32() * 1_000.0;
                    // The usual interval, not the last one: a row that came
                    // early or late would change the pace of the next move.
                    let ms = ms.clamp(100.0, 5_000.0);
                    let known = interval.get();
                    let first = !timed.replace(true);
                    interval.replace(if first { ms } else { known * 0.8 + ms * 0.2 });
                    interval.get()
                }
                Some(_) => interval.get(),
                None => 0.0,
            };
            if newest.get().is_none_or(|(was, _)| was != last) {
                newest.replace(Some((last, at)));
            }
            live.set(Some(Live {
                domain: [lo, last],
                ms,
            }));
        });
    });
    // The rows a pause holds: the ones last shown while live.
    let shown = stored(None::<Rows>);
    effect(move || {
        if on.get() {
            shown.replace(Some(data.get()));
        } else if untracked(|| live.get().is_some() && held.with(Option::is_none)) {
            let rows = shown.with(|s| s.clone());
            untracked(|| held.set(rows));
        }
    });
}

/// A row the user came to: its index then, and in a stream its x, as the index
/// changes when the oldest rows leave.
#[derive(Debug, Clone, PartialEq)]
struct Picked {
    row: usize,
    x: Option<f64>,
    /// How many rows before it have the same x.
    after: usize,
    /// The rows open then.
    open: Rc<[Around]>,
    /// The rows of a stream pass under the pointer to this one, in so many
    /// milliseconds; 0: the user went there.
    passes: f32,
}

impl Picked {
    /// Its index now; none once it is past the view's edge.
    fn now(&self, positions: Memo<Rc<[f64]>>, live: Signal<Option<Live>>) -> Option<usize> {
        let (Some(x), Some(oldest)) = (self.x, live.with(|l| l.map(|l| l.domain[0]))) else {
            return Some(self.row);
        };
        positions.with(|xs| {
            let same = same_x(xs, x);
            let row = (same.start + self.after).min(same.end.checked_sub(1)?);
            (x >= oldest && same.contains(&row)).then_some(row)
        })
    }
}

/// The rows of a stream at `x`: a few readings may have the same time.
fn same_x(xs: &[f64], x: f64) -> Range<usize> {
    xs.partition_point(|v| *v < x)..xs.partition_point(|v| *v <= x)
}

/// Series over rows: lines, areas and bars with their axes, a tooltip, a
/// legend, reference lines, and a brush over the rows. Its parts are its
/// children, in any order; what comes later draws over what came before.
#[component]
pub fn Chart(props: ChartProps, cx: Scope<ChartEvent>) -> impl IntoElement {
    let t = theme();
    let vertical = computed(move || props.layout.get() == Axis::Vertical);
    let marks = signal(Vec::<MarkEntry>::new());
    let axes = signal(Vec::<AxisEntry>::new());
    let legends = signal(Vec::<Outside>::new());
    let overlays = signal(Vec::<Outside>::new());
    let live = signal(None::<Live>);
    let held = signal(None::<Rows>);
    follow_stream(&props, held, live);

    let top = computed(move || held.get().unwrap_or_else(|| props.data.get()));
    let named = signal(Named::default());
    let drill = Drill::new(
        Asked {
            drilldown: props.drilldown,
            path: props.drilldown_path,
            row_key: props.row_key,
            x: props.x,
        },
        props.default_drilldown_path.get_untracked(),
        top,
        move || props.live.get() || live.with(Option::is_some),
        named,
    );
    let rows = computed(move || drill.rows());
    // A JS function's names, of the last run that answered.
    let answered = signal(Answer {
        run: 0,
        rows: Rows::default(),
        texts: Rc::from([]),
    });
    let run = signal(0_u64);
    effect(move || {
        let (x, rows) = (props.x.get(), rows.get());
        let this = run.get_untracked() + 1;
        untracked(|| run.set(this));
        if matches!(x, RowText::Js(_)) {
            spawn(async move {
                let texts = x.texts(&rows).await;
                if untracked(|| run.try_get()) == Some(this) {
                    let texts: Rc<[SharedString]> = texts.iter().cloned().collect();
                    if drill.on.get_untracked() {
                        // A path is led through this level by them.
                        keep_names(named, x, rows.clone(), texts.clone());
                    }
                    let run = this;
                    answered.set(Answer { run, rows, texts });
                }
            });
        }
    });
    let names = Names::new(props.row_key, props.x, rows, answered, run);
    let data = Data {
        series: props.series,
        rows,
        marks,
    };
    let plot_size = signal(Size::<Points>::default());
    // The plot's length along the rows and along the values, 0 before its
    // first layout.
    let lengths = computed(move || {
        let size = plot_size.get();
        let (w, h) = (f64::from(size.width.0), f64::from(size.height.0));
        if vertical.get() { [h, w] } else { [w, h] }
    });
    let has_bars = computed(move || marks.with(|m| m.iter().any(|m| m.kind == MarkKind::Bar)));
    let slots = computed(move || data.bars().iter().map(|b| b.slot + 1).max().unwrap_or(0));
    // A domain that is no two numbers is none.
    let given = move |scale: Prop<Option<ChartScale>>| match scale.get() {
        Some(ChartScale::Linear {
            domain: Some([a, b]),
            reverse,
        }) if !(a.is_finite() && b.is_finite()) => Some(ChartScale::Linear {
            domain: None,
            reverse,
        }),
        scale => scale,
    };
    let lay_band = move |band: &BandScale| {
        // A band per row, or per category of the app's `domain`.
        let len = match &band.domain {
            Some(names) => names.iter().collect::<HashSet<_>>().len(),
            None => rows.with(Rows::len),
        };
        Lay::Band {
            len: band.band_count.map_or(len, |c| len.max(c as usize)),
            inner: f64::from(band.padding_inner.0),
            outer: f64::from(band.padding_outer.0),
            most: band
                .max_band_width
                .map_or(f64::INFINITY, |w| f64::from(w.0)),
            group: f64::from(band.group_padding.0),
        }
    };
    let row_scale = computed(move || {
        let mut band = match given(props.x_scale) {
            Some(ChartScale::Band(band)) => band,
            Some(scale) => return scale,
            None if live.with(Option::is_some) => {
                return ChartScale::Linear {
                    domain: live.get().map(|l| l.domain),
                    reverse: false,
                };
            }
            None if has_bars.get() || vertical.get() => {
                let mut band = BandScale::default();
                band.padding_inner = percentage(0.3);
                band.padding_outer = percentage(0.15);
                band.max_band_width = Some(px(BAR_MOST * slots.get().max(1) as f32));
                band
            }
            None => return ChartScale::Point { reverse: false },
        };
        // The gap between the bars of a band, from points to a share of each
        // one's place, unless the app says one.
        if band.group_padding.0 <= 0.0 && slots.get() > 1 {
            let place = Place {
                scale: lay_band(&band),
                reverse: false,
            };
            let (count, gap) = (slots.get() as f64, f64::from(t.length(CHART_BAR_GAP).0));
            let width = place.band(lengths.get()[0]);
            let share = if width > 0.0 {
                gap * count / (width + gap)
            } else {
                0.0
            };
            band.group_padding = percentage(share.min(0.5) as f32);
        }
        ChartScale::Band(band)
    });
    let positions = computed(move || -> Rc<[f64]> {
        match row_scale.get() {
            ChartScale::Linear { .. } => rows.with(|r| numbers_of(&props.x.get(), r)).into(),
            _ => Rc::from([]),
        }
    });
    let row_place = computed(move || {
        let len = rows.with(Rows::len);
        match row_scale.get() {
            ChartScale::Point { reverse } => Place {
                scale: Lay::Point { len },
                reverse,
            },
            ChartScale::Band(band) => Place {
                scale: lay_band(&band),
                reverse: band.reverse,
            },
            ChartScale::Linear { domain, reverse } => {
                let [a, b] = domain.unwrap_or_else(|| {
                    positions
                        .with(|xs| extent(xs.iter().copied()))
                        .unwrap_or([0.0, 1.0])
                });
                Place::linear([a.min(b), a.max(b)], reverse)
            }
        }
    });
    let warned = stored(false);
    effect(move || {
        let banded = matches!(row_place.get().scale, Lay::Band { .. });
        if has_bars.get() && !banded && !warned.replace(true) {
            log::warn!(
                "a `ChartBar` draws only on a `band` `xScale`, so nothing in a `live` `Chart`"
            );
        }
    });

    // The values' domain: round values around what the marks draw and the
    // reference lines, or the app's.
    let texts = Texts::new(props.format);
    let ctx_line = move || line_height(t.length(CHART_FONT_SIZE)).0;
    let count = computed(move || {
        axes.with(|all| {
            all.iter()
                .filter(|a| along_x(a.placement.get()) == vertical.get())
                .find_map(|a| a.ticks.get())
        })
        .unwrap_or(TICKS)
    });
    let areas = computed(move || Rc::new(data.areas()));
    let reference_lines = signal(Vec::<ReferenceEntry>::new());
    let own_domain = computed(move || match given(props.y_scale) {
        Some(ChartScale::Linear { domain, .. }) => domain.map(|[a, b]| [a.min(b), a.max(b)]),
        _ => None,
    });
    // With a `window`, the rows from here on count: those in view, and the one
    // before them, whose line comes in at the edge.
    let first_shown = computed(move || {
        let windowed = props.window.get().is_some_and(|w| w > 0.0);
        if !windowed || live.with(Option::is_none) {
            return None;
        }
        let [lo, _] = row_place.get().ends()?;
        let before = positions.with(|xs| {
            let before = xs.iter().copied().filter(|x| *x <= lo);
            before.reduce(f64::max)
        });
        Some(before.unwrap_or(lo))
    });
    let spread = computed(move || {
        let areas = areas.get();
        let shown = first_shown.get().and_then(|from| {
            positions.with(|xs| data.extent(&areas, |i| xs.get(i).is_some_and(|x| *x >= from)))
        });
        let marks = shown.or_else(|| data.extent(&areas, |_| true));
        let lines = reference_lines.with(|l| extent(l.iter().filter_map(|l| l.rest.get())));
        join(marks, lines)
    });
    let thin = computed(move || {
        let slots = slots.get().max(1);
        match lengths.get()[0] {
            length if length > 0.0 => row_place
                .get()
                .bar(0, 0, slots, length)
                .is_none_or(|(_, thick)| thick < LABELED_BAR),
            // Before the first layout: more than any chart has the room for.
            _ => rows.with(Rows::len) * slots > 1_000,
        }
    });
    let labeled = computed(move || {
        let wanted = marks.with(|m| {
            m.iter()
                .any(|m| m.look.is_some_and(|look| look.label.get()))
        });
        wanted && !thin.get()
    });
    // The values whose texts the scale leaves room for: the light's tag is past
    // the end of a bar that lies across.
    let ends = computed(move || {
        let tagged = vertical.get() && props.variant.get() == ChartVariant::Default;
        let makes_room = labeled.get() || tagged && has_bars.get();
        match makes_room && vertical.get() && own_domain.with(Option::is_none) {
            true => spread.get(),
            false => None,
        }
    });
    let domain = computed(move || -> [f64; 2] {
        if let Some(own) = own_domain.get() {
            return own;
        }
        let [lo, hi] = spread.get().unwrap_or([0.0, 1.0]);
        let (mut lo, mut hi) = match (lo == hi, lo) {
            (false, _) => (lo, hi),
            (true, 0.0) => (0.0, 1.0),
            (true, v) => (v - v.abs() * 0.1, v + v.abs() * 0.1),
        };
        if labeled.get() || ends.with(Option::is_some) {
            // Room for the labels at the ends of the longest bars.
            let (weight, sides) = match labeled.get() {
                true => (400, 2.0 * LABEL_GAP),
                false => (600, highlight::BESIDE_BAR),
            };
            let step = tick_step(lo, hi, count.get());
            let width = |v: f64| {
                let text = texts.exact(v, step).unwrap_or_default();
                measure_text(
                    &format!("{weight} {}px system-ui", t.length(CHART_FONT_SIZE).0),
                    &text,
                )
                .0
            };
            let need = if vertical.get() {
                width(lo).max(width(hi))
            } else {
                ctx_line()
            };
            // Before the first layout, about what there will be.
            let length = match lengths.get()[1] {
                l if l > 0.0 => l,
                _ => f64::from(t.length(CHART_HEIGHT).0) * 0.85,
            };
            let share = (f64::from(need + sides) / length).min(0.4);
            let more = (hi - lo) * share / (1.0 - share);
            hi += if hi > 0.0 { more } else { 0.0 };
            lo -= if lo < 0.0 { more } else { 0.0 };
        }
        let step = tick_step(lo, hi, count.get());
        // Ends on a round value stay there, however it is written in binary.
        [
            nth((lo / step + 1e-9).floor(), step),
            nth((hi / step - 1e-9).ceil(), step),
        ]
    });
    let step = computed(move || {
        let [lo, hi] = domain.get();
        tick_step(lo, hi, count.get())
    });
    let ticks = computed(move || -> Rc<[f64]> {
        let [lo, hi] = domain.get();
        multiples(lo, hi, step.get()).into()
    });
    let value_reverse = computed(move || {
        matches!(
            props.y_scale.get(),
            Some(ChartScale::Linear { reverse: true, .. })
        )
    });
    let value_place = computed(move || Place::linear(domain.get(), value_reverse.get()));
    let value_scale = move || ChartScale::Linear {
        domain: Some(domain.get()),
        reverse: value_reverse.get(),
    };
    let bars = computed(move || {
        let gap = f64::from(t.length(CHART_BAR_GAP).0);
        Rc::new(pile(data, domain.get(), gap, lengths.get()[1]))
    });

    let bleed = computed(move || {
        // A stroke along an edge, and half of a dot there.
        let edge = t
            .length(CHART_LINE_WIDTH)
            .max(t.length(CHART_DOT_SIZE) / 2.0)
            .0;
        let live = live.with(Option::is_some);
        let sides = match given(props.x_scale) {
            // Past the sides a mark draws a few points for its strokes: a
            // view that scrolls shows none of it.
            _ if live => Some(0.0),
            Some(ChartScale::Linear { domain, .. }) => domain.map(|_| edge),
            _ => None,
        };
        let ends = own_domain.with(Option::is_some).then_some(edge);
        // Where nothing passes an edge, a curve's swing over it.
        let swing = move |bleed: Option<f32>, free: f32| bleed.unwrap_or(free);
        (sides.is_some() || ends.is_some()).then(|| Bleed {
            sides: swing(sides, 8.0),
            ends: swing(ends, if live { 8.0 } else { 32.0 }),
            cut: [sides.is_some(), ends.is_some()],
        })
    });
    let tags = signal(Vec::<TagEntry>::new());

    // The room around the plot, from the axes' texts, the legend's height
    // and the tags' texts: known when the chart is made, so the plot is laid
    // out once.
    let widest = stored([0.0_f32; 4]);
    let columns = computed(move || {
        let mut beside = Beside::default();
        let mut left = 0.0_f32;
        let mut bottom = 0.0_f32;
        axes.with(|all| {
            for a in all {
                let side = match a.placement.get() {
                    Placement::Top => &mut beside.top,
                    Placement::Right => &mut beside.right,
                    Placement::Bottom => &mut bottom,
                    Placement::Left => &mut left,
                };
                *side = side.max(a.room.get());
            }
        });
        tags.with(|all| {
            for tag in all {
                let column = match tag.kind {
                    TagKind::EndLabel => &mut beside.end_label,
                    TagKind::ReferenceLine => &mut beside.reference_line,
                };
                let width = tag.width.get().filter(|w| *w > 0.0);
                *column = column.max(width.map_or(0.0, |w| w + TAG_GAP));
            }
        });
        // A stream's texts change as it runs. Were the room to follow them
        // both ways, each change would lay the plot out again, and a new
        // width ends the scroll where it is: the room only grows.
        let all = [
            &mut beside.right,
            &mut beside.end_label,
            &mut beside.reference_line,
            &mut left,
        ];
        let mut kept = widest.get();
        let live = live.with(Option::is_some);
        for (room, kept) in all.into_iter().zip(&mut kept) {
            if live {
                *room = room.max(*kept);
            }
            *kept = *room;
        }
        widest.replace(kept);
        (beside, left, bottom)
    });

    let picked = signal(None::<Picked>);
    let user = User {
        interactive: props.interactive,
        focused: signal(false),
        over: stored(None),
        by: stored(By::Mouse),
    };
    // The row nearest to `at` in the plot.
    let row_under = move |at: Point<Points>| {
        let along = f64::from(if vertical.get() { at.y.0 } else { at.x.0 });
        let (place, length) = (row_place.get(), lengths.get()[0]);
        let off = |i: usize| {
            let value = value_of_row(place, positions, i)?;
            Some((i, (place.at(value, length) - along).abs()))
        };
        let all = (0..rows.with(Rows::len)).filter_map(off);
        all.min_by(|a, b| a.1.total_cmp(&b.1)).map(|(i, _)| i)
    };
    let row_now = move |p: &Picked| match drill.on.get() {
        true => {
            let len = rows.with(Rows::len);
            user.row((p.row, &p.open), drill, len, names, row_under)
        }
        false => p.now(positions, live),
    };
    let hovered = computed(move || row_now(&picked.get()?));
    let tooltips = signal(0_u32);
    let dots = signal(Vec::<hover::DotEntry>::new());
    let own_cross = move || {
        let styled = props.cross_line_style.with(|s| *s != Style::default());
        styled || props.cross_line_class.with(Option::is_some)
    };
    let shown_hover = {
        let wanted = computed(move || {
            let dotted =
                || dots.with(|all| all.iter().any(|d| d.style.with(|s| *s != Style::default())));
            tooltips.get() > 0 || own_cross() || dotted()
        });
        let length = move |along: bool| {
            let size = plot_size.get();
            f64::from(if along == vertical.get() {
                size.height.0
            } else {
                size.width.0
            })
        };
        let idle = move || hovered.with(Option::is_none);
        let level = computed(|| false);
        let upright = computed(move || !vertical.get());
        let along = hover::Shown::new(row_place, move || length(true), level, live, idle);
        let across = hover::Shown::new(value_place, move || length(false), upright, live, idle);
        hover::Hover::new(t, picked, row_now, wanted, [along, across], move |i| {
            value_of_row(row_place.get(), positions, i)
        })
    };
    // The row the user is on is `index` now, of whichever rows are shown.
    let lands = move |index: Option<usize>, passes: f32| {
        picked.set(index.map(|row| {
            let x = untracked(|| {
                live.with(Option::is_some)
                    .then(|| positions.with(|xs| xs.get(row).copied()))?
            });
            Picked {
                row,
                x,
                after: x.map_or(0, |x| {
                    untracked(|| positions.with(|xs| row - same_x(xs, x).start))
                }),
                open: drill.open.get_untracked(),
                passes,
            }
        }));
        // A held chart's rows are not the app's any more: its row there.
        let index = match (index, untracked(|| held.get())) {
            (Some(i), Some(held)) => {
                let x = props.x.get_untracked();
                let at = numbers_of(&x, &held).get(i).copied();
                let now = props.data.with_untracked(|rows| numbers_of(&x, rows));
                now.iter().position(|v| Some(*v) == at)
            }
            (index, _) => index,
        };
        cx.emit(ChartEvent::HoverChange(index.map(|i| i as u32)));
    };
    let land = move |index: Option<usize>| lands(index, 0.0);
    let to_row = move |index: Option<usize>| {
        if hovered.get_untracked() != index {
            land(index);
        }
    };
    // With other rows under it, the pointer is on another one.
    effect(move || {
        let (row, open) = (hovered.get(), drill.open.get());
        untracked(|| {
            let Some(p) = picked.get().filter(|_| drill.on.get()) else {
                return;
            };
            if Some(p.row) != row || !drill::same(&p.open, &open) {
                land(row);
            } else if p.open != open {
                picked.set(Some(Picked { open, ..p }));
            }
        });
    });
    let change = move |path: Vec<SharedString>, reason: ChartDrilldownReason| {
        cx.emit(ChartEvent::DrilldownPathChange(path, reason));
    };
    let inside = drill.follow(
        move || names.key(hovered.get()?),
        change,
        move |row| {
            // A finger rests on no row: the one it asked for shows until its
            // rows come.
            if user.by.get() == By::Finger {
                to_row(Some(row));
            }
        },
    );
    let highlights = signal(Vec::<HighlightEntry>::new());
    let ctx = ChartContext {
        t,
        animated: props.animated,
        interactive: props.interactive,
        drill,
        hovered,
        inside,
        ids: computed(move || names.ids(drill.around())),
        notches: signal(Vec::new()),
        vertical,
        data,
        series: props.series,
        rows,
        names,
        positions,
        areas,
        tags,
        reference_lines,
        brushes: signal(Vec::new()),
        beside: computed(move || columns.get().0),
        axes,
        legends,
        overlays,
        tooltips,
        next_id: stored(0),
        row_place,
        value_place,
        ticks,
        empty: computed(move || spread.with(Option::is_none) && own_domain.with(Option::is_none)),
        bars,
        room: signal([0.0; 4]),
        step,
        texts,
        plot: plot_size,
        hover: shown_hover,
        dots,
        variant: props.variant,
        plain: HighlightEntry::plain(),
        line_light: computed(move || highlight::line_light(t)),
        highlights,
        named_row: computed(move || highlight::named_row(highlights, names)),
        hand: signal(None),
        live,
        bleed,
        thin,
    };
    provide_context(ctx);
    provide_context(BarLabels(computed(move || bar_labels(ctx))));
    let root = element_ref();
    morph::Morph::provide(ctx, root);
    // The row the user is on: for the tooltip, and for screen readers without
    // one.
    texts.ask(ctx.id(), move || {
        let Some(i) = hovered.get().or_else(|| shown_hover.row.get()) else {
            return Vec::new();
        };
        let keys = ctx.all_keys();
        let values = keys
            .iter()
            .filter_map(|(key, _)| data.values(key, |v| v.get(i).copied()));
        values.filter(|v| v.is_finite()).collect()
    });

    let legend_height = signal(HashMap::<bool, f32>::new());
    let legend_top = signal(Vec::<(u64, bool)>::new());
    provide_context(LegendPlaces(legend_top));
    let legend_room = move |top: bool| {
        if !legend_top.with(|l| l.iter().any(|(_, at)| *at == top)) {
            return 0.0;
        }
        let height = legend_height.with(|h| h.get(&top).copied());
        height.unwrap_or_else(|| ctx.line()) + t.length(SPACING).0 * 3.0
    };
    let gutters = computed(move || {
        let (beside, left, bottom) = columns.get();
        // The labels beside the plot reach half a line past its ends, a tag
        // half its height.
        let mut half = 0.0_f32;
        if beside.right.max(left) > 0.0 {
            half = ctx.line() / 2.0;
        }
        let tagged = beside.end_label.max(beside.reference_line) > 0.0;
        let mut room = [beside.top, 0.0, bottom, left];
        if vertical.get() {
            // A reference line's tag is above the bars, centered on its value.
            room[1] = beside.right.max(beside.reference_line / 2.0);
            room[3] = left.max(beside.reference_line / 2.0);
            room[0] += if tagged { ctx.tag() + LABEL_GAP } else { 0.0 };
        } else {
            room[1] = beside.right + beside.end_label + beside.reference_line;
            half = if tagged {
                half.max(ctx.tag() / 2.0)
            } else {
                half
            };
        }
        room[0] = room[0].max(half);
        room[2] = room[2].max(half);
        room[0] = room[0].max(beside.top + ctx.light_room());
        room[0] += legend_room(true);
        room[2] += legend_room(false);
        room.map(|r| px(r.ceil()))
    });
    effect(move || {
        let room = gutters.get().map(|r| r.0);
        untracked(|| {
            if ctx.room.get() != room {
                ctx.room.set(room);
            }
        });
    });
    let frame = move |s: StyleRefinement| {
        let [top, right, bottom, left] = gutters.get();
        s.top(top).right(right).bottom(bottom).left(left)
    };

    // The app's JS `drilldown` answers in the next JS turn, and its `x` for the
    // rows that brings in the one after: the chart shows then, with the rows
    // that are open at first.
    let once = stored(false);
    let led = computed(move || {
        let named = || drill.open.with(|open| open.is_empty()) || !names.waits.get();
        if !drill.waits.get() && named() {
            once.replace(true);
        }
        once.get()
    });
    // So does its `format`: the chart shows then too, rather than move when the
    // room its texts need is known.
    // A part that comes later does not hide it again: its own texts alone are to
    // come. All the first ones are there once the plot has its size.
    texts.ask(ctx.id(), move || ends.get().into_iter().flatten().collect());
    let came = stored(false);
    let seen = computed(move || {
        let wide = |v: f64| texts.exact(v, 1.0).is_some();
        let known = led.get()
            && axes.with(|all| all.iter().all(|a| a.ready.get()))
            && tags.with(|all| all.iter().all(|t| t.width.with(Option::is_some)))
            && ends.get().is_none_or(|ends| ends.into_iter().all(wide));
        if known && ctx.made() {
            came.replace(true);
        }
        known || came.get()
    });
    let seen = move || if seen.get() { 1.0 } else { 0.0 };

    let motion = move || {
        // A stream's view moves evenly for as long as the next row takes.
        live.get().filter(|l| l.ms > 0.0).map(|l| PlotMotion {
            update: Some(Timing::new(l.ms, Easing::Linear)),
            ..PlotMotion::default()
        })
    };
    let has_tooltip = move || ctx.marks_row();
    let cross = move || {
        let s = StyleRefinement::default();
        let look = match row_place.get().scale {
            _ if !has_tooltip() => s,
            // The row's whole band, behind the bars.
            Lay::Band { .. } if vertical.get() => s.h_full().bg(t.color(MUTED)),
            Lay::Band { .. } => s.w_full().bg(t.color(MUTED)),
            _ if vertical.get() => s.h(px(1.0)).bg(t.color(BORDER)),
            _ => s.w(px(1.0)).bg(t.color(BORDER)),
        };
        over(look, props.cross_line_style.get())
    };
    let name = props.accessibility_label;
    let act = drill::hands(ctx, user, name, change, land);
    let base_row = stored(None::<usize>);
    // A finger on the chart, and whether the plot follows it.
    let finger = stored(None::<hover::Hand>);
    let scrubs = stored(false);
    // The pointer moves in this turn: a new row then is its own, else the keys'.
    let moves = stored(false);
    let hand_at = move |hand: Option<hover::Hand>| {
        if ctx.hand.get_untracked() != hand {
            ctx.hand.set(hand);
        }
    };
    // The row of a stream, whose x only grows, that is nearest to `at`.
    let nearest = move |at: Point<Points>| {
        let [lo, hi] = row_place.get().ends()?;
        let width = f64::from(plot_size.get().width.0).max(1.0);
        let x = lo + f64::from(at.x.0) / width * (hi - lo);
        positions.with(|xs| {
            let after = xs.partition_point(|v| *v < x);
            let all = after.saturating_sub(1)..(after + 1).min(xs.len());
            all.min_by(|a, b| (xs[*a] - x).abs().total_cmp(&(xs[*b] - x).abs()))
        })
    };
    // A drag holds the row, and the tooltip with it.
    let drags = stored(false);
    // A stream passes under a mouse that rests: another row is there then.
    effect(move || {
        let (now, _) = (live.get(), positions.get());
        untracked(|| {
            let mouse = ctx.hand.get().filter(|h| !h.finger && !drags.get());
            let (Some(now), Some(mouse), Some(_)) = (now, mouse, picked.get()) else {
                return;
            };
            let row = nearest(mouse.at);
            if row.is_some() && row != hovered.get() {
                lands(row, now.ms);
            }
        });
    });
    let plot_ref = element_ref();
    let act = move |what: Act| {
        // The tooltip goes beside the row, not where the mouse was.
        if matches!(what, Act::Step(_)) {
            hand_at(None);
        }
        act(what);
    };
    drill::keys(ctx, user, act);
    let traced = stored(false);
    let plot = base::plot()
        .element_ref(&plot_ref)
        .data(move || rows.get())
        .x(move || {
            matches!(row_scale.get(), ChartScale::Linear { .. }).then(|| match props.x.get() {
                RowText::Key(key) => RowAccessor::key(key),
                _ => RowAccessor::from_fn(|i| i as f64),
            })
        })
        .x_scale(move || {
            Some(if vertical.get() {
                value_scale()
            } else {
                row_scale.get()
            })
        })
        .y_scale(move || {
            Some(if vertical.get() {
                row_scale.get()
            } else {
                value_scale()
            })
        })
        .motion(motion)
        .interactive(props.interactive)
        .accessibility_label(move || drill::label(ctx, name))
        .accessibility_value(move || {
            let i = hovered.get()?;
            Some(PlotAccessibilityValue {
                text: Some(row_words(ctx, i)),
                ..PlotAccessibilityValue::default()
            })
        })
        .accessibility_actions(move || drill::actions(ctx, user))
        .on_accessibility_action(move |name: &str| {
            if let Some(what) = drill::action(ctx, user, name) {
                act(what);
            }
        })
        .on_hover_change(move |index: &Option<u32>| {
            let index = index.map(|i| i as usize);
            // The row `nsh/base` holds may be of another level by now, so with a
            // `drilldown` the chart finds the mouse's and the keys' row itself.
            // A finger starts anew each time.
            if drill.on.get_untracked() {
                let on = index.is_some() && finger.with(|f| f.is_some());
                if on {
                    scrubs.replace(true);
                    user.by.replace(By::Finger);
                    hand_at(finger.get());
                }
                if traced.replace(on) || on {
                    to_row(index);
                }
                return;
            }
            // From the keys or a screen reader, which have no place, or from the
            // finger. One that leaves keeps the tooltip where it is while it
            // fades.
            if index.is_some() && !moves.get() {
                scrubs.replace(finger.with(|f| f.is_some()));
                hand_at(finger.get());
            }
            let was = base_row.replace(index);
            let on = hovered.get_untracked();
            // `nsh/base` counts from the row it was on, which the stream took
            // from under it: a step of the keys goes on from the row shown.
            let index = match (index, was, on) {
                (Some(i), Some(was), Some(on)) if on != was && i != on && i.abs_diff(was) == 1 => {
                    Some((on + i).saturating_sub(was))
                }
                _ => index,
            };
            // The oldest rows of a stream are past the view's edge: the keys go
            // through those that show.
            let oldest = live.with_untracked(|l| l.map(|l| l.domain[0]));
            let index = match (index, oldest) {
                (Some(i), Some(oldest)) => {
                    let first = positions.with_untracked(|xs| xs.partition_point(|v| *v < oldest));
                    Some(i.max(first))
                }
                _ => index,
            };
            to_row(index);
        })
        .on_mouse_move(move |e: &MouseEvent| {
            user.over.replace(Some(e.position));
            user.by.replace(By::Mouse);
            drags.replace(e.pressed_button.is_some());
            if drags.get() || !props.interactive.get_untracked() {
                return;
            }
            hand_at(Some(hover::Hand {
                at: e.position,
                finger: false,
            }));
            // The plot says its new row at the end of the turn.
            if !moves.replace(true) {
                spawn(async move {
                    moves.replace(false);
                });
            }
            // In a stream the row `nsh/base` holds may be another one by now.
            if live.with_untracked(Option::is_some) {
                to_row(untracked(|| nearest(e.position)));
            } else if drill.on.get_untracked() {
                to_row(untracked(|| row_under(e.position)));
            }
        })
        .on_mouse_leave(move |_: &MouseEvent| {
            user.over.replace(None);
            if live.with_untracked(Option::is_some) || drill.on.get_untracked() {
                to_row(None);
            }
        })
        .on_layout(move |b: &Bounds<Points>| {
            if plot_size.get_untracked() != b.size {
                plot_size.set(b.size);
            }
        })
        .absolute()
        .style_with(move |s| frame(s).opacity(seen()))
        .child(hover::cross(ctx, true, props.cross_line_class, cross))
        .child(drill::press(ctx, user, act, row_under, plot_ref))
        .child(props.children)
        .child(highlight::plain(ctx))
        .child(hover::cross(ctx, false, props.cross_line_class, cross))
        .child(hover::dots(ctx));

    let root_class = move || {
        Some(
            Classes::new()
                .push("w-full")
                .length("", "h", t.length(CHART_HEIGHT))
                .build(),
        )
    };
    // The plot takes the finger for itself and says only which row it is on.
    let follow = move |e: &TouchEvent| {
        let on = e.points.iter().find(|p| p.changed);
        let on = on.filter(|_| matches!(e.phase, TouchPhase::Start | TouchPhase::Move));
        let on = on.map(|p| hover::Hand {
            at: p.location,
            finger: p.pointer_type == PointerType::Touch,
        });
        finger.replace(on);
        if on.is_none() {
            scrubs.replace(false);
        } else if scrubs.get() {
            hand_at(on);
        }
    };
    let plot = user.focus(plot, move || {
        if drill.on.get_untracked() {
            to_row(None);
        }
    });
    view()
        .element_ref(&root)
        .relative()
        .app_class(root_class)
        .when(!is_desktop(), |root| root.on_touch(follow))
        .child(plot)
        .child(
            view()
                .absolute()
                .style_with(move |s| frame(s).opacity(seen()))
                .direction(LayoutDirection::Ltr)
                .pointer_events(PointerEvents::BoxNone)
                .child(each(
                    move || overlays.get(),
                    |o| o.id,
                    |o, _| (o.get_untracked().build)(),
                )),
        )
        .child(each(
            move || legends.get(),
            |o| o.id,
            move |o, _| {
                let o = o.get_untracked();
                let top =
                    move || legend_top.with(|l| l.iter().any(|(id, top)| *id == o.id && *top));
                view()
                    .absolute()
                    .left(px(0.0))
                    .right(px(0.0))
                    .style_with(move |s| {
                        if top() {
                            s.top(px(0.0))
                        } else {
                            s.bottom(px(0.0))
                        }
                    })
                    .on_layout(move |b: &Bounds<Points>| {
                        let (top, h) = (untracked(top), b.size.height.0);
                        if legend_height.with_untracked(|l| l.get(&top) != Some(&h)) {
                            legend_height.update(|l| {
                                l.insert(top, h);
                            });
                        }
                    })
                    .child((o.build)())
            },
        ))
}

/// Which legends are above the plot, for the room they take.
#[derive(Clone, Copy)]
struct LegendPlaces(Signal<Vec<(u64, bool)>>);

/// A series' bars, row by row.
#[derive(Clone)]
struct BarRows {
    item: BarItem,
    /// The values each bar goes from and to, as drawn; none, NaN.
    spans: Rc<[[f64; 2]]>,
    /// Where a bar ends its stack: the stack's total there; else NaN.
    totals: Rc<[f64]>,
}

/// The same numbers, NaN too.
impl PartialEq for BarRows {
    fn eq(&self, other: &Self) -> bool {
        let same = |a: &[f64], b: &[f64]| {
            a.len() == b.len() && a.iter().zip(b).all(|(a, b)| a.to_bits() == b.to_bits())
        };
        self.item == other.item
            && same(self.spans.as_flattened(), other.spans.as_flattened())
            && same(&self.totals, &other.totals)
    }
}

/// The bars over a value scale of `domain`, `length` points long: positive
/// values pile up from 0 and negative ones down, `gap` points between two.
fn pile(data: Data, [lo, hi]: [f64; 2], gap: f64, length: f64) -> Vec<BarRows> {
    let bars = data.bars();
    let rows = data.rows.with(Rows::len);
    let gap = if length > 0.0 {
        gap * (hi - lo) / length
    } else {
        0.0
    };
    let slots = bars.iter().map(|b| b.slot + 1).max().unwrap_or(0);
    let values: Vec<Vec<f64>> = bars
        .iter()
        .map(|b| data.values(&b.key, <[f64]>::to_vec))
        .collect();
    // The last bar of each stack, row by row, below and above 0.
    let mut last = vec![[None::<usize>; 2]; slots * rows];
    for (i, (bar, values)) in bars.iter().zip(&values).enumerate() {
        for (row, v) in values.iter().enumerate() {
            if v.is_finite() && *v != 0.0 {
                last[bar.slot * rows + row][usize::from(*v > 0.0)] = Some(i);
            }
        }
    }
    let mut sums = vec![[0.0_f64; 2]; slots * rows];
    bars.into_iter()
        .zip(values)
        .enumerate()
        .map(|(i, (item, values))| {
            let slot = item.slot * rows;
            let mut spans = vec![[f64::NAN; 2]; rows];
            let mut totals = vec![f64::NAN; rows];
            for (row, &v) in values.iter().enumerate() {
                if !v.is_finite() || v == 0.0 {
                    continue;
                }
                let side = usize::from(v > 0.0);
                let from = sums[slot + row][side];
                let to = from + v;
                sums[slot + row][side] = to;
                // The gap is taken from the bar: its end stays its value.
                let start = if from == 0.0 {
                    0.0
                } else {
                    from + v.signum() * gap.min(v.abs() / 2.0)
                };
                let (start, end) = (start.clamp(lo, hi), to.clamp(lo, hi));
                spans[row] = [start, end];
                if last[slot + row][side] == Some(i) {
                    totals[row] = to;
                }
            }
            BarRows {
                item,
                spans: spans.into(),
                totals: totals.into(),
            }
        })
        .collect()
}

fn extent(values: impl IntoIterator<Item = f64>) -> Option<[f64; 2]> {
    values
        .into_iter()
        .filter(|v| v.is_finite())
        .fold(None, |e, v| match e {
            None => Some([v, v]),
            Some([lo, hi]) => Some([v.min(lo), v.max(hi)]),
        })
}

/// What a screen reader hears of row `i`, which the user is on: its name, each
/// series' value, and whether it opens.
fn row_words(ctx: ChartContext, i: usize) -> SharedString {
    let mut words = ctx.names.get(i).unwrap_or_default().to_string();
    ctx.series.with(|all| {
        for s in all {
            let value = ctx.data.values(&s.key, |v| v.get(i).copied());
            let text = value
                .filter(|v| v.is_finite())
                .and_then(|v| ctx.value_text(v));
            if let Some(text) = text {
                words.push_str(&format!(", {} {text}", s.label));
            }
        }
    });
    if ctx.inside.with(Inside::opens) {
        words.push_str(&format!(", {}", labels::text(Label::ChartCanOpen)));
    }
    words.into()
}

// ---------------------------------------------------------------------------
// The grid and the axes

/// The props of [`ChartGrid`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct ChartGridProps {
    /// About how many lines (default: one per tick of the value axis).
    pub ticks: Prop<Option<u32>>,
    /// Tailwind classes of the lines (`stroke-*`).
    pub line_class: Prop<Option<SharedString>>,
    /// The style of the lines, merged last.
    #[prop(default)]
    pub line_style: Prop<Style>,
}

/// Lines across a [`Chart`] at round values.
#[component]
pub fn ChartGrid(props: ChartGridProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let Some(chart) = ChartContext::of("ChartGrid") else {
        return view();
    };
    let lines = computed(move || {
        let Some([lo, hi]) = chart.value_place.get().ends() else {
            return Vec::new();
        };
        match props.ticks.get() {
            Some(count) => multiples(lo, hi, tick_step(lo, hi, count)),
            None => chart.ticks.get().to_vec(),
        }
    });
    let Some(morph) = morph::Morph::of() else {
        return view();
    };
    let id = chart.id();
    chart.add_notches(id, computed(|| true), move || {
        lines.with(|all| all.iter().map(|v| notch(id, At::Value(*v))).collect())
    });
    let look = move || {
        let look = chart.line_look(chart.t.color(CHART_GRID), px(1.0));
        over(look, props.line_style.get())
    };
    let along = move |x: bool| {
        Some(if x == chart.vertical.get() {
            lines.get()
        } else {
            vec![]
        })
    };
    // A stream's move with its scale on the platform's animator.
    let live = move || chart.live.with(Option::is_some);
    let streams = move || {
        base::grid()
            .x(move || along(true))
            .y(move || along(false))
            .app_class(props.line_class)
            .inline_style(look)
    };
    layer().child(when(live, streams).otherwise(move || {
        layer()
            .app_class(props.line_class)
            .inline_style(look)
            .child(morph::ticks::grid(chart, morph, id))
    }))
}

/// A line at `at`, or a label once it has its text.
fn notch(of: u64, at: At) -> Notch {
    let key = match at {
        // -0 is 0.
        At::Value(v) | At::Number(v) => (v + 0.0).to_bits(),
        At::Row(row) => row,
        At::Level { .. } | At::Height(_) => 0,
    };
    Notch {
        of,
        key,
        at,
        text: SharedString::default(),
        width: 0.0,
    }
}

/// A part's own box over the whole plot.
fn layer() -> View {
    view()
        .absolute()
        .inset(px(0.0))
        .pointer_events(PointerEvents::BoxNone)
}

/// How much of a mark shows outside a brush.
const OUTSIDE: f32 = 0.35;

/// How far past the chart's room a mark still draws: a dot, half a stroke.
const MARK_ROOM: f32 = 8.0;

/// A mark's box over the plot, whose drawing fades outside the chart's brush:
/// a mask, so that whatever is behind the chart is as it was. Where the rows in
/// it are lit, those outside are not.
fn dimmed(chart: ChartContext, marks: impl IntoElement) -> View {
    // A mask ends at its view's box, and the labels and the dots may pass
    // the plot's: the box goes around the room beside it too.
    let around = move || chart.room.get().map(|r| r + MARK_ROOM);
    view()
        .absolute()
        .pointer_events(PointerEvents::BoxNone)
        .style_with(move |s| {
            let [top, right, bottom, left] = around().map(|r| px(-r));
            s.top(top).right(right).bottom(bottom).left(left)
        })
        .mask_linear(deg(90.0), move || {
            let morph = morph::Morph::of();
            let lit = morph.is_some_and(|morph| morph.stretch(chart).is_some());
            let Some(ends) = chart.brushed().filter(|_| !lit) else {
                return Vec::new();
            };
            let [from, to] = ends.map(|x| px(x as f32 + around()[3]));
            let (inside, outside) = (black(), black().opacity(OUTSIDE));
            [(outside, from), (inside, from), (inside, to), (outside, to)]
                .map(ColorStop::from)
                .to_vec()
        })
        .child(
            view()
                .absolute()
                .pointer_events(PointerEvents::BoxNone)
                .style_with(move |s| {
                    let [top, right, bottom, left] = around().map(px);
                    s.top(top).right(right).bottom(bottom).left(left)
                })
                .child(marks),
        )
}

/// The props of [`ChartAxis`].
#[derive(Debug, Clone, PartialEq, Props)]
#[props(generic)]
pub struct ChartAxisProps {
    /// The edge it runs along (default `bottom`).
    #[prop(default)]
    pub placement: Prop<Placement>,
    /// About how many ticks; along the rows, by default as many as fit.
    pub ticks: Prop<Option<u32>>,
    /// The ticks themselves: values, or the rows' indices along the rows.
    /// Those outside the scale and those without a row are left out.
    pub tick_values: Prop<Option<Vec<f64>>>,
    /// The text of a tick, of its value (along the rows its row's index) and
    /// its index among the ticks (default: the chart's `format` for values,
    /// `x` for rows).
    pub format: Prop<Option<ChartTickFormat>>,
    /// Tailwind classes of the labels.
    pub label_class: Prop<Option<SharedString>>,
    /// The style of the labels, merged last.
    #[prop(default)]
    pub label_style: Prop<TextPartStyle>,
}

/// The labels along an edge of a [`Chart`]: its values, or its rows' names.
/// The chart keeps the room they need.
#[component]
pub fn ChartAxis(props: ChartAxisProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let (Some(chart), Some(morph)) = (ChartContext::of("ChartAxis"), morph::Morph::of()) else {
        return view();
    };
    let t = chart.t;
    let along_x = move || along_x(props.placement.get());
    // Along the values, not the rows.
    let of_values = computed(move || along_x() == chart.vertical.get());
    let id = chart.id();
    let text_of = move |v: f64| -> Option<SharedString> {
        if of_values.get() {
            return chart.texts.tick(v, chart.step.get());
        }
        match chart.row_place.get().scale {
            Lay::Linear { lo, hi } => Some(plain_text(
                v,
                tick_step(lo, hi, props.ticks.get().unwrap_or(TICKS)),
            )),
            _ => chart.names.get(v as usize),
        }
    };
    // The labels scroll with the view.
    let streams = computed(move || {
        chart.live.with(Option::is_some)
            && along_x()
            && !of_values.get()
            && chart.row_place.get().is_linear()
    });
    let before = stored(None::<[f64; 2]>);
    // As many of `len` names as fit in `room`, evenly: every how many rows.
    // Only the names there would be are measured, not all to find the widest.
    let every = move |len: usize, room: f32| {
        let most = props.ticks.get().map_or(len, |n| n as usize).max(1);
        let need = |each: f32| {
            let fit = (room / each).floor().max(1.0) as usize;
            len.div_ceil(fit.min(most)).max(1)
        };
        if !along_x() {
            return need(chart.line() + 4.0);
        }
        let mut every = need(chart.width("0") + 12.0);
        loop {
            let names = (0..len).step_by(every).filter_map(|i| chart.names.get(i));
            let widest = names.map(|n| chart.width(&n)).fold(0.0_f32, f32::max);
            match need(widest + 12.0) {
                more if more > every => every = more,
                _ => return every,
            }
        }
    };
    // Each with its index: what the app's `format` is told.
    let ticks = computed(move || -> Vec<(f64, usize)> {
        let ends = match of_values.get() {
            true => chart.value_place.get().ends(),
            false => chart.row_place.get().ends(),
        };
        // The labels still on their way out, and the ones coming in: what the
        // view shows now and next, unless it went somewhere else.
        let ends = match (ends, streams.get()) {
            (Some([lo, hi]), true) => {
                let was = before.replace(Some([lo, hi])).unwrap_or([lo, hi]);
                match was[1] >= lo && was[0] <= hi {
                    true => Some([lo.min(was[0]), hi.max(was[1])]),
                    false => Some([lo, hi]),
                }
            }
            (ends, _) => ends,
        };
        let len = chart.rows.with(Rows::len);
        if let Some(values) = props.tick_values.get() {
            let there = |v: f64| match ends {
                Some([lo, hi]) => {
                    let slack = (hi - lo) * 1e-9;
                    v >= lo - slack && v <= hi + slack
                }
                None => v >= 0.0 && v < len as f64 && v.fract() == 0.0,
            };
            let all = values.into_iter().enumerate().map(|(i, v)| (v, i));
            return all.filter(|(v, _)| there(*v)).collect();
        }
        let values = if of_values.get() {
            // Without a value there is no scale to read: the lines alone.
            match chart.empty.get() {
                true => Vec::new(),
                false => chart.ticks.get().to_vec(),
            }
        } else if let (Some([from, to]), Lay::Linear { lo, hi }) =
            (ends, chart.row_place.get().scale)
        {
            let step = tick_step(lo, hi, props.ticks.get().unwrap_or(TICKS));
            let past = if streams.get() { step } else { 0.0 };
            multiples(from - past, to + past, step)
        } else {
            let size = chart.plot.get();
            let room = if along_x() {
                size.width.0
            } else {
                size.height.0
            };
            let every = every(len, room);
            (0..len).step_by(every).map(|i| i as f64).collect()
        };
        values.into_iter().zip(0..).collect()
    });
    chart.texts.ask(id, move || {
        match of_values.get() && props.format.with(Option::is_none) {
            true => ticks.with(|t| t.iter().map(|(v, _)| *v).collect()),
            false => Vec::new(),
        }
    });
    // The ticks with their texts, kept until all the new texts are known: the
    // labels and the room they take change at once.
    let shown = signal(None::<Ticks>);
    let show = move |texts: Vec<(f64, SharedString)>| {
        if untracked(|| shown.with(|s| s.as_deref() != Some(&texts))) {
            shown.set(Some(Rc::new(texts)));
        }
    };
    effect(move || {
        let ticks = ticks.get();
        let texts = match props.format.get() {
            Some(ChartTickFormat::Js(f)) => {
                let answers: Vec<_> = ticks
                    .iter()
                    .map(|&(v, i)| (v, f.call_async((v, i as u32))))
                    .collect();
                // Its answers end with this run: the ticks' and the
                // function's own alone show.
                spawn(async move {
                    let mut texts = Vec::with_capacity(answers.len());
                    for (v, answer) in answers {
                        texts.push((v, answer.await.unwrap_or_default()));
                    }
                    show(texts);
                });
                None
            }
            Some(ChartTickFormat::Rust(f)) => {
                Some(ticks.into_iter().map(|(v, i)| (v, f(v, i))).collect())
            }
            None => ticks
                .into_iter()
                .map(|(v, _)| text_of(v).map(|text| (v, text)))
                .collect::<Option<Vec<_>>>(),
        };
        if let Some(texts) = texts {
            untracked(|| show(texts));
        }
    });
    // The labels change with the scale: until their texts are here, the marks
    // wait too.
    let known = computed(move || {
        shown.with(|shown| {
            let shown = shown.as_ref().map(|all| all.iter().map(|(v, _)| *v));
            ticks.with(|ticks| shown.is_some_and(|all| all.eq(ticks.iter().map(|(v, _)| *v))))
        })
    });
    chart.add_notches(id, known, move || {
        let place = chart.row_place.get();
        let at = |v: f64| match (of_values.get(), place.is_linear()) {
            (true, _) => At::Value(v),
            (false, true) => At::Number(v),
            (false, false) => At::Row(v as u64),
        };
        let all = shown.get().unwrap_or_default();
        let label = |(v, text): &(f64, SharedString)| Notch {
            text: text.clone(),
            width: f64::from(chart.width(text)),
            ..notch(id, at(*v))
        };
        all.iter().map(label).collect()
    });
    let gap = move || t.length(CHART_AXIS_GAP);
    let room = computed(move || {
        let across = if along_x() {
            chart.line()
        } else {
            match shown.get() {
                Some(texts) => texts
                    .iter()
                    .map(|(_, text)| chart.width(text))
                    .fold(0.0, f32::max),
                // Until the app's function answers, the plain numbers'.
                None => ticks.with(|t| {
                    t.iter()
                        .map(|(v, _)| chart.width(&plain_text(*v, chart.step.get())))
                        .fold(0.0, f32::max)
                }),
            }
        };
        across.ceil() + gap().0
    });
    let axes = chart.axes;
    let entry = AxisEntry {
        id,
        placement: props.placement,
        ticks: props.ticks,
        room,
        ready: computed(move || shown.with(Option::is_some)),
    };
    enter(axes, entry);
    cleanup(move || {
        if let Some(mut all) = axes.try_get() {
            all.retain(|a| a.id != id);
            axes.try_set(all);
        }
    });

    // Beside the plot, the labels are laid out "inside" and moved out: laid
    // out outside, `nsh/base` keeps half a label's height inside the plot,
    // a scale of its own that nothing else can line up with (NSH gaps).
    let look = move |lit: bool| {
        let color = if lit {
            FOREGROUND
        } else {
            CHART_AXIS_FOREGROUND
        };
        let s = chart.text_look(t.color(color));
        let s = if of_values.get() { s.tabular_nums() } else { s };
        let s = match props.placement.get() {
            Placement::Bottom => s.pt(gap()),
            Placement::Top => s.pb(gap()),
            side => {
                // No height of its own, so it stands on its tick at the
                // plot's top too, then half a line down.
                let s = s.mt(px(-chart.line())).translate_y(px(chart.line() / 2.0));
                match side {
                    Placement::Left => s.pr(gap()).translate_x(relative(-1.0)),
                    _ => s.pl(gap()).translate_x(relative(1.0)),
                }
            }
        };
        over(s, props.label_style.get())
    };
    let style = move || look(false);
    let still = move || {
        let mut axis = base::plot_axis()
            .placement(move || match props.placement.get() {
                Placement::Bottom => AxisPlacement::Bottom,
                Placement::Top => AxisPlacement::Top,
                Placement::Left => AxisPlacement::Left,
                Placement::Right => AxisPlacement::Right,
            })
            .label_placement(move || match along_x() {
                true => AxisLabelPlacement::Outside,
                false => AxisLabelPlacement::Inside,
            })
            .tick_values(move || {
                Some(
                    shown
                        .get()
                        .map_or_else(Vec::new, |s| s.iter().map(|(v, _)| *v).collect::<Vec<_>>()),
                )
            })
            .format(move || {
                let texts = shown.get()?;
                Some(ChartTickFormat::from_fn(move |v, _| {
                    texts
                        .iter()
                        .find(|(at, _)| *at == v)
                        .map(|(_, text)| text.clone())
                        .unwrap_or_default()
                }))
            })
            .label_class(props.label_class);
        axis.__element().__props_mut().label_style = Prop::bind(move || style().into());
        axis
    };
    // A stream's scale moves on the platform's animator, and its labels with it.
    let live = move || {
        when(
            move || streams.get(),
            move || scrolling(chart, shown, props.placement, props.label_class, style),
        )
        .otherwise(still)
    };
    layer().pointer_events(PointerEvents::None).child(
        when(move || chart.live.with(Option::is_some), live).otherwise(move || {
            let (placement, class) = (props.placement, props.label_class);
            morph::ticks::labels(chart, morph, id, placement, class, look)
        }),
    )
}

/// How far from its origin a stream's axis goes, in points: past it a place is
/// no longer exact in the numbers layout has.
const FAR: f64 = 100_000.0;

/// An axis's ticks and their texts.
type Ticks = Rc<Vec<(f64, SharedString)>>;

/// A stream's labels along x: each centered on its tick whatever is beside
/// it, all moved together with the view and cut at the plot's sides.
/// `nsh/base`'s keep within the plot's ends, so each would leave its tick
/// near an edge, then jump (NSH gaps).
fn scrolling(
    chart: ChartContext,
    shown: Signal<Option<Ticks>>,
    placement: Prop<Placement>,
    label_class: Prop<Option<SharedString>>,
    style: impl Fn() -> Style + Copy + 'static,
) -> impl IntoElement {
    // The labels stand at their values from an origin, where the view once
    // was, and one move takes them all.
    let origin = signal(None::<f64>);
    let scale = computed(move || {
        let [lo, hi] = chart.row_place.get().ends()?;
        let width = chart.lengths()[0];
        (width > 0.0 && hi > lo).then_some(width / (hi - lo))
    });
    let shift = animated_value(0.0);
    let placed = stored(None::<(f64, f64)>);
    effect(move || {
        let (Some(scale), Some([lo, hi])) = (scale.get(), chart.row_place.get().ends()) else {
            return;
        };
        let known = untracked(|| origin.get());
        let was = placed.replace(Some((scale, lo)));
        let mut from = known.unwrap_or(lo);
        let mut goes = false;
        if let Some((was_scale, was_lo)) = was {
            // The view went somewhere else: nothing moves there.
            let near = (lo - was_lo).abs() <= 10.0 * (hi - lo);
            goes = near && (was_scale - scale).abs() < was_scale * 1e-6;
            if !near {
                from = lo;
            } else if ((lo - from) * scale).abs() > FAR {
                from = was_lo;
                shift.set(0.0);
            }
        }
        let to = ((from - lo) * scale) as f32;
        let ms = chart.live.get().map_or(0.0, |l| l.ms);
        if goes && ms > 0.0 && !reduce_motion() {
            drop(shift.timing_with(to, Timing::new(ms, Easing::Linear)));
        } else {
            shift.set(to);
        }
        if known != Some(from) {
            untracked(|| origin.set(Some(from)));
        }
    });
    let labels = move || {
        let known = origin.get().is_some() && scale.get().is_some();
        shown.with(|s| match s {
            Some(all) if known => all.to_vec(),
            _ => Vec::new(),
        })
    };
    view()
        .absolute()
        .left(px(0.0))
        .right(px(0.0))
        .overflow_hidden()
        .style_with(move |s| {
            let s = s.h(px(chart.line() + chart.t.length(CHART_AXIS_GAP).0));
            match placement.get() {
                Placement::Top => s.bottom(relative(1.0)),
                _ => s.top(relative(1.0)),
            }
        })
        .child(
            view()
                .absolute()
                .inset(px(0.0))
                .bind_translate_x(&shift)
                .child(each(
                    labels,
                    |(v, _)| v.to_bits(),
                    move |item, _| {
                        let left = move || {
                            let from = origin.get().unwrap_or_default();
                            let v = item.with(|(v, _)| *v);
                            px(((v - from) * scale.get().unwrap_or_default()) as f32)
                        };
                        view()
                            .absolute()
                            .top(px(0.0))
                            .w(px(0.0))
                            .flex_row()
                            .justify_center()
                            .style_with(move |s| s.left(left()))
                            .child(
                                text(move || item.get().1)
                                    .flex_none()
                                    .app_class(label_class)
                                    .inline_style(style),
                            )
                    },
                )),
        )
}

// ---------------------------------------------------------------------------
// The marks

/// The props of [`ChartLine`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct ChartLineProps {
    /// The series it draws; every one without it.
    pub series_key: Prop<Option<SharedString>>,
    /// How it goes between the points: `natural` (default), `linear` or
    /// `stepAfter`.
    #[prop(default)]
    pub curve: Prop<ChartCurve>,
    /// A dot on each point.
    #[prop(default)]
    pub dot: Prop<bool>,
    /// `default`, or `dashed`: a forecast, a comparison.
    #[prop(default)]
    pub variant: Prop<ChartLineVariant>,
    /// Tailwind classes of the line (`stroke-*`).
    pub line_class: Prop<Option<SharedString>>,
    /// The style of the line, merged last.
    #[prop(default)]
    pub line_style: Prop<Style>,
    /// Tailwind classes of the points' dots.
    pub dot_class: Prop<Option<SharedString>>,
    /// The style of the points' dots, merged last.
    #[prop(default)]
    pub dot_style: Prop<Style>,
    /// Tailwind classes of the dot at the row the user is on, with a
    /// `ChartTooltip`.
    pub hover_dot_class: Prop<Option<SharedString>>,
    /// The style of that dot, merged last.
    #[prop(default)]
    pub hover_dot_style: Prop<Style>,
}

/// Dashes the strokes of a mark. `strokeDasharray` has no class and no builder
/// method (NSH gaps).
fn dashes() -> Style {
    let lengths = Some([px(5.0), px(5.0)].into());
    Style::default().with(
        nsh_core::StyleKey::StrokeDasharray,
        nsh_core::PropertyValue::Dashes(lengths),
    )
}

/// Series `key` has one value: a line through it is nothing to see.
fn is_lone(chart: ChartContext, key: &str) -> bool {
    chart.data.values(key, |v| {
        v.iter().filter(|v| v.is_finite()).take(2).count() == 1
    })
}

/// A line through a [`Chart`]'s series.
#[component]
pub fn ChartLine(props: ChartLineProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let (Some(chart), Some(morph)) = (ChartContext::of("ChartLine"), morph::Morph::of()) else {
        return view();
    };
    let curve = Some(props.curve);
    let variant = Some(props.variant);
    let mark = chart.add_mark(MarkKind::Line, props.series_key, None, curve, variant, None);
    let upright = chart.upright("ChartLine");
    dimmed(
        chart,
        each(
            move || match upright.get() {
                true => chart.keys(props.series_key),
                false => Vec::new(),
            },
            |(key, _)| key.clone(),
            move |item, _| {
                let color = move || item.get().1;
                let key = move || item.get().0;
                let style = move || {
                    let width = chart.t.length(CHART_LINE_WIDTH);
                    let look = chart.line_look(chart.stroke(color(), false), width);
                    let own = match props.variant.get() {
                        ChartLineVariant::Dashed => over(look, dashes()),
                        ChartLineVariant::Default => look.into(),
                    };
                    own.then(&props.line_style.get())
                };
                let dot = move || props.dot.get() || is_lone(chart, &key());
                let dot_style = move || over(chart.dot_look(color()), props.dot_style.get());
                let line = when(
                    move || morph.lines.get(),
                    move || {
                        let dots = morph::Dots {
                            on: dot,
                            class: props.dot_class,
                            style: dot_style,
                            plain: move || {
                                let own = props.dot_class.with(Option::is_some)
                                    || props.dot_style.with(|s| *s != Style::default());
                                (!own).then(|| chart.plain_dot(color()))
                            },
                        };
                        morph::line(chart, morph, mark, key, dots)
                            .app_class(props.line_class)
                            .inline_style(style)
                    },
                )
                .otherwise(move || {
                    let mut line = base::line()
                        .y(move || Some(RowAccessor::key(key())))
                        .curve(props.curve)
                        .dot(dot)
                        .dot_class(props.dot_class)
                        .app_class(props.line_class)
                        .inline_style(style);
                    line.__element().__props_mut().dot_style = Prop::bind(dot_style);
                    line
                });
                let values = move || chart.data.values(&item.get().0, |v| Rc::<[f64]>::from(v));
                let look = (props.hover_dot_class, props.hover_dot_style);
                chart.add_dot(color, values, props.curve, look, (mark, Rc::new(key)));
                let turning = morph::turning(chart, morph, mark, key, color, MarkKind::Line);
                layer().child(turning).child(chart.mark_box(line))
            },
        ),
    )
}

/// The props of [`ChartArea`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct ChartAreaProps {
    /// The series it draws; every one without it.
    pub series_key: Prop<Option<SharedString>>,
    /// How its edge goes between the points: `natural` (default), `linear`
    /// or `stepAfter`.
    #[prop(default)]
    pub curve: Prop<ChartCurve>,
    /// The stack it joins: areas with the same one pile up.
    pub stack: Prop<Option<SharedString>>,
    /// `default`, fading toward the bottom, or `solid`.
    #[prop(default)]
    pub variant: Prop<ChartAreaVariant>,
    /// Tailwind classes of the fill (`bg-*`).
    pub background_class: Prop<Option<SharedString>>,
    /// The style of the fill, merged last.
    #[prop(default)]
    pub background_style: Prop<Style>,
    /// Tailwind classes of the line on top (`stroke-*`).
    pub line_class: Prop<Option<SharedString>>,
    /// The style of the line on top, merged last.
    #[prop(default)]
    pub line_style: Prop<Style>,
    /// Tailwind classes of the dot at the row the user is on, with a
    /// `ChartTooltip`.
    pub hover_dot_class: Prop<Option<SharedString>>,
    /// The style of that dot, merged last.
    #[prop(default)]
    pub hover_dot_style: Prop<Style>,
}

/// The area under a [`Chart`]'s series, with its line on top.
#[component]
pub fn ChartArea(props: ChartAreaProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let (Some(chart), Some(morph)) = (ChartContext::of("ChartArea"), morph::Morph::of()) else {
        return view();
    };
    let (stack, curve) = (Some(props.stack), Some(props.curve));
    let mark = chart.add_mark(MarkKind::Area, props.series_key, stack, curve, None, None);
    let upright = chart.upright("ChartArea");
    dimmed(
        chart,
        each(
            move || match upright.get() {
                true => chart.keys(props.series_key),
                false => Vec::new(),
            },
            |(key, _)| key.clone(),
            move |item, _| {
                let color = move || item.get().1;
                let bounds = computed(move || {
                    let ((key, _), stack) = (item.get(), props.stack.get()?);
                    chart.areas.with(|all| {
                        all.iter()
                            .find(|a| a.stack == stack && a.key == key)
                            .map(|a| [a.base.clone(), a.top.clone()])
                    })
                });
                let accessor = |values: Rc<[f64]>| {
                    RowAccessor::from_fn(move |i| values.get(i).copied().unwrap_or(f64::NAN))
                };
                let top = computed(move || match bounds.get() {
                    Some([_, top]) => accessor(top),
                    None => RowAccessor::key(item.get().0),
                });
                let bottom = computed(move || match bounds.get() {
                    Some([base, _]) => AreaY0::Row(accessor(base)),
                    // Down to 0, or to the scale's end where 0 is off it.
                    None => {
                        let [lo, hi] = chart.value_place.get().ends().unwrap_or_default();
                        AreaY0::Value(0.0_f64.clamp(lo, hi))
                    }
                });
                let key = move || item.get().0;
                let piled = move || props.stack.with(Option::is_some);
                let background_style = move || {
                    let s = StyleRefinement::default();
                    let look = match (props.variant.get(), chart.highlight()) {
                        (ChartAreaVariant::Default, _) => chart.under(s, color(), piled()),
                        // More on a dark page, where 40 % is dull.
                        (ChartAreaVariant::Solid, None) => {
                            s.bg(faded(chart.color(color()), 0.4, 0.55))
                        }
                        (ChartAreaVariant::Solid, Some(_)) => s.bg(chart.fill(color())),
                    };
                    over(look, props.background_style.get())
                };
                let area = when(
                    move || morph.lines.get(),
                    move || {
                        let (area, lit) = morph::area(chart, morph, mark, key, piled);
                        let area = area
                            .app_class(props.background_class)
                            .inline_style(background_style);
                        layer().child(area).child(lit)
                    },
                )
                .otherwise(move || {
                    let mut area = base::area()
                        .y1(move || Some(top.get()))
                        .y0(move || Some(bottom.get()))
                        .curve(props.curve)
                        .background_class(props.background_class);
                    area.__element().__props_mut().background_style = Prop::bind(background_style);
                    area
                });
                let style = move || {
                    let width = chart.t.length(CHART_LINE_WIDTH);
                    let look = chart.line_look(chart.stroke(color(), piled()), width);
                    over(look, props.line_style.get())
                };
                let dot = move || is_lone(chart, &key());
                let dot_style = move || chart.dot_look(color()).into();
                let line = when(
                    move || morph.lines.get(),
                    move || {
                        let dots = morph::Dots {
                            on: dot,
                            class: Prop::new(None),
                            style: dot_style,
                            plain: move || Some(chart.plain_dot(color())),
                        };
                        morph::line(chart, morph, mark, key, dots)
                            .app_class(props.line_class)
                            .inline_style(style)
                    },
                )
                .otherwise(move || {
                    let mut line = base::line()
                        .y(move || Some(top.get()))
                        .curve(props.curve)
                        .dot(dot)
                        .app_class(props.line_class)
                        .inline_style(style);
                    line.__element().__props_mut().dot_style = Prop::bind(dot_style);
                    line
                });
                let values = move || match bounds.get() {
                    Some([_, top]) => top,
                    None => chart.data.values(&item.get().0, |v| Rc::<[f64]>::from(v)),
                };
                let look = (props.hover_dot_class, props.hover_dot_style);
                chart.add_dot(color, values, props.curve, look, (mark, Rc::new(key)));
                layer()
                    .child(morph::turning(
                        chart,
                        morph,
                        mark,
                        key,
                        color,
                        MarkKind::Area,
                    ))
                    .child(chart.fill_box(area))
                    .child(chart.mark_box(line))
            },
        ),
    )
}

/// A part's `own` look with the app's `style` over it. Typed styles, not
/// classes: at equal rank an element's classes win over its typed styles, so
/// a look given as classes would hide the style a Rust app gives the part.
fn over(own: StyleRefinement, style: impl Into<Style>) -> Style {
    Style::from(own).then(&style.into())
}

/// An area's background, fading toward the bottom.
fn fading(s: StyleRefinement, color: AdaptiveColor) -> StyleRefinement {
    s.bg_linear_to_b()
        .gradient_from(faded(color, 0.4, 0.4))
        .gradient_to(faded(color, 0.05, 0.05))
}

fn faded(color: AdaptiveColor, light: f32, dark: f32) -> AdaptiveColor {
    AdaptiveColor {
        light: color.light.opacity(light),
        dark: color.dark.opacity(dark),
    }
}

/// The props of [`ChartBar`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct ChartBarProps {
    /// The series it draws; every one without it, side by side.
    pub series_key: Prop<Option<SharedString>>,
    /// The stack it joins: bars with the same one pile up.
    pub stack: Prop<Option<SharedString>>,
    /// The value at each bar's end.
    #[prop(default)]
    pub label: Prop<bool>,
    /// `default`, or `segmented`: cut into even pieces.
    #[prop(default)]
    pub variant: Prop<ChartBarVariant>,
    /// Tailwind classes of the bars (`fill-*`).
    pub bar_class: Prop<Option<SharedString>>,
    /// The style of the bars, merged last.
    #[prop(default)]
    pub bar_style: Prop<Style>,
    /// Tailwind classes of the values at their ends.
    pub label_class: Prop<Option<SharedString>>,
    /// The style of those values, merged last.
    #[prop(default)]
    pub label_style: Prop<TextPartStyle>,
}

/// Bars of a [`Chart`]'s series.
#[component]
pub fn ChartBar(props: ChartBarProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let (Some(chart), Some(BarLabels(labels)), Some(morph)) = (
        ChartContext::of("ChartBar"),
        use_context::<BarLabels>(),
        morph::Morph::of(),
    ) else {
        return view();
    };
    let look = BarLook {
        label: props.label,
        variant: props.variant,
        bar_class: props.bar_class,
        bar_style: props.bar_style,
        label_class: props.label_class,
        label_style: props.label_style,
    };
    let id = chart.add_mark(
        MarkKind::Bar,
        props.series_key,
        Some(props.stack),
        None,
        None,
        Some(look),
    );
    // One mark draws the bars of all, so that no bar of a later one hides a
    // line between the two.
    let first = computed(move || {
        chart
            .data
            .marks
            .with(|all| all.iter().find(|m| m.kind == MarkKind::Bar).map(|m| m.id))
            == Some(id)
    });
    dimmed(
        chart,
        when(
            move || first.get(),
            move || {
                chart.texts.ask(id, move || {
                    if chart.thin.get() {
                        return Vec::new();
                    }
                    chart.bars.with(|bars| {
                        bars.iter()
                            .filter(|b| b.item.mark.look.is_some_and(|l| l.label.get()))
                            .flat_map(|b| b.totals.iter().copied())
                            .filter(|v| v.is_finite())
                            .collect()
                    })
                });
                // The first series over the others, its labels too.
                let all = move || {
                    let of = |(at, bar): (usize, &BarRows)| (at, bar.item.clone());
                    chart
                        .bars
                        .with(|bars| bars.iter().enumerate().rev().map(of).collect::<Vec<_>>())
                };
                each(
                    all,
                    |(_, item)| (item.mark.id, item.key.clone()),
                    move |item, _| morph::series_bars(chart, morph, labels, item),
                )
            },
        ),
    )
}

/// A bar as drawn: its left, top, right and bottom.
type Box4 = [f64; 4];

/// Where the bar of `bar` in `row` is drawn.
fn bar_box(chart: ChartContext, bar: &BarRows, row: usize, slots: usize) -> Option<Box4> {
    let [from, to] = *bar.spans.get(row)?;
    if !from.is_finite() {
        return None;
    }
    let length = chart.lengths()[0];
    let (start, thick) = chart
        .row_place
        .get()
        .bar(row, bar.item.slot, slots, length)?;
    let (a, b) = (chart.value_at(from), chart.value_at(to));
    let (a, b) = (a.min(b), a.max(b));
    Some(match chart.vertical.get() {
        false => [start, a, start + thick, b],
        true => [a, start, b, start + thick],
    })
}

fn slots_of(bars: &[BarRows]) -> usize {
    bars.iter().map(|b| b.item.slot + 1).max().unwrap_or(0)
}

/// The labels of a chart's bars, for the bars and for a reference line, which
/// leaves them free.
#[derive(Clone, Copy)]
struct BarLabels(Memo<Rc<Labels>>);

#[derive(Debug, PartialEq)]
struct Labels {
    /// By the bars' place in `ChartContext::bars`, then by row.
    texts: Vec<Rc<[SharedString]>>,
    /// Where they are, by the same two.
    boxes: Vec<([usize; 2], Box4)>,
}

/// A line across the plot in pieces, each from one place along it to another:
/// it breaks off at a bar's label it would run through, so that the number
/// reads whatever is behind the chart. The line runs down where `down`, and is
/// `at` across.
fn line_pieces(
    chart: ChartContext,
    down: impl Fn() -> bool + 'static,
    at: impl Fn() -> f64 + 'static,
) -> Memo<Vec<[f64; 2]>> {
    let labels = use_context::<BarLabels>();
    let morph = morph::Morph::of();
    // A label goes with its bar.
    let now = move |[bar, row]: [usize; 2], b: &Box4| {
        let off = morph.and_then(|morph| {
            chart.bars.with(|bars| {
                let bar = &bars.get(bar)?.item;
                morph::off_bar(chart, morph, (bar.mark.id, &bar.key), row)
            })
        });
        let [x, y] = off.unwrap_or_default();
        [b[0] + x, b[1] + y, b[2] + x, b[3] + y]
    };
    computed(move || {
        let (down, at) = (down(), at());
        let mut gaps: Vec<[f64; 2]> = labels.map_or(Vec::new(), |BarLabels(all)| {
            all.with(|all| {
                all.boxes
                    .iter()
                    .map(|(of, b)| now(*of, b))
                    .map(|b| match down {
                        true => ([b[0], b[2]], [b[1], b[3]]),
                        false => ([b[1], b[3]], [b[0], b[2]]),
                    })
                    .filter(|(over, _)| over[0] < at + 1.0 && at - 1.0 < over[1])
                    .map(|(_, [from, to])| match down {
                        // A line of text is higher than its digits.
                        true => [from, to],
                        false => [from - LABEL_CLEAR, to + LABEL_CLEAR],
                    })
                    .collect()
            })
        });
        gaps.sort_by(|a, b| a[0].total_cmp(&b[0]));
        let mut out = Vec::new();
        let mut from = f64::NEG_INFINITY;
        for [start, end] in gaps {
            if start > from {
                out.push([from, start]);
            }
            from = from.max(end);
        }
        out.push([from, f64::INFINITY]);
        out
    })
}

/// Piece `i` of a line `long` points long, with the room its width takes past
/// the plot.
fn piece(pieces: Memo<Vec<[f64; 2]>>, i: usize, long: f64) -> [f32; 2] {
    let whole = [f64::NEG_INFINITY, f64::INFINITY];
    let [from, to] = pieces.with(|p| p.get(i).copied().unwrap_or(whole));
    [from.max(-LINE_ROOM), to.min(long + LINE_ROOM)].map(|v| v as f32)
}

/// The bars' texts, series by series and row by row: the total at the end of
/// each stack; empty where one would touch a label before it, lie over a bar
/// or pass the chart's edge, and everywhere where the bars are too thin. From
/// the first row on, so the same data at the same size keeps the same labels.
fn bar_labels(chart: ChartContext) -> Rc<Labels> {
    let bars = chart.bars.get();
    let rows = chart.rows.with(Rows::len);
    let mut out = vec![vec![SharedString::default(); rows]; bars.len()];
    let mut placed = Vec::new();
    let slots = slots_of(&bars);
    let vertical = chart.vertical.get();
    let [along, across] = chart.lengths();
    if along > 0.0 && across > 0.0 && !chart.thin.get() {
        let apart = |a: &Box4, b: &Box4| {
            let gap = f64::from(LABEL_GAP) / 2.0;
            a[2] + gap <= b[0] || b[2] + gap <= a[0] || a[3] <= b[1] || b[3] <= a[1]
        };
        let line = f64::from(chart.line());
        let away = f64::from(LABEL_GAP);
        let room = chart.room.get().map(f64::from);
        let (width, height) = if vertical {
            (across, along)
        } else {
            (along, across)
        };
        let boxes: Vec<Vec<Option<Box4>>> = bars
            .iter()
            .map(|b| (0..rows).map(|row| bar_box(chart, b, row, slots)).collect())
            .collect();
        let near = chart.row_place.get().step(along);
        let mut kept = Vec::<Box4>::new();
        // How far the longest label placed so far reaches along the rows.
        let mut longest = 0.0_f64;
        for row in 0..rows {
            for (i, bar) in bars.iter().enumerate() {
                let total = bar.totals[row];
                let wanted = bar.item.mark.look.is_some_and(|l| l.label.get());
                let (true, true, Some(at)) = (wanted, total.is_finite(), boxes[i][row]) else {
                    continue;
                };
                let Some(text) = chart.value_text(total) else {
                    continue;
                };
                let wide = f64::from(chart.width(&text));
                let [from, to] = bar.spans[row];
                let ahead = (to >= from) != chart.value_place.get().reverse;
                let (cx, cy) = ((at[0] + at[2]) / 2.0, (at[1] + at[3]) / 2.0);
                let label = match (vertical, ahead) {
                    (false, true) => [cx - wide / 2.0, at[1] - away - line, cx + wide / 2.0, at[1]],
                    (false, false) => {
                        [cx - wide / 2.0, at[3], cx + wide / 2.0, at[3] + away + line]
                    }
                    (true, true) => [
                        at[2] + away,
                        cy - line / 2.0,
                        at[2] + away + wide,
                        cy + line / 2.0,
                    ],
                    (true, false) => [
                        at[0] - away - wide,
                        cy - line / 2.0,
                        at[0] - away,
                        cy + line / 2.0,
                    ],
                };
                let inside = label[0] >= -room[3]
                    && label[2] <= width + room[1]
                    && label[1] >= -room[0]
                    && label[3] <= height + room[2];
                // The rows a label reaches, and one more.
                let long = if vertical { line } else { wide };
                let reach = (long / near).ceil() as usize + 1;
                let back = (long.max(longest) / near).ceil() as usize + 2;
                let clear = |other: &Vec<Option<Box4>>| {
                    let to = (row + reach + 1).min(rows);
                    other[row.saturating_sub(reach)..to]
                        .iter()
                        .flatten()
                        .all(|b| apart(&label, b))
                };
                if inside
                    && kept
                        .iter()
                        .rev()
                        // A stack has one at each end.
                        .take(back * slots * 2)
                        .all(|k| apart(&label, k))
                    && boxes.iter().all(clear)
                {
                    kept.push(label);
                    // Without the gap to an upright bar.
                    let own = match (vertical, ahead) {
                        (true, _) => label,
                        (false, true) => [label[0], label[1], label[2], label[3] - away],
                        (false, false) => [label[0], label[1] + away, label[2], label[3]],
                    };
                    placed.push(([i, row], own));
                    longest = longest.max(long);
                    out[i][row] = text;
                }
            }
        }
    }
    Rc::new(Labels {
        texts: out.into_iter().map(Into::into).collect(),
        boxes: placed,
    })
}

// ---------------------------------------------------------------------------
// The tooltip, the legend, the newest values

/// The props of [`ChartTooltip`].
#[derive(Debug, Clone, Copy, PartialEq, Props)]
pub struct ChartTooltipProps {
    /// `pointer` (default), beside the pointer wherever it is in the plot, over
    /// a finger, and for the keys beside the row's value; or `top`, at the top
    /// of the plot beside the row.
    #[prop(default)]
    pub placement: Prop<ChartTooltipPlacement>,
    /// Tailwind classes of the row's name.
    pub name_class: Prop<Option<SharedString>>,
    /// The style of the row's name, merged last.
    #[prop(default)]
    pub name_style: Prop<TextPartStyle>,
    /// Tailwind classes of each series' color.
    pub swatch_class: Prop<Option<SharedString>>,
    /// The style of each series' color, merged last.
    #[prop(default)]
    pub swatch_style: Prop<Style>,
    /// Tailwind classes of each series' name.
    pub label_class: Prop<Option<SharedString>>,
    /// The style of each series' name, merged last.
    #[prop(default)]
    pub label_style: Prop<TextPartStyle>,
    /// Tailwind classes of each series' value.
    pub value_class: Prop<Option<SharedString>>,
    /// The style of each series' value, merged last.
    #[prop(default)]
    pub value_style: Prop<TextPartStyle>,
    /// Content in place of the row's name and values.
    pub children: Prop<Children>,
}

/// The row under the pointer, a finger or the keys: its name and each
/// series' value.
#[component]
pub fn ChartTooltip(props: ChartTooltipProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let Some(chart) = ChartContext::of("ChartTooltip") else {
        return view();
    };
    let t = chart.t;
    let tooltips = chart.tooltips;
    effect(move || untracked(|| tooltips.update(|n| *n += 1)));
    cleanup(move || {
        if let Some(n) = tooltips.try_get() {
            tooltips.try_set(n.saturating_sub(1));
        }
    });
    let own = move || !props.children.get().is_empty();
    let shows = computed(move || chart.hover.row.with(Option::is_some));
    hover::TooltipPlace::new(chart, props.placement)
        .put(chart, view())
        .app_class(move || {
            let classes = Classes::new()
                .push("min-w-[128px] px-[10px] py-[8px] gap-[6px]")
                .length("", "rounded", t.length(RADIUS_MD))
                .length("", "border", t.length(BORDER_WIDTH))
                .color("", "border", t.color(BORDER))
                .color("", "bg", t.color(POPOVER));
            Some(classes.build())
        })
        .inline_style(move || shadow::shadow(t, 3))
        .child(when(
            move || shows.get(),
            move || {
                when(own, move || view().child(props.children)).otherwise(move || {
                    view()
                        .gap(px(6.0))
                        .child(tooltip_name(chart, props.name_class, props.name_style))
                        .child(each(
                            move || chart.all_keys(),
                            |(key, _)| key.clone(),
                            move |item, _| tooltip_row(chart, item, props),
                        ))
                })
            },
        ))
}

/// Row `i` on the rows' scale: its number on a linear one, else its index.
fn value_of_row(place: Place, positions: Memo<Rc<[f64]>>, i: usize) -> Option<f64> {
    let value = match place.is_linear() {
        true => positions.with(|xs| xs.get(i).copied())?,
        false => i as f64,
    };
    value.is_finite().then_some(value)
}

fn row_value(chart: ChartContext, place: Place, i: usize) -> Option<f64> {
    value_of_row(place, chart.positions, i)
}

/// Where row `i` is along the rows' axis, from the plot's left or top.
fn row_at(chart: ChartContext, i: usize) -> Option<f64> {
    let place = chart.row_place.get();
    Some(place.at(row_value(chart, place, i)?, chart.lengths()[0]))
}

fn tooltip_name(
    chart: ChartContext,
    class: Prop<Option<SharedString>>,
    style: Prop<TextPartStyle>,
) -> impl IntoElement {
    text(move || {
        chart
            .hover
            .row
            .get()
            .and_then(|i| chart.names.get(i))
            .unwrap_or_default()
    })
    .app_class(class)
    .inline_style(move || {
        let look = chart.text_look(chart.t.color(POPOVER_FOREGROUND));
        over(look.font_weight(FontWeight::MEDIUM), style.get())
    })
}

fn tooltip_row(
    chart: ChartContext,
    item: ReadSignal<(SharedString, usize)>,
    props: ChartTooltipProps,
) -> impl IntoElement {
    let value = move || {
        let i = chart.hover.row.get()?;
        let v = chart.data.values(&item.get().0, |v| v.get(i).copied())?;
        v.is_finite().then(|| chart.value_text(v)).flatten()
    };
    let (label_class, label_style) = (props.label_class, props.label_style);
    let (value_class, value_style) = (props.value_class, props.value_style);
    view()
        .flex_row()
        .items_center()
        .gap(px(8.0))
        .child(swatch(chart, item, props.swatch_class, props.swatch_style))
        .child(
            text(move || series_label(chart, item))
                .app_class(label_class)
                .inline_style(move || {
                    let look = chart.text_look(chart.t.color(MUTED_FOREGROUND));
                    over(look, label_style.get())
                }),
        )
        .child(view().flex_1())
        .child(
            text(move || value().unwrap_or_else(|| "\u{2013}".into()))
                .app_class(value_class)
                .inline_style(move || {
                    let look = chart.text_look(chart.t.color(POPOVER_FOREGROUND));
                    let look = look.font_weight(FontWeight::MEDIUM).tabular_nums();
                    over(look, value_style.get())
                }),
        )
}

fn series_label(chart: ChartContext, item: ReadSignal<(SharedString, usize)>) -> SharedString {
    chart
        .series
        .with(|all| all.get(item.get().1).map(|s| s.label.clone()))
        .unwrap_or_default()
}

fn swatch(
    chart: ChartContext,
    item: ReadSignal<(SharedString, usize)>,
    class: Prop<Option<SharedString>>,
    style: Prop<Style>,
) -> impl IntoElement {
    let morph = morph::Morph::of();
    view().app_class(class).inline_style(move || {
        let look = StyleRefinement::default().size(px(8.0)).flex_none();
        let look = look.rounded(px(2.0)).bg(chart.sign(morph, item.get().1));
        over(look, style.get())
    })
}

/// The props of [`ChartLegend`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct ChartLegendProps {
    /// `bottom` (default) or `top`.
    #[prop(default)]
    pub placement: Prop<ChartLegendPlacement>,
    /// Tailwind classes of the row of names, which the chart draws beside
    /// the plot: the component's own, not its host's.
    pub class: Prop<Option<SharedString>>,
    /// The style of the row of names, merged last.
    #[prop(default)]
    pub style: Prop<Style>,
    /// Tailwind classes of each series' color.
    pub swatch_class: Prop<Option<SharedString>>,
    /// The style of each series' color, merged last.
    #[prop(default)]
    pub swatch_style: Prop<Style>,
    /// Tailwind classes of each series' name.
    pub label_class: Prop<Option<SharedString>>,
    /// The style of each series' name, merged last.
    #[prop(default)]
    pub label_style: Prop<TextPartStyle>,
}

/// The series' names beside their colors.
#[component]
pub fn ChartLegend(props: ChartLegendProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let Some(chart) = ChartContext::of("ChartLegend") else {
        return view();
    };
    let id = chart.add_outside(chart.legends, move || {
        any(view()
            .flex_row()
            .flex_wrap()
            .justify_center()
            .gap_x(px(16.0))
            .gap_y(px(4.0))
            .app_class(props.class)
            .inline_style(props.style)
            .child(each(
                move || chart.all_keys(),
                |(key, _)| key.clone(),
                move |item, _| {
                    view()
                        .flex_row()
                        .items_center()
                        .gap(px(6.0))
                        .child(swatch(chart, item, props.swatch_class, props.swatch_style))
                        .child(
                            text(move || series_label(chart, item))
                                .app_class(props.label_class)
                                .inline_style(move || {
                                    let look =
                                        chart.text_look(chart.t.color(CHART_AXIS_FOREGROUND));
                                    over(look, props.label_style.get())
                                }),
                        )
                },
            )))
    });
    if let Some(LegendPlaces(places)) = use_context::<LegendPlaces>() {
        effect(move || {
            let top = props.placement.get() == ChartLegendPlacement::Top;
            untracked(|| {
                places.update(|all| {
                    all.retain(|(at, _)| *at != id);
                    all.push((id, top));
                });
            });
        });
        cleanup(move || {
            if let Some(mut all) = places.try_get() {
                all.retain(|(at, _)| *at != id);
                places.try_set(all);
            }
        });
    }
    view().hidden()
}

/// The props of [`ChartEndLabel`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct ChartEndLabelProps {
    /// Tailwind classes of the dot on each newest point.
    pub dot_class: Prop<Option<SharedString>>,
    /// The style of that dot, merged last.
    #[prop(default)]
    pub dot_style: Prop<Style>,
    /// Tailwind classes of the tag, in the series' color.
    pub tag_class: Prop<Option<SharedString>>,
    /// The style of the tag, merged last.
    #[prop(default)]
    pub tag_style: Prop<Style>,
    /// Tailwind classes of the value in the tag.
    pub label_class: Prop<Option<SharedString>>,
    /// The style of the value, merged last.
    #[prop(default)]
    pub label_style: Prop<TextPartStyle>,
}

/// How much of its series' color a tag's background has, in light and in dark.
const TAG_TINT: [f32; 2] = [0.16, 0.22];
/// The least contrast between a tag and what is behind it. A color near the
/// page's own, as the palest and the darkest grays are, takes more of it.
const TAG_EDGE: f32 = 1.1;

/// The contrast of a tag's words, above the 4.5:1 they need, as what is drawn
/// is rounded to a color's 8 bits.
const TAG_WORDS: f32 = 4.6;

/// A tag's background and its words, on the page and on a card alike: a tint
/// of the series' color, and that color moved toward the theme's text until it
/// reads on the tint.
fn tag_colors(t: Theme, color: AdaptiveColor) -> [AdaptiveColor; 2] {
    let (page, card, text) = (t.color(BACKGROUND), t.color(CARD), t.color(FOREGROUND));
    let on = |page: Hsla, card: Hsla, text: Hsla, color: Hsla, tint: f32| {
        let behind = [page, page.blend(card)];
        let mut alpha = tint;
        let faint = |alpha: f32| {
            let fill = color.opacity(alpha);
            behind
                .iter()
                .any(|b| b.contrast_ratio(b.blend(fill)) < TAG_EDGE)
        };
        while alpha < 1.0 && faint(alpha) {
            alpha = (alpha + 0.02).min(1.0);
        }
        let fill = color.opacity(alpha);
        // The share of the series' color, in twentieths: from what the status
        // colors' words have (60 %) down to none.
        let words = (0..=12)
            .rev()
            .map(|share| color.mix_oklab(text, share as f32 / 20.0))
            .find(|words| {
                behind.iter().all(|b| {
                    let fill = b.blend(fill);
                    fill.contrast_ratio(fill.blend(*words)) >= TAG_WORDS
                })
            });
        (fill, words.unwrap_or(text))
    };
    let light = on(page.light, card.light, text.light, color.light, TAG_TINT[0]);
    let dark = on(page.dark, card.dark, text.dark, color.dark, TAG_TINT[1]);
    [
        AdaptiveColor {
            light: light.0,
            dark: dark.0,
        },
        AdaptiveColor {
            light: light.1,
            dark: dark.1,
        },
    ]
}

/// Each series' newest value, in a tag at the plot's right edge that follows
/// its line.
#[component]
pub fn ChartEndLabel(props: ChartEndLabelProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    let (Some(chart), Some(morph)) = (ChartContext::of("ChartEndLabel"), morph::Morph::of()) else {
        return view();
    };
    let t = chart.t;
    let upright = chart.upright("ChartEndLabel");
    let keys = move || match upright.get() {
        true => chart.all_keys(),
        false => Vec::new(),
    };
    let newest = move |key: &str| chart.data.newest(key);
    let text_of = move |key: &str| chart.value_text(newest(key)?);
    chart.texts.ask(chart.id(), move || {
        let keys = keys();
        keys.iter().filter_map(|(key, _)| newest(key)).collect()
    });
    let last = stored(None::<f32>);
    let width = computed(move || {
        let mut widest = 0.0_f32;
        for (key, _) in keys() {
            if newest(&key).is_none() {
                continue;
            }
            match text_of(&key) {
                // The tag's padding.
                Some(text) => widest = widest.max(chart.width(&text).ceil() + 12.0),
                None => return last.get(),
            }
        }
        last.replace(Some(widest));
        Some(widest)
    });
    chart.add_tag(TagKind::EndLabel, width);
    // Where each point is, and each tag: beside its point, the tags pushed
    // apart where they would overlap.
    let places = computed(move || -> Rc<[(SharedString, f32, f32)]> {
        let height = chart.lengths()[1];
        if height <= 0.0 {
            return Rc::from([]);
        }
        let mut all: Vec<_> = keys()
            .into_iter()
            .filter_map(|(key, _)| {
                let y = chart.value_at(chart.newest_end(&key)?) as f32;
                // A value off the app's scale: its tag at the edge.
                Some((key, y, y.clamp(0.0, height as f32)))
            })
            .collect();
        all.sort_by(|a, b| a.1.total_cmp(&b.1));
        let tall = chart.line() + 4.0 + 2.0;
        for i in 1..all.len() {
            all[i].2 = all[i].2.max(all[i - 1].2 + tall);
        }
        // Back up from the bottom, where the last ones passed it.
        let mut most = height as f32;
        for one in all.iter_mut().rev() {
            one.2 = one.2.min(most);
            most = one.2 - tall;
        }
        all.into()
    });
    // The point of each goes with its mark, or where it has none, by itself; its
    // tag goes with it, as far from it as the tags beside it leave it.
    let id = chart.id();
    let key_of = |key: &str, tag: bool| {
        let mut hasher = DefaultHasher::new();
        (key, tag).hash(&mut hasher);
        hasher.finish()
    };
    chart.add_notches(id, computed(|| true), move || {
        let of = |(key, dot, tag): &(SharedString, f32, f32)| {
            [(false, *dot), (true, tag - dot)].map(|(is_tag, y)| Notch {
                key: key_of(key, is_tag),
                ..notch(id, At::Height(f64::from(y)))
            })
        };
        places.with(|all| all.iter().flat_map(of).collect())
    });
    layer()
        .pointer_events(PointerEvents::None)
        .z_index(10)
        .child(each(
            keys,
            |(key, _)| key.clone(),
            move |item, _| {
                let (dot, tag) = (animated_value(0.0), animated_value(0.0));
                let placed = stored(None::<f64>);
                let rides = stored(None::<u64>);
                let place = computed(move || {
                    let key = item.get().0;
                    places.with(|all| {
                        all.iter()
                            .find(|(k, ..)| *k == key)
                            .map(|(_, dot, tag)| (*dot, *tag))
                    })
                });
                effect(move || {
                    let Some((to, tag_to)) = place.get() else {
                        return;
                    };
                    let height = chart.lengths()[1];
                    let ms = chart.live.get().map_or(0.0, |l| l.ms);
                    if placed.replace(Some(height)) == Some(height) && ms > 0.0 && !reduce_motion()
                    {
                        let timing = Timing::new(ms, Easing::Linear);
                        drop(dot.timing_with(to, timing));
                        drop(tag.timing_with(tag_to, timing));
                    } else {
                        let key = item.get().0;
                        let own = |is_tag, to: f32| {
                            let of = (id, key_of(&key, is_tag));
                            morph::off(chart, morph, of, f64::from(to))
                        };
                        let row = chart
                            .data
                            .values(&key, |v| v.iter().rposition(|v| v.is_finite()));
                        let end = row.and_then(|row| {
                            morph::off_end(chart, morph, (&key, row), f64::from(to), rides)
                        });
                        let off = end.unwrap_or_else(|| own(false, to));
                        dot.set(to + off as f32);
                        tag.set(tag_to + (off + own(true, tag_to - to)) as f32);
                    }
                });
                // The newest value is what is lit there.
                let lit = move || chart.lights_ends() && morph.glow.lights_key(&item.get().0);
                let color = move || match lit() {
                    true => chart.line_light.get(),
                    false => chart.solid(item.get().1),
                };
                let tinted = computed(move || match lit() {
                    true => [CHART_HIGHLIGHT, CHART_HIGHLIGHT_FOREGROUND].map(|c| t.color(c)),
                    false => tag_colors(t, color()),
                });
                let content = last_known(move || text_of(&item.get().0));
                // No dot where the point is off the app's scale.
                let on = move || {
                    let height = chart.lengths()[1] as f32;
                    let at = place.get().map_or(0.0, |(dot, _)| dot);
                    (-0.5..=height + 0.5).contains(&at)
                };
                let at = move || {
                    view()
                        .absolute()
                        .top(px(0.0))
                        .left(relative(1.0))
                        .h(px(0.0))
                        .flex_row()
                        .items_center()
                };
                when(
                    move || place.with(Option::is_some),
                    move || {
                        layer()
                            // At the plot's edge, which other labels move.
                            .style_with(move |s| {
                                match morph::ticks::edge(chart, morph, Placement::Right) {
                                    0.0 => s,
                                    off => s.translate_x(px(off)),
                                }
                            })
                            .child(
                                at().bind_translate_y(&dot)
                                    .style_with(move |s| if on() { s } else { s.opacity(0.0) })
                                    .child(
                                        view().absolute().app_class(props.dot_class).inline_style(
                                            move || {
                                                let size = t.length(CHART_DOT_SIZE);
                                                let look = StyleRefinement::default()
                                                    .rounded_full()
                                                    .size(size)
                                                    .left(-size / 2.0)
                                                    .bg(color());
                                                over(look, props.dot_style.get())
                                            },
                                        ),
                                    ),
                            )
                            .child(
                                // Past the labels of an axis there.
                                at().bind_translate_y(&tag)
                                    .style_with(move |s| s.pl(px(chart.beside.get().right)))
                                    .child(
                                        view()
                                            .app_class(props.tag_class)
                                            .inline_style(move || {
                                                let look = StyleRefinement::default()
                                                    .ml(px(8.0))
                                                    .px(px(6.0))
                                                    .py(px(2.0))
                                                    .rounded(px(4.0))
                                                    .bg(tinted.get()[0]);
                                                over(look, props.tag_style.get())
                                            })
                                            .child(
                                                text(move || content.get())
                                                    .app_class(props.label_class)
                                                    .inline_style(move || {
                                                        let look = chart.text_look(tinted.get()[1]);
                                                        over(
                                                            look.tabular_nums(),
                                                            props.label_style.get(),
                                                        )
                                                    }),
                                            ),
                                    ),
                            )
                    },
                )
            },
        ))
}

// ---------------------------------------------------------------------------
// The brush and the reference line

/// The rows a [`ChartBrush`] selects: the indices of the first and the last,
/// the first never after the last; `[start, end]` in TSX.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
#[non_exhaustive]
pub struct ChartBrushValue {
    start: u32,
    end: u32,
}

impl ChartBrushValue {
    /// The rows from one index to another, in either order.
    pub fn new(a: u32, b: u32) -> Self {
        Self {
            start: a.min(b),
            end: a.max(b),
        }
    }

    /// The index of the first row.
    pub fn start(&self) -> u32 {
        self.start
    }

    /// The index of the last row.
    pub fn end(&self) -> u32 {
        self.end
    }
}

impl JsValue for ChartBrushValue {
    fn ts_type(_types: &mut TsTypes) -> String {
        "[start: number, end: number]".into()
    }

    fn from_js(value: JsIn<'_>) -> Result<Self, PropError> {
        match <Vec<f64> as JsValue>::from_js(value)?[..] {
            // The conversion holds a negative index to 0.
            [a, b] if a.is_finite() && b.is_finite() => {
                Ok(Self::new(a.round() as u32, b.round() as u32))
            }
            _ => Err(value.expected("two row indices, `[start, end]`")),
        }
    }

    fn to_js<'a>(&self, host: &'a dyn JsHost) -> Result<JsOwned<'a>, PropError> {
        vec![f64::from(self.start), f64::from(self.end)].to_js(host)
    }
}

/// The props of [`ChartBrush`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct ChartBrushProps {
    /// The first and the last row selected, by their indices (controlled).
    pub value: Prop<Option<ChartBrushValue>>,
    /// The rows selected first while `value` is left out (default: all).
    pub default_value: Prop<Option<ChartBrushValue>>,
    /// Tailwind classes of the line at each end.
    pub line_class: Prop<Option<SharedString>>,
    /// The style of the line at each end, merged last.
    #[prop(default)]
    pub line_style: Prop<Style>,
    /// Tailwind classes of the handle on each line.
    pub thumb_class: Prop<Option<SharedString>>,
    /// The style of the handle on each line, merged last.
    #[prop(default)]
    pub thumb_style: Prop<Style>,
}

/// What a [`ChartBrush`] reports.
#[derive(Debug, Clone, PartialEq, Event)]
#[non_exhaustive]
pub enum ChartBrushEvent {
    /// The user moved an end, or the whole stretch.
    #[args(value)]
    Change(ChartBrushValue),
    /// The user let go.
    #[args(value)]
    ChangeEnd(ChartBrushValue),
}

/// A value the user moves: the app's, or its own while the app gives none; a
/// drag's shows until the app has answered it.
#[derive(Clone, Copy)]
struct Moved<T: Copy + PartialEq + 'static> {
    given: Prop<Option<T>>,
    own: Signal<Option<T>>,
    pending: Signal<Option<T>>,
    owner: Owner,
}

impl<T: Copy + PartialEq + 'static> Moved<T> {
    fn new(given: Prop<Option<T>>, first: Prop<Option<T>>) -> Self {
        Self {
            given,
            own: signal(first.get_untracked()),
            pending: signal(None),
            owner: Owner::current(),
        }
    }

    fn get(&self) -> Option<T> {
        self.pending
            .get()
            .or_else(|| self.given.get())
            .or_else(|| self.own.get())
    }

    fn change(&self, to: T) {
        if self.given.get_untracked().is_none() {
            self.own.set(Some(to));
        }
        self.pending.set(Some(to));
    }

    /// The drag ended: once the app has answered it, its value shows, and
    /// `then` runs.
    fn end(&self, then: impl Fn() + 'static) {
        let pending = self.pending;
        self.owner.run(|| {
            after_answer(move || {
                pending.set(None);
                then();
            });
        });
    }

    /// Ends the drag with the current owner: a handle that goes while it is
    /// dragged says nothing of it.
    fn ends_with_owner(&self) {
        let pending = self.pending;
        cleanup(move || {
            if pending.try_get().flatten().is_some() {
                pending.try_set(None);
            }
        });
    }
}

/// The group of a handle's grip, whose focus the handle shows.
const THUMB_GROUP: &str = "group/nlb-chart-thumb";

/// The ring of a handle whose grip has the keyboard focus.
fn thumb_ring(t: Theme) -> Classes {
    let classes = Classes::new();
    if !pointer() {
        return classes;
    }
    let state = "group-focus-visible/nlb-chart-thumb";
    classes
        .length(state, "ring", t.length(RING_WIDTH))
        .color(state, "ring", t.color(RING))
}

/// How wide the handle of a brush's end is.
const HANDLE: f32 = 8.0;

/// The room for a finger or a pointer across a handle.
fn grip(t: Theme) -> Points {
    if pointer() {
        px(16.0)
    } else {
        t.length(TOUCH_TARGET)
    }
}

/// A stretch of a [`Chart`]'s rows between two ends the user drags, or drags
/// whole.
#[component]
pub fn ChartBrush(props: ChartBrushProps, cx: Scope<ChartBrushEvent>) -> impl IntoElement {
    let Some(chart) = ChartContext::of("ChartBrush") else {
        return view();
    };
    let t = chart.t;
    let last = move || chart.rows.with(Rows::len).saturating_sub(1) as u32;
    let moved = Moved::new(props.value, props.default_value);
    // A range of its own is one of the rows it was set on: those of another
    // level it covers all. Its first one is of the first level there is.
    let level = computed(move || {
        let open = chart.drill.open.get();
        open.iter().map(|r| r.id).collect::<Vec<_>>()
    });
    let set_on = signal(None::<Vec<u64>>);
    let began = stored(None::<Vec<u64>>);
    let first = computed(move || {
        let now = level.get();
        if began.with(|b| b.is_none()) && !chart.drill.waits.get() {
            began.replace(Some(now));
        }
        began.get()
    });
    let shown = computed(move || {
        let last = last();
        let on = first.get();
        let on = set_on.get().or(on);
        let here = props.value.get().is_some() || on.is_none_or(|on| level.with(|now| *now == on));
        let range = moved.get().filter(|_| here);
        let ChartBrushValue { start, end } = range.unwrap_or(ChartBrushValue::new(0, last));
        ChartBrushValue::new(start.min(last), end.min(last))
    });
    let x = move |row: u32| px(row_at(chart, row as usize).unwrap_or_default() as f32);
    let banded = computed(move || chart.row_place.get().band(1.0) > 0.0);
    // Both end rows are in it: on a band scale its ends stand at the outer
    // edges of their bands, so that their bars are whole, and out from there
    // by half a handle where the space between two bands has the room, so
    // that it covers neither a bar nor a label.
    let edge = move |row: u32, which: usize| {
        let (place, length) = (chart.row_place.get(), chart.lengths()[0]);
        let half = match place.band(length) {
            band if band > 0.0 => {
                let between = (place.step(length) - band).max(0.0);
                (band + between.min(f64::from(HANDLE))) as f32 / 2.0
            }
            _ => 0.0,
        };
        x(row) + px([-half, half][which])
    };
    // Over upright bars and lines, the first row at the left; anywhere else
    // its ends would stand on other rows than they say.
    let upright = chart.upright("ChartBrush");
    let warned = stored(false);
    let fits = computed(move || {
        let place = chart.row_place.get();
        // One row is no stretch, and rows all in one place have no ends.
        let (ordered, apart) = match place.is_linear() {
            true => chart.positions.with(|xs| {
                let ordered = xs.is_sorted() && xs.iter().all(|x| x.is_finite());
                (ordered, xs.first() < xs.last())
            }),
            false => (true, last() > 0),
        };
        let why = match (place.reverse, ordered) {
            (true, _) => Some("on a reversed `xScale`"),
            (_, false) => Some("where the rows' `x` does not go up"),
            _ => None,
        };
        if let Some(why) = why
            && !warned.replace(true)
        {
            log::warn!("a `ChartBrush` draws nothing {why}");
        }
        upright.get() && why.is_none() && apart
    });
    let (id, brushes) = (chart.id(), chart.brushes);
    let ends = computed(move || {
        let ChartBrushValue { start, end } = shown.get();
        fits.get()
            .then(|| [edge(start, 0), edge(end, 1)].map(|x| f64::from(x.0)))
    });
    enter(brushes, BrushEntry { id, ends });
    cleanup(move || {
        if let Some(mut all) = brushes.try_get() {
            all.retain(|r| r.id != id);
            brushes.try_set(all);
        }
    });
    let change = move |to: ChartBrushValue| {
        if shown.get_untracked() != to {
            set_on.set(Some(level.get_untracked()));
            moved.change(to);
            cx.emit(ChartBrushEvent::Change(to));
        }
    };
    // A drag moves the slider's value: until it ends, no change is a key's.
    let dragged = stored(false);
    // How far each handle is drawn from where the slider has it: over uneven
    // rows the pointer takes the slider's between them, and the handle stands
    // on the nearest.
    let drift = signal([0.0_f32; 2]);
    let end = move || {
        dragged.replace(false);
        cx.emit(ChartBrushEvent::ChangeEnd(shown.get_untracked()));
        moved.end(move || drift.set([0.0; 2]));
    };
    // The row nearest to `at` along the plot, of those up to `most`.
    let nearest = move |at: f32, most: u32| {
        let (mut lo, mut hi) = (0, most);
        while lo < hi {
            let middle = lo + (hi - lo) / 2;
            match (x(middle).0 + x(middle + 1).0) / 2.0 < at {
                true => lo = middle + 1,
                false => hi = middle,
            }
        }
        lo
    };

    // The ends: a slider as long as from the first row's place to the last's.
    // On a `linear` scale it is over the rows' `x`, so that its thumbs stand
    // on the rows however uneven they are, else over their indices.
    let linear = move || chart.row_place.get().is_linear();
    let value_of = move |row: u32| match linear() {
        true => chart
            .positions
            .with(|xs| xs.get(row as usize).copied())
            .unwrap_or_default(),
        false => f64::from(row),
    };
    // Over `x` its step is finer than any row: a key's change is known by it,
    // and moves one row.
    let step = move || match linear() {
        true => (value_of(last()) - value_of(0)) * 1e-4,
        false => 1.0,
    };
    let slid = move |to: [f64; 2]| {
        let now = shown.get();
        let now = [now.start, now.end];
        if !linear() {
            return change(ChartBrushValue::new(
                to[0].round() as u32,
                to[1].round() as u32,
            ));
        }
        let (last, length) = (last(), chart.lengths()[0]);
        let mut rows = now;
        let mut away = [0.0; 2];
        for i in 0..2 {
            let by = to[i] - value_of(now[i]);
            if by == 0.0 {
                continue;
            }
            let at = chart.row_place.get().at(to[i], length) as f32;
            rows[i] = nearest(at, last);
            // An arrow key moves it a step, and Page Up and Down a tenth of
            // the whole, snapped to one: at least a row. Home and End go to
            // the first and the last.
            let (one, by) = (step() * 1.001, by.abs());
            let far = to[i] == value_of(0) || to[i] == value_of(last);
            let page = (by - (value_of(last) - value_of(0)) / 10.0).abs() <= one;
            if !dragged.get() && (by <= one || page || far) {
                if by <= one || rows[i] == now[i] {
                    rows[i] = match to[i] > value_of(now[i]) {
                        true => (now[i] + 1).min(last),
                        false => now[i].saturating_sub(1),
                    };
                }
            } else {
                dragged.replace(true);
                away[i] = x(rows[i]).0 - at;
            }
        }
        // The ends do not cross.
        rows = match rows[0] == now[0] {
            true => [rows[0], rows[1].max(rows[0])],
            false => [rows[0].min(rows[1]), rows[1]],
        };
        drift.set(away);
        change(ChartBrushValue::new(rows[0], rows[1]));
    };
    // The line at each end, in pieces: a label may be wider than its bar.
    let broken = [0, 1].map(|which| {
        line_pieces(
            chart,
            || true,
            move || {
                let ChartBrushValue { start, end } = shown.get();
                f64::from(edge([start, end][which], which).0)
            },
        )
    });
    let line =
        move |pieces: Memo<Vec<[f64; 2]>>, i: usize| {
            let part = move || piece(pieces, i, chart.lengths()[1]);
            view()
                .absolute()
                .left(px(0.0))
                .right(px(0.0))
                .overflow_hidden()
                .pointer_events(PointerEvents::None)
                .style_with(move |s| {
                    let [from, to] = part();
                    s.top(px(from)).h(px((to - from).max(0.0)))
                })
                .child(
                    view()
                        .absolute()
                        .left(px(0.0))
                        .right(px(0.0))
                        .items_center()
                        .style_with(move |s| {
                            let height = px(chart.lengths()[1] as f32);
                            s.top(px(-part()[0])).h(height)
                        })
                        .child(view().h_full().app_class(props.line_class).inline_style(
                            move || {
                                // A whole width: another is rounded up
                                // here and down there along a drag.
                                let look = StyleRefinement::default().w(px(2.0));
                                over(look.bg(t.color(FOREGROUND)), props.line_style.get())
                            },
                        )),
                )
        };
    // How tall the grip is. A finger that lands on it is the slider's, whichever
    // way it goes on (NSH gaps), so it is around the handle alone: along the
    // rest of the line a finger still scrolls the page.
    let tall = move || {
        let all = chart.lengths()[1] as f32;
        match pointer() {
            true => all,
            false => all.min(t.length(TOUCH_TARGET).0 * 1.5),
        }
    };
    // What both sliders below have: the look of end `which` (`None`: each
    // thumb its own), from `left` on as long as from the first row to the last.
    let dressed = move |slider: nsh_base::SliderElement, which: Option<usize>| {
        let mut slider = slider
            .min(move || value_of(0))
            .max(move || value_of(last()))
            .step(step)
            .on_change_end(move |_: &SliderValue| end())
            .render_thumb(move |thumb: &SliderThumbContext| {
                let which = which.unwrap_or(usize::from(!thumb.start));
                view()
                    .size_full()
                    .style_with(move |s| s.translate_x(px(drift.get()[which])))
                    .items_center()
                    .justify_center()
                    .child(
                        layer()
                            .style_with(move |s| {
                                let past = px((tall() - chart.lengths()[1] as f32) / 2.0);
                                s.top(past).bottom(past)
                            })
                            .child(each(
                                move || (0..broken[which].with(Vec::len)).collect::<Vec<_>>(),
                                |i| *i,
                                move |i, _| line(broken[which], i.get_untracked()),
                            )),
                    )
                    .child(
                        view()
                            .app_class(move || Some(thumb_ring(t).then(props.thumb_class.get())))
                            .inline_style(move || {
                                let look = StyleRefinement::default()
                                    .w(px(HANDLE))
                                    .h(px(24.0))
                                    .rounded_full()
                                    .border(px(1.5))
                                    .bg(t.color(BACKGROUND))
                                    .border_color(t.color(FOREGROUND));
                                over(look, props.thumb_style.get())
                            }),
                    )
            })
            .thumb_class(Some(THUMB_GROUP.into()))
            .absolute()
            .top(px(0.0))
            .bottom(px(0.0))
            .style_with(move |s| {
                let left = edge(0, which.unwrap_or_default());
                s.left(left).w(x(last()) - x(0))
            });
        let parts = slider.__element().__props_mut();
        // The track takes no press of its own: the plot under it keeps the
        // hover, and a scroll view its touches.
        parts.track_style = reactive(|| {
            Style::from(
                StyleRefinement::default()
                    .h_full()
                    .pointer_events(PointerEvents::BoxNone),
            )
        });
        parts.thumb_style = reactive(move || {
            Style::from(
                StyleRefinement::default()
                    .w(grip(t))
                    .h(px(tall()))
                    .cursor(Cursor::ColResize),
            )
        });
        slider.pointer_events(PointerEvents::BoxNone)
    };
    // On a band scale the ends of one row are a band apart: a slider for each,
    // so that both keep the rows as their values.
    let single = move |which: usize| {
        let name = [Label::RangeStart, Label::RangeEnd][which];
        dressed(
            nsh_base::slider()
                .value(move || {
                    let ChartBrushValue { start, end } = shown.get();
                    Some(SliderValue::Single(f64::from([start, end][which])))
                })
                .accessibility_label(move || Some(labels::text(name)))
                .on_change(move |v: &SliderValue| {
                    if let SliderValue::Single(v) = *v {
                        let ChartBrushValue { start, end } = shown.get_untracked();
                        let row = v.round() as u32;
                        // The ends do not cross.
                        change(match which {
                            0 => ChartBrushValue::new(row.min(end), end),
                            _ => ChartBrushValue::new(start, row.max(start)),
                        });
                    }
                }),
            Some(which),
        )
    };
    let both = move || {
        dressed(
            nsh_base::slider()
                .value(move || {
                    let ChartBrushValue { start, end } = shown.get();
                    Some(SliderValue::Range(value_of(start), value_of(end)))
                })
                .accessibility_label(move || Some(labels::text(Label::RangeEnd)))
                .start_accessibility_label(move || Some(labels::text(Label::RangeStart)))
                .on_change(move |v: &SliderValue| {
                    if let SliderValue::Range(a, b) = *v {
                        untracked(|| slid([a, b]));
                    }
                }),
            None,
        )
    };
    let handles = move || {
        dynamic(move || {
            moved.ends_with_owner();
            dragged.replace(false);
            match banded.get() {
                true => any(layer().child(single(0)).child(single(1))),
                false => any(both()),
            }
        })
    };
    chart.add_outside(chart.overlays, move || {
        any(when(move || fits.get(), handles))
    });

    // The stretch itself, which `nsh/base`'s slider does not move (NSH gaps):
    // inside the plot, so the pointer over it still hovers the rows.
    let from = stored(None::<ChartBrushValue>);
    let claim = move |opens: bool| match (is_desktop(), opens) {
        (true, false) => TouchClaim::on_start(),
        // A press that does not move opens the row under it.
        (true, true) => TouchClaim::on_pan(PanActivation::default().active_offset_x(px(3.0))),
        // Across only: down, the scroll view around it takes the finger.
        (false, _) => TouchClaim::on_pan(PanActivation::horizontal(px(10.0), px(10.0))),
    };
    let stretch = move |opens: bool| {
        let stretch = view()
            .label("Range stretch")
            .accessibility_elements_hidden(true)
            .absolute()
            .top(px(0.0))
            .bottom(px(0.0))
            .style_with(move |s| {
                let ChartBrushValue { start, end } = shown.get();
                let s = s.left(edge(start, 0)).w(edge(end, 1) - edge(start, 0));
                s.cursor(match opens && chart.inside.with(drill::Inside::opens) {
                    true => Cursor::Pointer,
                    false => Cursor::Grab,
                })
            })
            .claim_touches(claim(opens))
            .keep_touches(true)
            .on_responder_grant(move |_: &ResponderEvent| {
                from.replace(Some(shown.get_untracked()));
            })
            .on_responder_move(move |e: &ResponderEvent| {
                let Some(ChartBrushValue { start, end }) = from.get() else {
                    return;
                };
                untracked(|| {
                    // The rows may be fewer than when it was taken.
                    let last = last();
                    let (start, end) = (start.min(last), end.min(last));
                    let long = end - start;
                    let first = nearest(x(start).0 + e.gesture.delta.x.0, last - long);
                    change(ChartBrushValue::new(first, first + long));
                });
            })
            .on_responder_release(move |_: &ResponderEvent| {
                if from.replace(None).is_some() {
                    end();
                }
            })
            .on_responder_terminate(move |_: &ResponderEvent| {
                if from.replace(None).is_some() {
                    end();
                }
            });
        if !opens {
            return any(stretch);
        }
        any(stretch.focusable(false).on_press(move |e: &PressEvent| {
            let Point { x, y } = e.position;
            let left = edge(shown.get_untracked().start, 0);
            chart.drill.pressed(point(left + x, y));
        }))
    };
    let opens = chart.drill.on;
    layer().child(when(
        move || fits.get(),
        move || dynamic(move || stretch(opens.get())),
    ))
}

/// The props of [`ChartReferenceLine`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct ChartReferenceLineProps {
    /// Where it is (controlled).
    pub value: Prop<Option<f64>>,
    /// Where it is at first, while `value` is left out. Without either, a
    /// `draggable` line starts at the scale's end, and one that stands still
    /// is not drawn.
    pub default_value: Prop<Option<f64>>,
    /// The user moves it, by its tag and by the keys (default false: it stands
    /// still, and takes no pointer and no focus).
    #[prop(default)]
    pub draggable: Prop<bool>,
    /// What a drag and a key move it by (default: a tenth of the distance
    /// between two of the value axis's ticks).
    pub step: Prop<Option<f64>>,
    /// What it is called, before its value.
    pub label: Prop<Option<SharedString>>,
    /// Tailwind classes of the line (`stroke-*`).
    pub line_class: Prop<Option<SharedString>>,
    /// The style of the line, merged last.
    #[prop(default)]
    pub line_style: Prop<Style>,
    /// Tailwind classes of the tag, which is the handle of a `draggable` line.
    pub tag_class: Prop<Option<SharedString>>,
    /// The style of the tag, merged last.
    #[prop(default)]
    pub tag_style: Prop<Style>,
    /// Tailwind classes of the words in the tag.
    pub label_class: Prop<Option<SharedString>>,
    /// The style of the words, merged last.
    #[prop(default)]
    pub label_style: Prop<TextPartStyle>,
}

/// What a [`ChartReferenceLine`] reports.
#[derive(Debug, Clone, PartialEq, Event)]
#[non_exhaustive]
pub enum ChartReferenceLineEvent {
    /// The user moved it.
    #[args(value)]
    Change(f64),
    /// The user let go.
    #[args(value)]
    ChangeEnd(f64),
}

/// A line across a [`Chart`] at a value, named in a tag beside the plot; with
/// `draggable` the user moves it.
#[component]
pub fn ChartReferenceLine(
    props: ChartReferenceLineProps,
    cx: Scope<ChartReferenceLineEvent>,
) -> impl IntoElement {
    let (Some(chart), Some(morph)) = (ChartContext::of("ChartReferenceLine"), morph::Morph::of())
    else {
        return view();
    };
    let t = chart.t;
    let moved = Moved::new(props.value, props.default_value);
    let ends = move || {
        let [lo, hi] = chart.value_place.get().ends().unwrap_or([0.0, 1.0]);
        (lo, hi)
    };
    // The value as it is, also where the app's scale does not reach it; one
    // that stands still has no other than it is given.
    let known = computed(move || moved.get().filter(|v| v.is_finite()));
    let shows = computed(move || props.draggable.get() || known.get().is_some());
    let value = computed(move || known.get().unwrap_or_else(|| ends().1));
    let warned = stored(false);
    effect(move || {
        if !shows.get() && !warned.replace(true) {
            log::warn!(
                "a `ChartReferenceLine` draws nothing without a `value`, unless it is `draggable`"
            );
        }
    });
    // Where it is drawn: off the scale, at the end it is past.
    let held = computed(move || {
        let (lo, hi) = ends();
        value.get().clamp(lo, hi)
    });
    // At rest, the automatic scale holds it. Dragged, it stays on the scale,
    // which holds still.
    let last = stored(None::<f64>);
    let rest = computed(move || {
        if moved.pending.with(Option::is_none) {
            let own = moved.given.get().or_else(|| moved.own.get());
            last.replace(own.filter(|v| v.is_finite()));
        }
        last.get()
    });
    let (id, lines) = (chart.id(), chart.reference_lines);
    enter(lines, ReferenceEntry { id, rest });
    cleanup(move || {
        if let Some(mut all) = lines.try_get() {
            all.retain(|l| l.id != id);
            lines.try_set(all);
        }
    });

    // With the scale it goes as the marks do, and to another value of the app's;
    // under the hand it is where that is.
    chart.add_notches(id, computed(|| true), move || {
        let (value, held) = (held.get(), moved.pending.with(Option::is_some));
        match shows.get() {
            true => vec![notch(id, At::Level { value, held })],
            false => Vec::new(),
        }
    });
    let off = move || morph::off(chart, morph, (id, 0), chart.value_at(held.get()));

    let text_of = move |v: f64| chart.value_text(v);
    let step = move || {
        let given = props.step.get().filter(|s| *s > 0.0);
        given.unwrap_or_else(|| chart.step.get() / 10.0)
    };
    // The value, and the longest texts a drag can bring it to: those of the
    // scale's ends, and of the steps next to them, which may have decimals.
    let widths = move || -> Vec<f64> {
        if !props.draggable.get() {
            return known.get().into_iter().collect();
        }
        let ((lo, hi), step) = (ends(), step());
        let near = |v: f64, by: f64| nth((v / step).round() + by, step);
        vec![value.get(), lo, hi, near(lo, 1.0), near(hi, -1.0)]
    };
    chart.texts.ask(id, widths);
    let value_text = last_known(move || text_of(value.get()));
    let words = move |value: SharedString| -> SharedString {
        match props.label.get() {
            Some(label) => format!("{label} {value}").into(),
            None => value,
        }
    };
    // Which way it is, where the scale does not reach it.
    let past = move || {
        let (lo, hi) = ends();
        let up = match value.get() {
            v if v > hi => true,
            v if v < lo => false,
            _ => return "",
        };
        match (chart.vertical.get(), up != chart.value_place.get().reverse) {
            (false, true) => " \u{2191}",
            (false, false) => " \u{2193}",
            (true, true) => " \u{2192}",
            (true, false) => " \u{2190}",
        }
    };
    let name = move || {
        let label = props.label.get();
        Some(label.unwrap_or_else(|| labels::text(Label::ReferenceLine)))
    };
    // The tag of a line the user moves keeps the room of the widest text on
    // the scale, so the plot stays as it is meanwhile.
    let widest = stored(None::<f32>);
    let width = computed(move || {
        // No tag, not one whose text is on its way: the chart waits for the
        // first texts, and does not go again for one that comes later.
        if !shows.get() {
            widest.replace(Some(0.0));
            return Some(0.0);
        }
        let mut most = 0.0_f32;
        for v in widths() {
            match text_of(v) {
                Some(text) => most = most.max(chart.width(&words(text))),
                None => return widest.get(),
            }
        }
        let most = most.ceil() + 16.0 + chart.width(past()).ceil();
        let dragged = moved.pending.with(Option::is_some);
        let kept = widest.get().filter(|_| dragged).unwrap_or_default();
        widest.replace(Some(most.max(kept)));
        widest.get()
    });
    chart.add_tag(TagKind::ReferenceLine, width);
    let tag_width = move || px(width.get().unwrap_or_default());
    let tagged = computed(move || width.get() != Some(0.0));
    let tag = move |moves: bool| {
        // Beside the plot it starts at its edge, above it over its value.
        let place = move |s: StyleRefinement| match chart.vertical.get() {
            true => s.items_center(),
            false => s.items_start(),
        };
        view().size_full().style_with(place).justify_center().child(
            view()
                .app_class(move || {
                    let ring = if moves { thumb_ring(t) } else { Classes::new() };
                    Some(ring.then(props.tag_class.get()))
                })
                .inline_style(move || {
                    let look = StyleRefinement::default().px(px(8.0)).py(px(2.0));
                    let look = look.rounded_full().bg(t.color(FOREGROUND));
                    over(look, props.tag_style.get())
                })
                .child(
                    text(move || format!("{}{}", words(value_text.get()), past()))
                        .app_class(props.label_class)
                        .inline_style(move || {
                            let look = chart.text_look(t.color(BACKGROUND)).tabular_nums();
                            over(look, props.label_style.get())
                        }),
                ),
        )
    };
    let tall = move || grip(t).max(px(24.0));
    // Where the tag's column starts, from the plot's right edge, or across bars
    // how far above the plot its row is: past an axis's labels and the newest
    // values' tags.
    let away = move |vertical: bool| {
        let beside = chart.beside.get();
        match vertical {
            true => px(-beside.top - LABEL_GAP - chart.tag() / 2.0) - tall() / 2.0,
            false => px(-beside.right - beside.end_label - TAG_GAP) - tag_width(),
        }
    };
    // Past the end of the app's scale the slider reaches as far as the
    // value, so that it says it as it is; the first move from there goes on
    // from where the tag is.
    let reach = move || {
        let ((lo, hi), v) = (ends(), value.get());
        (lo.min(v), hi.max(v))
    };
    let slid = move |v: f64| {
        let ((lo, hi), (min, max)) = (ends(), reach());
        if (lo, hi) == (min, max) {
            return v;
        }
        let at = lo + (v - min) / (max - min) * (hi - lo);
        nth((at / step()).round(), step()).clamp(lo, hi)
    };
    // The handle is the tag, beside the plot's right end, or across bars above
    // its top; the plot keeps the pointer.
    let slider = move |vertical: bool| {
        let mut slider = nsh_base::slider()
            .axis(if vertical {
                Axis::Horizontal
            } else {
                Axis::Vertical
            })
            .value(move || Some(SliderValue::Single(value.get())))
            .min(move || reach().0)
            .max(move || reach().1)
            .step(step)
            .accessibility_label(name)
            .on_change(move |v: &SliderValue| {
                if let SliderValue::Single(v) = *v {
                    let v = untracked(|| slid(v));
                    if moved.pending.get_untracked() != Some(v) {
                        moved.change(v);
                        cx.emit(ChartReferenceLineEvent::Change(v));
                    }
                }
            })
            .on_change_end(move |_: &SliderValue| {
                cx.emit(ChartReferenceLineEvent::ChangeEnd(value.get_untracked()));
                moved.end(|| {});
            })
            .render_thumb(move |_: &SliderThumbContext| tag(true))
            .thumb_class(Some(THUMB_GROUP.into()))
            .absolute()
            .style_with(move |s| match vertical {
                true => s.left(px(0.0)).right(px(0.0)).top(away(true)).h(tall()),
                false => s
                    .top(px(0.0))
                    .bottom(px(0.0))
                    .right(away(false))
                    .w(tag_width()),
            });
        let parts = slider.__element().__props_mut();
        parts.track_style = reactive(move || {
            let s = StyleRefinement::default().pointer_events(PointerEvents::BoxNone);
            Style::from(match vertical {
                true => s.w_full(),
                false => s.h_full(),
            })
        });
        parts.thumb_style = reactive(move || {
            let s = StyleRefinement::default();
            Style::from(match vertical {
                true => s.w(tag_width()).h(tall()).cursor(Cursor::ColResize),
                false => s.w_full().h(tall()).cursor(Cursor::RowResize),
            })
        });
        slider.pointer_events(PointerEvents::BoxNone)
    };
    // Standing still, the same tag is a text over whatever is there, which
    // keeps the pointer; a screen reader reads its words.
    let still = move |vertical: bool| {
        tag(false)
            .absolute()
            .pointer_events(PointerEvents::None)
            .style_with(move |s| {
                let at = px(chart.value_at(held.get()) as f32);
                // The tag fills it, as it fills the slider's thumb.
                let s = s.w(tag_width()).h(tall());
                match vertical {
                    true => s.top(away(true)).left(at).translate_x(relative(-0.5)),
                    false => s.right(away(false)).top(at).translate_y(relative(-0.5)),
                }
            })
    };
    // While a stream's scale moves, the tag goes along with its line.
    let ride = animated_value(0.0);
    let placed = stored(None::<([f64; 2], f64, f64)>);
    effect(move || {
        let (lo, hi) = ends();
        let (height, v) = (chart.lengths()[1], untracked(|| held.get()));
        let at = chart.value_at(v);
        let was = placed.replace(Some(([lo, hi], height, at)));
        let ms = chart.live.get().map_or(0.0, |l| l.ms);
        let Some((scale, tall, was)) = was else {
            return;
        };
        if scale != [lo, hi] && tall == height && ms > 0.0 && !reduce_motion() {
            ride.set((was - at) as f32);
            drop(ride.timing_with(0.0, Timing::new(ms, Easing::Linear)));
        }
    });
    let aside = move |s: StyleRefinement| match (off(), chart.vertical.get()) {
        (0.0, _) => s,
        (off, true) => s.translate_x(px(off as f32)),
        (off, false) => s.translate_y(px(off as f32)),
    };
    chart.add_outside(chart.overlays, move || {
        let tag = dynamic(move || {
            moved.ends_with_owner();
            let vertical = chart.vertical.get();
            match (props.draggable.get(), tagged.get()) {
                (true, _) => any(slider(vertical)),
                (false, true) => any(still(vertical)),
                (false, false) => any(view().hidden()),
            }
        });
        any(layer()
            .bind_translate_y(&ride)
            .child(layer().style_with(aside).child(tag)))
    });
    let along = move |x: bool| {
        Some(if x == chart.vertical.get() {
            vec![held.get()]
        } else {
            vec![]
        })
    };
    // Each of its pieces is a box over the plot that shows the whole line's part
    // there.
    let pieces = line_pieces(
        chart,
        move || chart.vertical.get(),
        move || chart.value_at(held.get()) + off(),
    );
    layer().child(each(
        move || match shows.get() {
            true => (0..pieces.with(Vec::len)).collect::<Vec<_>>(),
            false => Vec::new(),
        },
        |i| *i,
        move |i, _| {
            let i = i.get_untracked();
            let part = move || piece(pieces, i, chart.lengths()[0]);
            let room = LINE_ROOM as f32;
            view()
                .absolute()
                .overflow_hidden()
                .pointer_events(PointerEvents::None)
                .style_with(move |s| {
                    let [from, to] = part();
                    let long = px((to - from).max(0.0));
                    match chart.vertical.get() {
                        true => s.left(px(-room)).right(px(-room)).top(px(from)).h(long),
                        false => s.top(px(-room)).bottom(px(-room)).left(px(from)).w(long),
                    }
                })
                .child(
                    view()
                        .absolute()
                        .style_with(move |s| {
                            let ([from, _], size) = (part(), chart.plot.get());
                            let (x, y) = match chart.vertical.get() {
                                true => (room, -from),
                                false => (-from, room),
                            };
                            aside(s.left(px(x)).top(px(y)).w(size.width).h(size.height))
                        })
                        .child(
                            base::grid()
                                .x(move || along(true))
                                .y(move || along(false))
                                .app_class(props.line_class)
                                .inline_style(move || {
                                    let look = chart.line_look(t.color(FOREGROUND), px(1.5));
                                    over(look, dashes()).then(&props.line_style.get())
                                }),
                        ),
                )
        },
    ))
}
