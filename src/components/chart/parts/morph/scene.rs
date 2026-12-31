//! What a chart that changes shape has on the canvas and where it is going,
//! apart from how it is drawn: marks that keep their identity from one shape
//! to the next, each number of theirs on a spring. A new [`Goal`] only gives
//! them other targets, so a change that comes in the middle of another goes
//! on from where everything is, with the speed it has.
//!
//! The springs are solved, not integrated: where a mark is depends on the
//! time that went by, not on how many frames showed it.

// What moves the marks has no caller yet: a chart shows each change at once.
#![allow(dead_code)]

use std::collections::{HashMap, HashSet};

#[cfg(test)]
mod tests;

use super::super::{ChartCurve, SharedString};

/// The numbers of a mark.
pub(super) const X: usize = 0;
pub(super) const Y: usize = 1;
pub(super) const W: usize = 2;
pub(super) const H: usize = 3;
pub(super) const R: usize = 4;
pub(super) const A: usize = 5;

/// Stiffness and damping: across, up and down, and of the opacity. Across is
/// a little softer, so a slice is still on its way out while it falls.
const ACROSS: [f64; 2] = [165.0, 22.5];
const ALONG: [f64; 2] = [195.0, 24.0];
const FADE: [f64; 2] = [210.0, 30.0];
/// The way from bars to a curve.
const SHAPE: [f64; 2] = [150.0, 23.0];

/// How long after a slice leaves the pile it starts to fall, in milliseconds.
const LAG: f64 = 170.0;
/// The gap between two slices of a pile that cracks.
const CRACK: f64 = 2.4;
/// How much of a row's value its parts may miss and still be drawn as shares
/// of it: a total rounded for show, and no more.
const ROUNDED: f64 = 0.005;
/// How long a segment of a segmented bar is, about.
const SEGMENT: f64 = 6.0;
/// How far apart a line's heights are taken to see whether it jumps: a step's
/// upright has every height within that.
const LOOK: f64 = 1.0;
/// The longest step of the clock, in seconds: after a stall the motion goes
/// on rather than being over.
const LONGEST: f64 = 0.05;

/// `[x, y, w, h, r]`.
pub(super) type Rect = [f64; 5];

/// A spring's move over one step of time: the matrix that takes a distance
/// from the target and a speed to the next ones.
#[derive(Clone, Copy)]
struct Step([f64; 4]);

impl Step {
    fn new([k, c]: [f64; 2], dt: f64) -> Self {
        let a = c / 2.0;
        let d = a * a - k;
        let (cos, sin) = if d < 0.0 {
            let w = (-d).sqrt();
            ((w * dt).cos(), (w * dt).sin() / w)
        } else {
            let w = d.sqrt().max(1e-6);
            ((w * dt).cosh(), (w * dt).sinh() / w)
        };
        let e = (-a * dt).exp();
        Self([
            e * (cos + a * sin),
            e * sin,
            -k * e * sin,
            e * (cos - a * sin),
        ])
    }

    fn run(self, p: &mut f64, v: &mut f64, to: f64) {
        let [a, b, c, d] = self.0;
        let (x, s) = (*p - to, *v);
        (*p, *v) = (to + a * x + b * s, c * x + d * s);
    }
}

/// The three springs of a mark over one step.
#[derive(Clone, Copy)]
struct Steps([Step; 3]);

impl Steps {
    fn new(dt: f64) -> Self {
        Self([ACROSS, ALONG, FADE].map(|s| Step::new(s, dt)))
    }

    fn of(&self, channel: usize) -> Step {
        self.0[match channel {
            X | W => 0,
            A => 2,
            _ => 1,
        }]
    }
}

/// New targets for some of a mark's numbers.
type Change = [Option<f64>; 6];

fn to(rect: Rect, alpha: Option<f64>) -> Change {
    let [x, y, w, h, r] = rect.map(Some);
    [x, y, w, h, r, alpha]
}

/// Numbers on their way.
#[derive(Clone)]
pub(super) struct Body {
    pub(super) p: [f64; 6],
    v: [f64; 6],
    t: [f64; 6],
    /// Targets still to come, by when.
    queue: Vec<(f64, Change)>,
}

impl Body {
    fn at([x, y, w, h, r]: Rect, a: f64) -> Self {
        let p = [x, y, w, h, r, a];
        Self {
            p,
            v: [0.0; 6],
            t: p,
            queue: Vec::new(),
        }
    }

    fn halt(&mut self) -> &mut Self {
        self.queue.clear();
        self
    }

    /// `change` at `at`; now without one.
    fn go(&mut self, change: Change, at: Option<f64>) -> &mut Self {
        match at {
            Some(at) => self.queue.push((at, change)),
            None => self.aim(change),
        }
        self
    }

    fn aim(&mut self, change: Change) {
        for (t, new) in self.t.iter_mut().zip(change) {
            *t = new.unwrap_or(*t);
        }
    }

    /// Ends at `change` rather than where it was going, when it was going.
    fn amend(&mut self, change: Change) {
        for (i, new) in change.into_iter().enumerate() {
            let Some(new) = new else { continue };
            let last = self.queue.iter_mut().rev().find_map(|(_, c)| c[i].as_mut());
            *last.unwrap_or(&mut self.t[i]) = new;
        }
    }

    fn run(&mut self, steps: &Steps) {
        for i in 0..6 {
            if self.p[i] != self.t[i] || self.v[i] != 0.0 {
                steps.of(i).run(&mut self.p[i], &mut self.v[i], self.t[i]);
            }
        }
    }

    /// Moves on to `now` over `dt` seconds; whether it still moves.
    fn step(&mut self, now: f64, dt: f64, steps: &Steps) -> bool {
        if self.queue.is_empty() {
            self.run(steps);
        } else {
            // A target that comes within the step counts from its moment.
            let mut from = now - dt * 1_000.0;
            while self.queue.first().is_some_and(|(at, _)| *at <= now) {
                let (at, change) = self.queue.remove(0);
                self.run(&Steps::new((at - from).max(0.0) / 1_000.0));
                self.aim(change);
                from = from.max(at);
            }
            self.run(&Steps::new((now - from).max(0.0) / 1_000.0));
        }
        let mut moves = !self.queue.is_empty();
        for i in 0..6 {
            let near = if i == A { 0.004 } else { 0.04 };
            if (self.p[i] - self.t[i]).abs() < near && self.v[i].abs() < near * 12.0 {
                (self.p[i], self.v[i]) = (self.t[i], 0.0);
            } else {
                moves = true;
            }
        }
        moves
    }

    fn jump(&mut self) {
        for (_, change) in std::mem::take(&mut self.queue) {
            self.aim(change);
        }
        (self.p, self.v) = (self.t, [0.0; 6]);
    }

    fn rests(&self) -> bool {
        self.queue.is_empty() && self.p == self.t
    }

    pub(super) fn center(&self) -> f64 {
        self.p[X] + self.p[W] / 2.0
    }
}

/// A row's share in a series: a bar, a slice of one, or a point of a curve.
#[derive(Clone)]
pub(super) struct Mark {
    pub(super) row: u64,
    pub(super) series: usize,
    pub(super) body: Body,
    /// Its place along the rows, for what draws over what.
    order: f64,
    /// It leaves, and goes once nobody sees it.
    pub(super) gone: bool,
    /// It is on its way back into the pile it came from.
    pub(super) folds: bool,
    /// It hangs down from its base: a value below 0.
    pub(super) falls: bool,
    /// Its segments, where it is drawn in them.
    bricks: Bricks,
}

/// The segments of a bar, laid from its base like bricks: how far apart they
/// start, and how much of the first ones is below the bar's own base. A bar
/// that grows uncovers them, so none jumps when there is room for one more;
/// at rest its end is the end of one.
#[derive(Debug, Clone, Copy, Default, PartialEq)]
struct Bricks {
    pitch: Turn,
    phase: Turn,
}

/// The box between the same two edges, counted from the other one.
fn flipped(change: Change) -> Change {
    let [x, y, w, h, r, a] = change;
    let base = y.zip(h).map(|(y, h)| y + h);
    [x, base.or(y), w, h.map(|h| -h), r, a]
}

impl Mark {
    /// `rect` as this bar's target, which `falls` or not. To the other side of
    /// its base it goes through it: its height is below 0 there, which
    /// [`Self::right`] turns around, so that it never lies across the base.
    fn goes(&mut self, rect: Rect, falls: bool) -> Change {
        let change = to(rect, Some(1.0));
        if self.body.p[H] < 0.05 {
            self.falls = falls;
        }
        if self.falls == falls {
            change
        } else {
            flipped(change)
        }
    }

    /// Once past its base it is a bar of the other side.
    fn right(&mut self) {
        let b = &mut self.body;
        if b.p[H] < 0.0 && b.t[H] < 0.0 {
            for all in [&mut b.p, &mut b.v, &mut b.t] {
                all[Y] += all[H];
                all[H] = -all[H];
            }
            for (_, change) in &mut b.queue {
                *change = flipped(*change);
            }
            self.falls = !self.falls;
        }
    }

    /// It leaves into the base line at `zero`.
    fn sink(&mut self, zero: f64) {
        (self.gone, self.folds) = (true, false);
        let sink = [None, Some(zero), None, Some(0.0), None, Some(0.0)];
        self.body.halt().aim(sink);
    }
}

impl Bricks {
    fn jump(&mut self) {
        self.pitch.jump();
        self.phase.jump();
    }

    fn at(pitch: f64, phase: f64) -> Self {
        let mut all = Self::default();
        (all.pitch.p, all.phase.p) = (pitch, phase);
        all.go(pitch, phase);
        all
    }

    /// To `pitch` and `phase`, whose every whole pitch looks the same.
    fn go(&mut self, pitch: f64, phase: f64) {
        self.pitch.t = pitch;
        self.phase.t = phase + ((self.phase.p - phase) / pitch).round() * pitch;
    }

    /// Those of a bar `length` long, from and to, counted from its base.
    fn cut(&self, length: f64, gap: f64) -> Vec<[f64; 2]> {
        let pitch = self.pitch.p.max(gap + 0.5);
        let from = self.phase.p.rem_euclid(pitch);
        let count = ((length + from) / pitch).ceil().max(0.0) as usize;
        (0..count)
            .map(|i| i as f64 * pitch - from)
            .map(|at| [at.max(0.0), (at + pitch - gap).min(length)])
            .filter(|[from, to]| to - from > 0.05)
            .collect()
    }
}

/// How far apart the segments of a bar `length` long start: whole ones, as
/// many as fit it best.
fn pitch(length: f64, gap: f64) -> f64 {
    (length + gap) / ((length + gap) / (SEGMENT + gap)).round().max(1.0)
}

/// A label: of a value, or a row's name.
#[derive(Clone)]
pub(super) struct Tag {
    /// The value, or the row.
    pub(super) key: u64,
    pub(super) value: f64,
    pub(super) text: SharedString,
    pub(super) body: Body,
    /// Its text's width.
    width: f64,
    /// How much of it shows for the room it has, from 0 to 1.
    pub(super) room: f64,
    gone: bool,
}

/// How the marks of a series are drawn.
#[derive(Debug, Clone, Copy, PartialEq)]
pub(super) enum Shape {
    Bar,
    Line,
    Area,
}

/// A row where it belongs. A value it does not have is NaN, and so is all of
/// a rect where nothing is drawn for it.
#[derive(Debug, Clone, PartialEq)]
pub(super) struct Spot {
    pub(super) id: u64,
    pub(super) name: SharedString,
    /// The name's width.
    pub(super) width: f64,
    pub(super) named: bool,
    pub(super) center: f64,
    pub(super) values: Vec<f64>,
    pub(super) rects: Vec<Rect>,
}

impl Spot {
    fn rect(&self, series: usize) -> Option<Rect> {
        let rect = self.rects.get(series).copied()?;
        rect.iter().all(|v| v.is_finite()).then_some(rect)
    }

    fn has(&self) -> impl Iterator<Item = (usize, Rect)> {
        (0..self.rects.len()).filter_map(|s| Some((s, self.rect(s)?)))
    }
}

/// Whether the bars of a row with `values` can be drawn as made up of
/// `parts`, the values of the rows inside it: only a sum can, of parts that
/// all go the way it does. A mean or a maximum drawn as shares would lie.
/// `bars` tells which of the series are bars: a line is no share of anything.
pub(super) fn cracks<'a>(
    values: &[f64],
    parts: impl IntoIterator<Item = &'a [f64], IntoIter: Clone>,
    bars: impl Fn(usize) -> bool,
) -> bool {
    let parts = parts.into_iter();
    let mut any = false;
    for (s, value) in values.iter().enumerate().filter(|(s, _)| bars(*s)) {
        let each = parts.clone().filter_map(|p| p.get(s).copied());
        let (mut up, mut down) = (0.0, 0.0);
        for v in each.filter(|v| v.is_finite()) {
            *(if v > 0.0 { &mut up } else { &mut down }) += v;
        }
        if up == 0.0 && down == 0.0 && (*value == 0.0 || !value.is_finite()) {
            // Nothing of this series, neither in the row nor inside it.
            continue;
        }
        let adds_up = (up + down - value).abs() <= value.abs() * ROUNDED;
        if (up > 0.0 && down < 0.0) || !adds_up {
            return false;
        }
        any = true;
    }
    any
}

/// The look of what is drawn, as far as the motion depends on it.
#[derive(Debug, Clone, Default, PartialEq)]
pub(super) struct Look {
    /// How each series' points are connected; `natural` where it is not said.
    pub(super) curves: Vec<ChartCurve>,
    /// The gap between two segments of a bar.
    pub(super) gap: f64,
}

/// How the scene lies on the canvas. The scene always has its rows from left
/// to right and its values upward; where the rows run down, it is that same
/// scene on its side, its base at the left.
#[derive(Debug, Clone, Copy, PartialEq)]
pub(super) enum Face {
    Upright,
    /// On a canvas this wide.
    Side(f64),
}

impl Face {
    /// A point of the scene on the canvas.
    pub(super) fn point(self, [x, y]: [f64; 2]) -> [f64; 2] {
        match self {
            Self::Upright => [x, y],
            Self::Side(width) => [width - y, x],
        }
    }

    /// A box of the scene (`[x, y, w, h]`) on the canvas.
    pub(super) fn rect(self, [x, y, w, h]: [f64; 4]) -> [f64; 4] {
        match self {
            Self::Upright => [x, y, w, h],
            Self::Side(width) => [width - y - h, x, h, w],
        }
    }

    /// What the corners of a box of the scene are on the canvas, both from
    /// the top left on, clockwise.
    pub(super) fn corners(self, [a, b, c, d]: [f64; 4]) -> [f64; 4] {
        match self {
            Self::Upright => [a, b, c, d],
            Self::Side(_) => [d, a, b, c],
        }
    }

    /// The scene's plot (left, top, right, bottom) for one on the canvas.
    pub(super) fn plot(self, [left, top, right, bottom]: [f64; 4]) -> [f64; 4] {
        match self {
            Self::Upright => [left, top, right, bottom],
            Self::Side(width) => [top, width - right, bottom, width - left],
        }
    }
}

/// Where everything belongs, in points from the chart's top left: with the
/// room of the labels, which changes with their texts, a move like the others.
#[derive(Debug, Clone, PartialEq)]
pub(super) struct Goal {
    /// The rows opened on the way here, the outermost first.
    pub(super) path: Vec<u64>,
    /// Each series' shape: bars and lines may be in one chart.
    pub(super) shapes: Vec<Shape>,
    pub(super) spots: Vec<Spot>,
    /// How far two rows next to each other are.
    pub(super) band: f64,
    /// The plot: left, top, right, bottom.
    pub(super) plot: [f64; 4],
    pub(super) outer: [f64; 2],
    /// The values at the plot's bottom and top; the larger one at the bottom
    /// where the scale is reversed.
    pub(super) domain: [f64; 2],
    pub(super) ticks: Vec<(f64, SharedString)>,
    /// The series each one piles up on.
    pub(super) under: Vec<Option<usize>>,
    /// The rows go from right to left: so does a line through them.
    pub(super) back: bool,
}

impl Goal {
    pub(super) fn y(&self, value: f64) -> f64 {
        let [_, top, _, bottom] = self.plot;
        let [lo, hi] = self.domain;
        let long = if hi == lo { 1.0 } else { hi - lo };
        bottom - (value - lo) / long * (bottom - top)
    }

    pub(super) fn zero(&self) -> f64 {
        let [lo, hi] = self.domain;
        self.y(0.0_f64.clamp(lo.min(hi), lo.max(hi)))
    }

    fn width(&self) -> f64 {
        self.plot[2] - self.plot[0]
    }

    fn spot(&self, id: u64) -> Option<&Spot> {
        self.spots.iter().find(|s| s.id == id)
    }

    fn series(&self) -> usize {
        self.shapes.len()
    }

    fn curved(&self, series: usize) -> bool {
        self.shapes.get(series).is_some_and(|s| *s != Shape::Bar)
    }

    fn bars(&self, series: usize) -> bool {
        self.shapes.get(series) == Some(&Shape::Bar)
    }

    /// Some of its series are bars.
    fn barred(&self) -> bool {
        self.shapes.contains(&Shape::Bar)
    }

    /// `value` is drawn down from the base line.
    fn down(&self, value: f64) -> bool {
        (value < 0.0) != (self.domain[0] > self.domain[1])
    }

    fn falls(&self, spot: &Spot, series: usize) -> bool {
        spot.values.get(series).is_some_and(|v| self.down(*v))
    }

    /// `parts` of a bar in `series` hang down from its base.
    fn hangs(&self, parts: &[f64]) -> bool {
        self.down(parts.iter().filter(|v| v.is_finite()).sum())
    }

    fn place(&self, spot: &Spot) -> f64 {
        (spot.center - self.plot[0]) / self.band.max(1e-6)
    }

    fn curves(&self, look: &Look) -> Vec<Curve> {
        (0..self.series())
            .map(|s| {
                let points = self.spots.iter().filter_map(|q| {
                    let [x, y, w, h, _] = q.rect(s)?;
                    Some([x + w / 2.0, y + h / 2.0])
                });
                Curve::of(look.curve(s), self.back, points)
            })
            .collect()
    }
}

impl Look {
    fn curve(&self, series: usize) -> ChartCurve {
        self.curves.get(series).copied().unwrap_or_default()
    }
}

/// A piece of a line, from where the one before it ends.
#[derive(Debug, Clone, Copy, PartialEq)]
pub(super) enum Piece {
    To([f64; 2]),
    /// A cubic: its two controls and its end.
    Bend([[f64; 2]; 3]),
}

/// A line through points from left to right, connected as `nsh/base` does.
#[derive(Debug, Clone)]
pub(super) struct Curve {
    kind: ChartCurve,
    /// It is drawn from right to left.
    back: bool,
    points: Vec<[f64; 2]>,
}

impl Curve {
    pub(super) fn of(
        kind: ChartCurve,
        back: bool,
        points: impl IntoIterator<Item = [f64; 2]>,
    ) -> Self {
        let mut points: Vec<_> = points.into_iter().collect();
        if back {
            // So that those at one place are in their order from right to left.
            points.reverse();
        }
        points.sort_by(|a, b| a[0].total_cmp(&b[0]));
        Self { kind, back, points }
    }

    pub(super) fn ends(&self) -> Option<[f64; 2]> {
        Some([self.points.first()?[0], self.points.last()?[0]])
    }

    /// The controls of the cubic from point `i` to the next, each on the
    /// tangent through its point's neighbors, an end its own neighbor.
    fn controls(&self, i: usize) -> [[f64; 2]; 2] {
        let all = &self.points;
        let [before, a, b, after] = [
            all[i.saturating_sub(1)],
            all[i],
            all[i + 1],
            all[(i + 2).min(all.len() - 1)],
        ];
        [
            [
                a[0] + (b[0] - before[0]) / 6.0,
                a[1] + (b[1] - before[1]) / 6.0,
            ],
            [
                b[0] - (after[0] - a[0]) / 6.0,
                b[1] - (after[1] - a[1]) / 6.0,
            ],
        ]
    }

    /// Where it starts, and its pieces: what `nsh/base` draws. `around`: from
    /// its other end, along the same line.
    pub(super) fn pieces(&self, around: bool) -> Option<([f64; 2], Vec<Piece>)> {
        let all = &self.points;
        let count = all.len().checked_sub(1)?;
        let left = self.back != around;
        let mut out = Vec::with_capacity(count * 2);
        for i in 0..count {
            // The points at the left and at the right of this piece.
            let i = if left { count - 1 - i } else { i };
            let (from, to) = if left {
                (all[i + 1], all[i])
            } else {
                (all[i], all[i + 1])
            };
            match self.kind {
                ChartCurve::Linear => out.push(Piece::To(to)),
                ChartCurve::StepAfter => {
                    let corner = if around {
                        [from[0], to[1]]
                    } else {
                        [to[0], from[1]]
                    };
                    out.extend([Piece::To(corner), Piece::To(to)]);
                }
                ChartCurve::Natural => {
                    let [c1, c2] = self.controls(i);
                    let [c1, c2] = if left { [c2, c1] } else { [c1, c2] };
                    out.push(Piece::Bend([c1, c2, to]));
                }
            }
        }
        Some((if left { all[count] } else { all[0] }, out))
    }

    /// How high it is at `x`; past its ends, as high as they are.
    pub(super) fn at(&self, x: f64) -> f64 {
        let (Some(first), Some(last)) = (self.points.first(), self.points.last()) else {
            return 0.0;
        };
        if x <= first[0] {
            return first[1];
        }
        if x >= last[0] {
            return last[1];
        }
        let i = self.points.partition_point(|p| p[0] <= x) - 1;
        let (a, b) = (self.points[i], self.points[i + 1]);
        let long = b[0] - a[0];
        let t = (x - a[0]) / long;
        match self.kind {
            ChartCurve::StepAfter => {
                if self.back {
                    b[1]
                } else {
                    a[1]
                }
            }
            ChartCurve::Linear => a[1] + (b[1] - a[1]) * t,
            ChartCurve::Natural => {
                let [mut c1, mut c2] = self.controls(i);
                // Points far apart beside two close ones, as on the way they
                // are, pull a control past the other point: the curve would
                // turn back there.
                for (c, p) in [(&mut c1, a), (&mut c2, b)] {
                    let over = (c[0] - p[0]).abs() / long;
                    if over > 1.0 {
                        *c = [0, 1].map(|n| p[n] + (c[n] - p[n]) / over);
                    }
                }
                let on = |t: f64, n: usize| {
                    let u = 1.0 - t;
                    u * u * u * a[n]
                        + 3.0 * u * u * t * c1[n]
                        + 3.0 * u * t * t * c2[n]
                        + t * t * t * b[n]
                };
                // It only goes to the right, so `x` is on it once.
                let (mut from, mut to, mut t) = (0.0, 1.0, t);
                for _ in 0..40 {
                    let off = on(t, 0) - x;
                    if off.abs() < 1e-4 {
                        break;
                    }
                    *(if off < 0.0 { &mut from } else { &mut to }) = t;
                    t = f64::midpoint(from, to);
                }
                on(t, 1)
            }
        }
    }
}

/// Where a line is, or how far that is from somewhere else: its two ends, and
/// its height every [`LOOK`] points.
struct Trace {
    ends: [f64; 2],
    heights: Vec<f64>,
}

/// A series' line as it is now.
pub(super) struct Line<'a> {
    curve: Curve,
    /// How far it is from its curve, and how much of that is left.
    slack: Option<(&'a Trace, f64)>,
    still: bool,
}

impl Line<'_> {
    pub(super) fn ends(&self) -> Option<[f64; 2]> {
        let [first, last] = self.curve.ends()?;
        Some(self.slack.map_or([first, last], |(off, left)| {
            [first + off.ends[0] * left, last + off.ends[1] * left]
        }))
    }

    pub(super) fn at(&self, x: f64) -> f64 {
        let slack = self.slack.map_or(0.0, |(off, left)| {
            let at = (x / LOOK).max(0.0);
            let i = at as usize;
            let of = |i: usize| off.heights.get(i).copied().unwrap_or(0.0);
            (of(i) + (of(i + 1) - of(i)) * at.fract()) * left
        });
        self.curve.at(x) + slack
    }

    /// Its pieces, once it is at rest; on the way it is drawn by [`Self::at`].
    pub(super) fn pieces(&self, around: bool) -> Option<([f64; 2], Vec<Piece>)> {
        self.curve.pieces(around).filter(|_| self.still)
    }
}

/// The bar `rect` as the pile of `shares`, the first at its base, `gap`
/// apart: from the bottom up, or `down`. A share the other way takes the room
/// its size does: a pile has no hole.
pub(super) fn slices(rect: Rect, shares: &[f64], gap: f64, down: bool) -> Vec<Rect> {
    let [x, y, w, h, r] = rect;
    let size = |v: &f64| if v.is_finite() { v.abs() } else { 0.0 };
    let all: f64 = shares.iter().map(size).sum();
    let all = if all > 0.0 { all } else { 1.0 };
    let n = shares.len();
    let room = if gap > 0.0 {
        gap.min(h / n as f64 * 0.45)
    } else {
        0.0
    };
    let mut from = 0.0;
    let slice = |(i, share): (usize, &f64)| {
        let each = size(share) / all * h;
        let top = if down { y + from } else { y + h - from - each };
        from += each;
        let round = match gap > 0.0 {
            true => (each / 2.0).min(1.5),
            false if i == n - 1 => r,
            false => 0.0,
        };
        let wider = if gap > 0.0 { 3.0 } else { 0.0 };
        [
            x - wider,
            top + room / 2.0,
            w + 2.0 * wider,
            (each - room).max(0.01),
            round,
        ]
    };
    shares.iter().enumerate().map(slice).collect()
}

/// How far from its base each of `slices` starts.
fn offsets(slices: &[Rect]) -> impl Iterator<Item = f64> {
    slices.iter().scan(0.0, |from, slice| {
        *from += slice[3];
        Some(*from - slice[3])
    })
}

/// Where `x` is once `anchors` (from, to) have moved: between the two it is
/// between, so that nothing on a line passes anything else.
fn along(x: f64, anchors: &[(f64, f64)]) -> Option<f64> {
    let after = anchors.partition_point(|a| a.0 <= x);
    let (Some(b), Some(a)) = (anchors.get(after), after.checked_sub(1).map(|i| anchors[i])) else {
        return anchors.get(after.saturating_sub(1)).map(|a| a.1);
    };
    Some(a.1 + (x - a.0) / (b.0 - a.0) * (b.1 - a.1))
}

/// A row that closes over what is inside it.
struct Fold {
    parent: u64,
    kids: Vec<Spot>,
    /// Its bars gather too, not only its points on the lines.
    bars: bool,
}

impl Fold {
    /// The marks of `series` gather in it: the points of a line always do.
    fn gathers(&self, goal: &Goal, series: usize) -> bool {
        self.bars || goal.curved(series)
    }
}

/// Where the rows' marks end: the goal's, and in the piles that close.
struct Ends {
    rects: HashMap<(u64, usize), Rect>,
    /// Each row's middle and the room around it.
    spans: HashMap<u64, [f64; 2]>,
    /// The pitch and the phase of their segments.
    bricks: HashMap<(u64, usize), [f64; 2]>,
}

/// A mark that changes from one value to another by itself.
#[derive(Debug, Clone, Copy, Default, PartialEq)]
struct Turn {
    p: f64,
    v: f64,
    t: f64,
}

impl Turn {
    fn step(&mut self, step: Step, near: f64) -> bool {
        step.run(&mut self.p, &mut self.v, self.t);
        if (self.p - self.t).abs() < near && self.v.abs() < near * 12.0 {
            (self.p, self.v) = (self.t, 0.0);
            return false;
        }
        true
    }

    fn jump(&mut self) {
        (self.p, self.v) = (self.t, 0.0);
    }
}

/// How far a series' marks are a curve, and how far it is filled.
#[derive(Clone, Copy, Default)]
struct Shift {
    curve: Turn,
    area: Turn,
}

#[derive(Default)]
pub(super) struct Scene {
    pub(super) goal: Option<Goal>,
    /// The goals of the rows around the open one, by depth.
    levels: Vec<Goal>,
    pub(super) marks: Vec<Mark>,
    pub(super) names: Vec<Tag>,
    pub(super) ticks: Vec<Tag>,
    folds: Vec<Fold>,
    /// By series.
    turns: Vec<Shift>,
    /// The seams that show, by row, from 0 to 1.
    pub(super) seams: Vec<(u64, f64)>,
    hover: Option<u64>,
    now: f64,
    look: Look,
    /// How far each series' line is from the curve through its marks, and
    /// how much of that is left. A point that comes, goes or is connected
    /// otherwise bends the curve at once: the line follows.
    slack: Vec<Option<Trace>>,
    left: Turn,
    /// How many names were let go of.
    loose: u64,
}

impl Scene {
    /// How far the marks of `series` are a curve, and how far it is filled.
    pub(super) fn shape(&self, series: usize) -> [f64; 2] {
        let shift = self.shift(series);
        [shift.curve.p, shift.area.p]
    }

    fn shift(&self, series: usize) -> Shift {
        self.turns.get(series).copied().unwrap_or_default()
    }

    pub(super) fn hover(&mut self, row: Option<u64>) {
        self.hover = row;
    }

    pub(super) fn mark(&self, row: u64, series: usize) -> Option<&Mark> {
        self.marks
            .iter()
            .find(|m| m.row == row && m.series == series)
    }

    pub(super) fn rect(&self, row: u64, series: usize) -> Option<Rect> {
        let p = self.mark(row, series)?.body.p;
        Some([p[X], p[Y], p[W], p[H], p[R]])
    }

    /// Draws by `look` from now on.
    pub(super) fn look(&mut self, look: Look, still: bool) {
        if self.look == look {
            return;
        }
        let was = if still { Vec::new() } else { self.traces() };
        self.look = look;
        self.lay();
        self.ease(was);
        if still {
            self.marks.iter_mut().for_each(|m| m.bricks.jump());
        }
    }

    /// The line of `series`: bars about to be one have it along their ends.
    pub(super) fn line(&self, series: usize) -> Line<'_> {
        self.through(series, self.look.curve(series))
    }

    /// The lower edge of the area of `series`, where it piles up on another:
    /// that one's points, connected as its own are.
    pub(super) fn floor(&self, series: usize) -> Option<Line<'_>> {
        let under = (*self.goal.as_ref()?.under.get(series)?)?;
        Some(self.through(under, self.look.curve(series)))
    }

    fn through(&self, series: usize, kind: ChartCurve) -> Line<'_> {
        let zero = self.goal.as_ref().map_or(0.0, Goal::zero);
        let back = self.goal.as_ref().is_some_and(|g| g.back);
        let turn = self.shift(series).curve;
        let half = turn.p / 2.0;
        let mut still = turn.p == turn.t && self.left.p == 0.0;
        let marks = self.marks.iter().filter(|m| m.series == series);
        let points = marks.map(|m| {
            still &= m.body.rests();
            let [_, y, _, h, ..] = m.body.p;
            let end = if y + h / 2.0 > zero { 1.0 - half } else { half };
            [m.body.center(), y + h * end]
        });
        let curve = Curve::of(kind, back, points);
        let slack = self.slack.get(series).and_then(Option::as_ref);
        Line {
            curve,
            slack: slack.map(|off| (off, self.left.p)).filter(|s| s.1 != 0.0),
            still,
        }
    }

    /// Where the lines are on the plot; none for a series that is not one.
    fn traces(&self) -> Vec<Option<Trace>> {
        let Some(goal) = &self.goal else {
            return Vec::new();
        };
        let count = (goal.outer[0] / LOOK).ceil() as usize + 1;
        let trace = |s| {
            if self.shift(s).curve.p <= 0.01 {
                return None;
            }
            let line = self.line(s);
            Some(Trace {
                // What is beside the plot is not seen.
                ends: line.ends()?.map(|x| x.clamp(goal.plot[0], goal.plot[2])),
                heights: (0..count).map(|i| line.at(i as f64 * LOOK)).collect(),
            })
        };
        (0..goal.series()).map(trace).collect()
    }

    /// The lines are still where they `were`, and go from there.
    fn ease(&mut self, were: Vec<Option<Trace>>) {
        self.left = Turn::default();
        self.slack.clear();
        if were.iter().all(Option::is_none) {
            return;
        }
        let are = self.traces();
        let mut any = false;
        for (were, are) in were.into_iter().zip(are) {
            let off = were.zip(are).map(|(were, are)| Trace {
                ends: [0, 1].map(|i| were.ends[i] - are.ends[i]),
                heights: were
                    .heights
                    .iter()
                    .zip(are.heights)
                    .map(|(a, b)| a - b)
                    .collect(),
            });
            any |= off
                .iter()
                .any(|o| o.ends.iter().chain(&o.heights).any(|d| d.abs() > 0.01));
            self.slack.push(off);
        }
        if any {
            self.left.p = 1.0;
        }
    }

    /// The segments of each bar on their way to whole ones.
    fn lay(&mut self) {
        let Some(goal) = &self.goal else { return };
        if self.look.gap <= 0.0 {
            return;
        }
        let ends = self.ends(goal);
        for m in &mut self.marks {
            let to = ends.bricks.get(&(m.row, m.series)).filter(|_| !m.gone);
            if let Some([pitch, phase]) = to.copied() {
                match m.bricks.pitch.p > 0.0 {
                    true => m.bricks.go(pitch, phase),
                    false => m.bricks = Bricks::at(pitch, phase),
                }
            }
        }
    }

    /// The segments of `mark`, from and to, counted from its base.
    pub(super) fn segments(&self, mark: &Mark) -> Vec<[f64; 2]> {
        let length = mark.body.p[H];
        match self.look.gap > 0.0 {
            true => mark.bricks.cut(length, self.look.gap),
            // Nothing between two of them.
            false => vec![[0.0, length]],
        }
    }

    /// Everything belongs to `new` now. `still`: without a move.
    pub(super) fn go(&mut self, new: Goal, still: bool) {
        let resized = self.goal.as_ref().is_some_and(|g| g.outer != new.outer);
        if self.goal.as_ref() == Some(&new) {
            return;
        }
        // Another size of the chart is not a change of what it shows.
        let still = still || resized;
        let was = if still { Vec::new() } else { self.traces() };
        self.change(new, still);
        self.lay();
        self.ease(was);
        if still {
            self.marks.iter_mut().for_each(|m| m.bricks.jump());
        }
    }

    fn change(&mut self, new: Goal, still: bool) {
        let old = self.goal.take();
        match &old {
            _ if still => self.put(&new),
            None => self.arrange(None, &new),
            Some(old) => self.turn(old, &new),
        }
        if let Some(old) = old {
            let depth = old.path.len();
            self.levels.truncate(depth);
            if self.levels.len() == depth {
                self.levels.push(old);
            }
        }
        self.reached(new, still);
    }

    fn turn(&mut self, old: &Goal, new: &Goal) {
        let (from, into) = (old.path.len(), new.path.len());
        if into == from + 1 && new.path.starts_with(&old.path) && old.spot(new.path[from]).is_some()
        {
            self.open(old, new, new.path[from]);
        } else if into < from
            && old.path.starts_with(&new.path)
            && new.spot(old.path[into]).is_some()
            && self.levels.len() >= from
        {
            self.close(old, new);
        } else {
            self.arrange(Some(old), new);
        }
    }

    fn reached(&mut self, new: Goal, still: bool) {
        self.levels.truncate(new.path.len());
        let on = |yes: bool| f64::from(u8::from(yes));
        if self.turns.len() < new.series() {
            self.turns.resize(new.series(), Shift::default());
        }
        for (s, shift) in self.turns.iter_mut().enumerate() {
            shift.curve.t = on(new.curved(s));
            shift.area.t = on(new.shapes.get(s) == Some(&Shape::Area));
            if still {
                shift.curve.jump();
                shift.area.jump();
            }
        }
        self.marks
            .sort_by(|a, b| a.order.total_cmp(&b.order).then(a.series.cmp(&b.series)));
        self.goal = Some(new);
        self.seat();
    }

    /// Everything of `new` where it belongs, whatever was there: one pass over
    /// its rows, as a chart that only shows other data needs no more.
    fn put(&mut self, new: &Goal) {
        self.folds.clear();
        self.marks.clear();
        for spot in &new.spots {
            for (series, rect) in spot.has() {
                self.marks.push(Mark {
                    row: spot.id,
                    series,
                    body: Body::at(rect, 1.0),
                    order: new.place(spot),
                    gone: false,
                    folds: false,
                    falls: new.falls(spot, series),
                    bricks: Bricks::default(),
                });
            }
        }
        self.names.clear();
        self.name(new);
        self.ticks.clear();
        self.scale(new, new, None);
        let tags = self.names.iter_mut().chain(&mut self.ticks);
        tags.for_each(|t| t.body.jump());
    }

    /// The same rows, or others that have nothing to do with them: in their
    /// places one after the other.
    fn arrange(&mut self, old: Option<&Goal>, new: &Goal) {
        // The series that are a line and stay one.
        let bent: Vec<bool> = (0..new.series())
            .map(|s| new.curved(s) && old.is_some_and(|old| old.curved(s)))
            .collect();
        let bends = |s: usize| bent.get(s) == Some(&true);
        if let Some(old) = old
            && bent.contains(&true)
        {
            self.swap(old, new, bends);
        }
        let ids = |g: &Goal| g.spots.iter().map(|s| s.id).collect::<Vec<_>>();
        // The same rows in the same places with other values change together;
        // so do the points of a line, which is one thing.
        let together = old.is_some_and(|old| {
            old.path == new.path
                && old.shapes == new.shapes
                && old.under == new.under
                && ids(old) == ids(new)
        });
        // Before anything changes: where the lines are, and which way what
        // stays on them goes.
        let lines: Vec<_> = (0..new.series())
            .map(|s| bends(s).then(|| self.line(s)))
            .collect();
        let mut moves = Vec::new();
        if bent.contains(&true) {
            for spot in &new.spots {
                let here = |m: &&Mark| m.row == spot.id && !m.gone && bends(m.series);
                if let Some(m) = self.marks.iter().find(here) {
                    moves.push((m.body.center(), spot.center));
                }
            }
            moves.sort_by(|a, b| a.0.total_cmp(&b.0));
        }
        let back: Vec<_> = moves.iter().map(|(from, to)| (*to, *from)).collect();
        let mut made: HashMap<(u64, usize), Rect> = HashMap::new();
        for spot in &new.spots {
            for (s, _) in spot.has() {
                if let Some(line) = &lines[s]
                    && let Some([first, last]) = line.ends()
                {
                    let x = along(spot.center, &back).unwrap_or(spot.center);
                    let x = x.clamp(first, last);
                    made.insert((spot.id, s), [x, line.at(x), 0.0, 0.0, 0.0]);
                }
            }
        }
        drop(lines);

        let n = new.spots.len().max(1) as f64;
        let (now, zero) = (self.now, new.zero());
        let mut have = HashSet::new();
        for spot in &new.spots {
            let place = new.place(spot);
            let later = now + place * (260.0 / n).min(16.0);
            for (series, rect) in spot.has() {
                // The points of a line are one thing.
                let wait = (!together && !bends(series)).then_some(later);
                have.insert((spot.id, series));
                let [x, _, w, _, r] = rect;
                let mark = self.take(spot.id, series, place, || {
                    match made.get(&(spot.id, series)) {
                        Some(from) => Body::at(*from, 0.0),
                        None => Body::at([x, zero, w, 0.0, r], 1.0),
                    }
                });
                let falls = new.falls(spot, series);
                let rect = if new.curved(series) {
                    mark.falls = falls;
                    to(rect, Some(1.0))
                } else {
                    mark.goes(rect, falls)
                };
                if mark.body.queue.is_empty() {
                    mark.body.go(rect, wait);
                } else {
                    // It still waits for its last move: that one ends here. A
                    // new wait each time would keep it from ever going.
                    mark.body.amend(rect);
                }
            }
        }
        let folds: HashSet<u64> = self
            .folds
            .iter()
            .flat_map(|f| f.kids.iter().map(|k| k.id))
            .collect();
        let curves = new.curves(&self.look);
        for m in &mut self.marks {
            if have.contains(&(m.row, m.series)) || folds.contains(&m.row) {
                continue;
            }
            // Off a line it goes to where the line will be without it.
            let curve = curves.get(m.series).filter(|_| bends(m.series));
            if let Some((curve, [first, last])) = curve.and_then(|c| Some((c, c.ends()?))) {
                let x = along(m.body.center(), &moves).unwrap_or(m.body.center());
                let x = x.clamp(first, last);
                m.gone = true;
                m.body
                    .halt()
                    .aim(to([x, curve.at(x), 0.0, 0.0, 0.0], Some(0.0)));
            } else if !m.gone {
                m.sink(zero);
            }
        }
        self.refold(new);
        self.scale(old.unwrap_or(new), new, None);
        self.name(new);
    }

    /// The points of a line do not pass each other: in another order each
    /// place gets the value of the row that is there now.
    fn swap(&mut self, old: &Goal, new: &Goal, bends: impl Fn(usize) -> bool) {
        if !self.folds.is_empty() {
            return;
        }
        let here: HashSet<u64> = self
            .marks
            .iter()
            .filter(|m| !m.gone && bends(m.series))
            .map(|m| m.row)
            .collect();
        let order = |goal: &Goal, other: &Goal| {
            let stay = |s: &&Spot| here.contains(&s.id) && other.spot(s.id).is_some();
            let mut all: Vec<_> = goal.spots.iter().filter(stay).collect();
            all.sort_by(|a, b| a.center.total_cmp(&b.center));
            all.iter().map(|s| s.id).collect::<Vec<_>>()
        };
        let (was, is) = (order(old, new), order(new, old));
        if was == is {
            return;
        }
        let turned: HashMap<u64, u64> = was.into_iter().zip(is).filter(|(a, b)| a != b).collect();
        for m in self.marks.iter_mut().filter(|m| bends(m.series)) {
            m.row = turned.get(&m.row).copied().unwrap_or(m.row);
        }
        if new.barred() {
            // They go with the bars, which do pass each other.
            return;
        }
        // The names stay with their places, and fade into the new ones.
        for t in self
            .names
            .iter_mut()
            .filter(|t| turned.contains_key(&t.key))
        {
            self.loose += 1;
            t.key = u64::MAX - self.loose;
        }
    }

    /// Mark `series` of `row`, as it is or made, and here to stay.
    fn take(
        &mut self,
        row: u64,
        series: usize,
        order: f64,
        made: impl FnOnce() -> Body,
    ) -> &mut Mark {
        let at = self
            .marks
            .iter()
            .position(|m| m.row == row && m.series == series);
        let at = at.unwrap_or_else(|| {
            self.marks.push(Mark {
                row,
                series,
                body: made(),
                order,
                gone: false,
                folds: false,
                falls: false,
                bricks: Bricks::default(),
            });
            self.marks.len() - 1
        });
        let mark = &mut self.marks[at];
        (mark.order, mark.gone, mark.folds) = (order, false, false);
        mark
    }

    /// Row `id` of `old` opens into the rows of `new`.
    fn open(&mut self, old: &Goal, new: &Goal, id: u64) {
        let Some(it) = old.spot(id) else { return };
        let (now, curved) = (self.now, |s: usize| old.curved(s));
        let (left, width) = (old.plot[0], old.width());
        let outer = old.outer[0];
        // On its way shut, its slices are here and turn back.
        self.folds.retain(|f| f.parent != id);
        let kids: HashSet<u64> = new.spots.iter().map(|s| s.id).collect();
        let inner: HashSet<u64> = self
            .folds
            .iter()
            .filter(|f| kids.contains(&f.parent))
            .flat_map(|f| f.kids.iter().map(|k| k.id))
            .collect();
        self.folds.retain(|f| kids.contains(&f.parent));

        let parts = new.spots.iter().map(|s| &s.values[..]);
        let sums = cracks(&it.values, parts, |s| old.bars(s));
        let n = new.spots.len() as f64;
        // Where each part comes from, and how it cracks out of the bar.
        let mut born: HashMap<(u64, usize), (Rect, Option<Rect>, Bricks)> = HashMap::new();
        for s in 0..new.series() {
            let line = self.line(s);
            let shares: Vec<f64> = new
                .spots
                .iter()
                .map(|k| k.values.get(s).copied().unwrap_or(0.0))
                .collect();
            let pile = self.rect(id, s).or_else(|| it.rect(s));
            let pile = pile.filter(|_| sums && !curved(s));
            if let Some(pile) = pile {
                let laid = self.mark(id, s).map_or_else(Bricks::default, |m| m.bricks);
                let down = old.hangs(&shares);
                let whole = slices(pile, &shares, 0.0, down);
                let cracked = slices(pile, &shares, CRACK, down);
                let from = offsets(&whole).collect::<Vec<_>>();
                for (i, kid) in new.spots.iter().enumerate() {
                    let bricks = Bricks::at(laid.pitch.p, laid.phase.p + from[i]);
                    born.insert((kid.id, s), (whole[i], Some(cracked[i]), bricks));
                }
            } else if let Some([first, last]) = line.ends().filter(|_| curved(s)) {
                for (i, kid) in new.spots.iter().enumerate() {
                    let x = it.center + ((i as f64 + 0.5) / n - 0.5) * old.band;
                    let x = x.clamp(first, last);
                    let rect = [x, line.at(x), 0.0, 0.0, 0.0];
                    born.insert((kid.id, s), (rect, None, Bricks::default()));
                }
            }
        }

        // The rows beside it leave by the sides, the nearest first.
        for m in &mut self.marks {
            let curved = curved(m.series);
            if m.row == id || kids.contains(&m.row) || inner.contains(&m.row) || m.gone {
                if m.row == id && !curved && !sums {
                    m.sink(old.zero());
                }
                continue;
            }
            let center = m.body.center();
            let before = center < it.center;
            let far = (center - it.center).abs() / old.band;
            let x = m.body.p[X];
            let x = if curved {
                // The curve is one line: what is beside the row is stretched
                // off the plot with it, and the line stays whole.
                let zoomed = left + (x - (it.center - old.band / 2.0)) / old.band * width;
                match before {
                    true => zoomed.min(-220.0),
                    false => zoomed.max(outer + 100.0),
                }
            } else if before {
                (x - outer * 0.55).min(-120.0)
            } else {
                (x + outer * 0.55).max(outer + 20.0)
            };
            let alpha = if curved { 1.0 } else { 0.0 };
            let wait = (!curved).then_some(now + 110.0 + far * 14.0);
            m.gone = true;
            m.body
                .halt()
                .go([Some(x), None, None, None, None, Some(alpha)], wait);
        }
        self.marks
            .retain(|m| m.row != id || !(sums || curved(m.series)));

        let zero = new.zero();
        for kid in &new.spots {
            let place = new.place(kid);
            for (s, rect) in kid.has() {
                let there = self.mark(kid.id, s).is_some();
                let from = born.get(&(kid.id, s)).copied();
                let mark = self.take(kid.id, s, place, || match from {
                    Some((from, ..)) => Body::at(from, 1.0),
                    None => Body::at([rect[0], zero, rect[2], 0.0, rect[4]], 1.0),
                });
                mark.body.halt();
                if curved(s) {
                    mark.body.aim(to(rect, Some(1.0)));
                    continue;
                }
                let Some((_, Some(cracked), bricks)) = from else {
                    // Out of the base line, once the others make room.
                    let wait = if there { 0.0 } else { 130.0 };
                    let wait = now + wait + place * (260.0 / n).min(16.0);
                    let rect = mark.goes(rect, new.falls(kid, s));
                    mark.body.go(rect, Some(wait));
                    continue;
                };
                // The slices already out of the pile do not go back to it.
                if !there {
                    mark.falls = new.falls(kid, s);
                    mark.bricks = bricks;
                    mark.body.aim(to(cracked, Some(1.0)));
                }
                let base = if there { 0.0 } else { 130.0 };
                let wait = now + base + (kid.center - it.center).abs() / width * 150.0;
                let [x, y, w, h, r] = rect.map(Some);
                let out = Some((cracked[3] / 2.0).min(2.0));
                mark.body
                    .go([x, None, w, None, out, None], Some(wait))
                    .go([None, y, None, h, r, Some(1.0)], Some(wait + LAG));
            }
        }
        self.refold(new);
        self.scale(old, new, Some(now + 60.0));

        self.name(new);
    }

    /// The rows of `old` go back into the row of `new` they are inside of,
    /// over any rows between.
    fn close(&mut self, old: &Goal, new: &Goal) {
        let depth = new.path.len();
        let id = old.path[depth];
        let Some(it) = new.spot(id) else { return };
        let (now, curved) = (self.now, |s: usize| new.curved(s));
        let outer = new.outer[0];

        // The outermost pile first: each one between is a slice of the last.
        let mut shut: Vec<Fold> = Vec::new();
        for (at, parent) in old.path.iter().enumerate().skip(depth) {
            let level = self.levels.get(at + 1).unwrap_or(old);
            shut.push(Fold {
                parent: *parent,
                kids: level.spots.clone(),
                bars: true,
            });
        }
        // Every bar on the way is the sum of what is in it, or none closes.
        let mut around = Some(it);
        let sums = !new.barred()
            || shut.iter().zip(&old.path[depth..]).all(|(fold, open)| {
                let parts = fold.kids.iter().map(|k| &k.values[..]);
                let adds_up = around.is_some_and(|row| cracks(&row.values, parts, |s| new.bars(s)));
                let next = old.path.iter().skip_while(|p| *p != open).nth(1);
                around = next.and_then(|next| fold.kids.iter().find(|k| k.id == *next));
                adds_up
            });
        if !sums {
            // Its points still gather on the lines.
            for fold in shut.iter_mut().chain(&mut self.folds) {
                fold.bars = false;
            }
            if (0..new.series()).all(|s| new.bars(s)) {
                shut.clear();
                self.folds.clear();
            }
            for m in &mut self.marks {
                if new.spot(m.row).is_none() && !curved(m.series) {
                    m.sink(new.zero());
                }
            }
            for (series, rect) in it.has().filter(|(s, _)| !curved(*s)) {
                let from = [rect[0], new.zero(), rect[2], 0.0, rect[4]];
                let mark = self.take(id, series, new.place(it), || Body::at(from, 1.0));
                let rect = mark.goes(rect, new.falls(it, series));
                mark.body.halt().go(rect, Some(now + 90.0));
            }
        }
        // The rows around a row two levels up are not here: they come to the
        // pile from the sides.
        for (fold, next) in shut.iter().zip(shut.iter().skip(1)) {
            for kid in fold.kids.iter().filter(|k| k.id != next.parent) {
                for (series, mut from) in kid.has().filter(|(s, _)| sums || curved(*s)) {
                    from[0] = aside(from[0], it.center, outer * 0.55);
                    let order = new.place(it);
                    self.take(kid.id, series, order, || Body::at(from, 0.0))
                        .folds = true;
                }
            }
        }
        shut.append(&mut self.folds);
        self.folds = shut;
        let ends = self.ends(new);
        let width = old.width();
        for fold in &self.folds {
            for kid in &fold.kids {
                let o = (kid.center - it.center).abs() / width;
                for m in self.marks.iter_mut().filter(|m| m.row == kid.id) {
                    let Some(rect) = ends.rects.get(&(m.row, m.series)) else {
                        continue;
                    };
                    (m.folds, m.gone) = (true, false);
                    m.body.halt();
                    if curved(m.series) {
                        m.body.aim(to(*rect, Some(1.0)));
                        continue;
                    }
                    let [x, y, w, h, r] = rect.map(Some);
                    let thin = Some((rect[3] / 2.0).min(1.5));
                    m.body
                        .go([None, y, None, h, thin, Some(1.0)], Some(now + o * 60.0))
                        .go(
                            [x, None, w, None, r, None],
                            Some(now + LAG * 0.8 + (1.0 - o) * 110.0),
                        );
                }
            }
        }
        for spot in new.spots.iter().filter(|s| s.id != id) {
            let far = (spot.center - it.center).abs() / new.band;
            let place = new.place(spot);
            for (series, rect) in spot.has() {
                let curved = curved(series);
                let mut from = rect;
                from[0] = if curved {
                    let start = it.center - new.band / 2.0;
                    new.plot[0] + (rect[0] - start) / new.band * new.width()
                } else {
                    aside(rect[0], it.center, outer * 0.55)
                };
                let alpha = if curved { 1.0 } else { 0.0 };
                let mark = self.take(spot.id, series, place, || Body::at(from, alpha));
                let wait = (!curved).then_some(now + 90.0 + far * 16.0);
                let rect = match curved {
                    true => to(rect, Some(1.0)),
                    false => mark.goes(rect, new.falls(spot, series)),
                };
                mark.body.halt().go(rect, wait);
            }
        }
        self.scale(old, new, Some(now + 60.0));
        self.name(new);
    }

    fn ends(&self, goal: &Goal) -> Ends {
        let mut ends = Ends {
            rects: HashMap::new(),
            spans: HashMap::new(),
            bricks: HashMap::new(),
        };
        let gap = self.look.gap;
        for spot in &goal.spots {
            ends.spans.insert(spot.id, [spot.center, goal.band]);
            for (s, rect) in spot.has() {
                ends.rects.insert((spot.id, s), rect);
                ends.bricks.insert((spot.id, s), [pitch(rect[3], gap), 0.0]);
            }
        }
        let curves = match self.folds.is_empty() {
            true => Vec::new(),
            false => goal.curves(&self.look),
        };
        for fold in &self.folds {
            let n = fold.kids.len() as f64;
            let Some([center, band]) = ends.spans.get(&fold.parent).copied() else {
                continue;
            };
            let at = |i: usize| center + ((i as f64 + 0.5) / n - 0.5) * band;
            for (i, kid) in fold.kids.iter().enumerate() {
                ends.spans.insert(kid.id, [at(i), band / n]);
            }
            for s in 0..goal.series() {
                let Some(pile) = ends.rects.get(&(fold.parent, s)).copied() else {
                    continue;
                };
                if !fold.gathers(goal, s) {
                    continue;
                }
                let rects = match curves.get(s).filter(|_| goal.curved(s)) {
                    Some(curve) => (0..fold.kids.len())
                        .map(|i| {
                            let [first, last] = curve.ends().unwrap_or([at(i); 2]);
                            let x = at(i).clamp(first, last);
                            [x, curve.at(x), 0.0, 0.0, 0.0]
                        })
                        .collect(),
                    None => {
                        let shares: Vec<f64> = fold
                            .kids
                            .iter()
                            .map(|k| k.values.get(s).copied().unwrap_or(0.0))
                            .collect();
                        let slices = slices(pile, &shares, 0.0, goal.hangs(&shares));
                        if let Some([pitch, phase]) = ends.bricks.get(&(fold.parent, s)).copied() {
                            for (kid, from) in fold.kids.iter().zip(offsets(&slices)) {
                                ends.bricks.insert((kid.id, s), [pitch, phase + from]);
                            }
                        }
                        slices
                    }
                };
                for (kid, rect) in fold.kids.iter().zip(rects) {
                    ends.rects.insert((kid.id, s), rect);
                }
            }
        }
        ends
    }

    /// The piles that close go on closing, over where they belong in `goal`.
    fn refold(&mut self, goal: &Goal) {
        if self.folds.is_empty() {
            return;
        }
        let ends = self.ends(goal);
        for m in self.marks.iter_mut().filter(|m| m.folds) {
            if let Some(rect) = ends.rects.get(&(m.row, m.series)) {
                m.body.amend(to(*rect, Some(1.0)));
            }
        }
        // The rows they close over come when they are shut.
        let folds: HashMap<u64, &Fold> = self.folds.iter().map(|f| (f.parent, f)).collect();
        self.marks.retain(|m| {
            let fold = folds.get(&m.row);
            !fold.is_some_and(|f| f.gathers(goal, m.series))
        });
    }

    /// The row takes the place of the slices that make it up.
    fn shut(&mut self, fold: &Fold, click: bool) {
        let Some(goal) = &self.goal else { return };
        let kids: HashSet<u64> = fold.kids.iter().map(|k| k.id).collect();
        let first = self
            .marks
            .iter()
            .position(|m| kids.contains(&m.row))
            .unwrap_or(self.marks.len());
        self.marks
            .retain(|m| !(kids.contains(&m.row) && fold.gathers(goal, m.series)));
        let ends = self.ends(goal);
        let order = goal.spot(fold.parent).map(|s| goal.place(s));
        for s in 0..goal.series() {
            let Some(rect) = ends.rects.get(&(fold.parent, s)) else {
                continue;
            };
            if !fold.gathers(goal, s) {
                continue;
            }
            let mut body = Body::at(*rect, 1.0);
            if click && !goal.curved(s) {
                // It clicks shut: a breath wider, and back.
                (body.v[W], body.v[X]) = (60.0, -30.0);
            }
            let mark = Mark {
                row: fold.parent,
                series: s,
                body,
                order: order.unwrap_or(0.0),
                gone: false,
                // Itself a slice of a pile that closes.
                folds: order.is_none(),
                falls: goal.spot(fold.parent).is_some_and(|row| goal.falls(row, s)),
                bricks: ends
                    .bricks
                    .get(&(fold.parent, s))
                    .map_or_else(Bricks::default, |[pitch, phase]| Bricks::at(*pitch, *phase)),
            };
            let at = (first + s).min(self.marks.len());
            self.marks.insert(at, mark);
        }
    }

    /// The value axis zooms: its labels belong to the values, so the old ones
    /// go where `new` puts them and the new ones come from where `old` did.
    fn scale(&mut self, old: &Goal, new: &Goal, wait: Option<f64>) {
        let key = |v: f64| if v == 0.0 { 0 } else { v.to_bits() };
        let at = |y: f64, a: f64| [None, Some(y), None, None, None, Some(a)];
        let want: HashSet<u64> = new.ticks.iter().map(|(v, _)| key(*v)).collect();
        for t in self.ticks.iter_mut().filter(|t| !want.contains(&t.key)) {
            t.gone = true;
            // No farther than out of sight: how fast it goes must not depend
            // on how much the scale grows.
            let y = new.y(t.value).clamp(-60.0, new.outer[1] + 60.0);
            t.body.halt().aim(at(y, 0.0));
        }
        for (value, text) in &new.ticks {
            let y = new.y(*value);
            match self.ticks.iter_mut().find(|t| t.key == key(*value)) {
                Some(t) => {
                    (t.gone, t.text) = (false, text.clone());
                    match t.body.queue.is_empty() {
                        true => t.body.aim(at(y, 1.0)),
                        false => t.body.amend(at(y, 1.0)),
                    }
                }
                None => {
                    let mut body = Body::at([0.0, old.y(*value), 0.0, 0.0, 0.0], 0.0);
                    body.go(at(y, 1.0), wait);
                    self.ticks.push(Tag {
                        key: key(*value),
                        value: *value,
                        text: text.clone(),
                        body,
                        width: 0.0,
                        room: 1.0,
                        gone: false,
                    });
                }
            }
        }
    }

    /// The rows' names come and go here; where they are is where their marks
    /// are ([`Self::seat`]).
    fn name(&mut self, new: &Goal) {
        let mut known: HashMap<u64, usize> = HashMap::new();
        for (i, t) in self.names.iter_mut().enumerate() {
            t.gone = true;
            known.insert(t.key, i);
        }
        for spot in &new.spots {
            let at = known.get(&spot.id).copied();
            // Hundreds of rows have a few names: the others are not here.
            if at.is_none() && !spot.named {
                continue;
            }
            let at = at.unwrap_or_else(|| {
                self.names.push(Tag {
                    key: spot.id,
                    value: 0.0,
                    text: spot.name.clone(),
                    body: Body::at([spot.center, 0.0, 0.0, 0.0, 0.0], 0.0),
                    width: spot.width,
                    room: 0.0,
                    gone: false,
                });
                self.names.len() - 1
            });
            let t = &mut self.names[at];
            (t.gone, t.text, t.width) = (false, spot.name.clone(), spot.width);
            t.body.t[X] = spot.center;
            t.body.t[A] = f64::from(u8::from(spot.named));
        }
        for t in self.names.iter_mut().filter(|t| t.gone) {
            t.body.t[A] = 0.0;
        }
    }

    /// Each name under its own row's marks, and only as much of it as there
    /// is room for: two names never touch, and none is under another row.
    fn seat(&mut self) {
        // A pile that closes has its row's name once it is one bar wide.
        let mut top: HashMap<u64, u64> = HashMap::new();
        for fold in &self.folds {
            let over = top.get(&fold.parent).copied().unwrap_or(fold.parent);
            for kid in &fold.kids {
                top.insert(kid.id, over);
            }
        }
        let mut at: HashMap<u64, [f64; 3]> = HashMap::new();
        let mut piles: HashMap<u64, [f64; 2]> = HashMap::new();
        // Where a row has a bar, its name is under that: its point on a line may
        // be on the way elsewhere.
        let curved = |m: &Mark| self.shift(m.series).curve.t > 0.0;
        let barred: HashSet<u64> = self
            .marks
            .iter()
            .filter(|m| !curved(m))
            .map(|m| m.row)
            .collect();
        for m in &self.marks {
            if curved(m) && barred.contains(&m.row) {
                continue;
            }
            let p = m.body.p;
            let (from, to) = (p[X], p[X] + p[W]);
            let on = at.entry(m.row).or_insert([f64::MAX, f64::MIN, 0.0]);
            *on = [on[0].min(from), on[1].max(to), on[2].max(p[A])];
            if let Some(over) = top.get(&m.row) {
                let pile = piles.entry(*over).or_insert([f64::MAX, f64::MIN]);
                *pile = [pile[0].min(from), pile[1].max(to)];
            }
        }
        let band = self.goal.as_ref().map_or(1.0, |g| g.band);
        let mut seats = Vec::with_capacity(self.names.len());
        for t in &mut self.names {
            let mut shown = 1.0;
            if let Some([from, to, alpha]) = at.get(&t.key) {
                let x = f64::midpoint(*from, *to);
                (t.body.p[X], t.body.v[X], t.body.t[X]) = (x, 0.0, x);
                shown = *alpha;
            } else if let Some([from, to]) = piles.get(&t.key) {
                shown = (2.0 - (to - from) / band).clamp(0.0, 1.0);
            }
            t.room = shown;
            // One that stays keeps its place free while it is still faint.
            let takes = if t.body.t[A] > 0.0 { 1.0 } else { t.body.p[A] };
            seats.push([t.body.p[X], t.width, takes * shown]);
        }
        // Those that stay first: one that leaves fades by itself, and gives
        // way only to what shows of them, not to names still without room.
        for gone in [false, true] {
            for (i, t) in self.names.iter_mut().enumerate() {
                if t.gone != gone {
                    continue;
                }
                let [x, width, _] = seats[i];
                for (j, [other, wide, takes]) in seats.iter().enumerate() {
                    if i != j {
                        let free = (x - other).abs() - f64::midpoint(width, *wide) - 2.0;
                        t.room = t
                            .room
                            .min(1.0 - (1.0 - (free / 8.0).clamp(0.0, 1.0)) * takes);
                    }
                }
            }
            if !gone {
                for (t, seat) in self.names.iter().zip(&mut seats).filter(|(t, _)| !t.gone) {
                    seat[2] = t.room * t.body.p[A];
                }
            }
        }
    }

    /// The innermost pile has come together: the one around it needs its row.
    fn folded(&self) -> bool {
        let Some(fold) = self.folds.last() else {
            return false;
        };
        let kids: HashSet<u64> = fold.kids.iter().map(|k| k.id).collect();
        let near = |m: &Mark| {
            let b = &m.body;
            let off = |i: usize| (b.p[i] - b.t[i]).abs() < 0.6;
            b.queue.is_empty() && off(X) && off(Y) && off(W) && b.v[X].abs() < 14.0
        };
        let mut slices = self
            .marks
            .iter()
            .filter(|m| kids.contains(&m.row) && m.folds);
        slices.all(near)
    }

    /// Takes out what has left, and shuts the piles that have come together.
    /// Whether that moves anything.
    fn clear(&mut self) -> bool {
        let width = self.goal.as_ref().map_or(0.0, |g| g.outer[0]);
        // A curve goes on past the plot's sides until the rest of it is there.
        let curved: Vec<bool> = self.turns.iter().map(|t| t.curve.t > 0.0).collect();
        let near = |m: &Mark| {
            let off = [X, Y].map(|i| (m.body.p[i] - m.body.t[i]).abs());
            m.body.queue.is_empty() && off[0].max(off[1]) < 2.0
        };
        let held: Vec<bool> = (0..curved.len())
            .map(|s| {
                let mut stay = self.marks.iter().filter(|m| m.series == s && !m.gone);
                curved[s] && !stay.all(near)
            })
            .collect();
        let out = |m: &Mark| {
            let (curved, held) = (curved[m.series], held[m.series]);
            let p = &m.body.p;
            let away = p[X] > width + 80.0 || p[X] < -200.0;
            let there = !curved || [X, Y].iter().all(|i| (p[*i] - m.body.t[*i]).abs() < 0.5);
            let faint = p[A] < 0.02 && there;
            m.gone && m.body.queue.is_empty() && (faint || (away && !held))
        };
        let mut shut = self.folded();
        if !shut && !self.marks.iter().any(out) {
            return false;
        }
        // The point was on the line by then, but the line bends otherwise
        // without it.
        let was = self.traces();
        self.marks.retain(|m| !out(m));
        let any = shut;
        while shut {
            if let Some(fold) = self.folds.pop() {
                self.shut(&fold, true);
            }
            shut = self.folded();
        }
        if was.iter().any(Option::is_some) {
            self.ease(was);
        }
        any || self.left.p > 0.0
    }

    /// Moves on by `dt` seconds. Whether anything still moves.
    pub(super) fn step(&mut self, dt: f64) -> bool {
        let dt = dt.clamp(0.0, LONGEST);
        self.now += dt * 1_000.0;
        let (now, steps) = (self.now, Steps::new(dt));
        let mut moves = false;
        for m in &mut self.marks {
            moves |= m.body.step(now, dt, &steps);
            m.right();
        }
        for t in self.names.iter_mut().chain(&mut self.ticks) {
            moves |= t.body.step(now, dt, &steps);
        }
        let shape = Step::new(SHAPE, dt);
        for turn in &mut self.turns {
            moves |= turn.curve.step(shape, 0.002);
            moves |= turn.area.step(shape, 0.002);
        }
        moves |= self.left.step(steps.of(A), 0.002);
        if self.look.gap > 0.0 {
            for m in &mut self.marks {
                moves |= m.bricks.pitch.step(steps.of(H), 0.02);
                moves |= m.bricks.phase.step(steps.of(H), 0.02);
            }
        }
        let shows = |t: &Tag| !(t.gone && t.body.queue.is_empty() && t.body.p[A] < 0.02);
        self.names.retain(shows);
        self.ticks.retain(shows);
        moves |= self.clear();

        // The seams come and go with the pointer, by the clock too.
        let share = 1.0 - (-13.0 * dt).exp();
        let hover = self
            .hover
            .filter(|_| self.folds.is_empty() && self.turns.iter().any(|t| t.curve.t == 0.0));
        if let Some(row) = hover
            && !self.seams.iter().any(|(r, _)| *r == row)
        {
            self.seams.push((row, 0.0));
        }
        for (row, x) in &mut self.seams {
            let to = f64::from(u8::from(hover == Some(*row)));
            *x += (to - *x) * share;
            if (to - *x).abs() < 0.01 {
                *x = to;
            } else {
                moves = true;
            }
        }
        self.seams.retain(|(_, x)| *x > 0.0);
        self.seat();
        moves
    }
}

/// `x` moved by `by` away from `middle`.
fn aside(x: f64, middle: f64, by: f64) -> f64 {
    if x < middle { x - by } else { x + by }
}
