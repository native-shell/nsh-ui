//! The marks of a chart as one scene: each keeps its identity from one drawing
//! of the chart to the next ([`scene`]). Here the chart's rows become the
//! scene's goal, and what the scene has becomes canvases, one per mark and
//! series, so that a part's classes reach what they are for: a canvas takes its
//! fill, stroke and background from its view.

mod scene;

use nsh_base::terminal::is_terminal;
use nsh_core::{Corners, element::CanvasView};

use self::scene::{Face, Goal, H, Look, Mark, R, Scene, Shape, Spot, W, X, Y};
use super::*;

/// The room around a mark's canvas for what it draws past the plot.
const STROKE_ROOM: f32 = 8.0;

/// What the scene has as one series: the bars of a `ChartBar` in a series.
#[derive(Clone, PartialEq)]
struct Layer {
    mark: u64,
    key: SharedString,
    shape: Shape,
}

/// The chart's scene, for the parts that draw it.
#[derive(Clone, Copy)]
pub(super) struct Morph {
    scene: Stored<Scene>,
    /// Counts how often the scene took what the chart shows.
    shown: Memo<u64>,
}

impl Morph {
    /// The scene of `chart`, which follows it.
    pub(super) fn provide(chart: ChartContext) {
        let scene = stored(Scene::default());
        let layers = computed(move || Rc::new(layers(chart)));
        let look = computed(move || look_of(chart));
        let count = stored(0);
        let shown = computed(move || {
            let goal = goal_of(chart, &layers.get());
            let look = look.get();
            scene.with(|scene| {
                scene.look(look, true);
                scene.go(goal, true);
            });
            count.replace(count.get() + 1) + 1
        });
        provide_context(Self { scene, shown });
    }

    pub(super) fn of() -> Option<Self> {
        use_context::<Self>()
    }

    /// `f` of the scene, again whenever it changes.
    fn with<R>(self, f: impl FnOnce(&Scene) -> R) -> R {
        self.shown.get();
        self.scene.with(|scene| f(scene))
    }
}

/// In the order of the scene's series: the bars as `ChartContext::bars` has
/// them.
fn layers(chart: ChartContext) -> Vec<Layer> {
    chart.bars.with(|bars| {
        bars.iter()
            .map(|b| Layer {
                mark: b.item.mark.id,
                key: b.item.key.clone(),
                shape: Shape::Bar,
            })
            .collect()
    })
}

fn segmented(look: BarLook) -> bool {
    look.variant.get() == ChartBarVariant::Segmented
}

fn look_of(chart: ChartContext) -> Look {
    let cut = chart.data.marks.with(|all| {
        let mut looks = all.iter().filter_map(|m| m.look);
        looks.any(segmented)
    });
    Look {
        curves: Vec::new(),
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

/// Where everything belongs; no rows before the plot's first layout.
fn goal_of(chart: ChartContext, layers: &[Layer]) -> Goal {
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
        under: vec![None; layers.len()],
        back: rows.reverse,
    };
    if along <= 0.0 || across <= 0.0 {
        return goal;
    }
    let radius = f64::from(chart.t.length(CHART_BAR_RADIUS).0);
    // Up from the base line, as the scene has it.
    let y = |value: f64| plot[3] - values.at(value, across);
    chart.bars.with(|bars| {
        let slots = slots_of(bars);
        goal.spots = (0..chart.rows.with(Rows::len))
            .map(|row| {
                let mut spot = Spot {
                    id: row as u64,
                    name: SharedString::default(),
                    width: 0.0,
                    named: false,
                    center: plot[0] + rows.at(row as f64, along),
                    values: vec![f64::NAN; layers.len()],
                    rects: vec![[f64::NAN; 5]; layers.len()],
                };
                for (s, bar) in bars.iter().enumerate() {
                    // As the app has it: the parts of a stack have a gap.
                    spot.values[s] = chart
                        .data
                        .values(&bar.item.key, |v| v.get(row).copied())
                        .unwrap_or(f64::NAN);
                    let [from, to] = bar.spans[row];
                    let place = rows.bar(row, bar.item.slot, slots, along);
                    let (Some((start, thick)), false) = (place, from.is_nan() || from == to) else {
                        continue;
                    };
                    let (a, b) = (y(from), y(to));
                    let ends = bar.totals[row].is_finite();
                    let round = ends && !bar.item.mark.look.is_some_and(segmented);
                    spot.rects[s] = [
                        plot[0] + start,
                        a.min(b),
                        thick,
                        (a - b).abs(),
                        if round { radius } else { 0.0 },
                    ];
                }
                spot
            })
            .collect();
    });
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
