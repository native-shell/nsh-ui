//! The marks of a chart as one scene: each keeps its identity from one drawing
//! of the chart to the next ([`scene`]). Here the chart's rows become the
//! scene's goal, and what the scene has becomes canvases, one per mark and
//! series, so that a part's classes reach what they are for: a canvas takes its
//! fill, stroke and background from its view.

mod scene;

use std::collections::HashMap;

use nsh_base::terminal::is_terminal;
use nsh_core::{Corners, element::CanvasView};

use self::scene::{Face, Goal, H, Look, Mark, Piece, R, Scene, Shape, Spot, W, X, Y};
use super::*;

/// The room around a mark's canvas for what it draws past the plot.
const STROKE_ROOM: f32 = 8.0;

/// How many rows to a pixel's column a line of the scene has at most. One with
/// more stays `nsh/base`'s, which leaves out what no pixel shows, and a point
/// nobody can tell from the next has no way to follow.
const DENSE: f64 = 4.0;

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

/// The chart's scene, for the parts that draw it.
#[derive(Clone, Copy)]
pub(super) struct Morph {
    layers: Memo<Rc<Vec<Layer>>>,
    scene: Stored<Scene>,
    /// Counts how often the scene took what the chart shows.
    shown: Memo<u64>,
    /// The scene has the lines and the areas; else they are `nsh/base`'s: a
    /// stream scrolls on the platform's animator, and a line that goes back and
    /// forth along the rows' axis has no one height at a place.
    pub(super) lines: Memo<bool>,
}

impl Morph {
    /// The scene of `chart`, which follows it.
    pub(super) fn provide(chart: ChartContext) {
        let back = computed(move || goes_back(chart));
        let lines = computed(move || {
            let columns = chart.lengths()[0] * f64::from(pixel_ratio());
            let dense = columns > 0.0 && chart.rows.with(Rows::len) as f64 > columns * DENSE;
            !dense
                && !chart.vertical.get()
                && chart.live.with(Option::is_none)
                && back.get().is_some()
        });
        let scene = stored(Scene::default());
        let layers = computed(move || Rc::new(layers(chart, lines.get())));
        let count = stored(0);
        let shown = computed(move || {
            let (look, goal) = layers.with(|layers| {
                let back = back.get().unwrap_or_default();
                (look_of(chart, layers), goal_of(chart, layers, back))
            });
            scene.with(|scene| {
                scene.look(look, true);
                scene.go(goal, true);
            });
            count.replace(count.get() + 1) + 1
        });
        provide_context(Self {
            layers,
            scene,
            shown,
            lines,
        });
    }

    pub(super) fn of() -> Option<Self> {
        use_context::<Self>()
    }

    /// `f` of the scene, again whenever it changes.
    fn with<R>(self, f: impl FnOnce(&Scene) -> R) -> R {
        self.shown.get();
        self.scene.with(|scene| f(scene))
    }

    /// The scene's series that `mark` draws the chart's series `key` as.
    fn series(self, mark: u64, key: &str) -> Option<usize> {
        self.layers
            .with(|all| all.iter().position(|l| l.mark == mark && l.key == key))
    }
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
    /// The plot (left, top, right, bottom) and the chart's size, as the scene
    /// has them.
    plot: [f64; 4],
    outer: [f64; 2],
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

fn lie(chart: ChartContext) -> Lie {
    let [top, right, bottom, left] = chart.room.get().map(f64::from);
    let [along, across] = chart.lengths();
    if chart.vertical.get() {
        let face = Face::Side(left + across + right);
        Lie {
            face,
            plot: face.plot([left, top, left + across, top + along]),
            outer: [top + along + bottom, left + across + right],
            from: [left, top],
        }
    } else {
        Lie {
            face: Face::Upright,
            plot: [left, top, left + along, top + across],
            outer: [left + along + right, top + across + bottom],
            from: [left, top],
        }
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
fn goal_of(chart: ChartContext, layers: &[Layer], back: bool) -> Goal {
    let Lie { plot, outer, .. } = lie(chart);
    let [along, across] = chart.lengths();
    let (rows, values) = (chart.row_place.get(), chart.value_place.get());
    let [lo, hi] = values.ends().unwrap_or([0.0, 1.0]);
    let mut goal = Goal {
        path: Vec::new(),
        shapes: layers.iter().map(|l| l.shape).collect(),
        spots: Vec::new(),
        band: rows.step(along),
        plot,
        outer,
        domain: if values.reverse { [hi, lo] } else { [lo, hi] },
        ticks: Vec::new(),
        under: layers.iter().map(|l| below(chart, layers, l)).collect(),
        back,
    };
    if along <= 0.0 || across <= 0.0 {
        return goal;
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
    goal.spots = (0..chart.rows.with(Rows::len))
        .map(|row| {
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
                id: row as u64,
                name: SharedString::default(),
                width: 0.0,
                named: false,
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

/// The bars of the scene's series `s`, each filled by itself.
fn bars(morph: Morph, chart: ChartContext, s: usize, cut: bool, p: Painter) -> Painter {
    let lie = lie(chart);
    morph.with(|scene| {
        let mut p = p.fill_style_from_view(SvgPaint::CurrentColor);
        for mark in scene.marks.iter().filter(|m| m.series == s) {
            let [x, y, w, h] = [X, Y, W, H].map(|i| mark.body.p[i]);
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
            p = p.fill();
        }
        p
    })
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
    let at = move || item.with(|(at, _)| *at);
    let texts = move || {
        labels
            .with(|all| all.texts.get(at()).cloned())
            .unwrap_or_default()
    };
    layer()
        .app_class(look.bar_class)
        .inline_style(move || {
            let color = chart.color(item.with(|(_, item)| item.index));
            over(
                StyleRefinement::default().fill_color(color),
                look.bar_style.get(),
            )
        })
        .child(mark_canvas(
            || STROKE_ROOM,
            move |p| bars(morph, chart, at(), segmented(look), p),
        ))
        .child(each(
            move || {
                let (texts, at) = (texts(), at());
                // A bar that lies past the scale's ends is not there, nor is
                // its label.
                morph.with(|scene| {
                    let bars = scene.marks.iter().filter(|m| m.series == at);
                    let said = |row: &usize| texts.get(*row).is_some_and(|t| !t.is_empty());
                    bars.map(|m| m.row as usize)
                        .filter(said)
                        .collect::<Vec<_>>()
                })
            },
            |row| *row,
            move |row, _| {
                let row = row.get_untracked();
                let text = move || texts().get(row).cloned().unwrap_or_default();
                bar_label(chart, morph, look, text, move || (row as u64, at()))
            },
        ))
}

/// The value of a bar: a point without a size at the bar's value end, the text
/// on the side away from the bar and centered across it.
fn bar_label(
    chart: ChartContext,
    morph: Morph,
    look: BarLook,
    words: impl Fn() -> SharedString + 'static,
    mark: impl Fn() -> (u64, usize) + 'static,
) -> impl IntoElement {
    // Where the bar ends in the plot, and whether it hangs down there.
    let end = computed(move || {
        let (row, series) = mark();
        let lie = lie(chart);
        morph.with(|scene| {
            let mark = scene.mark(row, series)?;
            let [x, y, w, h] = [X, Y, W, H].map(|i| mark.body.p[i]);
            let end = if mark.falls { y + h } else { y };
            Some((lie.point([x + w / 2.0, end]), mark.falls))
        })
    });
    let falls = move || end.get().is_some_and(|(_, falls)| falls);
    view()
        .absolute()
        .w(px(0.0))
        .h(px(0.0))
        .flex_row()
        .pointer_events(PointerEvents::None)
        .style_with(move |s| {
            let Some(([x, y], falls)) = end.get() else {
                return s;
            };
            let s = s.left(px(x as f32)).top(px(y as f32));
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
                    let s = chart.text_look(chart.t.color(FOREGROUND)).tabular_nums();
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
}

/// The line, and the area, `mark` draws the chart's series `key` as.
fn drawn(
    chart: ChartContext,
    morph: Morph,
    mark: u64,
    key: impl Fn() -> SharedString + 'static,
) -> Memo<Option<Rc<Drawn>>> {
    computed(move || {
        let s = morph.series(mark, &key())?;
        let piled = morph.layers.with(|all| all[s].stack.is_some());
        let lie = lie(chart);
        let place = |(from, pieces): Path| {
            let of = |piece| match piece {
                Piece::To(to) => Piece::To(lie.point(to)),
                Piece::Bend(all) => Piece::Bend(all.map(|p| lie.point(p))),
            };
            (lie.point(from), pieces.into_iter().map(of).collect())
        };
        morph.with(|scene| {
            let goal = scene.goal.as_ref()?;
            let line = place(scene.line(s).pieces(false)?);
            let floor = (goal.shapes[s] == Shape::Area).then(|| {
                let along = scene.floor(s).and_then(|l| l.pieces(true));
                match along {
                    Some(along) => Floor::Along(place(along)),
                    None => {
                        // A pile starts at 0 wherever that is; an area by
                        // itself ends at the scale's end.
                        let y = if piled { goal.y(0.0) } else { goal.zero() };
                        Floor::Flat(lie.point([0.0, y])[1])
                    }
                }
            });
            Some(Rc::new(Drawn { line, floor }))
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
    fn past(&self, height: f64) -> f32 {
        let over = |y: f64| (-y).max(y - height);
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
    let height = f64::from(chart.plot.get().height.0);
    drawn.with(|d| d.as_ref().map_or(STROKE_ROOM, |d| d.past(height)))
}

/// The dots on a line's points: whether it has them, and their look.
pub(super) struct Dots<O, S> {
    pub(super) on: O,
    pub(super) class: Prop<Option<SharedString>>,
    pub(super) style: S,
}

/// The line `mark` draws the chart's series `key` as, with its dots. Its look
/// is that of the view.
pub(super) fn line(
    chart: ChartContext,
    morph: Morph,
    mark: u64,
    key: impl Fn() -> SharedString + Copy + 'static,
    dots: Dots<impl Fn() -> bool + 'static, impl Fn() -> Style + Copy + 'static>,
) -> View {
    let drawn = drawn(chart, morph, mark, key);
    let canvas = mark_canvas(
        move || past(chart, drawn),
        move |p| {
            let p = p
                .stroke_style_from_view(SvgPaint::CurrentColor)
                .line_width_from_view()
                .line_dash_from_view();
            let Some(drawn) = drawn.get() else { return p };
            let ([x, y], pieces) = &drawn.line;
            trace(p.begin_path().move_to(*x as f32, *y as f32), pieces).stroke()
        },
    );
    let Dots { on, class, style } = dots;
    layer().child(canvas).child(when(on, move || {
        // All in one pass over the marks.
        let points = computed(move || {
            let lie = lie(chart);
            let at = |m: &Mark| (m.row, lie.point([m.body.center(), m.body.p[Y]]));
            Rc::new(match morph.series(mark, &key()) {
                Some(s) => morph.with(|scene| {
                    let marks = scene.marks.iter().filter(|m| m.series == s);
                    marks.map(at).collect()
                }),
                None => HashMap::new(),
            })
        });
        each(
            move || {
                let mut rows: Vec<u64> = points.with(|all| all.keys().copied().collect());
                rows.sort_unstable();
                rows
            },
            |row| *row,
            move |row, _| {
                let at = computed(move || points.with(|all| all.get(&row.get()).copied()));
                view()
                    .absolute()
                    .w(px(0.0))
                    .h(px(0.0))
                    .items_center()
                    .justify_center()
                    .pointer_events(PointerEvents::None)
                    .style_with(move |s| match at.get() {
                        Some([x, y]) => s.left(px(x as f32)).top(px(y as f32)),
                        None => s,
                    })
                    .child(view().flex_none().app_class(class).inline_style(style))
            },
        )
    }))
}

/// The area under the line `mark` draws the chart's series `key` as: a canvas
/// that shows the background of its view inside it.
pub(super) fn area(
    chart: ChartContext,
    morph: Morph,
    mark: u64,
    key: impl Fn() -> SharedString + 'static,
) -> CanvasView {
    let drawn = drawn(chart, morph, mark, key);
    mark_canvas(
        move || past(chart, drawn),
        move |p| {
            let drawn = drawn.get();
            let Some((drawn, floor)) = drawn.as_ref().and_then(|d| Some((d, d.floor.as_ref()?)))
            else {
                // Of nothing: else the view would show it as a box.
                return p.begin_path().fill_background_from_view(Bounds::default());
            };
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
            p.close_path().fill_background_from_view(drawn.area())
        },
    )
}
