//! What stands at the ticks of a chart's scales: the labels along its edges and
//! the lines of its grid, each where the scene has it, so that they go with the
//! marks. At rest they are where `nsh/base` puts its own.

use super::{scene::Tag, *};

/// A label or a line in the plot, along the edge its scale runs along.
#[derive(Debug, Clone, PartialEq)]
struct Stand {
    key: u64,
    /// Where it will be, and how far from there it is.
    to: f32,
    off: f32,
    /// How far more its text is, where it is under or over the plot: near the
    /// plot's ends it is not centered.
    lean: f32,
    alpha: f64,
    text: SharedString,
}

/// Those of part `of`, which has `values` or rows.
fn stands(chart: ChartContext, morph: Morph, of: u64, values: bool) -> Vec<Stand> {
    morph.with(|scene| {
        let lie = lie(chart, scene);
        let Some(goal) = &scene.goal else {
            return Vec::new();
        };
        // Along x where the rows do or the values lie across.
        let along = usize::from(values != chart.vertical.get());
        let at = |x: f64, y: f64| lie.point([x, y])[along] as f32;
        let long = match values {
            true => goal.plot[3] - goal.plot[1],
            false => goal.plot[2] - goal.plot[0],
        };
        // Where `nsh/base` has a value, to the last digit: a line is on a whole
        // pixel, and the least there is would put it on the one beside.
        let placed = |tag: &Tag| {
            let ([lo, hi], long) = (goal.domain, long as f32);
            match tag.at {
                At::Value(v) if lo != hi && !tag.leaves() => {
                    let share = ((v - lo) / (hi - lo)) as f32;
                    Some(if along == 1 {
                        long - share * long
                    } else {
                        share * long
                    })
                }
                _ => None,
            }
        };
        let stand = |tag: &Tag| {
            let [x, y] = tag.aim();
            let (to, is) = (at(x, y), at(tag.body.p[X], tag.body.p[Y]));
            // What the scale took past the plot's ends goes there.
            let past = f64::from((-is).max(is - long as f32).max(0.0));
            let half = f64::from(chart.line()) / 2.0;
            let within = match scene.moves() {
                true => (1.0 - past / half).clamp(0.0, 1.0),
                false => 1.0,
            };
            let lean = |at: f32| {
                let (at, half) = (at.clamp(0.0, long as f32), tag.width as f32 / 2.0);
                at.max(half).min((long as f32 - half).max(half)) - at
            };
            Stand {
                key: tag.key,
                to: placed(tag).unwrap_or(to),
                off: is - to,
                lean: lean(is) - lean(to),
                alpha: tag.body.p[A].clamp(0.0, 1.0) * tag.room * within,
                text: tag.text.clone(),
            }
        };
        let all = scene.ticks.iter().chain(&scene.names);
        all.filter(|t| t.of == of).map(stand).collect()
    })
}

/// How far the plot's edge at `placement` is from where it will be.
pub(in super::super) fn edge(chart: ChartContext, morph: Morph, placement: Placement) -> f32 {
    morph.with(|scene| {
        let Some(goal) = scene.goal.as_ref().filter(|_| scene.moves()) else {
            return 0.0;
        };
        let lie = lie(chart, scene);
        let off = |[l, t, r, b]: [f64; 4]| {
            let [x, y, w, h] = lie.face.rect([l, t, r - l, b - t]);
            match placement {
                Placement::Left => x,
                Placement::Top => y,
                Placement::Right => x + w,
                Placement::Bottom => y + h,
            }
        };
        (off(scene.plot()) - off(goal.plot)) as f32
    })
}

/// The labels of part `of` along the edge at `placement`, laid out as those of
/// `nsh/base`'s `PlotAxis`: beside the plot each on its tick, under or over it
/// centered there and within the plot's ends. `style` is told whether the light
/// is on the label's row.
pub(in super::super) fn labels(
    chart: ChartContext,
    morph: Morph,
    of: u64,
    placement: Prop<Placement>,
    class: Prop<Option<SharedString>>,
    style: impl Fn(bool) -> Style + Copy + 'static,
) -> impl IntoElement {
    let on_x = move || along_x(placement.get());
    let of_values = move || on_x() == chart.vertical.get();
    let all = computed(move || stands(chart, morph, of, of_values()));
    each(
        move || all.with(|all| all.iter().map(|s| s.key).collect::<Vec<_>>()),
        |key| *key,
        move |key, _| {
            let key = key.get_untracked();
            let is = last_seen(move || all.with(|all| all.iter().find(|s| s.key == key).cloned()));
            let to = computed(move || is.with(|s| s.as_ref().map(|s| s.to)));
            // A row's name has its id.
            let lit = computed(move || morph.glow.row() == Some(key) && !of_values());
            let long = move || {
                let size = chart.plot.get();
                if on_x() { size.width.0 } else { size.height.0 }
            };
            let anchor = move |s: StyleRefinement| {
                let Some(to) = to.get() else {
                    return s.hidden();
                };
                let size = chart.plot.get();
                let s = s.flex_row();
                if on_x() {
                    let room = to.min(long() - to).max(0.0);
                    let s = s.left(px(to - room)).w(px(2.0 * room));
                    return match placement.get() {
                        Placement::Top => s.bottom(size.height),
                        _ => s.top(size.height),
                    };
                }
                let s = s.w(px(0.0)).top(px(0.0)).h(px(to));
                match placement.get() {
                    Placement::Left => s.left(px(0.0)).justify_start(),
                    _ => s.left(size.width).justify_end(),
                }
            };
            let window = move |s: StyleRefinement| {
                let first = to.get().is_some_and(|to| to <= long() / 2.0);
                match on_x() {
                    true if first => s.flex_1().min_w(px(0.0)).flex_row().justify_start(),
                    true => s.flex_1().min_w(px(0.0)).flex_row().justify_end(),
                    false => s.flex_none().flex_col().justify_start(),
                }
            };
            view()
                .absolute()
                .app_class(Some("rtl:flex-row-reverse".into()))
                .style_with(move |s| {
                    let s = anchor(s);
                    let Some(Stand {
                        off, lean, alpha, ..
                    }) = is.get()
                    else {
                        return s;
                    };
                    let off = if on_x() { off + lean } else { off };
                    let (along, across) = (
                        f64::from(off),
                        f64::from(edge(chart, morph, placement.get())),
                    );
                    // Two scales' labels cross here: the one that goes is faint
                    // sooner.
                    let alpha = shows(alpha * alpha);
                    match on_x() {
                        true => off_by(s, [along, across], alpha),
                        false => off_by(s, [across, along], alpha),
                    }
                })
                .child(
                    view()
                        .app_class(move || on_x().then(|| "rtl:flex-row-reverse".into()))
                        .style_with(window)
                        .child(
                            view()
                                .flex_none()
                                .style_with(move |s| match on_x() {
                                    true => s.mx(auto()),
                                    false => s.mt(auto()),
                                })
                                .child(
                                    text(move || is.get().map(|s| s.text).unwrap_or_default())
                                        .app_class(class)
                                        .inline_style(move || style(lit.get())),
                                ),
                        ),
                )
        },
    )
}

/// What `now` gives, or once it gives none, what it gave last.
fn last_seen<T: Clone + PartialEq + 'static>(
    now: impl Fn() -> Option<T> + 'static,
) -> Memo<Option<T>> {
    let last = stored(None::<T>);
    computed(move || {
        if let Some(now) = now() {
            last.replace(Some(now));
        }
        last.get()
    })
}

/// The lines of part `of` across the plot, stroked as the view around them is,
/// each on whole device pixels as `nsh/base`'s `Grid` has them.
pub(in super::super) fn grid(chart: ChartContext, morph: Morph, of: u64) -> CanvasView {
    mark_canvas(
        move || around(morph),
        move |p| {
            let mut p = p
                .stroke_style_from_view(SvgPaint::CurrentColor)
                .line_width_from_view()
                .line_dash_from_view()
                .begin_path();
            let ratio = pixel_ratio();
            let down = chart.vertical.get();
            // From where to where a line runs.
            let ends = morph.with(|scene| {
                let (lie, [l, t, r, b]) = (lie(chart, scene), scene.plot());
                let all = lie.area([l, t, r - l, b - t]);
                match down {
                    true => [all.origin.y.0, all.origin.y.0 + all.size.height.0],
                    false => [all.origin.x.0, all.origin.x.0 + all.size.width.0],
                }
            });
            let line = |p: Painter, stand: &Stand| {
                let at = (((stand.to + stand.off) * ratio).floor() + 0.5) / ratio;
                match down {
                    true => p.move_to(at, ends[0]).line_to(at, ends[1]),
                    false => p.move_to(ends[0], at).line_to(ends[1], at),
                }
            };
            let all = stands(chart, morph, of, true);
            let (whole, faint): (Vec<_>, Vec<_>) = all.iter().partition(|s| s.alpha >= 1.0);
            p = whole.into_iter().fold(p, line).stroke();
            for stand in faint {
                p = p.global_alpha(shows(stand.alpha));
                p = line(p.begin_path(), stand).stroke();
            }
            p
        },
    )
}
