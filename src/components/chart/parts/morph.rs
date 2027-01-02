//! The marks of a chart as one scene: each keeps its identity from one drawing
//! of the chart to the next ([`scene`]). Here the chart's rows become the
//! scene's goal, and what the scene has becomes canvases, one per mark and
//! series, so that a part's classes reach what they are for: a canvas takes its
//! fill, stroke and background from its view. What stands beside the marks
//! takes its place from the scene too, so it is with them in every frame.

pub(super) mod glow;
mod scene;
pub(super) mod ticks;

use std::collections::HashMap;

use nsh_base::terminal::is_terminal;
use nsh_core::{
    Corners,
    canvas::FillRule,
    element::{CanvasView, after_render},
    platform::{Lifecycle, Os},
};

use self::scene::{
    A, Face, Goal, H, Line, Look, Mark, Piece, R, Scene, Shape, Spot, W, X, Y, cracks,
    light::{Beam, Light, Post, Tag},
};
pub(super) use self::scene::{
    At, Notch,
    light::{CLEAR, Of},
};
use super::{
    highlight::{Aim as LightAim, Lit},
    *,
};

/// The room around a mark's canvas for what it draws past the plot.
const STROKE_ROOM: f32 = 8.0;

/// How many rows to a pixel's column a line of the scene has at most. One with
/// more stays `nsh/base`'s, which leaves out what no pixel shows, and a point
/// nobody can tell from the next has no way to follow.
const DENSE: f64 = 4.0;

/// With more marks than this the dots move by their place. A transform puts them
/// between two pixels, which a slow end needs, but a browser gives each one a
/// layer of its own, and a thousand of those miss every other frame.
const MANY: usize = 250;

/// What the scene has as one series: a mark's bars, line or area in a series of
/// the chart.
#[derive(Clone, PartialEq)]
struct Layer {
    mark: u64,
    key: SharedString,
    shape: Shape,
    curve: ChartCurve,
    stack: Option<SharedString>,
}

/// What the chart shows, as the scene takes it.
#[derive(PartialEq)]
struct Aim {
    layers: Rc<[Layer]>,
    look: Look,
    goal: Goal,
}

/// The chart's scene, for the parts that draw it.
#[derive(Clone, Copy)]
pub(super) struct Morph {
    scene: Stored<Scene>,
    /// The layers of the scene as it is: a change is taken at the end of its
    /// turn.
    layers: Stored<Rc<[Layer]>>,
    /// Another number for each picture the scene has to show.
    shown: Memo<u64>,
    /// Each row's id, by its index.
    ids: Memo<Rc<[u64]>>,
    /// The scene has the lines and the areas; else they are `nsh/base`'s: a
    /// stream scrolls on the platform's animator, and a line that goes back and
    /// forth along the rows' axis has no one height at a place.
    pub(super) lines: Memo<bool>,
    pub(super) glow: Glow,
    /// The light, where there is one.
    beam: Memo<Option<Beam>>,
}

/// The light of a `ChartHighlight`, for the parts that draw it.
#[derive(Clone, Copy)]
pub(super) struct Glow {
    light: Stored<Light>,
    /// Another number for each place of the light while the marks are at rest:
    /// then only what it falls on is drawn again.
    frame: Signal<u64>,
    /// What it is to be on, and the row it is on or on its way to: what its tag
    /// says.
    pub(super) aim: Memo<Rc<LightAim>>,
    pub(super) on: Signal<Option<Lit>>,
    /// The tag's width and height.
    pub(super) tag: Signal<[f32; 2]>,
}

impl Glow {
    fn new(
        chart: ChartContext,
        scene: Stored<Scene>,
        layers: Stored<Rc<[Layer]>>,
        lines: Memo<bool>,
    ) -> Self {
        let under = computed(move || Self::under(chart, scene, layers, lines));
        Self {
            light: stored(Light::default()),
            frame: signal(0),
            aim: computed(move || Rc::new(highlight::aim(chart, under))),
            on: signal(None),
            tag: signal([0.0; 2]),
        }
    }

    /// Whether the light is on the series `of`, or on its way there.
    pub(super) fn lights(&self, of: &Of) -> bool {
        self.aim.with(|aim| aim.lit.contains(of))
    }

    /// Whether the light is on the chart's series `key`.
    pub(super) fn lights_key(&self, key: &str) -> bool {
        self.aim
            .with(|aim| aim.lit.iter().any(|(_, lit)| **lit == *key))
    }

    /// How far the series `of` is lit.
    fn lit(&self, of: &Of) -> f64 {
        self.frame.get();
        self.light.with(|light| light.lit(of))
    }

    /// The id of the row it is on.
    fn row(&self) -> Option<u64> {
        self.on.with(|on| on.as_ref().map(|on| on.id))
    }

    /// Whether what a bar of the series `of` says in `row` is lit; `None`
    /// without a highlight.
    fn says(&self, chart: ChartContext, row: u64, of: &Of) -> Option<bool> {
        chart.highlight()?;
        let within = |[from, to]: [f64; 2]| {
            let row = chart.ids.with(|ids| ids.iter().position(|id| *id == row));
            let at = row.and_then(|row| row_at(chart, row));
            at.is_some_and(|at| (from..=to).contains(&at))
        };
        let lit = || match chart.brushed() {
            Some(ends) => within(ends),
            None => chart.lights_series() || self.row() == Some(row),
        };
        Some(self.lights(of) && lit())
    }

    /// The tag as the light has to know it.
    fn tag(&self, chart: ChartContext) -> Tag {
        let gap = f64::from(highlight::ABOVE_BAR);
        Tag {
            long: f64::from(self.tag.get()[0]),
            beside: chart.vertical.get().then_some(gap),
        }
    }

    /// Moves on by `dt` seconds with `scene`; whether it still moves.
    fn step(&self, scene: Stored<Scene>, layers: Stored<Rc<[Layer]>>, dt: f64) -> bool {
        let find = |of: &Of| layers.with(|all| found(all, of));
        self.light
            .with(|light| scene.with(|scene| light.step(scene, &find, dt)))
    }
}

/// The light in the plot.
#[derive(Debug, Clone, Copy, PartialEq)]
pub(super) struct Shine {
    /// The lit mark's point: over a bar that lies across, the middle of its tag.
    pub(super) at: [f64; 2],
    /// What its tag is above.
    pub(super) top: f64,
    pub(super) point: f64,
    pub(super) shows: f64,
}

impl Morph {
    /// The scene of `chart`, whose view is `root`. It follows the chart: at once,
    /// or with a frame after the other while something is on its way.
    pub(super) fn provide(chart: ChartContext, root: ElementRef) {
        let back = computed(move || goes_back(chart));
        let lines = computed(move || {
            let columns = chart.lengths()[0] * f64::from(pixel_ratio());
            let dense = columns > 0.0 && chart.rows.with(Rows::len) as f64 > columns * DENSE;
            !dense
                && !chart.vertical.get()
                && chart.live.with(Option::is_none)
                && back.get().is_some()
        });
        let ids = chart.ids;
        // The chart's own size: the plot's, with the room it had when it was laid
        // out. Other labels give the plot other room, which is no other size.
        let outer = signal([0.0; 2]);
        effect(move || {
            let size = chart.plot.get();
            untracked(|| {
                let [top, right, bottom, left] = chart.room.get();
                // Without a size it is out of sight: back in it, everything is
                // where it belongs, as at any other size.
                let all = match size.width.0 > 0.0 && size.height.0 > 0.0 {
                    true => [size.width.0 + left + right, size.height.0 + top + bottom],
                    false => [0.0; 2],
                };
                outer.set(all.map(f64::from));
            });
        });
        let aim = computed(move || {
            let layers = layers(chart, lines.get());
            let back = back.get().unwrap_or_default();
            Rc::new(Aim {
                look: look_of(chart, &layers),
                goal: goal_of(chart, &layers, &ids.get(), outer.get(), back),
                layers: layers.into(),
            })
        });
        let still = computed(move || {
            let live = chart.live.with(Option::is_some);
            live || !chart.animated.get() || reduce_motion() || is_terminal()
        });

        let scene = stored(Scene::default());
        let layers = stored(Rc::from([]));
        let told = stored(HashSet::new());
        let take = move |aim: &Aim, still: bool| {
            let from = matched(&layers.get(), &aim.layers);
            layers.replace(aim.layers.clone());
            let uneven = scene.with(|scene| {
                scene.renumber(&from, &aim.goal.shapes);
                scene.look(aim.look.clone(), still);
                scene.go(aim.goal.clone(), still);
                std::mem::take(&mut scene.uneven)
            });
            for one in uneven {
                if cfg!(debug_assertions) && told.with(|all| all.insert((one.row, one.series))) {
                    log::warn!(
                        "a `Chart`'s row \"{}\" opens without a crack: in `{}` its parts add up \
                         to {}, and it is {}",
                        untracked(|| chart.drill.name()),
                        aim.layers[one.series].key,
                        one.sum,
                        one.value,
                    );
                }
            }
        };
        // Texts of the app's that are on their way: a change comes with its own.
        let waits = computed(move || {
            chart.names.waits.get() || chart.notches.with(|all| all.iter().any(|n| !n.known.get()))
        });
        let glow = Glow::new(chart, scene, layers, lines);
        let (frame, count) = (signal(0_u64), stored(0_u64));
        let shown = computed(move || {
            let (aim, frame) = (aim.get(), frame.get());
            if still.get() || scene.with(|s| s.takes(&aim.goal, &aim.look)) {
                let first = scene.with(|s| !s.began);
                take(&aim, true);
                if first && (waits.get() || chart.drill.waits.get()) {
                    // The first rows are not all there without their texts, nor
                    // are they the ones while the way to those is not known.
                    scene.with(|s| s.began = false);
                }
                count.replace(count.get() + 1);
            }
            frame + count.get()
        });

        let moving = signal(false);
        effect(move || {
            aim.with(|_| ());
            let first = scene.with(|s| !s.began);
            if still.get() || waits.get() || first && chart.drill.waits.get() {
                return;
            }
            // Once the views of the change are all there: the rows, the marks,
            // of which one goes before the other comes, and the scales that
            // follow them are one change.
            after_render(move || {
                // It has no owner: the chart may be gone by then.
                let Some(aim) = aim.try_get() else {
                    return;
                };
                take(&aim, untracked(|| still.get()));
                frame.update(|n| *n += 1);
                if scene.with(|s| s.moves()) {
                    moving.set(true);
                }
            });
        });
        effect(move || {
            if !moving.get() {
                return;
            }
            spawn(async move {
                if on_screen(root).await {
                    let mut last = None::<Instant>;
                    loop {
                        let at = next_frame().await;
                        let dt = last.replace(at).map(|l| at.duration_since(l).as_secs_f64());
                        let dt = dt.unwrap_or(1.0 / 120.0);
                        let (was, moves) = scene.with(|s| (s.moves(), s.step(dt)));
                        let glows = glow.step(scene, layers, dt);
                        // The light alone draws no mark again.
                        let of = if was || moves { frame } else { glow.frame };
                        of.update(|n| *n += 1);
                        if !moves && !glows {
                            break;
                        }
                    }
                } else {
                    scene.with(Scene::finish);
                    glow.light.with(Light::finish);
                    frame.update(|n| *n += 1);
                    glow.frame.update(|n| *n += 1);
                }
                moving.set(false);
            });
        });
        // Where the user's row would crack: a line does not, nor does a bar that is
        // no sum of what is in it.
        let crack = computed(move || {
            let Inside::Rows(rows) = chart.inside.get() else {
                return None;
            };
            let id = ids.with(|all| all.get(chart.hovered.get()?).copied())?;
            aim.with(|aim| {
                let columns = || aim.layers.iter().map(|l| rows.column(&l.key));
                let part = |i: usize| {
                    let value = |all: Option<&[f64]>| Some(*all?.get(i)?);
                    columns().map(|c| value(c).unwrap_or(f64::NAN)).collect()
                };
                let parts: Vec<Vec<f64>> = (0..rows.len()).map(part).collect();
                let values = &aim.goal.spot(id)?.values;
                let each = parts.iter().map(|p| &p[..]);
                cracks(values, each, |s| aim.goal.bars(s)).then(|| (id, Rc::from(parts)))
            })
        });
        effect(move || {
            let (row, still) = (crack.get(), still.get());
            let was = scene.with(|s| s.shows_seams());
            if row.is_none() && !was {
                return;
            }
            untracked(|| match scene.with(|s| s.hover(row, still)) {
                true => moving.set(true),
                false => frame.update(|n| *n += 1),
            });
        });
        let beam = computed(move || {
            shown.get();
            glow.frame.get();
            let find = |of: &Of| layers.with(|all| found(all, of));
            scene.with(|scene| glow.light.with(|light| light.beam(scene, &find)))
        });
        let this = Self {
            scene,
            layers,
            shown,
            ids,
            lines,
            glow,
            beam,
        };
        // The light goes with its mark, and to another one.
        effect(move || {
            shown.get();
            if !chart.made() {
                return;
            }
            let (aim, still) = (glow.aim.get(), still.get());
            let tag = glow.tag(chart);
            let (went, moves) = glow.light.with(|light| {
                scene.with(|scene| {
                    let find = |of: &Of| layers.with(|all| found(all, of));
                    let post = aim.on.as_ref().map(|on| Post {
                        row: on.id,
                        of: on.end.clone(),
                    });
                    let went = light.go(scene, &find, post.as_ref(), &aim.lit, tag, still);
                    (went, light.moves())
                })
            });
            untracked(|| {
                if went.changed {
                    glow.frame.update(|n| *n += 1);
                }
                // `nsh/base`'s marks are there at once.
                if (went.there || !lines.get()) && glow.on.with(|was| *was != aim.on) {
                    glow.on.set(aim.on.clone());
                }
                if moves {
                    moving.set(true);
                }
            });
        });
        // What is at the user's row goes with its marks.
        effect(move || {
            shown.get();
            let row = chart.hover.row.get().filter(|_| !layers.get().is_empty());
            // Until the scene has the rows shown, it keeps the one of before.
            let open = |all: &Rc<[Around]>| all.iter().map(|r| r.id).collect::<Vec<_>>();
            let open = chart.drill.open.with(open);
            if scene.with(|s| s.goal.as_ref().is_some_and(|g| g.path != open)) {
                return;
            }
            scene.with(|s| s.stand(row));
            if let Some(row) = row {
                chart.hover.carry(off_row(chart, this, row));
            }
        });
        provide_context(this);
    }

    pub(super) fn of() -> Option<Self> {
        use_context::<Self>()
    }

    /// The stretch of the plot that is lit, the rows of a brush: not where the
    /// lines are `nsh/base`'s, over which there is no light.
    pub(super) fn stretch(self, chart: ChartContext) -> Option<[f64; 2]> {
        let lit = chart.highlight().is_some() && !chart.lights_series() && self.lines.get();
        chart.brushed().filter(|_| lit)
    }

    /// `f` of the scene, again whenever it changes.
    fn with<R>(self, f: impl FnOnce(&Scene) -> R) -> R {
        self.shown.get();
        self.scene.with(|scene| f(scene))
    }

    /// How wide a row is now, of how wide it will be: `step`.
    pub(super) fn band(self, step: f64) -> f64 {
        self.with(|scene| match scene.moves() && step > 0.0 {
            true => scene.band() / step,
            false => 1.0,
        })
    }

    /// The light in the plot, where there is one.
    pub(super) fn shine(self, chart: ChartContext) -> Option<Shine> {
        let beam = self.beam.get()?;
        let [at, over] =
            [beam.y, beam.top].map(|y| self.with(|scene| lie(chart, scene).point([beam.x, y])));
        Some(Shine {
            at,
            top: over[1],
            point: beam.point,
            shows: beam.shows,
        })
    }

    /// The scene's series that `mark` draws the chart's series `key` as.
    fn series(self, mark: u64, key: &str) -> Option<usize> {
        self.shown.get();
        self.layers.with(|all| {
            let is = |l: &Layer| l.mark == mark && l.key == key;
            // Until the scene takes this mark, it draws what the scene has of the
            // series: so none is gone while the change waits for a text.
            let at = all.iter().position(is);
            at.or_else(|| all.iter().position(|l| l.key == key))
        })
    }
}

/// Where the series `of` is in a scene of `layers`.
fn found(layers: &[Layer], (mark, key): &Of) -> Option<usize> {
    layers.iter().position(|l| l.mark == *mark && l.key == *key)
}

/// Whether the user sees the chart: its app and its view are not hidden, and it
/// is not scrolled out of the window.
async fn on_screen(root: ElementRef) -> bool {
    if untracked(lifecycle) == Lifecycle::Background {
        return false;
    }
    let Some(is) = root.measure().await else {
        return false;
    };
    let (size, all) = (is.frame.size, untracked(window));
    let within = |from: Points, long: Points, all: Points| {
        long.0 > 0.0 && from.0 < all.0 && from.0 + long.0 > 0.0
    };
    within(is.page.x, size.width, all.width) && within(is.page.y, size.height, all.height)
}

/// Which of the layers that `were` each of `new` is: that of the same mark and
/// key, else one whose mark is no more, as with a `ChartLine` in place of a
/// `ChartBar`.
fn matched(were: &[Layer], new: &[Layer]) -> Vec<Option<usize>> {
    let same = |l: &Layer| {
        let is = |w: &Layer| w.mark == l.mark && w.key == l.key;
        were.iter().position(is)
    };
    let mut from: Vec<_> = new.iter().map(same).collect();
    for i in 0..new.len() {
        if from[i].is_none() {
            let free = |(at, w): (usize, &Layer)| w.key == new[i].key && !from.contains(&Some(at));
            from[i] = were.iter().enumerate().position(free);
        }
    }
    from
}

/// Whether the rows go from right to left; `None` where they do both.
fn goes_back(chart: ChartContext) -> Option<bool> {
    let place = chart.row_place.get();
    if !place.is_linear() {
        return Some(place.reverse);
    }
    chart.positions.with(|xs| {
        let xs = || xs.iter().filter(|x| x.is_finite());
        let next = || xs().zip(xs().skip(1));
        match (next().all(|(a, b)| a <= b), next().all(|(a, b)| a >= b)) {
            (true, _) => Some(place.reverse),
            (_, true) => Some(!place.reverse),
            _ => None,
        }
    })
}

/// In the order of the scene's series: the bars as `ChartContext::bars` has
/// them, then the `lines` and the areas.
fn layers(chart: ChartContext, lines: bool) -> Vec<Layer> {
    let mut all: Vec<_> = chart.bars.with(|bars| {
        let of = |b: &BarRows| Layer {
            mark: b.item.mark.id,
            key: b.item.key.clone(),
            shape: Shape::Bar,
            curve: ChartCurve::default(),
            stack: None,
        };
        bars.iter().map(of).collect()
    });
    if !lines {
        return all;
    }
    for mark in chart.data.marks.get() {
        let shape = match mark.kind {
            MarkKind::Bar => continue,
            MarkKind::Line => Shape::Line,
            MarkKind::Area => Shape::Area,
        };
        let curve = mark.curve.map(|c| c.get()).unwrap_or_default();
        for (key, _) in chart.keys(mark.key) {
            all.push(Layer {
                mark: mark.id,
                key,
                shape,
                curve,
                stack: mark.stack(),
            });
        }
    }
    all
}

fn segmented(look: BarLook) -> bool {
    look.variant.get() == ChartBarVariant::Segmented
}

fn look_of(chart: ChartContext, layers: &[Layer]) -> Look {
    let cut = chart.data.marks.with(|all| {
        let mut looks = all.iter().filter_map(|m| m.look);
        looks.any(segmented)
    });
    Look {
        curves: layers.iter().map(|l| l.curve).collect(),
        gap: match cut {
            true => f64::from(chart.t.length(CHART_BAR_GAP).0),
            false => 0.0,
        },
    }
}

/// How the scene, which has the whole chart, lies on it.
#[derive(Clone, Copy)]
struct Lie {
    face: Face,
    /// The plot's left and top in the chart: the marks draw from there.
    from: [f64; 2],
}

impl Lie {
    /// A point of the scene in the plot.
    fn point(&self, at: [f64; 2]) -> [f64; 2] {
        let [x, y] = self.face.point(at);
        [x - self.from[0], y - self.from[1]]
    }

    /// A box of the scene in the plot.
    fn area(&self, rect: [f64; 4]) -> Bounds<Points> {
        let [x, y, w, h] = self.face.rect(rect);
        let [x, y] = [x - self.from[0], y - self.from[1]];
        let [x, y, w, h] = [x, y, w, h].map(|v| px(v as f32));
        Bounds::new(point(x, y), size(w, h))
    }
}

/// The plot's length along the rows and along the values: the chart's size
/// `outer`, less the room around the plot. The plot itself has it a layout later.
fn lengths(chart: ChartContext, outer: [f64; 2]) -> [f64; 2] {
    let [top, right, bottom, left] = chart.room.get().map(f64::from);
    let is = chart.lengths();
    if outer[0] <= 0.0 {
        return is;
    }
    let (w, h) = (outer[0] - left - right, outer[1] - top - bottom);
    let will = if chart.vertical.get() { [h, w] } else { [w, h] };
    // As laid out, to the last digit.
    let same = (0..2).all(|i| (is[i] - will[i]).abs() < 0.01);
    if same { is } else { will.map(|v| v.max(0.0)) }
}

/// The plot and the chart's size as the scene has them.
fn laid(chart: ChartContext, [along, across]: [f64; 2]) -> ([f64; 4], [f64; 2]) {
    let [top, right, bottom, left] = chart.room.get().map(f64::from);
    if chart.vertical.get() {
        let face = Face::Side(left + across + right);
        let plot = face.plot([left, top, left + across, top + along]);
        (plot, [top + along + bottom, left + across + right])
    } else {
        let plot = [left, top, left + along, top + across];
        (plot, [left + along + right, top + across + bottom])
    }
}

/// How `scene` lies on the chart as that is laid out now.
fn lie(chart: ChartContext, scene: &Scene) -> Lie {
    let [top, _, _, left] = chart.room.get().map(f64::from);
    let width = scene.goal.as_ref().map_or(0.0, |g| g.outer[1]);
    Lie {
        face: match chart.vertical.get() {
            true => Face::Side(width),
            false => Face::Upright,
        },
        from: [left, top],
    }
}

/// The values the marks of `layer` go up to, row by row.
fn tops(chart: ChartContext, layer: &Layer) -> Rc<[f64]> {
    let piled = layer.stack.as_ref().and_then(|stack| {
        chart.areas.with(|all| {
            let area = all.iter().find(|a| a.stack == *stack && a.key == layer.key);
            area.map(|a| a.top.clone())
        })
    });
    piled.unwrap_or_else(|| chart.data.values(&layer.key, |v| v.into()))
}

/// The layer the area `layer` lies on in its stack.
fn below(chart: ChartContext, layers: &[Layer], layer: &Layer) -> Option<usize> {
    let stack = layer.stack.as_ref()?;
    let key = chart.areas.with(|all| {
        let mut stack = all.iter().filter(|a| a.stack == *stack);
        let mut below = None;
        stack.find(|a| {
            let here = a.key == layer.key;
            if !here {
                below = Some(a.key.clone());
            }
            here
        })?;
        below
    })?;
    let same = |l: &Layer| l.shape == layer.shape && l.stack == layer.stack && l.key == key;
    layers.iter().position(same)
}

/// Where everything belongs; no rows before the plot's first layout.
fn goal_of(
    chart: ChartContext,
    layers: &[Layer],
    ids: &[u64],
    outer: [f64; 2],
    back: bool,
) -> Goal {
    let [along, across] = lengths(chart, outer);
    let (plot, outer) = laid(chart, [along, across]);
    let (rows, values) = (chart.row_place.get(), chart.value_place.get());
    let turned = |[lo, hi]: [f64; 2], place: Place| if place.reverse { [hi, lo] } else { [lo, hi] };
    let mut goal = Goal {
        path: chart
            .drill
            .open
            .with(|all| all.iter().map(|r| r.id).collect()),
        shapes: layers.iter().map(|l| l.shape).collect(),
        spots: Vec::new(),
        band: rows.step(along),
        plot,
        outer,
        domain: turned(values.ends().unwrap_or([0.0, 1.0]), values),
        numbers: rows.ends().map(|ends| turned(ends, rows)),
        ticks: Vec::new(),
        names: Vec::new(),
        under: layers.iter().map(|l| below(chart, layers, l)).collect(),
        base: Vec::new(),
        back,
    };
    // A pile starts at 0 wherever that is; an area by itself ends at the
    // scale's end.
    let base = |l: &Layer| {
        if l.stack.is_some() {
            goal.y(0.0)
        } else {
            goal.zero()
        }
    };
    goal.base = layers.iter().map(base).collect();
    // A stream's labels and lines are `nsh/base`'s, as its marks are.
    if along <= 0.0 || across <= 0.0 || chart.live.with(Option::is_some) {
        return goal;
    }
    for part in chart.notches.get() {
        for notch in part.all.get().iter() {
            let (key, at) = match notch.at {
                At::Row(row) => match ids.get(row as usize) {
                    Some(id) => (*id, At::Row(*id)),
                    None => continue,
                },
                At::Height(y) => (notch.key, At::Height(plot[1] + y)),
                at => (notch.key, at),
            };
            let all = match at {
                At::Row(_) => &mut goal.names,
                _ => &mut goal.ticks,
            };
            all.push(Notch {
                key,
                at,
                ..notch.clone()
            });
        }
    }
    let radius = f64::from(chart.t.length(CHART_BAR_RADIUS).0);
    // Up from the base line, as the scene has it.
    let y = |value: f64| plot[3] - values.at(value, across);
    let own: Vec<Rc<[f64]>> = layers
        .iter()
        .map(|l| chart.data.values(&l.key, |v| v.into()))
        .collect();
    let tops: Vec<_> = layers.iter().map(|l| tops(chart, l)).collect();
    let bars = chart.bars.get();
    let slots = slots_of(&bars);
    let none = [f64::NAN; 5];
    let bar = |s: usize, row: usize| {
        let bar = &bars[s];
        let [from, to] = *bar.spans.get(row)?;
        if from.is_nan() || from == to {
            return None;
        }
        let (start, thick) = rows.bar(row, bar.item.slot, slots, along)?;
        let (a, b) = (y(from), y(to));
        let ends = bar.totals[row].is_finite();
        let round = ends && !bar.item.mark.look.is_some_and(segmented);
        let r = if round { radius } else { 0.0 };
        Some([plot[0] + start, a.min(b), thick, (a - b).abs(), r])
    };
    let named: HashSet<u64> = goal.names.iter().map(|n| n.key).collect();
    goal.spots = ids
        .iter()
        .enumerate()
        // Without marks of the scene, the rows are there for their names.
        .filter(|(_, id)| !layers.is_empty() || named.contains(id))
        .map(|(row, id)| {
            let at = row_value(chart, rows, row);
            let center = at.map_or(f64::NAN, |v| plot[0] + rows.at(v, along));
            let rect = |(s, layer): (usize, &Layer)| match layer.shape {
                Shape::Bar => bar(s, row).unwrap_or(none),
                // A point.
                _ => match tops[s].get(row) {
                    Some(top) if top.is_finite() => [center, y(*top), 0.0, 0.0, 0.0],
                    _ => none,
                },
            };
            Spot {
                id: *id,
                center,
                values: own
                    .iter()
                    .map(|v| v.get(row).copied().unwrap_or(f64::NAN))
                    .collect(),
                rects: layers.iter().enumerate().map(rect).collect(),
            }
        })
        .collect();
    goal
}

/// A mark's canvas over the plot and `past` points around it, drawn from the
/// plot's top left.
fn mark_canvas(
    past: impl Fn() -> f32 + Copy + 'static,
    draw: impl Fn(Painter) -> Painter + 'static,
) -> CanvasView {
    // A terminal lays out whole cells: there the canvas is the plot itself.
    let past = move || if is_terminal() { 0.0 } else { past() };
    canvas(move || draw(Painter::new().translate(past(), past())))
        .absolute()
        .pointer_events(PointerEvents::None)
        .style_with(move |s| {
            let past = px(-past());
            s.left(past).top(past).right(past).bottom(past)
        })
}

/// `past` as the room of a canvas on its way: in steps, so that it is not another
/// size in every frame.
fn stepped(past: f64) -> f32 {
    const STEP: f64 = 32.0;
    ((past / STEP).ceil() * STEP) as f32
}

/// The room bars need around the plot: while other labels move it, they are
/// still where it was.
fn around(morph: Morph) -> f32 {
    morph.with(|scene| {
        let goal = scene.goal.as_ref().filter(|_| scene.moves());
        let off = goal.map_or(0.0, |goal| {
            let sides = goal.plot.iter().zip(scene.plot());
            sides.map(|(to, is)| (to - is).abs()).fold(0.0, f64::max)
        });
        match off > 0.5 {
            true => stepped(off + f64::from(STROKE_ROOM)),
            false => STROKE_ROOM,
        }
    })
}

/// The bars of the scene's series `s`, each filled by itself as `p` fills, and as
/// much of it as `shade` says.
fn bars(
    morph: Morph,
    chart: ChartContext,
    s: usize,
    cut: bool,
    p: Painter,
    shade: impl Fn(&Scene, &Mark) -> f64,
) -> Painter {
    morph.with(|scene| {
        let lie = lie(chart, scene);
        let mut p = p;
        let mut alpha = 1.0;
        for mark in scene.marks.iter().filter(|m| m.series == s) {
            let [x, y, w, h, a] = [X, Y, W, H, A].map(|i| mark.body.p[i]);
            if scene.moves() && (w <= 0.05 || h <= 0.02 || a <= 0.01) {
                continue;
            }
            let shade = shade(scene, mark);
            if shade <= 0.0 {
                continue;
            }
            let a = a * shade;
            if a != alpha {
                alpha = a;
                p = p.global_alpha(shows(a));
            }
            if cut {
                for [from, to] in scene.segments(mark) {
                    let at = if mark.falls { y + from } else { y + h - to };
                    let Bounds { origin, size } = lie.area([x, at, w, to - from]);
                    p = p.fill_rect(origin.x, origin.y, size.width, size.height);
                }
                continue;
            }
            let rect = lie.area([x, y, w, h]);
            p = p.begin_path();
            p = match corners(lie.face, mark) {
                Some(round) => p.round_rect_corners(rect, round),
                None => p.rect(rect),
            };
            let Some((shows, seams)) = scene.seams(mark) else {
                p = p.fill();
                continue;
            };
            // Holes, so that whatever is behind the chart shows in them.
            let (pixel, wide) = (
                f64::from(pixel_ratio()).max(1.0),
                w * (shows * 1.1).min(1.0),
            );
            for at in seams {
                let top = ((y + at - 0.5) * pixel).round() / pixel;
                p = p.rect(lie.area([x, top, wide, shows]));
            }
            p = p.fill_with(FillRule::EvenOdd);
        }
        p
    })
}

/// The bars of the scene's series `s` as their view fills them.
fn own_bars(morph: Morph, chart: ChartContext, s: usize, cut: bool, p: Painter) -> Painter {
    let p = p.fill_style_from_view(SvgPaint::CurrentColor);
    bars(morph, chart, s, cut, p, |_, _| 1.0)
}

/// `alpha` on its spring, which may swing past its ends.
fn shows(alpha: f64) -> f32 {
    alpha.clamp(0.0, 1.0) as f32
}

/// How much of a line shows, of one that is so far one: bars about to be one
/// are nearly points by then.
fn drawn_as_line(curved: f64) -> f64 {
    (curved * 1.6 - 0.4).clamp(0.0, 1.0)
}

/// What a series still is, or no longer, besides what its mark draws as `own`:
/// bars that become a line, a line that becomes bars, the area under it. The
/// part that had the look of those is gone, so they are in the series' color.
pub(super) fn turning(
    chart: ChartContext,
    morph: Morph,
    mark: u64,
    key: impl Fn() -> SharedString + Copy + 'static,
    color: impl Fn() -> usize + Copy + 'static,
    own: MarkKind,
) -> impl IntoElement {
    let series = move || morph.series(mark, &key());
    let is = computed(move || {
        let Some(s) = series() else {
            return [false; 3];
        };
        morph.with(|scene| {
            let [curved, filled] = scene.shape(s);
            [
                own != MarkKind::Bar && curved < 1.0 && scene.moves(),
                own == MarkKind::Bar && curved > 0.0,
                own != MarkKind::Area && filled > 0.0,
            ]
        })
    });
    let whole = drawn(chart, morph, mark, key);
    let bar = move || {
        mark_canvas(
            move || around(morph),
            move |p| match series() {
                Some(s) => own_bars(morph, chart, s, false, p),
                None => p,
            },
        )
        .style_with(move |s| s.fill_color(chart.fill(color())))
    };
    let stroke = move || {
        line_canvas(chart, whole).style_with(move |s| {
            s.stroke_color(chart.stroke(color(), false))
                .stroke_width(chart.t.length(CHART_LINE_WIDTH))
        })
    };
    let fill =
        move || area_canvas(chart, whole).style_with(move |s| chart.under(s, color(), false));
    layer()
        .child(when(move || is.get()[2], fill))
        .child(when(move || is.get()[0], bar))
        .child(when(move || is.get()[1], stroke))
}

/// The corners at a bar's value end; none that are round where it has a square
/// one.
fn corners(face: Face, mark: &Mark) -> Option<Corners<Points>> {
    let r = mark.body.p[R];
    if r <= 0.0 {
        return None;
    }
    let ends = match mark.falls {
        false => [r, r, 0.0, 0.0],
        true => [0.0, 0.0, r, r],
    };
    let [top_left, top_right, bottom_right, bottom_left] = face.corners(ends).map(|r| px(r as f32));
    Some(Corners {
        top_left,
        top_right,
        bottom_right,
        bottom_left,
    })
}

/// The bars of the series at `at` in `ChartContext::bars`, and the values at
/// their ends.
pub(super) fn series_bars(
    chart: ChartContext,
    morph: Morph,
    labels: Memo<Rc<Labels>>,
    item: ReadSignal<(usize, BarItem)>,
) -> View {
    let Some(look) = item.with_untracked(|(_, item)| item.mark.look) else {
        return layer();
    };
    let look_id = item.with_untracked(|(_, item)| item.mark.id);
    let series = move || item.with(|(_, item)| morph.series(item.mark.id, &item.key));
    // The bars' texts, by their rows' ids.
    let texts = computed(move || {
        let at = item.with(|(at, _)| *at);
        let all = labels.with(|all| all.texts.get(at).cloned());
        let all = all.unwrap_or_default();
        let ids = morph.ids.get();
        let said = ids.iter().zip(all.iter()).filter(|(_, t)| !t.is_empty());
        Rc::new(
            said.map(|(id, t)| (*id, t.clone()))
                .collect::<HashMap<_, _>>(),
        )
    });
    let said = stored(HashSet::<u64>::new());
    layer()
        .app_class(look.bar_class)
        .inline_style(move || {
            let color = chart.fill(item.with(|(_, item)| item.index));
            over(
                StyleRefinement::default().fill_color(color),
                look.bar_style.get(),
            )
        })
        .child(turning(
            chart,
            morph,
            look_id,
            move || item.with(|(_, item)| item.key.clone()),
            move || item.with(|(_, item)| item.index),
            MarkKind::Bar,
        ))
        .child(mark_canvas(
            move || around(morph),
            move |p| match series() {
                Some(s) => own_bars(morph, chart, s, segmented(look), p),
                None => p,
            },
        ))
        .child(when(
            move || chart.highlight().is_some(),
            move || {
                let of = move || item.with(|(_, item)| (item.mark.id, item.key.clone()));
                glow::bars(chart, morph, of, move || segmented(look))
            },
        ))
        .child(each(
            move || {
                let texts = texts.get();
                let Some(s) = series() else { return Vec::new() };
                // A bar that lies past the scale's ends is not there, nor is
                // its label. One that leaves goes with the one it had.
                said.with(|said| {
                    if texts.is_empty() && said.is_empty() {
                        return Vec::new();
                    }
                    *said = morph.with(|scene| {
                        let bars = scene.marks.iter().filter(|m| m.series == s);
                        let has = |m: &&Mark| match m.gone {
                            true => said.contains(&m.row),
                            false => texts.contains_key(&m.row),
                        };
                        bars.filter(has).map(|m| m.row).collect()
                    });
                    let mut rows: Vec<_> = said.iter().copied().collect();
                    rows.sort_unstable();
                    rows
                })
            },
            |row| *row,
            move |row, _| {
                let row = row.get_untracked();
                let words = last_known(move || texts.with(|t| t.get(&row).cloned()));
                bar_label(
                    chart,
                    morph,
                    look,
                    move || words.get(),
                    move || Some((row, series()?)),
                    move || {
                        let of = item.with(|(_, item)| (item.mark.id, item.key.clone()));
                        morph.glow.says(chart, row, &of)
                    },
                )
            },
        ))
}

/// The value of a bar: a point without a size at the bar's value end, the text
/// on the side away from the bar and centered across it. `lit`: with a highlight,
/// whether the light is on it.
fn bar_label(
    chart: ChartContext,
    morph: Morph,
    look: BarLook,
    words: impl Fn() -> SharedString + 'static,
    mark: impl Fn() -> Option<(u64, usize)> + 'static,
    lit: impl Fn() -> Option<bool> + 'static,
) -> impl IntoElement {
    // Where the bar will end in the plot, how far it is from there, whether it
    // hangs down, and how much of it shows.
    let end = computed(move || {
        let (row, series) = mark()?;
        morph.with(|scene| {
            let mark = scene.mark(row, series)?;
            let lie = lie(chart, scene);
            let [is, to] = mark.end().map(|p| lie.point(p));
            let alpha = mark.body.p[A] * (1.0 - scene.shape(series)[0]);
            Some((to, [is[0] - to[0], is[1] - to[1]], mark.falls, shows(alpha)))
        })
    });
    let falls = move || end.get().is_some_and(|(_, _, falls, _)| falls);
    view()
        .absolute()
        .w(px(0.0))
        .h(px(0.0))
        .flex_row()
        .pointer_events(PointerEvents::None)
        .style_with(move |s| {
            let Some(([x, y], off, falls, alpha)) = end.get() else {
                return s;
            };
            let s = off_by(s.left(px(x as f32)).top(px(y as f32)), off, alpha);
            match (chart.vertical.get(), falls) {
                (false, false) => s.justify_center().items_end(),
                (false, true) => s.justify_center().items_start(),
                (true, false) => s.items_center().justify_start(),
                (true, true) => s.items_center().justify_end(),
            }
        })
        .child(
            text(words)
                .flex_none()
                .app_class(look.label_class)
                .inline_style(move || {
                    let gap = px(LABEL_GAP);
                    let lit = lit();
                    let color = match lit {
                        Some(false) => MUTED_FOREGROUND,
                        _ => FOREGROUND,
                    };
                    let s = chart.text_look(chart.t.color(color)).tabular_nums();
                    let s = match lit {
                        Some(true) => s.font_weight(FontWeight::MEDIUM),
                        _ => s,
                    };
                    let s = match (chart.vertical.get(), falls()) {
                        (false, false) => s.pb(gap),
                        (false, true) => s.pt(gap),
                        (true, false) => s.pl(gap),
                        (true, true) => s.pr(gap),
                    };
                    over(s, look.label_style.get())
                }),
        )
}

/// A view on its way: laid out where it will be, and moved from there, so that
/// no frame lays anything out again.
fn off_by(s: StyleRefinement, [x, y]: [f64; 2], alpha: f32) -> StyleRefinement {
    let s = match [x, y] == [0.0; 2] {
        true => s,
        false => s.translate_x(px(x as f32)).translate_y(px(y as f32)),
    };
    if alpha < 1.0 { s.opacity(alpha) } else { s }
}

/// A line in the plot: where it starts, and its pieces.
type Path = ([f64; 2], Vec<Piece>);

/// The lower edge of an area.
#[derive(Clone, PartialEq)]
enum Floor {
    /// At one height.
    Flat(f64),
    /// Along the area below it, from its last row to its first.
    Along(Path),
}

/// A line of the scene, and its area's lower edge, as drawn in the plot.
#[derive(Clone, PartialEq)]
struct Drawn {
    line: Path,
    floor: Option<Floor>,
    /// How much of the line and of the area shows.
    alpha: [f32; 2],
    moves: bool,
}

/// The line, and the area, `mark` has of the chart's series `key`.
fn drawn(
    chart: ChartContext,
    morph: Morph,
    mark: u64,
    key: impl Fn() -> SharedString + 'static,
) -> Memo<Option<Rc<Drawn>>> {
    computed(move || {
        let s = morph.series(mark, &key())?;
        morph.with(|scene| {
            let goal = scene.goal.as_ref()?;
            let [curved, filled] = scene.shape(s);
            if curved <= 0.0 && filled <= 0.0 {
                return None;
            }
            let lie = lie(chart, scene);
            let place = |(from, pieces): Path| -> Path {
                let of = |piece| match piece {
                    Piece::To(to) => Piece::To(lie.point(to)),
                    Piece::Bend(all) => Piece::Bend(all.map(|p| lie.point(p))),
                };
                (lie.point(from), pieces.into_iter().map(of).collect())
            };
            let trail = |line: &Line, within: [f64; 2], around: bool| {
                let mut trail = line.trail(within, around).into_iter();
                Some(place((trail.next()?, trail.map(Piece::To).collect())))
            };
            let path = |line: &Line, within: [f64; 2], around: bool| {
                let whole = line.pieces(around).map(place);
                whole.or_else(|| trail(line, within, around))
            };
            // The plot as it is by now: a line that goes on past it stops where
            // its area and its end label's dot do.
            let [left, _, right, _] = scene.plot();
            let plot = [left, right];
            let whole = scene.line(s);
            let line = path(&whole, plot, false)?;
            let floor = (filled > 0.0).then(|| {
                let alone = goal.under.get(s).copied().flatten().is_none();
                if alone && !scene.moves() {
                    return Some(Floor::Flat(lie.point([0.0, *goal.base.get(s)?])[1]));
                }
                let floor = scene.floor(s);
                let floor = match whole.ends().filter(|_| alone) {
                    // Under the line alone, however far that goes by now.
                    Some([a, b]) => trail(&floor, [a.max(plot[0]), b.min(plot[1])], true),
                    None => path(&floor, plot, true),
                };
                floor.map(Floor::Along)
            });
            Some(Rc::new(Drawn {
                line,
                floor: floor.flatten(),
                alpha: [shows(drawn_as_line(curved)), shows(filled)],
                moves: scene.moves(),
            }))
        })
    })
}

/// The points a path goes through, and the controls between them.
fn all_of((from, pieces): &Path) -> impl Iterator<Item = [f64; 2]> {
    let of = |piece: &Piece| match *piece {
        Piece::To(to) => [to; 3],
        Piece::Bend(all) => all,
    };
    std::iter::once(*from).chain(pieces.iter().flat_map(of))
}

/// Where a path goes through, without the controls.
fn ends_of((from, pieces): &Path) -> impl DoubleEndedIterator<Item = [f64; 2]> {
    let of = |piece: &Piece| match *piece {
        Piece::To(to) | Piece::Bend([_, _, to]) => to,
    };
    std::iter::once(*from).chain(pieces.iter().map(of))
}

impl Drawn {
    /// How far it reaches past the top and the bottom of a plot `height` high,
    /// and the room its strokes need: a smooth curve swings past its points,
    /// never past its controls.
    fn past(&self, [width, height]: [f64; 2]) -> f32 {
        let over = |y: f64| (-y).max(y - height);
        if self.moves {
            // Its points alone, and beside the plot too.
            let floor = match &self.floor {
                Some(Floor::Along(path)) => Some(ends_of(path)),
                _ => None,
            };
            let all = ends_of(&self.line).chain(floor.into_iter().flatten());
            let most = all.map(|[x, y]| over(y).max(-x).max(x - width));
            return stepped(f64::from(STROKE_ROOM) + most.fold(0.0, f64::max));
        }
        let line = all_of(&self.line).map(|p| over(p[1]));
        let floor = match &self.floor {
            None => 0.0,
            Some(Floor::Flat(y)) => over(*y),
            Some(Floor::Along(path)) => all_of(path).map(|p| over(p[1])).fold(0.0, f64::max),
        };
        STROKE_ROOM + line.fold(floor.max(0.0), f64::max).ceil() as f32
    }

    fn end(&self) -> [f64; 2] {
        ends_of(&self.line).next_back().unwrap_or(self.line.0)
    }

    /// The area's box, from its highest point to its lowest: what a gradient
    /// runs over.
    fn area(&self) -> Bounds<Points> {
        let [first, last] = [self.line.0, self.end()];
        let mut ys: Vec<f64> = ends_of(&self.line).map(|p| p[1]).collect();
        match &self.floor {
            Some(Floor::Flat(y)) => ys.push(*y),
            Some(Floor::Along(path)) => ys.extend(ends_of(path).map(|p| p[1])),
            None => {}
        }
        let top = ys.iter().copied().fold(f64::INFINITY, f64::min);
        let bottom = ys.iter().copied().fold(f64::NEG_INFINITY, f64::max);
        let [x, y, w, h] = [first[0], top, last[0] - first[0], bottom - top].map(|v| px(v as f32));
        Bounds::new(point(x, y), size(w, h))
    }
}

/// Adds the pieces of a path to the one `p` is on.
fn trace(p: Painter, pieces: &[Piece]) -> Painter {
    let at = |[x, y]: [f64; 2]| point(px(x as f32), px(y as f32));
    pieces.iter().fold(p, |p, piece| match *piece {
        Piece::To([x, y]) => p.line_to(x as f32, y as f32),
        Piece::Bend([c1, c2, to]) => p.bezier_curve_to(at(c1), at(c2), at(to)),
    })
}

fn past(chart: ChartContext, drawn: Memo<Option<Rc<Drawn>>>) -> f32 {
    let size = chart.plot.get();
    let size = [size.width, size.height].map(|v| f64::from(v.0));
    drawn.with(|d| d.as_ref().map_or(STROKE_ROOM, |d| d.past(size)))
}

/// A line, stroked as its view is.
fn line_canvas(chart: ChartContext, drawn: Memo<Option<Rc<Drawn>>>) -> CanvasView {
    mark_canvas(
        move || past(chart, drawn),
        move |p| {
            let p = p
                .stroke_style_from_view(SvgPaint::CurrentColor)
                .line_width_from_view()
                .line_dash_from_view();
            let Some(drawn) = drawn.get() else { return p };
            let p = faded_by(p, drawn.alpha[0]);
            let ([x, y], pieces) = &drawn.line;
            trace(p.begin_path().move_to(*x as f32, *y as f32), pieces).stroke()
        },
    )
}

fn faded_by(p: Painter, alpha: f32) -> Painter {
    if alpha < 1.0 {
        p.global_alpha(alpha)
    } else {
        p
    }
}

/// The area under a line: a canvas that shows the background of its view inside
/// it.
fn area_canvas(chart: ChartContext, drawn: Memo<Option<Rc<Drawn>>>) -> CanvasView {
    mark_canvas(
        move || past(chart, drawn),
        move |p| {
            let drawn = drawn.get();
            let Some((drawn, floor)) = drawn.as_ref().and_then(|d| Some((d, d.floor.as_ref()?)))
            else {
                // Of nothing: else the view would show it as a box.
                return p.begin_path().fill_background_from_view(Bounds::default());
            };
            let p = faded_by(p, drawn.alpha[1]);
            around_area(p, drawn, floor).fill_background_from_view(drawn.area())
        },
    )
}

/// The path around the area between a line and its `floor`.
fn around_area(p: Painter, drawn: &Drawn, floor: &Floor) -> Painter {
    let ([x, y], pieces) = &drawn.line;
    let p = trace(p.begin_path().move_to(*x as f32, *y as f32), pieces);
    let p = match floor {
        Floor::Flat(floor) => {
            let floor = *floor as f32;
            p.line_to(drawn.end()[0] as f32, floor)
                .line_to(*x as f32, floor)
        }
        Floor::Along(([x, y], pieces)) => trace(p.line_to(*x as f32, *y as f32), pieces),
    };
    p.close_path()
}

/// The dots on a line's points: whether it has them, and their look.
pub(super) struct Dots<O, S, P> {
    pub(super) on: O,
    pub(super) class: Prop<Option<SharedString>>,
    pub(super) style: S,
    /// The look where it is the chart's own, with nothing of the app's.
    pub(super) plain: P,
}

/// A dot as the chart has it: a disc of `fill` with an edge.
#[derive(Debug, Clone, Copy, PartialEq)]
pub(super) struct DotLook {
    pub(super) size: f32,
    pub(super) edge: f32,
    pub(super) ring: AdaptiveColor,
    pub(super) fill: AdaptiveColor,
}

/// How far what a part has as `key` is from `to`, its place along the values in
/// the plot.
pub(super) fn off(chart: ChartContext, morph: Morph, (of, key): (u64, u64), to: f64) -> f64 {
    morph.with(|scene| {
        let is = |t: &&scene::Tag| t.of == of && t.key == key;
        let tag = scene.ticks.iter().find(is);
        tag.map_or(0.0, |tag| {
            let at = lie(chart, scene).point([0.0, tag.body.p[Y]]);
            settled(at[usize::from(!chart.vertical.get())] - to)
        })
    })
}

/// How far something is from its place; none for what adding up left.
fn settled(off: f64) -> f64 {
    if off.abs() < 1e-3 { 0.0 } else { off }
}

/// How far the line `mark` draws the chart's series `key` as is from `to(x)`,
/// its place, at `x` along the rows in the plot.
pub(super) fn off_line(
    chart: ChartContext,
    morph: Morph,
    (mark, key): (u64, &str),
    x: f64,
    to: impl FnOnce() -> f64,
) -> f64 {
    // A line that is `nsh/base`'s is where its values are.
    let Some(s) = morph.series(mark, key).filter(|_| morph.lines.get()) else {
        return 0.0;
    };
    morph.with(|scene| {
        if !scene.moves() {
            return 0.0;
        }
        let [left, top] = lie(chart, scene).from;
        scene.line(s).at(x + left) - top - to()
    })
}

/// How far the value end of row `row`'s bar, as `mark` draws the chart's series
/// `key`, is from its place. `None` where there is no such bar.
pub(super) fn off_bar(
    chart: ChartContext,
    morph: Morph,
    (mark, key): (u64, &str),
    row: usize,
) -> Option<[f64; 2]> {
    let s = morph.series(mark, key)?;
    let id = *morph.ids.get().get(row)?;
    morph.with(|scene| {
        if !scene.moves() {
            return None;
        }
        let lie = lie(chart, scene);
        let [is, to] = scene.mark(id, s)?.end().map(|p| lie.point(p));
        Some([is[0] - to[0], is[1] - to[1]])
    })
}

/// How far the last value of the chart's series `key` is from `to`, its place
/// along the values in the plot: the end of its line, or of row `row`'s bar.
/// `None` where no mark has it. `rides` is the row whose bar that was at rest:
/// where another row's is the last now, there is no way along the marks from
/// one to the other, so what stands there goes by itself, `None` too.
pub(super) fn off_end(
    chart: ChartContext,
    morph: Morph,
    (key, row): (&str, usize),
    to: f64,
    rides: Stored<Option<u64>>,
) -> Option<f64> {
    morph.shown.get();
    let s = morph.layers.with(|all| {
        let line = |l: &Layer| l.key == key && l.shape != Shape::Bar;
        let at = all.iter().position(line);
        at.or_else(|| all.iter().position(|l| l.key == key))
    })?;
    let id = *morph.ids.get().get(row)?;
    morph.with(|scene| {
        if !scene.moves() {
            // Of the rows it has: a change is seen here before it is taken.
            rides.replace(scene.newest(s));
            return Some(0.0);
        }
        let [_, top] = lie(chart, scene).from;
        let y = match scene.shape(s)[0] > 0.0 {
            true => {
                // The end of it that shows: while a row opens or closes it goes
                // on past the plot.
                let line = scene.line(s);
                let ([first, last], [left, _, right, _]) = (line.ends()?, scene.plot());
                line.at(match scene.goal.as_ref()?.back {
                    true => first.max(left),
                    false => last.min(right),
                })
            }
            false if rides.get().is_some_and(|row| row != id) => return None,
            false => scene.mark(id, s)?.end()[0][1],
        };
        Some(settled(y - top - to))
    })
}

/// How far the row the user is on is from its place, along the rows and then,
/// for its first value, along the values.
fn off_row(chart: ChartContext, morph: Morph, row: usize) -> [f64; 2] {
    morph.with(|scene| {
        let lie = lie(chart, scene);
        let down = usize::from(chart.vertical.get());
        let along = scene.cursor().zip(row_at(chart, row)).map(|(x, to)| {
            let is = lie.point([x, 0.0])[down];
            settled(is - to)
        });
        let across = || {
            if !scene.moves() {
                return None;
            }
            let id = *morph.ids.get().get(row)?;
            let first = chart.all_keys().into_iter().find(|(key, _)| {
                let value = chart.data.values(key, |v| v.get(row).copied());
                value.is_some_and(f64::is_finite)
            })?;
            let s = morph
                .layers
                .with(|all| all.iter().position(|l| l.key == first.0))?;
            let [is, _] = scene.mark(id, s)?.end();
            let is = lie.point(is)[1 - down];
            Some(settled(is - f64::from(hover::value_near(chart, row))))
        };
        [along.unwrap_or(0.0), across().unwrap_or(0.0)]
    })
}

/// The line `mark` draws the chart's series `key` as, with its dots. Its look
/// is that of the view.
pub(super) fn line(
    chart: ChartContext,
    morph: Morph,
    mark: u64,
    key: impl Fn() -> SharedString + Copy + 'static,
    dots: Dots<
        impl Fn() -> bool + 'static,
        impl Fn() -> Style + Copy + 'static,
        impl Fn() -> Option<DotLook> + Copy + 'static,
    >,
) -> View {
    let drawn = drawn(chart, morph, mark, key);
    let canvas = line_canvas(chart, drawn);
    let lit = when(
        move || chart.highlight().is_some(),
        move || glow::line(chart, morph, drawn, move || (mark, key())),
    );
    let Dots {
        on,
        class,
        style,
        plain,
    } = dots;
    let over = when(
        move || chart.highlight().is_some() && chart.bars.with(|all| !all.is_empty()),
        move || glow::over_bars(chart, morph, drawn),
    );
    let lines = layer().child(canvas).child(lit).child(over);
    lines.child(when(on, move || {
        // All in one pass over the marks: where each will be, how far it is from
        // there, and how much of it shows. In the order of the rows, so that
        // each dot is over the one before.
        let points = computed(move || -> Rc<[(u64, Spotted)]> {
            let Some(s) = morph.series(mark, &key()) else {
                return Rc::from([]);
            };
            morph.with(|scene| {
                let (lie, curved) = (lie(chart, scene), drawn_as_line(scene.shape(s)[0]));
                let many = scene.marks.len() > MANY;
                let line = scene.line(s);
                let at = |m: &Mark| {
                    let [mut is, to] = m.end();
                    if scene.moves() {
                        // On its way a line is not through all its points.
                        is[1] = line.at(is[0]);
                    }
                    let [is, to] = [is, to].map(|p| lie.point(p));
                    let to = if many { is } else { to };
                    let alpha = shows(m.body.p[A] * curved);
                    (m.row, (to, [is[0] - to[0], is[1] - to[1]], alpha))
                };
                let marks = scene.marks.iter().filter(|m| m.series == s);
                marks.map(at).collect()
            })
        });
        // A thousand views that move miss every other frame: until they rest,
        // so many dots are drawn, where they look as the chart has them.
        let painted = computed(move || {
            let look =
                plain().filter(|_| morph.with(|scene| scene.moves() && scene.marks.len() > MANY));
            look.filter(|_| !is_terminal())
        });
        let still = stored(Rc::from([]));
        let placed = computed(move || {
            if painted.with(Option::is_none) {
                still.replace(points.get());
            }
            still.get()
        });
        let spots = computed(move || {
            let of = |all: &Rc<[(u64, Spotted)]>| all.iter().copied().collect();
            Rc::<HashMap<u64, Spotted>>::new(placed.with(of))
        });
        let dots = each(
            move || placed.with(|all| all.iter().map(|(row, _)| *row).collect::<Vec<_>>()),
            |row| *row,
            move |row, _| {
                let at = computed(move || spots.with(|all| all.get(&row.get()).copied()));
                view()
                    .absolute()
                    .w(px(0.0))
                    .h(px(0.0))
                    .items_center()
                    .justify_center()
                    .pointer_events(PointerEvents::None)
                    .style_with(move |s| match at.get() {
                        Some(([x, y], off, alpha)) => {
                            off_by(s.left(px(x as f32)).top(px(y as f32)), off, alpha)
                        }
                        None => s,
                    })
                    .child(view().flex_none().app_class(class).inline_style(style))
            },
        );
        layer()
            .child(
                layer()
                    .style_with(move |s| match painted.with(Option::is_some) {
                        true => s.hidden(),
                        false => s,
                    })
                    .child(dots),
            )
            .child(when(
                move || painted.with(Option::is_some),
                move || dots_canvas(painted, points),
            ))
    }))
}

/// Where a dot is laid out, how far it is from there, and how much of it shows.
type Spotted = ([f64; 2], [f64; 2], f32);

/// How wide a view's border of `edge` points is on a screen of `ratio` pixels to
/// one: a browser takes whole pixels, down to one, and a dot that did not would
/// change its size as it turns into a view.
fn edge_as_drawn(edge: f32, ratio: f32, browser: bool) -> f32 {
    match browser && ratio > 0.0 {
        true => (edge * ratio).floor().max(1.0) / ratio,
        false => edge,
    }
}

/// `color` in the appearance shown, as a canvas takes it.
fn shown(color: AdaptiveColor) -> Hsla {
    if dark() { color.dark } else { color.light }
}

/// Dots with the look the chart gives them, each over the one before.
fn dots_canvas(look: Memo<Option<DotLook>>, all: Memo<Rc<[(u64, Spotted)]>>) -> CanvasView {
    mark_canvas(
        move || STROKE_ROOM.max(look.get().map_or(0.0, |look| look.size)),
        move |mut p| {
            let Some(look) = look.get() else { return p };
            let (ring, fill) = (shown(look.ring), shown(look.fill));
            let (full, half) = (Radians(std::f32::consts::TAU), look.size / 2.0);
            let edge = edge_as_drawn(look.edge, pixel_ratio(), os() == Os::Web);
            let mut alpha = 1.0;
            for (_, (to, off, shows)) in all.get().iter().filter(|(_, at)| at.2 > 0.0) {
                let [x, y] = [0, 1].map(|i| (to[i] + off[i]) as f32);
                if *shows != alpha {
                    alpha = *shows;
                    p = p.global_alpha(alpha);
                }
                for (color, radius) in [(ring, half), (fill, half - edge)] {
                    p = p.begin_path().arc(x, y, radius, Radians(0.0), full);
                    p = p.fill_style(color).fill();
                }
            }
            p
        },
    )
}

/// The area under the line `mark` draws the chart's series `key` as: its fill,
/// and the light on it. `piled`: it is one of a stack.
pub(super) fn area(
    chart: ChartContext,
    morph: Morph,
    mark: u64,
    key: impl Fn() -> SharedString + Copy + 'static,
    piled: impl Fn() -> bool + Copy + 'static,
) -> (CanvasView, impl IntoElement) {
    let drawn = drawn(chart, morph, mark, key);
    let lit = when(
        move || chart.highlight().is_some(),
        move || glow::area(chart, morph, drawn, move || (mark, key()), piled),
    );
    (area_canvas(chart, drawn), lit)
}

#[cfg(test)]
mod tests {
    use super::edge_as_drawn;

    #[test]
    fn a_dots_edge_is_as_wide_as_a_views_border() {
        // What a browser makes of 1.5 at 1, 2 and 3 pixels to a point.
        let there = [1.0, 2.0, 3.0].map(|ratio| edge_as_drawn(1.5, ratio, true));
        assert_eq!(there, [1.0, 1.5, 4.0 / 3.0]);
        // A thinner one still shows.
        assert_eq!(edge_as_drawn(0.5, 1.0, true), 1.0);
        assert_eq!(edge_as_drawn(1.5, 1.0, false), 1.5);
    }
}
