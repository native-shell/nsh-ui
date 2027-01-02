//! What a `ChartHighlight`'s light falls on, drawn over the marks' own canvases
//! in its color: the bars near it, a stretch of the lines, the area under it, or
//! a whole series. Only these are drawn again while the light alone moves.

use nsh_core::{canvas::CanvasGradient, geometry::Percentage};

use super::{
    highlight::{AREA, PARTS, PILED},
    *,
};

/// How far along a line the light reaches, and into the area under it: in points,
/// and at most this share of the plot's width.
const ALONG: [f32; 2] = [170.0, 0.3];
const INTO: [f32; 2] = [250.0, 0.45];

/// How much of it there is from its middle to its reach.
const LINE: [(f32, f32); 8] = [
    (0.0, 1.0),
    (0.15, 0.94),
    (0.3, 0.79),
    (0.45, 0.57),
    (0.6, 0.33),
    (0.75, 0.14),
    (0.88, 0.04),
    (1.0, 0.0),
];
/// The same in an area, in light and in dark.
const SPOT: [[(f32, f32); 3]; 2] = [
    [(0.0, 0.42), (0.45, 0.14), (1.0, 0.0)],
    [(0.0, 0.5), (0.45, 0.15), (1.0, 0.0)],
];

fn reach(chart: ChartContext, [most, share]: [f32; 2]) -> f32 {
    most.min(chart.plot.get().width.0 * share).max(1.0)
}

/// The light across the plot, `color` in its middle at `x` and gone at `reach`.
fn across(x: f32, reach: f32, color: Hsla) -> CanvasGradient {
    let end = |x: f32| point(px(x), px(0.0));
    let light = CanvasGradient::linear(end(x - reach), end(x + reach));
    LINE.iter().fold(light, |light, (off, alpha)| {
        let color = color.opacity(*alpha);
        light
            .add_color_stop(Percentage(0.5 - off / 2.0), color)
            .add_color_stop(Percentage(0.5 + off / 2.0), color)
    })
}

fn color(chart: ChartContext) -> Hsla {
    shown(chart.t.color(CHART_HIGHLIGHT))
}

/// `share` of the color on the page's: over the tint under it, a color that lets
/// it through would be dull.
fn part(chart: ChartContext, color: Hsla, share: f32) -> Hsla {
    let page = shown(chart.t.color(BACKGROUND));
    page.blend(color.opacity(share))
}

/// How much of the color the series `of` has: what is lit at once, bars side by
/// side, a stack's parts and lines over a brush's rows, is told apart by it.
fn share(chart: ChartContext, morph: Morph, of: &Of, bars: bool) -> f32 {
    let lit = morph.glow.aim.get();
    let mut alike = lit.lit.iter().filter(|of| {
        let is = |b: &BarRows| (b.item.mark.id, &b.item.key) == (of.0, &of.1);
        chart.bars.with(|all| all.iter().any(is)) == bars
    });
    let at = alike.position(|lit| lit == of).unwrap_or(0);
    PARTS[at.min(PARTS.len() - 1)]
}

/// Cuts what `p` draws to the stretch `along` the plot.
fn cut_to(p: Painter, chart: ChartContext, [from, to]: [f64; 2], room: f32) -> Painter {
    let high = chart.plot.get().height + px(2.0 * room);
    p.begin_path()
        .rect(Bounds::new(
            point(px(from as f32), px(-room)),
            size(px((to - from) as f32), high),
        ))
        .clip()
}

/// How lit each bar is now of a series that is `lit`: all alike where the series
/// is or a brush, and else by how near the light it is.
fn on_bars(chart: ChartContext, morph: Morph, lit: f64) -> impl Fn(&Scene, &Mark) -> f64 {
    let alike = chart.lights_series() || morph.stretch(chart).is_some();
    let beam = morph.beam.get().filter(|_| !alike);
    move |scene, mark| match beam {
        Some(beam) => lit * beam.shows * beam.on(scene.middle(mark), scene.band()),
        None if alike => lit,
        None => 0.0,
    }
}

/// The bars of the series `of`: near the light, those in a brush, or all of them
/// where a series is lit.
pub(super) fn bars(
    chart: ChartContext,
    morph: Morph,
    of: impl Fn() -> Of + Copy + 'static,
    cut: impl Fn() -> bool + 'static,
) -> CanvasView {
    let share = computed(move || share(chart, morph, &of(), true));
    mark_canvas(
        move || around(morph),
        move |p| {
            let of = of();
            let lit = morph.glow.lit(&of);
            let Some(s) = morph.series(of.0, &of.1).filter(|_| lit > 0.0) else {
                return p;
            };
            let p = if chart.lights_series() {
                p.fill_style(color(chart))
            } else {
                let p = match morph.stretch(chart) {
                    Some(stretch) => cut_to(p, chart, stretch, around(morph)),
                    None => p,
                };
                p.fill_style(part(chart, color(chart), share.get()))
            };
            super::bars(morph, chart, s, cut(), p, on_bars(chart, morph, lit))
        },
    )
}

/// The line of the series `of`, as wide and with the dashes its view has.
pub(super) fn line(
    chart: ChartContext,
    morph: Morph,
    drawn: Memo<Option<Rc<Drawn>>>,
    of: impl Fn() -> Of + 'static,
) -> CanvasView {
    mark_canvas(
        move || past(chart, drawn),
        move |p| {
            let p = p.line_width_from_view().line_dash_from_view();
            let of = of();
            let (lit, room) = (morph.glow.lit(&of) as f32, past(chart, drawn));
            let Some(drawn) = drawn.get().filter(|_| lit > 0.0) else {
                return p;
            };
            let p = faded_by(p, drawn.alpha[0] * lit);
            let color = shown(chart.line_light.get());
            let p = if chart.lights_series() {
                p.stroke_style(color)
            } else if let Some(stretch) = morph.stretch(chart) {
                let share = share(chart, morph, &of, false);
                cut_to(p, chart, stretch, room).stroke_style(part(chart, color, share))
            } else {
                let Some(shine) = morph.shine(chart) else {
                    return p;
                };
                let (x, reach) = (shine.at[0] as f32, reach(chart, ALONG));
                let light = across(x, reach, color.opacity(shine.shows as f32));
                p.begin_path()
                    .rect(Bounds::new(
                        point(px(x - reach), px(-room)),
                        size(px(2.0 * reach), chart.plot.get().height + px(2.0 * room)),
                    ))
                    .clip()
                    .stroke_style(light)
            };
            let ([x, y], pieces) = &drawn.line;
            trace(p.begin_path().move_to(*x as f32, *y as f32), pieces).stroke()
        },
    )
}

/// A line where it is over lit bars, in the color for what is on the light's: in
/// its own it would be gone there.
pub(super) fn over_bars(
    chart: ChartContext,
    morph: Morph,
    drawn: Memo<Option<Rc<Drawn>>>,
) -> CanvasView {
    // The lit bars, those that are as lit as the one before together.
    type Lit = Vec<(f64, Vec<(Bounds<Points>, Option<Corners<Points>>)>)>;
    let lit = move || {
        let key = |b: &BarRows| (b.item.mark.id, b.item.key.clone());
        let all: Vec<Of> = chart.bars.with(|all| all.iter().map(key).collect());
        let mut out = Lit::new();
        for of in all {
            let lit = morph.glow.lit(&of);
            let Some(s) = morph.series(of.0, &of.1).filter(|_| lit > 0.0) else {
                continue;
            };
            let on = on_bars(chart, morph, lit);
            morph.with(|scene| {
                let lie = lie(chart, scene);
                for mark in scene.marks.iter().filter(|m| m.series == s) {
                    let [x, y, w, h, alpha] = [X, Y, W, H, A].map(|i| mark.body.p[i]);
                    let on = alpha * on(scene, mark);
                    if on <= 0.0 || w <= 0.0 || h <= 0.0 {
                        continue;
                    }
                    let bar = (lie.area([x, y, w, h]), corners(lie.face, mark));
                    match out.last_mut() {
                        Some((last, bars)) if *last == on => bars.push(bar),
                        _ => out.push((on, vec![bar])),
                    }
                }
            });
        }
        out
    };
    mark_canvas(
        move || past(chart, drawn),
        move |p| {
            let Some(line) = drawn.get() else { return p };
            let p = p.line_width_from_view().line_dash_from_view();
            let p = faded_by(p, line.alpha[0]);
            let p = match morph.stretch(chart) {
                Some(stretch) => cut_to(p, chart, stretch, past(chart, drawn)),
                None => p,
            };
            let color = shown(chart.t.color(CHART_HIGHLIGHT_FOREGROUND));
            lit().into_iter().fold(p, |p, (on, bars)| {
                let p =
                    bars.into_iter()
                        .fold(p.save().begin_path(), |p, (bar, round)| match round {
                            Some(round) => p.round_rect_corners(bar, round),
                            None => p.rect(bar),
                        });
                let p = p.clip().stroke_style(color.opacity(shows(on)));
                let ([x, y], pieces) = &line.line;
                let p = p.begin_path().move_to(*x as f32, *y as f32);
                trace(p, pieces).stroke().restore()
            })
        },
    )
}

/// The area of the series `of`: a spot around the light, or the whole of it.
pub(super) fn area(
    chart: ChartContext,
    morph: Morph,
    drawn: Memo<Option<Rc<Drawn>>>,
    of: impl Fn() -> Of + 'static,
    piled: impl Fn() -> bool + 'static,
) -> CanvasView {
    mark_canvas(
        move || past(chart, drawn),
        move |p| {
            let of = of();
            let lit = morph.glow.lit(&of) as f32;
            let room = past(chart, drawn);
            let drawn = drawn.get().filter(|_| lit > 0.0);
            let Some((drawn, floor)) = drawn.as_ref().and_then(|d| Some((d, d.floor.as_ref()?)))
            else {
                return p;
            };
            let p = faded_by(p, drawn.alpha[1] * lit);
            let color = color(chart);
            let (stretch, whole) = (morph.stretch(chart), chart.lights_series());
            let (p, color) = match stretch {
                Some(stretch) => {
                    let share = share(chart, morph, &of, false);
                    (cut_to(p, chart, stretch, room), part(chart, color, share))
                }
                None => (p, color),
            };
            let p = match (whole || stretch.is_some(), piled()) {
                (true, true) => p.fill_style(color.opacity(PILED)),
                (true, false) => {
                    let all = drawn.area();
                    let end = |y: Points| point(px(0.0), y);
                    let (top, bottom) = (all.origin.y, all.origin.y + all.size.height);
                    let down = CanvasGradient::linear(end(top), end(bottom));
                    let [from, to] = AREA;
                    p.fill_style(
                        down.add_color_stop(Percentage(0.0), color.opacity(from))
                            .add_color_stop(Percentage(1.0), color.opacity(to)),
                    )
                }
                // In a stack a spot would lie on one and shine on the others: it
                // falls on all of them, as on a stack's bars.
                (false, true) => {
                    let Some(shine) = morph.shine(chart) else {
                        return p;
                    };
                    let share = share(chart, morph, &of, false);
                    let color = part(chart, color, share).opacity(PILED * shine.shows as f32);
                    p.fill_style(across(shine.at[0] as f32, reach(chart, ALONG), color))
                }
                (false, false) => {
                    let Some(shine) = morph.shine(chart) else {
                        return p;
                    };
                    let [x, y] = shine.at.map(|v| px(v as f32));
                    let (at, reach) = (point(x, y), px(reach(chart, INTO)));
                    let spot = CanvasGradient::radial(at, px(0.0), at, reach);
                    let stops = SPOT[usize::from(dark())];
                    p.fill_style(stops.iter().fold(spot, |spot, (off, alpha)| {
                        let color = color.opacity(alpha * shine.shows as f32);
                        spot.add_color_stop(Percentage(*off), color)
                    }))
                }
            };
            around_area(p, drawn, floor).fill()
        },
    )
}

/// The line from the light's point down to the plot's end, in the background of
/// its view.
pub(in super::super) fn stem(chart: ChartContext, shine: Memo<Option<Shine>>) -> CanvasView {
    mark_canvas(
        || 0.0,
        move |p| {
            let shows = |s: &Shine| s.point * s.shows > 0.0;
            let Some(shine) = shine.get().filter(shows) else {
                // Of nothing: else the view would show it as a box.
                return p.begin_path().fill_background_from_view(Bounds::default());
            };
            let [x, y] = shine.at.map(|v| v as f32);
            let down = chart.plot.get().height.0 - y;
            let all = Bounds::new(point(px(x - 0.5), px(y)), size(px(1.0), px(down.max(0.0))));
            faded_by(p, (shine.point * shine.shows) as f32)
                .begin_path()
                .rect(all)
                .fill_background_from_view(all)
        },
    )
}

impl Glow {
    /// The series under the pointer, or the nearest one: of bars in its row. Only
    /// where a whole series is lit.
    pub(super) fn under(
        chart: ChartContext,
        scene: Stored<Scene>,
        layers: Stored<Rc<[Layer]>>,
        lines: Memo<bool>,
    ) -> Option<SharedString> {
        if !chart.lights_series() {
            return None;
        }
        let (hand, row) = (chart.hand.get()?, chart.hovered.get()?);
        let [x, y] = [hand.at.x.0, hand.at.y.0].map(f64::from);
        let past = |v: f64, from: f64, to: f64| (from - v).max(v - to).max(0.0);
        let mut best = None::<(f64, SharedString)>;
        let mut take = |off: f64, key: &SharedString| {
            if best.as_ref().is_none_or(|(least, _)| off < *least) {
                best = Some((off, key.clone()));
            }
        };
        let id = chart.ids.with(|ids| ids.get(row).copied())?;
        let has = |mark: u64, key: &str| {
            let all = chart.data.marks.get();
            let mark = all.into_iter().find(|m| m.id == mark);
            mark.is_some_and(|m| chart.keys(m.key).iter().any(|(k, _)| **k == *key))
        };
        if !lines.get() {
            // `nsh/base`'s lines are where their values are.
            for mark in chart.data.marks.get() {
                for (key, _) in chart.keys(mark.key) {
                    let value = chart.data.values(&key, |v| v.get(row).copied());
                    let Some(value) = value.filter(|v| v.is_finite()) else {
                        continue;
                    };
                    let span = chart.areas.with(|all| {
                        let area = all.iter().find(|a| a.key == key)?;
                        Some([*area.top.get(row)?, *area.base.get(row)?])
                    });
                    let [top, base] = span.unwrap_or([value; 2]).map(|v| chart.value_at(v));
                    take(past(y, top.min(base), base.max(top)), &key);
                }
            }
            return best.map(|(_, key)| key);
        }
        scene.with(|scene| {
            let lie = lie(chart, scene);
            layers.with(|layers| {
                for (s, layer) in layers.iter().enumerate() {
                    if !has(layer.mark, &layer.key) {
                        continue;
                    }
                    if layer.shape == Shape::Bar {
                        let Some([bx, by, w, h, _]) = scene.rect(id, s) else {
                            continue;
                        };
                        let Bounds { origin, size } = lie.area([bx, by, w, h]);
                        let [l, t, w, h] =
                            [origin.x, origin.y, size.width, size.height].map(|v| f64::from(v.0));
                        take(past(x, l, l + w).hypot(past(y, t, t + h)), &layer.key);
                        continue;
                    }
                    let line = scene.line(s);
                    let Some([from, to]) = line.ends() else {
                        continue;
                    };
                    let along = (x + lie.from[0]).clamp(from.min(to), to.max(from));
                    let top = line.at(along) - lie.from[1];
                    let floor = match layer.stack {
                        Some(_) => scene.floor(s).at(along) - lie.from[1],
                        None => top,
                    };
                    take(past(y, top.min(floor), floor.max(top)), &layer.key);
                }
            });
        });
        best.map(|(_, key)| key)
    }
}
