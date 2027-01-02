//! The light of a chart with a `ChartHighlight`, in its scene: a point that
//! stands at a mark and goes with it, and when it is to stand at another one,
//! is pulled there by a spring from wherever it is. What it has from the spring
//! is only how far it still is from its mark, so a change of the marks moves it
//! with them in the same frame.

use super::*;

/// Stiffness and damping of its way from one mark to another, of how much of it
/// shows, and of a series that it comes to.
const GLIDE: [f64; 2] = [210.0, 26.0];
const COMES: [f64; 2] = [160.0, 25.0];
const CROSS: [f64; 2] = [150.0, 24.0];

/// How far a bar takes the light from, in rows.
const WIDE: f64 = 0.5;
/// How far past the ends of its tag a line is kept clear of it, and how far apart
/// the places are where the line is asked.
pub(in super::super::super) const CLEAR: f64 = 4.0;
const EVERY: f64 = 3.0;

/// Less light than this is none: at rest only the lit row's bars are drawn.
const FAINT: f64 = 0.02;

/// A mark's series: the mark that draws it, and its key.
pub(in super::super::super) type Of = (u64, SharedString);

/// Where a series is in the scene.
pub(in super::super::super) type Find<'a> = dyn Fn(&Of) -> Option<usize> + 'a;

/// The mark it is to stand at.
#[derive(Debug, Clone, PartialEq)]
pub(in super::super::super) struct Post {
    pub(in super::super::super) row: u64,
    pub(in super::super::super) of: Of,
}

/// Its tag: how long it is, and with bars that lie across, how far past the
/// bar's end it is.
#[derive(Debug, Clone, Copy, Default, PartialEq)]
pub(in super::super::super) struct Tag {
    pub(in super::super::super) long: f64,
    pub(in super::super::super) beside: Option<f64>,
}

/// Where it is.
#[derive(Debug, Clone, Copy, Default, PartialEq)]
pub(in super::super::super) struct Beam {
    /// Along the rows: the row's middle, which the bars take their light from.
    row: f64,
    /// The mark there, and its height: a bar's upper end, or the line at `x`.
    pub(in super::super::super) x: f64,
    pub(in super::super::super) y: f64,
    /// The height its tag keeps clear of: the highest of the line under the tag.
    pub(in super::super::super) top: f64,
    /// From 0, at a bar, to 1, at the point of a line.
    pub(in super::super::super) point: f64,
    /// How much of it shows.
    pub(in super::super::super) shows: f64,
}

/// What a mark is to the light: where it stands at it, apart from its height.
struct Stand<'a> {
    row: f64,
    x: f64,
    at: Height<'a>,
}

enum Height<'a> {
    Bar(f64),
    Line(Line<'a>),
}

impl Stand<'_> {
    fn y(&self, x: f64) -> f64 {
        match &self.at {
            Height::Bar(y) => *y,
            Height::Line(line) => {
                let [from, to] = line.ends().unwrap_or([x; 2]);
                line.at(x.clamp(from.min(to), to.max(from)))
            }
        }
    }

    /// The highest it is under `tag`, which stands over `x` inside of `wide`. The
    /// places go with `x`, so that this changes as evenly as the line does.
    fn top(&self, x: f64, tag: Tag, wide: f64) -> f64 {
        let y = self.y(x);
        let Height::Line(line) = &self.at else {
            return y;
        };
        let half = tag.long / 2.0;
        let (middle, reach) = (x.min(wide - half).max(half), half + CLEAR);
        let n = (2.0 * reach / EVERY).ceil();
        let places = (0..=n as usize).map(|i| middle - reach + 2.0 * reach * i as f64 / n);
        // And at its points: a peak is as likely between two places.
        let points = &line.curve.points;
        let from = points.partition_point(|p| p[0] < middle - reach);
        let to = points.partition_point(|p| p[0] <= middle + reach);
        let peaks = points[from..to].iter().map(|p| p[0]);
        places.chain(peaks).map(|x| self.y(x)).fold(y, f64::min)
    }

    fn point(&self) -> f64 {
        f64::from(u8::from(matches!(self.at, Height::Line(_))))
    }
}

/// What came of a place the light was given.
#[derive(Debug, Clone, Copy, PartialEq)]
pub(in super::super::super) struct Went {
    /// The scene has the mark.
    pub(in super::super::super) there: bool,
    /// It was to be somewhere else before.
    pub(in super::super::super) changed: bool,
}

#[derive(Default)]
pub(in super::super::super) struct Light {
    post: Option<Post>,
    /// It has been told where to be: from then on it comes and goes.
    told: bool,
    tag: Tag,
    /// Its tag is inside the bar, which has no room past its end.
    within: bool,
    /// How far it is from its mark: along the rows, the mark's own place there,
    /// its height, the tag's, and from a bar to a point.
    off: [Turn; 5],
    last: Beam,
    shows: Turn,
    /// How far each series is lit.
    lit: HashMap<Of, Turn>,
}

impl Light {
    /// How far the series `of` is lit.
    pub(in super::super::super) fn lit(&self, of: &Of) -> f64 {
        self.lit.get(of).map_or(0.0, |on| on.p.clamp(0.0, 1.0))
    }

    /// The light is to stand at `post`, or nowhere, and to be on the series
    /// `lit`. While the scene does not have the mark yet, it stays where it is.
    pub(in super::super::super) fn go(
        &mut self,
        scene: &Scene,
        find: &Find,
        post: Option<&Post>,
        lit: &[Of],
        tag: Tag,
        still: bool,
    ) -> Went {
        let first = self.lit.is_empty();
        let was_long = std::mem::replace(&mut self.tag, tag).long;
        let mut changed = was_long != tag.long;
        for of in lit {
            self.lit.entry(of.clone()).or_default();
        }
        for (of, on) in &mut self.lit {
            let to = f64::from(u8::from(lit.contains(of)));
            changed |= on.t != to;
            on.t = to;
            if still || first {
                on.jump();
            }
        }
        self.lit.retain(|_, on| on.p != 0.0 || on.t != 0.0);

        let Some(post) = post else {
            self.told = true;
            changed |= self.shows.t != 0.0;
            self.shows.t = 0.0;
            if still {
                self.shows.jump();
            }
            return Went {
                there: true,
                changed,
            };
        };
        let at = find(&post.of).and_then(|s| Some((s, stand(scene, post, s)?)));
        let Some((s, stand)) = at else {
            return Went {
                there: false,
                changed,
            };
        };
        // Out of nowhere it is there at once, and comes with its opacity. So it is
        // as its tag is measured first, which nobody saw before.
        let measured = was_long > 0.0 || tag.long == 0.0;
        let hidden = self.post.is_none() || !measured || self.shows.p < 0.02 && self.shows.t == 0.0;
        let within = within(scene, post, s, tag);
        let same = self.post.as_ref() == Some(post) && self.within == within;
        changed |= !same || self.shows.t != 1.0;
        (self.post, self.within) = (Some(post.clone()), within);
        self.shows.t = 1.0;
        if still || hidden {
            self.off = Default::default();
        } else if !same {
            let was = self.last;
            let y = stand.y(was.x) + aside(scene, post, s, tag, within);
            let top = stand.top(was.x, tag, width(scene));
            let is = [stand.row, stand.x, y, top, stand.point()];
            let from = [was.row, was.x, was.y, was.top, was.point];
            for (off, (from, is)) in self.off.iter_mut().zip(from.into_iter().zip(is)) {
                off.p = from - is;
            }
        } else if was_long != tag.long {
            // Other words: over more of the line, or less.
            let (was, x) = (self.last.top, stand.x + self.off[1].p);
            self.off[3].p = was - stand.top(x, tag, width(scene));
        }
        if still || !std::mem::replace(&mut self.told, true) {
            self.shows.jump();
        }
        self.keep(scene, find);
        Went {
            there: true,
            changed,
        }
    }

    pub(in super::super::super) fn moves(&self) -> bool {
        let moves = |t: &Turn| t.p != t.t || t.v != 0.0;
        let all = self.off.iter().chain([&self.shows]);
        all.chain(self.lit.values()).any(moves)
    }

    /// Where it is now, as its mark is; `None` where that is no more.
    pub(in super::super::super) fn beam(&self, scene: &Scene, find: &Find) -> Option<Beam> {
        let post = self.post.as_ref()?;
        let s = find(&post.of)?;
        let stand = stand(scene, post, s)?;
        let [row, across, up, over, point] = self.off.map(|off| off.p);
        let x = stand.x + across;
        Some(Beam {
            row: stand.row + row,
            x,
            y: stand.y(x) + aside(scene, post, s, self.tag, self.within) + up,
            top: stand.top(x, self.tag, width(scene)) + over,
            point: (stand.point() + point).clamp(0.0, 1.0),
            shows: self.shows.p.clamp(0.0, 1.0),
        })
    }

    /// Remembers where it is, for its way to another mark: by then this one may
    /// be gone, as a row that opened.
    fn keep(&mut self, scene: &Scene, find: &Find) {
        if let Some(beam) = self.beam(scene, find) {
            self.last = beam;
        }
    }

    /// Moves on by `dt` seconds, after the scene did. Whether it still moves.
    pub(in super::super::super) fn step(&mut self, scene: &Scene, find: &Find, dt: f64) -> bool {
        let dt = dt.clamp(0.0, LONGEST);
        let (glide, comes, cross) = (
            Step::new(GLIDE, dt),
            Step::new(COMES, dt),
            Step::new(CROSS, dt),
        );
        let [row, across, up, over, point] = &mut self.off;
        for off in [row, across, up, over] {
            off.step(glide, 0.04);
        }
        point.step(glide, 0.002);
        self.shows.step(comes, 0.002);
        for on in self.lit.values_mut() {
            on.step(cross, 0.002);
        }
        self.lit.retain(|_, on| on.p != 0.0 || on.t != 0.0);
        self.keep(scene, find);
        self.moves()
    }

    /// Everything where it belongs, now.
    pub(in super::super::super) fn finish(&mut self) {
        self.off = Default::default();
        self.shows.jump();
        self.lit.values_mut().for_each(Turn::jump);
        self.lit.retain(|_, on| on.p != 0.0);
    }
}

/// Where the mark `post` is about, in series `s`, is now. A bar of no value is
/// its place on the base line.
fn stand<'a>(scene: &'a Scene, post: &Post, s: usize) -> Option<Stand<'a>> {
    let goal = scene.goal.as_ref()?;
    let mark = scene.mark(post.row, s);
    let [row, x] = match mark {
        Some(mark) => [scene.middle(mark), mark.body.center()],
        None => [goal.spot(post.row)?.center; 2],
    };
    let at = if goal.curved(s) {
        // A line is through the points it has.
        mark?;
        Height::Line(scene.line(s))
    } else {
        Height::Bar(mark.map_or(goal.zero(), |m| m.body.p[Y]))
    };
    Some(Stand { row, x, at })
}

/// The value end of the bar `post` is about, and which way it goes from its base:
/// -1 up, as the values do.
fn end(scene: &Scene, post: &Post, s: usize) -> (f64, f64) {
    let zero = scene.goal.as_ref().map_or(0.0, Goal::zero);
    scene
        .mark(post.row, s)
        .map_or((zero, -1.0), |m| match m.falls {
            true => (m.body.p[Y] + m.body.p[H], 1.0),
            false => (m.body.p[Y], -1.0),
        })
}

/// How long the chart is along its rows.
fn width(scene: &Scene) -> f64 {
    scene.goal.as_ref().map_or(0.0, |g| g.outer[0])
}

/// Whether there is no room for a tag between the bar's end and the chart's.
fn within(scene: &Scene, post: &Post, s: usize, tag: Tag) -> bool {
    let Some(gap) = tag.beside else { return false };
    let (end, way) = end(scene, post, s);
    let far = end + way * (gap + tag.long);
    let most = scene.goal.as_ref().map_or(0.0, |g| g.outer[1]);
    !(0.0..=most).contains(&far)
}

/// From a bar's upper end to the middle of its tag, where that is past the bar's
/// value end or inside it.
fn aside(scene: &Scene, post: &Post, s: usize, tag: Tag, within: bool) -> f64 {
    let Some(gap) = tag.beside else { return 0.0 };
    let top = scene.mark(post.row, s).map(|m| m.body.p[Y]);
    let (end, way) = end(scene, post, s);
    let way = if within { -way } else { way };
    end - top.unwrap_or(end) + way * (gap + tag.long / 2.0)
}

impl Beam {
    /// How lit what is at `middle` along the rows is, the rows being `band`
    /// apart.
    pub(in super::super::super) fn on(&self, middle: f64, band: f64) -> f64 {
        let off = (middle - self.row) / (band * WIDE).max(1.0);
        let on = (-off * off).exp();
        if on < FAINT { 0.0 } else { on }
    }
}

impl Scene {
    /// The middle of the row of `mark` now: of its bars side by side none is
    /// there.
    pub(in super::super::super) fn middle(&self, mark: &Mark) -> f64 {
        let aside = self.goal.as_ref().filter(|_| !mark.leaves()).map(|goal| {
            let to = mark.body.last();
            to[X] + to[W] / 2.0 - goal.plot[0] - mark.order * goal.band
        });
        mark.body.center() - aside.unwrap_or(0.0)
    }
}
