//! The row the user is on: the line or the band there, the dot of each line
//! and where the tooltip stands. `nsh/base`'s own jump from row to row under
//! the pointer (NSH gaps), so the library draws them, all placed by one value
//! that glides along the rows: they never part. The platform's animator moves
//! them; no signal is written per frame.

use std::collections::VecDeque;

use super::*;
use crate::foundation::motion;

/// The space between the row and the tooltip.
const GAP: f32 = 12.0;
/// Between the pointer and the tooltip, on both sides: an arrow's own size.
const POINTER: f32 = 16.0;
/// Between a finger's middle and the tooltip.
const FINGER: f32 = 24.0;
/// The room a tooltip that turned over needs to turn back, past what it takes.
const SPARE: f32 = 12.0;
/// How near the hand a plot without room for more lets the tooltip.
const LEAST: f32 = 4.0;
/// The tooltip's size where it starts to come, of its own.
const SMALL: f32 = 0.95;
/// The shares of the library's duration (150 ms) that coming and going take: a
/// move takes all of it.
const COMES: f32 = 0.8;
const GOES: f32 = 2.0 / 3.0;
/// How many times its own length a stream's view may go on before places are
/// measured from another origin: the animator's numbers are `f32`.
const FAR: f64 = 500.0;

/// To `to` in `ms` from wherever `value` is now; at once in none.
fn go(value: AnimatedValue, to: f32, ms: f32) {
    go_by(value, to, ms, Easing::EaseOut);
}

fn go_by(value: AnimatedValue, to: f32, ms: f32, easing: Easing) {
    if ms > 0.0 {
        drop(value.timing(to, ms, easing));
    } else {
        value.set(to);
    }
}

/// The opacity of what comes and goes with `on`, and is as it is at first at once.
pub(super) fn fade(chart: ChartContext, on: Memo<bool>) -> AnimatedValue {
    let shows = |on: bool| f32::from(u8::from(on));
    let fade = animated_value(shows(on.get_untracked()));
    let was = stored(None::<bool>);
    effect(move || {
        let on = on.get();
        if was.replace(Some(on)).is_some_and(|was| was != on) {
            let ms = motion::duration(chart.t) * if on { COMES } else { GOES };
            go(fade, shows(on), ms);
        }
    });
    fade
}

/// `node` where `on` is 0, `other` where it is 1.
fn either(node: &AnimatedNode, other: &AnimatedNode, on: &AnimatedValue) -> AnimatedNode {
    node.sub(&node.mul(on)).add(&other.mul(on))
}

/// A scale as it shows. Places on it are shares of its length, or for a stream
/// of the length its view had once, from where it was: a row keeps its own
/// while the view goes on, and moves with it as the marks do.
#[derive(Clone, Copy)]
pub(super) struct Shown {
    lo: AnimatedValue,
    hi: AnimatedValue,
    length: AnimatedValue,
    /// 1 from the left or the top, -1 from the other end.
    turn: AnimatedValue,
    start: AnimatedValue,
    /// Where a stream's places start and their unit.
    basis: Signal<Option<(f64, f64)>>,
    place: Memo<Place>,
}

impl Shown {
    pub(super) fn new(
        place: Memo<Place>,
        length: impl Fn() -> f64 + 'static,
        turned: Memo<bool>,
        live: Signal<Option<Live>>,
        idle: impl Fn() -> bool + 'static,
    ) -> Self {
        let this = Self {
            lo: animated_value(0.0),
            hi: animated_value(1.0),
            length: animated_value(0.0),
            turn: animated_value(1.0),
            start: animated_value(0.0),
            basis: signal(None),
            place,
        };
        let last = stored(None::<(f64, bool, [f32; 2])>);
        effect(move || {
            let (place, length, turned) = (place.get(), length(), turned.get());
            let (lives, ms) = live.with(|l| (l.is_some(), l.map_or(0.0, |l| l.ms)));
            let ends = place.ends().filter(|[lo, hi]| lives && hi > lo);
            let turned = turned != (ends.is_some() && place.reverse);
            untracked(|| {
                let was = this.basis.get();
                let basis = ends.map(|[lo, hi]| match was {
                    Some((from, unit)) if !idle() || (lo - from).abs() < FAR * unit => (from, unit),
                    _ => (lo, hi - lo),
                });
                let to = match (ends, basis) {
                    (Some(ends), Some((from, unit))) => ends.map(|v| ((v - from) / unit) as f32),
                    _ => [0.0, 1.0],
                };
                let before = last.replace(Some((length, turned, to)));
                if before == Some((length, turned, to)) && was == basis {
                    return;
                }
                if before.is_none_or(|(l, t, _)| (l, t) != (length, turned)) {
                    this.length.set(length as f32);
                    this.turn.set(if turned { -1.0 } else { 1.0 });
                    this.start.set(if turned { 1.0 } else { 0.0 });
                }
                // As long and as evenly as `nsh/base` moves the marks.
                let same = before.is_some_and(|(l, t, _)| (l, t) == (length, turned));
                let moves = same && basis.is_some() && was == basis && ms > 0.0 && !reduce_motion();
                for (value, to) in [(this.lo, to[0]), (this.hi, to[1])] {
                    if moves {
                        drop(value.timing(to, ms, Easing::Linear));
                    } else {
                        value.set(to);
                    }
                }
                if was != basis {
                    this.basis.set(basis);
                }
            });
        });
        this
    }

    /// The place of `value`.
    fn of(&self, value: f64) -> f64 {
        match self.basis.get() {
            Some((from, unit)) => (value - from) / unit,
            None => self.place.get().at(value, 1.0),
        }
    }

    /// The places at the ends of what shows.
    fn ends(&self) -> [f64; 2] {
        match self.basis.get().zip(self.place.get().ends()) {
            Some(((from, unit), ends)) => ends.map(|v| (v - from) / unit),
            None => [0.0, 1.0],
        }
    }

    /// Where a place shows now, in points from the plot's left or top.
    fn points(&self, place: &impl Animated) -> AnimatedNode {
        place
            .animated_node()
            .sub(&self.lo)
            .div(&self.hi.sub(&self.lo))
            .mul(&self.turn)
            .add(&self.start)
            .mul(&self.length)
    }
}

/// The dot of a line, at the row.
#[derive(Clone)]
pub(super) struct DotEntry {
    pub(super) id: u64,
    pub(super) color: Rc<dyn Fn() -> usize>,
    /// The line's value in each row.
    pub(super) values: Rc<dyn Fn() -> Rc<[f64]>>,
    pub(super) curve: Prop<ChartCurve>,
    pub(super) class: Prop<Option<SharedString>>,
    pub(super) style: Prop<Style>,
    /// The mark that draws the line, and its series.
    pub(super) line: (u64, Rc<dyn Fn() -> SharedString>),
}

impl PartialEq for DotEntry {
    fn eq(&self, other: &Self) -> bool {
        self.id == other.id
    }
}

/// Where the parts at the row are.
#[derive(Clone, Copy)]
pub(super) struct Hover {
    /// The row they show: the user's, and while they fade out the last one.
    pub(super) row: Memo<Option<usize>>,
    /// `Picked::passes` of the row the user is on.
    pub(super) passes: Memo<f32>,
    along: Shown,
    across: Shown,
    /// Along the rows.
    at: AnimatedValue,
    fade: AnimatedValue,
    grow: AnimatedValue,
    /// How far the row's marks are from their places, along the rows and along
    /// the values: with these the parts go with the marks on their way.
    off: AnimatedValue,
    rise: AnimatedValue,
    /// What is left of how far they were from the last row's place. On the
    /// animator with `at`: the marks may be at rest before it is there.
    left: AnimatedValue,
    way: Stored<Way>,
}

/// The way of `Hover::at` from one row to the next, for what must be where it is
/// before the animator says.
#[derive(Clone, Copy)]
struct Way {
    from: f32,
    to: f32,
    since: Instant,
    ms: f32,
    /// As evenly as a stream's view moves: then what is there stands still, and
    /// the rows pass under it.
    even: bool,
    /// How far from the row's place the parts were as it began, and how far the
    /// marks of the row they go to are from theirs now.
    left: f32,
    along: f32,
}

impl Way {
    /// How much of it is behind.
    fn done(&self) -> f32 {
        let gone = now().duration_since(self.since).as_secs_f32() * 1_000.0;
        if gone >= self.ms {
            return 1.0;
        }
        if self.even {
            return gone / self.ms;
        }
        // `Easing::EaseOut`: a cubic from (0, 0) by (0, 0) and (0.58, 1) to
        // (1, 1).
        let share = gone / self.ms;
        let (mut lo, mut hi) = (0.0_f32, 1.0_f32);
        for _ in 0..12 {
            let t = f32::midpoint(lo, hi);
            let x = t * t * (1.74 * (1.0 - t) + t);
            *(if x < share { &mut lo } else { &mut hi }) = t;
        }
        let t = f32::midpoint(lo, hi);
        t * t * (3.0 - 2.0 * t)
    }

    /// The place, and how far from it: from how far the one row was to how far
    /// the other is.
    fn stands(&self) -> [f32; 2] {
        let done = self.done();
        [
            self.from + (self.to - self.from) * done,
            self.left * (1.0 - done) + self.along * done,
        ]
    }
}

impl Hover {
    pub(super) fn new(
        t: Theme,
        picked: Signal<Option<Picked>>,
        row_now: impl Fn(&Picked) -> Option<usize> + Copy + 'static,
        wanted: Memo<bool>,
        [along, across]: [Shown; 2],
        value: impl Fn(usize) -> Option<f64> + Copy + 'static,
    ) -> Self {
        let shown = signal(None::<Picked>);
        let this = Self {
            row: computed(move || row_now(&shown.get()?)),
            passes: computed(move || picked.with(|p| p.as_ref().map_or(0.0, |p| p.passes))),
            along,
            across,
            at: animated_value(0.0),
            fade: animated_value(0.0),
            grow: animated_value(1.0),
            off: animated_value(0.0),
            rise: animated_value(0.0),
            left: animated_value(0.0),
            way: stored(Way {
                from: 0.0,
                to: 0.0,
                since: now(),
                ms: 0.0,
                even: false,
                left: 0.0,
                along: 0.0,
            }),
        };
        let place = move |row: usize| value(row).map(|v| along.of(v) as f32);
        // Where the row was last seen to be: a place that changes with the row
        // is glided to, one that changes with the rows or their scale is not.
        let last = stored(None::<f32>);
        let going = stored(false);
        effect(move || {
            let on = picked.get().filter(|_| wanted.get());
            let on = on.and_then(|p| Some((row_now(&p)?, p)));
            untracked(|| {
                let ms = motion::duration(t);
                let was = shown.get();
                let Some((row, to)) = on.and_then(|(row, p)| Some((p, place(row)?))) else {
                    if was.is_none() || going.replace(true) {
                        return;
                    }
                    if ms <= 0.0 {
                        going.replace(false);
                        this.fade.set(0.0);
                        shown.set(None);
                        return;
                    }
                    let end = this.fade.timing(0.0, ms * GOES, Easing::EaseOut);
                    spawn(async move {
                        // Unfinished: the user came back to a row.
                        if end.await && going.get() {
                            going.replace(false);
                            shown.set(None);
                        }
                    });
                    return;
                };
                match was {
                    None => {
                        this.goes(to, 0.0, false);
                        this.grow.set(if ms > 0.0 { SMALL } else { 1.0 });
                        go(this.grow, 1.0, ms * COMES);
                        go(this.fade, 1.0, ms * COMES);
                    }
                    Some(_) => {
                        if last.get() != Some(to) {
                            let passes = this.passes.get();
                            match passes > 0.0 {
                                true => this.goes(to, passes, true),
                                false => this.goes(to, ms, false),
                            }
                        }
                        if going.get() {
                            go(this.fade, 1.0, ms * COMES);
                        }
                    }
                }
                going.replace(false);
                last.replace(Some(to));
                shown.set(Some(row));
            });
        });
        let target = computed(move || this.row.get().and_then(place));
        effect(move || {
            let Some(to) = target.get() else { return };
            if last.replace(Some(to)) != Some(to) {
                this.goes(to, 0.0, false);
            }
        });
        this
    }

    fn goes(&self, to: f32, ms: f32, even: bool) {
        let left = self.way.with(|way| {
            [way.from, way.left] = way.stands();
            (way.to, way.since, way.ms, way.even) = (to, now(), ms, even);
            way.left
        });
        let easing = if even {
            Easing::Linear
        } else {
            Easing::EaseOut
        };
        go_by(self.at, to, ms, easing);
        self.left.set(left);
        if left != 0.0 {
            go(self.left, 0.0, ms);
        }
        self.keeps();
    }

    /// The row's marks are `along` and `across` from their places.
    pub(super) fn carry(&self, [along, across]: [f64; 2]) {
        self.way.with(|way| way.along = along as f32);
        self.keeps();
        self.rise.set(across as f32);
    }

    /// The share of the marks' distance that the parts have taken over by now.
    fn keeps(&self) {
        self.off.set(self.way.with(|way| way.along * way.done()));
    }

    /// Where along the rows the parts are now: the place, and how far from it.
    fn stands(&self) -> [f32; 2] {
        self.way.with(|way| way.stands())
    }

    fn shows(&self) -> bool {
        self.row.with(Option::is_some)
    }

    /// Where the row is now, in points along the plot.
    fn points(&self) -> AnimatedNode {
        self.along.points(&self.at).add(&self.off).add(&self.left)
    }
}

/// A line's dots all along it: places along the rows, and the values' there.
type Track = (Vec<f32>, Vec<f32>);

/// The line through `points` (places along the rows and across them) as
/// `nsh/base` draws it by `curve`, in straight pieces a few points long: `long`
/// is how many points one unit along the rows takes.
fn track(points: &[[f64; 2]], curve: ChartCurve, long: f64) -> Track {
    let mut out: Vec<[f64; 2]> = Vec::with_capacity(points.len());
    out.extend(points.first());
    for i in 1..points.len() {
        let ([x1, y1], [x2, y2]) = (points[i - 1], points[i]);
        match curve {
            ChartCurve::Linear => {}
            // The step is at the row, which has the value after it.
            ChartCurve::StepAfter => out.push([x2 - (x2 - x1) * 1e-3, y1]),
            // The same cubic, through its neighbors' tangents.
            ChartCurve::Natural => {
                let before = points[i.saturating_sub(2)];
                let after = points[(i + 1).min(points.len() - 1)];
                let c1 = [x1 + (x2 - before[0]) / 6.0, y1 + (y2 - before[1]) / 6.0];
                let c2 = [x2 - (after[0] - x1) / 6.0, y2 - (after[1] - y1) / 6.0];
                let pieces = ((x2 - x1).abs() * long / 3.0).ceil().clamp(1.0, 24.0) as usize;
                out.extend((1..pieces).map(|k| {
                    let t = k as f64 / pieces as f64;
                    let u = 1.0 - t;
                    let on = |a: f64, b: f64, c: f64, d: f64| {
                        u * u * u * a + 3.0 * u * u * t * b + 3.0 * u * t * t * c + t * t * t * d
                    };
                    [on(x1, c1[0], c2[0], x2), on(y1, c1[1], c2[1], y2)]
                }));
            }
        }
        out.push([x2, y2]);
    }
    if out
        .first()
        .zip(out.last())
        .is_some_and(|(a, b)| a[0] > b[0])
    {
        out.reverse();
    }
    let mut most = f32::MIN;
    out.into_iter()
        .map(|[x, y]| {
            most = most.max(x as f32);
            (most, y as f32)
        })
        .unzip()
}

/// How high a track is at `at`.
fn height((xs, ys): &Track, at: f32) -> f32 {
    let after = xs.partition_point(|x| *x <= at);
    let (Some(a), b) = (after.checked_sub(1), after) else {
        return ys.first().copied().unwrap_or_default();
    };
    match (xs.get(b), ys.get(b)) {
        (Some(x), Some(y)) => ys[a] + (y - ys[a]) * (at - xs[a]) / (x - xs[a]),
        _ => ys[a],
    }
}

/// A track of how high `line` is at most under a tag `half` as wide to each side
/// of its middle, which stands inside of `within`. `up`: 1 where more is higher.
/// One pass: from a point to the next, what is under the tag only moves on.
fn over_track(line: &Track, half: f32, within: [f32; 2], up: f32) -> Track {
    let (xs, ys) = line;
    // Of the points under the tag, those with none as high after them.
    let mut high = VecDeque::<usize>::new();
    let mut next = 0;
    let most = |x: &f32| {
        let middle = x.min(within[1] - half).max(within[0] + half);
        let (from, to) = (x.min(middle - half), x.max(middle + half));
        while let Some(y) = ys.get(next).filter(|_| xs[next] <= to) {
            while high.back().is_some_and(|i| ys[*i] * up <= y * up) {
                high.pop_back();
            }
            high.push_back(next);
            next += 1;
        }
        while high.front().is_some_and(|i| xs[*i] < from) {
            high.pop_front();
        }
        let ends = [from, to].map(|x| height(line, x) * up);
        let inside = high.front().map(|i| ys[*i] * up);
        inside.into_iter().chain(ends).fold(f32::MIN, f32::max) * up
    };
    (xs.clone(), xs.iter().map(most).collect())
}

/// The dots of a line with these `values` by `curve`.
fn track_of(chart: ChartContext, values: &[f64], curve: ChartCurve) -> Track {
    let (hover, place) = (chart.hover, chart.row_place.get());
    let points: Vec<_> = values
        .iter()
        .enumerate()
        .filter(|(_, v)| v.is_finite())
        .filter_map(|(i, v)| {
            let x = hover.along.of(row_value(chart, place, i)?);
            Some([x, hover.across.of(*v)])
        })
        .collect();
    track(&points, curve, chart.lengths()[0])
}

/// A place on a line that `nsh/base` draws, which moves on the platform's
/// animator as that line does.
pub(super) struct Ride {
    pub(super) x: AnimatedNode,
    pub(super) y: AnimatedNode,
    /// The highest the line is under the tag.
    pub(super) top: AnimatedNode,
    pub(super) fade: AnimatedValue,
}

/// The place on the line of `on`'s series in its row, at once at the first one;
/// what is there is `show`'s, and over it a tag `wide` points wide.
pub(super) fn ride<E: IntoElement + 'static>(
    chart: ChartContext,
    on: impl Fn() -> Option<(usize, morph::Of)> + 'static,
    wide: impl Fn() -> f32 + 'static,
    show: impl Fn(Ride) -> E + 'static,
) -> impl IntoElement {
    let on = computed(on);
    let (at, fade) = (animated_value(0.0), animated_value(0.0));
    let (last, came) = (stored(None::<f32>), stored(false));
    effect(move || {
        let to = on.get().and_then(|(row, _)| {
            let value = row_value(chart, chart.row_place.get(), row)?;
            Some(chart.hover.along.of(value) as f32)
        });
        let ms = motion::duration(chart.t);
        // At the newest row, and under a pointer that rests, it goes on as evenly
        // as the view.
        let even = match chart.hovered.with(Option::is_none) {
            true => chart.live.with(|l| l.map_or(0.0, |l| l.ms)),
            false => chart.hover.passes.get(),
        };
        let shows = f32::from(u8::from(to.is_some()));
        if came.replace(to.is_some()) != to.is_some() {
            go(fade, shows, ms * if to.is_some() { COMES } else { GOES });
            last.replace(None);
        }
        let Some(to) = to else { return };
        match last.replace(Some(to)) {
            Some(was) if was == to => {}
            None => at.set(to),
            Some(_) if even > 0.0 && ms > 0.0 => go_by(at, to, even, Easing::Linear),
            Some(_) => go(at, to, ms),
        }
    });
    let line = last_known(move || {
        let (_, (mark, key)) = on.get()?;
        let dots = chart.dots.get();
        let entry = dots
            .iter()
            .find(|d| d.line.0 == mark && (d.line.1)() == key)?;
        let values = (entry.values)();
        Some(Rc::new(track_of(chart, &values, entry.curve.get())))
    });
    let over = computed(move || {
        let (along, across) = (chart.hover.along, chart.hover.across);
        let ends = along.ends();
        let unit = (ends[1] - ends[0]) / chart.lengths()[0].max(1.0);
        let half = (f64::from(wide()) / 2.0 + morph::CLEAR) * unit;
        // A stream's places do not turn with its scale.
        let turned = across.basis.with(Option::is_some) && across.place.get().reverse;
        let up = if turned { -1.0 } else { 1.0 };
        let ends = ends.map(|v| v as f32);
        Rc::new(line.with(|line| over_track(line, half as f32, ends, up)))
    });
    dynamic(move || {
        let bound = |line: &Track| at.interpolate(&line.0, &line.1);
        let y = line.with(|line| (!line.0.is_empty()).then(|| bound(line)))?;
        let top = over.with(|over| bound(over));
        Some(show(Ride {
            x: chart.hover.along.points(&at),
            y: chart.hover.across.points(&y),
            top: chart.hover.across.points(&top),
            fade,
        }))
    })
}

fn dot(chart: ChartContext, entry: DotEntry) -> impl IntoElement {
    let (hover, values) = (chart.hover, entry.values.clone());
    let along = computed(move || values());
    let line =
        computed(move || Rc::new(along.with(|values| track_of(chart, values, entry.curve.get()))));
    // None in a row without a value: the line there only joins its neighbors.
    let measured = move || {
        let row = hover.row.get();
        row.is_some_and(|i| along.with(|v| v.get(i).is_some_and(|v| v.is_finite())))
    };
    let class = computed(move || entry.class.get().filter(|_| chart.tooltips.get() > 0));
    let color = computed(move || (entry.color)());
    let style = move || super::over(chart.hover_dot_look(color.get()), entry.style.get());
    // On its way the line is not yet where its dots are taken from.
    let rise = animated_value(0.0);
    if let Some(morph) = morph::Morph::of() {
        let was = stored(0.0_f32);
        effect(move || {
            let [at, off] = hover.stands();
            let [long, tall] = chart.lengths();
            let to = || line.with(|line| tall * (1.0 - f64::from(height(line, at))));
            let x = f64::from(at) * long + f64::from(off);
            let key = entry.line.1();
            let is = morph::off_line(chart, morph, (entry.line.0, &key), x, to) as f32;
            if was.replace(is) != is {
                rise.set(is);
            }
        });
    }
    // Another line, another node: only new rows or another size make one.
    dynamic(move || {
        let y = line.with(|line| hover.at.interpolate(&line.0, &line.1));
        view()
            .absolute()
            .left(px(0.0))
            .top(px(0.0))
            .pointer_events(PointerEvents::None)
            .translate_x(relative(-0.5))
            .translate_y(relative(-0.5))
            .bind_translate_x(&hover.points())
            .bind_translate_y(&hover.across.points(&y).add(&rise))
            .bind_opacity(&hover.fade)
            .child(
                view()
                    .flex_none()
                    .style_with(move |s| s.opacity(if measured() { 1.0 } else { 0.0 }))
                    .app_class(move || class.get())
                    .inline_style(style),
            )
    })
}

/// The line at the row, over the marks, or the band, `behind` them. Made when
/// the user comes to a row and gone with it.
pub(super) fn cross(
    chart: ChartContext,
    behind: bool,
    class: Prop<Option<SharedString>>,
    style: impl Fn() -> Style + Copy + 'static,
) -> impl IntoElement {
    let (hover, morph) = (chart.hover, morph::Morph::of());
    let banded = move || matches!(chart.row_place.get().scale, Lay::Band { .. });
    let shows = computed(move || hover.shows() && banded() == behind);
    when(
        move || shows.get(),
        move || {
            dynamic(move || {
                let vertical = chart.vertical.get();
                let band = move || {
                    let (place, long) = (chart.row_place.get(), chart.lengths()[0]);
                    let share = morph.map_or(1.0, |morph| morph.band(place.step(long)));
                    px((place.band(long) * share) as f32)
                };
                let line = view().app_class(class).inline_style(style);
                let at = view()
                    .absolute()
                    .left(px(0.0))
                    .top(px(0.0))
                    .items_center()
                    .justify_center()
                    .pointer_events(PointerEvents::None)
                    .bind_opacity(&hover.fade);
                match vertical {
                    false => at
                        .bottom(px(0.0))
                        .translate_x(relative(-0.5))
                        .bind_translate_x(&hover.points())
                        .style_with(move |s| s.w(band()))
                        .child(line.h_full()),
                    true => at
                        .right(px(0.0))
                        .translate_y(relative(-0.5))
                        .bind_translate_y(&hover.points())
                        .style_with(move |s| s.h(band()))
                        .child(line.w_full()),
                }
            })
        },
    )
}

/// The dots of the lines at the row, over everything in the plot.
pub(super) fn dots(chart: ChartContext) -> impl IntoElement {
    let shows = computed(move || chart.hover.shows());
    when(
        move || shows.get(),
        move || {
            layer().pointer_events(PointerEvents::None).child(each(
                move || match chart.vertical.get() {
                    true => Vec::new(),
                    false => chart.dots.get(),
                },
                |d| d.id,
                move |d, _| dot(chart, d.get_untracked()),
            ))
        },
    )
}

/// Where the pointer or a finger is in the plot.
#[derive(Debug, Clone, Copy, PartialEq)]
pub(super) struct Hand {
    pub(super) at: Point<Points>,
    pub(super) finger: bool,
}

/// A tooltip's place along one side of the plot: after a point, or before it
/// where it has no room after, within the plot.
#[derive(Clone, Copy)]
struct Beside {
    before: AnimatedValue,
    gap: AnimatedValue,
    own: AnimatedValue,
    free: AnimatedValue,
}

impl Beside {
    fn new() -> Self {
        Self {
            before: animated_value(0.0),
            gap: animated_value(GAP),
            own: animated_value(0.0),
            free: animated_value(0.0),
        }
    }

    fn of(&self, at: &AnimatedNode) -> AnimatedNode {
        at.add(&self.gap)
            .sub(&self.before.mul(&self.own.add(&self.gap.mul(2.0))))
            .div(&self.free)
            .interpolate(&[0.0, 1.0], &[0.0, 1.0])
            .mul(&self.free)
    }

    /// The tooltip is `own` long, the plot `room`.
    fn sizes(&self, own: f32, room: f32) {
        self.own.set(own);
        // Never 0: the place is a share of it.
        self.free.set((room - own).max(0.01));
    }
}

/// The room along one side of the plot around a point, for a tooltip `gap`
/// from it.
#[derive(Clone, Copy)]
struct Room {
    at: f32,
    gap: f32,
    own: f32,
    all: f32,
}

impl Room {
    /// It is clear of the point on that side with `spare` left.
    fn fits(&self, before: bool, spare: f32) -> bool {
        match before {
            true => self.at - self.gap - self.own >= spare,
            false => self.at + self.gap + self.own + spare <= self.all,
        }
    }

    /// It is clear of the point there, if nearer than `gap`: the plot's edge
    /// holds it.
    fn clears(&self, before: bool) -> bool {
        Self {
            gap: LEAST,
            ..*self
        }
        .fits(before, 0.0)
    }

    /// The side it goes to, true for before the point: after it with room
    /// there, else before it. One that is before it already comes back only
    /// with some room to spare: a hand trembling where it turned over does
    /// not turn it back. Without room on both it is on one that clears it.
    fn side(&self, on: Option<bool>) -> bool {
        let on = on.unwrap_or(false) && !self.fits(false, SPARE);
        let better = match self.fits(on, 0.0) {
            true => false,
            false => self.fits(!on, 0.0) || !self.clears(on) && self.clears(!on),
        };
        on != better
    }
}

/// What a tooltip is beside.
#[derive(Clone, Copy, PartialEq)]
enum Mark {
    /// The row, at the plot's top.
    Top,
    /// The row's value: the keys have no place of their own.
    Value,
    Hand(Hand),
}

/// Where the tooltip stands, for its root.
#[derive(Clone, Copy)]
pub(super) struct TooltipPlace {
    size: Signal<Option<Size<Points>>>,
    placement: Prop<ChartTooltipPlacement>,
    x: AnimatedNode,
    y: AnimatedNode,
    opacity: AnimatedNode,
    /// It is before its point: across, and down.
    before: Signal<[bool; 2]>,
}

impl TooltipPlace {
    pub(super) fn new(chart: ChartContext, placement: Prop<ChartTooltipPlacement>) -> Self {
        let hover = chart.hover;
        let size = signal(None::<Size<Points>>);
        let sides = [Beside::new(), Beside::new()];
        // Along the values: the row's value, or the plot's end.
        let across = animated_value(0.0);
        // 1 where the rows run down.
        let down = animated_value(0.0);
        let hand = [animated_value(0.0), animated_value(0.0)];
        // 1 beside the hand, 0 beside the row.
        let held = animated_value(0.0);
        // Laid out unseen first, for its size.
        let known = animated_value(0.0);
        let (row, value) = (hover.points(), across.add(&hover.rise));
        let before = signal([false; 2]);
        let sized = stored(None::<[f32; 4]>);
        let came = stored(None::<usize>);
        let moved = stored(false);
        let was = stored(None::<Mark>);
        let apart = stored(GAP);
        // The sides it glides to now.
        let turning = stored([false; 2]);
        effect(move || {
            let (Some(i), Some(own)) = (hover.row.get(), size.get()) else {
                if hover.row.with(Option::is_none) {
                    came.replace(None);
                    moved.replace(false);
                    was.replace(None);
                }
                return;
            };
            let (plot, vertical) = (chart.plot.get(), chart.vertical.get());
            let mark = match (placement.get(), chart.hand.get()) {
                (ChartTooltipPlacement::Top, _) => Mark::Top,
                (_, Some(hand)) => Mark::Hand(hand),
                (_, None) => Mark::Value,
            };
            let ms = motion::duration(chart.t);
            // It turns over with the row it goes to; one that comes stands
            // where it belongs.
            let first = came.get();
            if first.is_none() {
                came.replace(Some(i));
            }
            if first.is_some_and(|f| f != i) {
                moved.replace(true);
            }
            let glide = if moved.get() { ms } else { 0.0 };
            let (own, room) = ([own.width.0, own.height.0], [plot.width.0, plot.height.0]);
            let now = [own[0], own[1], room[0], room[1]];
            if sized.replace(Some(now)) != Some(now) {
                sides[0].sizes(own[0], room[0]);
                sides[1].sizes(own[1], room[1]);
            }
            let last = was.replace(Some(mark));
            let by_hand = matches!(last, Some(Mark::Hand(_)));
            let points = match mark {
                Mark::Hand(Hand { at, .. }) => {
                    // As the hand moves, so does it.
                    let points = [at.x.0, at.y.0];
                    hand[0].set(points[0]);
                    hand[1].set(points[1]);
                    if !by_hand {
                        held.set(1.0);
                    }
                    points
                }
                Mark::Top | Mark::Value => {
                    let at = row_at(chart, i).unwrap_or_default() as f32;
                    let point = match (mark, vertical) {
                        (Mark::Value, _) => value_near(chart, i),
                        (_, true) => room[0],
                        // At the top: `GAP` before the plot, so its edge.
                        _ => -GAP,
                    };
                    down.set(if vertical { 1.0 } else { 0.0 });
                    go(across, point, if by_hand { 0.0 } else { glide });
                    if last.is_none() || by_hand {
                        go(held, 0.0, glide);
                    }
                    if vertical { [point, at] } else { [at, point] }
                }
            };
            let gap = match mark {
                Mark::Hand(Hand { finger: true, .. }) => FINGER,
                Mark::Hand(_) => POINTER,
                _ => GAP,
            };
            if apart.replace(gap) != gap {
                sides.iter().for_each(|side| side.gap.set(gap));
            }
            let rooms = [0, 1].map(|k| Room {
                at: points[k],
                gap,
                own: own[k],
                all: room[k],
            });
            known.set(1.0);
            untracked(|| {
                let on = before.get();
                let mut to = [0, 1].map(|k| match mark {
                    Mark::Top => !rooms[k].fits(false, 0.0),
                    Mark::Value => rooms[k].side(None),
                    Mark::Hand(_) => rooms[k].side(first.map(|_| on[k])),
                });
                if let Mark::Hand(Hand { finger: true, .. }) = mark {
                    // Over it, and without room there beside it, at the top:
                    // under it the hand hides it. Only where it is neither
                    // over nor beside it does it go there.
                    let shut = !rooms[1].fits(true, 0.0) && !rooms[0].clears(to[0]);
                    to[1] = !(shut && rooms[1].fits(false, 0.0));
                }
                let clear = [0, 1].map(|k| rooms[k].clears(to[k]));
                let turns = [0, 1].map(|k| to[k] != on[k]);
                for k in 0..2 {
                    let end = if to[k] { 1.0 } else { 0.0 };
                    let ms = match mark {
                        // Turning over it passes the hand, clear of it only
                        // where the other side is, and stays.
                        Mark::Hand(_) => {
                            let passes = clear[1 - k] && (k == 1 || !turns[1]);
                            if first.is_some() && by_hand && passes {
                                ms
                            } else {
                                0.0
                            }
                        }
                        _ => glide,
                    };
                    let stops = turning.get()[k] && (turns[1 - k] || !clear[1 - k]);
                    if turns[k] || ms <= 0.0 && first.is_none() || stops {
                        let ms = if turns[k] { ms } else { 0.0 };
                        go(sides[k].before, end, ms);
                        let mut now = turning.get();
                        now[k] = ms > 0.0;
                        turning.replace(now);
                    }
                }
                if to != on {
                    before.set(to);
                }
            });
        });
        let row = [either(&row, &value, &down), either(&value, &row, &down)];
        Self {
            size,
            placement,
            x: sides[0].of(&either(&row[0], &hand[0].animated_node(), &held)),
            y: sides[1].of(&either(&row[1], &hand[1].animated_node(), &held)),
            opacity: hover.fade.mul(&known),
            before,
        }
    }

    /// Puts the tooltip's root there.
    pub(super) fn put(self, chart: ChartContext, root: View) -> View {
        let (hover, size) = (chart.hover, self.size);
        root.absolute()
            .left(px(0.0))
            .top(px(0.0))
            .z_index(20)
            .pointer_events(PointerEvents::None)
            .style_with(move |s| {
                if !hover.shows() {
                    return s.hidden();
                }
                // It grows from the side, or the corner, of what it is beside.
                let [left, up] = self.before.get();
                match (self.placement.get(), chart.vertical.get()) {
                    (ChartTooltipPlacement::Top, true) if up => s.origin_bottom(),
                    (ChartTooltipPlacement::Top, true) => s.origin_top(),
                    (ChartTooltipPlacement::Top, false) if left => s.origin_right(),
                    (ChartTooltipPlacement::Top, false) => s.origin_left(),
                    _ => match (left, up) {
                        (false, false) => s.origin_top_left(),
                        (true, false) => s.origin_top_right(),
                        (false, true) => s.origin_bottom_left(),
                        (true, true) => s.origin_bottom_right(),
                    },
                }
            })
            .on_layout(move |b: &Bounds<Points>| {
                if hover.row.with_untracked(Option::is_some) && size.get_untracked() != Some(b.size)
                {
                    size.set(Some(b.size));
                }
            })
            .bind_translate_x(&self.x)
            .bind_translate_y(&self.y)
            .bind_scale(&hover.grow)
            .bind_opacity(&self.opacity)
    }
}

/// The first series' point in row `i` along the values, else their middle:
/// where the tooltip goes without a pointer.
pub(super) fn value_near(chart: ChartContext, i: usize) -> f32 {
    let first = chart.all_keys().into_iter().find_map(|(key, _)| {
        let v = chart.data.values(&key, |v| v.get(i).copied())?;
        v.is_finite().then_some(v)
    });
    first.map_or_else(|| chart.lengths()[1] / 2.0, |v| chart.value_at(v)) as f32
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_track_over_a_line_is_as_high_as_what_is_under_the_tag() {
        let xs: Vec<f32> = (0..200).map(|i| i as f32 * 3.0).collect();
        let ys: Vec<f32> = (0..200).map(|i| (i * 37 % 61) as f32).collect();
        let line = (xs.clone(), ys);
        for (half, up) in [(20.0, 1.0), (20.0, -1.0), (0.0, 1.0), (400.0, 1.0)] {
            let (_, over) = over_track(&line, half, [0.0, 597.0], up);
            for (x, over) in xs.iter().zip(over) {
                let middle = x.min(597.0 - half).max(half);
                let (from, to) = (x.min(middle - half), x.max(middle + half));
                let steps = (0..=1_000).map(|i| from + (to - from) * i as f32 / 1_000.0);
                let most = steps
                    .map(|x| height(&line, x) * up)
                    .fold(f32::MIN, f32::max);
                assert!(
                    (over * up - most).abs() < 1.5,
                    "{half} {up} at {x}: {over} {most}"
                );
            }
        }
    }
}
