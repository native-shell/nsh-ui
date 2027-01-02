//! The one light of a `Chart`, with and without a `ChartHighlight`: which row it
//! is on and what its tag says there, that the tag covers no mark and stays in
//! the chart, the shades the marks are drawn in, and that it moves with them and
//! only as long as they do.

use nsh_core::canvas::Paint;
use nsh_core::element::RowText;
use nsh_ui::{
    ChartDrilldown, ChartHighlightElement, ChartHighlightScope, chart, chart_brush,
    chart_highlight,
    components::chart::{CHART_HIGHLIGHT, CHART_HIGHLIGHT_FOREGROUND},
    theme::semantic::{BACKGROUND, FOREGROUND, MUTED_FOREGROUND},
};

use super::{
    common::css,
    motion::{Shown, busy, moment, shown, wait},
    *,
};

const SALES: [(&str, [f64; 3]); 5] = [
    ("Mon", [40.0, 10.0, 30.0]),
    ("Tue", [90.0, 20.0, 10.0]),
    ("Wed", [60.0, 75.0, 20.0]),
    ("Thu", [0.0, 30.0, 50.0]),
    ("Fri", [72.0, 5.0, 15.0]),
];
const KEYS: [&str; 3] = ["a", "b", "c"];

/// The first `n` series of `SALES`.
fn sales(n: usize) -> ChartElement {
    let column = |i: usize| SALES.iter().map(|r| r.1[i]).collect::<Vec<_>>();
    chart()
        .data(Rows::from_columns(
            SALES.len(),
            (0..3).map(|i| (KEYS[i].into(), column(i))),
        ))
        .x(RowText::from_fn(|i| SALES[i].0.into()))
        .series(
            KEYS[..n]
                .iter()
                .map(|k| ChartSeries::new(*k, *k))
                .collect::<Vec<_>>(),
        )
        .child(chart_axis())
}

/// `all` under each other, each 500 points wide in a box its place names, with
/// something beside them to point at.
fn page(all: Vec<ChartElement>) -> impl IntoElement {
    let boxes = all.into_iter().enumerate().map(|(i, c)| {
        let c = c.accessibility_label(format!("Chart {i}"));
        view()
            .test_id(&format!("box{i}"))
            .child(c.app_class("h-44"))
    });
    view()
        .w(px(500.0))
        .children(boxes.collect::<Vec<_>>())
        .child(view().label("Away").size(px(10.0)))
}

/// A page of these charts.
macro_rules! page_of {
    ($page:ident, $($chart:expr),+ $(,)?) => {
        #[component]
        fn $page() -> impl IntoElement {
            page(vec![$($chart),+])
        }
    };
}

/// The app and what it showed, on a clock only the test moves.
struct Run {
    app: Headless,
    seen: Arc<Mutex<Seen>>,
}

impl Run {
    fn of<C: Component<Props = ()>>() -> Self {
        let (mut app, seen) = watched_in::<C>(true, 1_200.0);
        app.pause_clock().unwrap();
        Self { app, seen }
    }

    fn all(&self, i: usize) -> Vec<Shown> {
        shown(&self.app, &self.seen, &format!("box{i}"))
    }

    fn rest(&mut self) {
        wait(&mut self.app, 2_000);
    }

    /// The pointer goes to the point of `aims`, and the light gets there.
    fn aim(&mut self, at: [i32; 2]) {
        aim(&mut self.app, at);
        self.rest();
    }

    fn away(&mut self) {
        self.app.hover("label:Away").unwrap();
        self.rest();
    }

    /// What the tag of chart `i` says, and its box.
    fn tag(&self, i: usize) -> Option<(String, [f32; 4])> {
        tag_in(&self.all(i))
    }

    fn said(&self, i: usize) -> String {
        self.tag(i).map_or_else(|| "nothing".into(), |t| t.0)
    }
}

/// The words in the light's tag, and the box around them: on the page's color at
/// rest, and on the light's while the user is on a row.
fn tag_in(all: &[Shown]) -> Option<(String, [f32; 4])> {
    let (words, page) = (
        common::light(CHART_HIGHLIGHT_FOREGROUND),
        common::light(BACKGROUND),
    );
    let is =
        |s: &&Shown| s.color == words || s.color == common::light(FOREGROUND) && s.ground == page;
    let mut said = Vec::new();
    let mut around = [f32::MAX, f32::MAX, f32::MIN, f32::MIN];
    for s in all.iter().filter(|s| s.alpha > 0.5).filter(is) {
        said.push(s.text.clone().unwrap_or_default());
        let [x, y] = s.at;
        around = [
            around[0].min(x),
            around[1].min(y),
            around[2].max(x + s.size[0]),
            around[3].max(y + s.size[1]),
        ];
    }
    (!said.is_empty()).then(|| (said.join(" "), around))
}

/// What is filled in one color: `[left, top, right, bottom]`, and how much of
/// it shows.
fn filled(all: &[Shown], color: u32) -> Vec<([f32; 4], f32)> {
    let num = |n: &Num| match *n {
        Num::Const(c) => c,
        Num::Slot(_) => f32::NAN,
    };
    let mut out = Vec::new();
    for s in all {
        let Some(d) = &s.drawing else { continue };
        let (mut is, mut alpha, mut path) = (false, 1.0, None);
        let mut from = s.at;
        for op in &d.ops {
            match op {
                CanvasOp::Translate(x, y) => from = [from[0] + num(x), from[1] + num(y)],
                CanvasOp::FillStyle(Paint::Color(c)) => is = c.0 == color,
                CanvasOp::GlobalAlpha(a) => alpha = num(a),
                CanvasOp::Path(PathOp::Rect(r) | PathOp::RoundRect(r, _)) => path = Some(r),
                CanvasOp::FillRect(r) if is => out.push((r, alpha * s.alpha, from)),
                CanvasOp::Fill(..) if is => {
                    out.extend(path.take().map(|r| (r, alpha * s.alpha, from)));
                }
                _ => {}
            }
        }
    }
    let mut out: Vec<_> = out
        .into_iter()
        .map(|(r, alpha, from)| {
            let [x, y, w, h] = r.each_ref().map(num);
            let [x, y] = [x + from[0], y + from[1]];
            ([x, y, x + w, y + h], alpha)
        })
        .collect();
    out.sort_by(|a, b| a.0[0].total_cmp(&b.0[0]));
    out
}

/// The colors anything is stroked in.
fn strokes(all: &[Shown]) -> Vec<u32> {
    let ops = all.iter().filter_map(|s| s.drawing.as_ref());
    ops.flat_map(|d| &d.ops)
        .filter_map(|op| match op {
            CanvasOp::StrokeStyle(Paint::Color(c)) => Some(c.0),
            _ => None,
        })
        .collect()
}

/// Whether a line is stroked with the light's gradient.
fn shines(all: &[Shown]) -> bool {
    let light = common::light(CHART_HIGHLIGHT).unwrap();
    all.iter().filter_map(|s| s.drawing.as_ref()).any(|d| {
        d.ops.iter().any(|op| match op {
            CanvasOp::StrokeStyle(Paint::Gradient(g)) => g.stops.iter().any(|s| s.1.0 == light),
            _ => false,
        })
    })
}

fn lit_bars(all: &[Shown]) -> Vec<([f32; 4], f32)> {
    filled(all, common::light(CHART_HIGHLIGHT).unwrap())
}

/// `share` of the light's color on the page's.
fn shade(share: f32) -> u32 {
    let hsla = |token| nsh_core::Hsla::from(nsh_core::Color(common::light(token).unwrap()));
    let on = hsla(BACKGROUND).blend(hsla(CHART_HIGHLIGHT).opacity(share));
    nsh_core::Color::from(on).0
}

/// The boxes the lines are cut to where they have the color for what is on the
/// light's.
fn lines_over(all: &[Shown]) -> Vec<[f32; 4]> {
    let on = common::light(CHART_HIGHLIGHT_FOREGROUND).unwrap();
    let num = |n: &Num| match *n {
        Num::Const(c) => c,
        Num::Slot(_) => f32::NAN,
    };
    let mut out = Vec::new();
    for s in all {
        let Some(d) = &s.drawing else { continue };
        let (mut from, mut paths, mut cut) = (s.at, Vec::new(), Vec::new());
        for op in &d.ops {
            match op {
                CanvasOp::Translate(x, y) => from = [from[0] + num(x), from[1] + num(y)],
                CanvasOp::BeginPath => paths.clear(),
                CanvasOp::Path(PathOp::Rect(r) | PathOp::RoundRect(r, _)) => {
                    let [x, y, w, h] = r.each_ref().map(num);
                    let [x, y] = [x + from[0], y + from[1]];
                    paths.push([x, y, x + w, y + h]);
                }
                CanvasOp::Clip(..) => cut = std::mem::take(&mut paths),
                CanvasOp::StrokeStyle(Paint::Color(c)) if c.0 == on => out.append(&mut cut),
                _ => {}
            }
        }
    }
    out
}

/// The color of the label of row `name`.
fn label_color(all: &[Shown], name: &str) -> Option<u32> {
    let is = all.iter().find(|s| s.text.as_deref() == Some(name));
    is.and_then(|s| s.color)
}

/// Three rows of two values each, piled up.
fn piled(rows: [[f64; 2]; 3], mark: impl IntoElement) -> ChartElement {
    let column = |i: usize| rows.map(|r| r[i]).to_vec();
    chart()
        .data(Rows::from_columns(
            3,
            [("a".into(), column(0)), ("b".into(), column(1))],
        ))
        .x(RowText::from_fn(|i| SALES[i].0.into()))
        .series(vec![ChartSeries::new("a", "a"), ChartSeries::new("b", "b")])
        .child(mark)
}

fn bars(h: ChartHighlightElement) -> ChartElement {
    aims(sales(1).child(chart_bar()).child(h), [[150, 40], [350, 40]])
}

page_of!(
    RowsPage,
    bars(chart_highlight()),
    sales(1)
        .child(chart_bar())
        .child(chart_highlight().row("Wed")),
    sales(1)
        .child(chart_bar())
        .child(chart_highlight().row("Sun")),
    // The highest of all lines, though the other one is first.
    sales(2).child(chart_line()).child(chart_highlight()),
    sales(2)
        .child(chart_line())
        .child(chart_highlight().series_key("b")),
);

#[test]
fn the_light_rests_on_the_highest_row_or_the_one_named() {
    let run = Run::of::<RowsPage>();
    assert_eq!(run.said(0), "90");
    assert_eq!(run.said(1), "60");
    assert_eq!(run.said(2), "90", "no row has the key");
    assert_eq!(run.said(3), "Tue 90");
    assert_eq!(run.said(4), "Wed 75");
    let (on, off) = (common::light(FOREGROUND), common::light(MUTED_FOREGROUND));
    let all = run.all(1);
    assert_eq!(label_color(&all, "Wed"), on);
    assert_eq!(label_color(&all, "Tue"), off);
    // One bar is lit, whole, and the others are a shade of the same color.
    let lit = lit_bars(&all);
    assert_eq!(lit.len(), 1, "{lit:?}");
    assert!(lit[0].1 > 0.99 && (200.0..300.0).contains(&lit[0].0[0]));
    // Thursday's has no height.
    assert_eq!(filled(&all, shade(0.28)).len(), 4);
    assert!(shines(&run.all(3)) && !shines(&all));
}

#[component]
fn OnePage() -> impl IntoElement {
    page(vec![bars(chart_highlight())])
}

#[test]
fn it_goes_to_the_users_row_and_back() {
    let mut run = Run::of::<OnePage>();
    run.aim([150, 40]);
    assert_eq!(run.said(0), "90");
    // On the way it is over neither bar, and both have some of it.
    aim(&mut run.app, [350, 40]);
    let mut shared = false;
    let mut places = Vec::new();
    for _ in 0..60 {
        let all = moment(&mut run.app, &run.seen, "box0");
        shared |= lit_bars(&all).iter().filter(|b| b.1 > 0.2).count() > 1;
        let at = tag_in(&all).map(|t| (t.1[0] + t.1[2]) / 2.0);
        places.push(at.expect("its tag is there all the way"));
    }
    assert!(shared, "it runs over the bars");
    assert!(places.windows(2).all(|p| p[1] >= p[0] - 0.5), "{places:?}");
    // A row of no value has its tag on the base line.
    let (said, at) = run.tag(0).unwrap();
    assert_eq!(said, "0");
    assert!(((at[0] + at[2]) / 2.0 - 350.0).abs() < 0.6, "{at:?}");
    run.away();
    assert_eq!(run.said(0), "90");
    run.app.press_key("Tab").unwrap();
    run.app.press_key("End").unwrap();
    run.rest();
    assert_eq!(run.said(0), "72");
    run.app.press_key("ArrowLeft").unwrap();
    run.app.press_key("ArrowLeft").unwrap();
    run.rest();
    assert_eq!(run.said(0), "60");
    run.app.press_key("Escape").unwrap();
    run.rest();
    assert_eq!(run.said(0), "90");
    assert_eq!(busy(&mut run.app, &run.seen), 0, "at rest nothing runs");
}

fn long(c: ChartElement) -> ChartElement {
    c.format(Some(ChartFormat::from_fn(|v| {
        format!("{v:.0} of a hundred visits").into()
    })))
}

fn to(most: f64) -> Option<ChartScale> {
    Some(ChartScale::Linear {
        domain: Some([0.0, most]),
        reverse: false,
    })
}

fn across(most: f64) -> ChartElement {
    sales(1)
        .layout(Axis::Vertical)
        .y_scale(to(most))
        .child(chart_axis().placement(Placement::Left))
        .child(chart_bar())
        .child(chart_highlight())
}

page_of!(
    PlacesPage,
    long(sales(1))
        .child(chart_bar())
        .child(chart_highlight().row("Mon")),
    long(sales(1))
        .child(chart_line())
        .child(chart_highlight().row("Fri")),
    sales(3)
        .child(chart_bar().stack("s"))
        .child(chart_highlight().row("Wed")),
    sales(3).child(chart_bar()).child(chart_highlight()),
    across(150.0),
    across(90.0),
);

#[test]
fn the_tag_is_inside_the_chart_and_off_its_mark() {
    let run = Run::of::<PlacesPage>();
    for i in 0..4 {
        let (said, [left, top, right, _]) = run.tag(i).unwrap();
        assert!(
            left >= 0.0 && right <= 500.0 && top >= 0.0,
            "{said}: {left} {top} {right}"
        );
    }
    assert!(run.said(1).starts_with("Fri 72 of"));
    // Above a stack it says the total, and stands over the whole.
    let (said, at) = run.tag(2).unwrap();
    assert_eq!(said, "155");
    let all = run.all(2);
    let top = [0.50, 0.30, 0.19].map(|share| filled(&all, shade(share)));
    let top = top
        .iter()
        .flatten()
        .map(|b| b.0[1])
        .fold(f32::MAX, f32::min);
    assert!((top - at[3] - 11.0).abs() < 1.0, "{at:?} over {top}");
    // All bars of a group are lit, and the tag is over the highest.
    assert_eq!(run.said(3), "90");
    let first = lit_bars(&run.all(3));
    assert_eq!(first.len(), 1, "the others have less of the color");
    let (_, at) = run.tag(3).unwrap();
    let middle = |b: [f32; 4]| f32::midpoint(b[0], b[2]);
    assert!((middle(at) - middle(first[0].0)).abs() < 0.6);
    // Past the end of a bar that lies across, or inside it without room.
    let past = |i: usize| {
        let all = run.all(i);
        let bar = lit_bars(&all)[0].0;
        (run.tag(i).unwrap(), bar)
    };
    let ((said, tag), bar) = past(4);
    assert_eq!(said, "90");
    assert!(tag[0] > bar[2] + 7.0 && tag[2] <= 500.0, "{tag:?} {bar:?}");
    let level = (tag[1] + tag[3] - bar[1] - bar[3]) / 2.0;
    assert!(level.abs() < 1.0, "{tag:?} {bar:?}");
    let ((_, tag), bar) = past(5);
    assert!(tag[2] < bar[2] - 7.0, "{tag:?} {bar:?}");
}

/// A line that goes up and down all along it, a row every 5 points: whichever the
/// pointer is on, one beside it is higher.
fn noisy(live: bool) -> ChartElement {
    let values: Vec<f64> = (0..101).map(|i| f64::from(20 + i * 37 % 61)).collect();
    let x: Vec<f64> = (0..101).map(f64::from).collect();
    let c = chart()
        .data(Rows::from_columns(
            101,
            [("t".into(), x), ("a".into(), values)],
        ))
        .x("t")
        .series(vec![ChartSeries::new("a", "a")])
        .y_scale(to(100.0))
        .live(live)
        .child(chart_line().curve(ChartCurve::Linear))
        .child(chart_highlight());
    aims(c, [[200, 60], [300, 60], [2, 60]])
}

page_of!(NoisyPage, noisy(false));
page_of!(NoisyStreamPage, noisy(true));

#[test]
fn the_tag_is_clear_of_the_peaks_beside_its_point() {
    // The highest of the line between `from` and `to`, a row every 5 points.
    let peak = |from: f32, to: f32| {
        let rows = (from / 5.0).ceil().max(0.0) as u32..=(to / 5.0).floor().min(100.0) as u32;
        rows.map(|i| 20 + i * 37 % 61).max().unwrap() as f32
    };
    // Of the box's 176 points the upper 44 are the tag's room; the plot goes up to
    // 100.
    let clear = |[left, _, right, bottom]: [f32; 4]| {
        let (left, right, bottom) = (left - 9.0, right + 9.0, bottom + 4.0);
        let top = 44.0 + 132.0 * (1.0 - peak(left, right) / 100.0);
        assert!(bottom <= top - 19.0, "{left}..{right}: {bottom} over {top}");
    };
    let mut run = Run::of::<NoisyPage>();
    for x in [200, 300, 2] {
        run.aim([x, 60]);
        clear(run.tag(0).unwrap().1);
    }
    // On its way from peak to peak it does not leap.
    run.aim([200, 60]);
    aim(&mut run.app, [300, 60]);
    let mut places = Vec::new();
    for _ in 0..90 {
        let at = tag_in(&moment(&mut run.app, &run.seen, "box0")).unwrap().1;
        places.push([f32::midpoint(at[0], at[2]), at[1]]);
    }
    for p in places.windows(2) {
        let by = [0, 1].map(|i| (p[1][i] - p[0][i]).abs());
        assert!(by[0] < 12.0 && by[1] < 12.0, "{places:?}");
    }
    assert_eq!(busy(&mut run.app, &run.seen), 0);
    // So with a line that `nsh/base` draws.
    let mut run = Run::of::<NoisyStreamPage>();
    for x in [200, 300, 2] {
        run.aim([x, 60]);
        settle(&run.seen, 50.0);
        clear(run.tag(0).unwrap().1);
    }
}

page_of!(
    LooksPage,
    sales(3).child(chart_line()).child(chart_highlight()),
    sales(1)
        .child(chart_bar().bar_class("fill-[#ff0000]"))
        .child(chart_highlight().tag_class("bg-[#00ff00]")),
    sales(1)
        .child(chart_bar().label(true))
        .child(chart_highlight()),
    sales(1)
        .variant(ChartVariant::Colored)
        .child(chart_bar())
        .child(chart_tooltip()),
);

#[test]
fn the_marks_are_shades_of_the_light_and_the_apps_classes_win() {
    let run = Run::of::<LooksPage>();
    let light = nsh_core::Hsla::from(nsh_core::Color(common::light(CHART_HIGHLIGHT).unwrap()));
    let lines = strokes(&run.all(0));
    for share in [0.72, 0.46, 0.34] {
        let color = nsh_core::Color::from(light.opacity(share)).0;
        assert!(lines.contains(&color), "{share}: {lines:x?}");
    }
    let red = css("#ff0000").unwrap();
    assert_eq!(filled(&run.all(1), red).len(), 4);
    assert_eq!(lit_bars(&run.all(1)).len(), 1);
    // Its bars say their values: no tag, the lit one is the darker.
    let all = run.all(2);
    assert_eq!(run.tag(2), None);
    assert_eq!(label_color(&all, "90"), common::light(FOREGROUND));
    assert_eq!(label_color(&all, "60"), common::light(MUTED_FOREGROUND));
    // `colored`, the chart is in its series' colors.
    let all = run.all(3);
    let own = common::light(nsh_ui::theme::semantic::CHART_1).unwrap();
    assert_eq!(filled(&all, own).len(), 4);
    assert_eq!((lit_bars(&all).len(), run.tag(3)), (0, None));
}

/// Three rows measured, and a forecast that goes on.
fn forecast(h: ChartHighlightElement) -> ChartElement {
    let measured = vec![30.0, 50.0, 40.0, f64::NAN, f64::NAN];
    let dashed = chart_line()
        .series_key("b")
        .variant(ChartLineVariant::Dashed);
    let c = chart()
        .data(Rows::from_columns(
            5,
            [
                ("a".into(), measured),
                ("b".into(), vec![35.0, 45.0, 60.0, 80.0, 70.0]),
            ],
        ))
        .x(RowText::from_fn(|i| SALES[i].0.into()))
        .series(vec![ChartSeries::new("a", "a"), ChartSeries::new("b", "b")])
        .child(chart_line().series_key("a"))
        .child(dashed)
        .child(h);
    aims(c, [[240, 40], [370, 40]])
}

page_of!(ForecastPage, forecast(chart_highlight()));
page_of!(AskedPage, forecast(chart_highlight().series_key("b")));

#[test]
fn a_dashed_line_is_lit_where_it_is_all_there_is() {
    let mut run = Run::of::<ForecastPage>();
    assert_eq!(run.said(0), "Tue 50", "a forecast is not the answer");
    run.aim([240, 40]);
    assert_eq!(run.said(0), "Wed 40");
    run.aim([370, 40]);
    assert_eq!(run.said(0), "Thu 80");
    run.away();
    assert_eq!(run.said(0), "Tue 50");
    assert_eq!(Run::of::<AskedPage>().said(0), "Thu 80");
}

fn whole(mark: impl IntoElement) -> ChartElement {
    let h = chart_highlight()
        .scope(ChartHighlightScope::Series)
        .series_key("b");
    let c = sales(3).child(mark).child(h);
    aims(c, [[250, 100], [250, 10], [250, 25]])
}

page_of!(WholePage, whole(chart_area().stack("s")));
page_of!(LinesPage, whole(chart_line()));

#[test]
fn a_whole_series_is_lit_and_the_pointer_chooses_it() {
    let lit = common::light(CHART_HIGHLIGHT).unwrap();
    let mut run = Run::of::<WholePage>();
    // That one alone, from the first frame on.
    let count = |run: &Run| strokes(&run.all(0)).iter().filter(|c| **c == lit).count();
    assert_eq!(count(&run), 1);
    assert_eq!(run.tag(0), None, "at rest it says nothing");
    // On Wednesday 60 of the first lie at the bottom, then 75 and 20.
    run.aim([250, 100]);
    assert_eq!(run.said(0), "Wed 60");
    run.aim([250, 25]);
    assert_eq!(run.said(0), "Wed 75");
    run.aim([250, 10]);
    assert_eq!(run.said(0), "Wed 20");
    assert_eq!(busy(&mut run.app, &run.seen), 0);
    run.away();
    assert_eq!(run.tag(0), None);
    let mut run = Run::of::<LinesPage>();
    assert!(strokes(&run.all(0)).contains(&lit));
    run.aim([250, 25]);
    assert_eq!(run.said(0), "Wed 75");
    run.aim([250, 100]);
    assert_eq!(run.said(0), "Wed 20");
}

page_of!(
    StillPage,
    bars(chart_highlight()).animated(false).child(chart_grid())
);

#[test]
fn a_chart_that_does_not_move_has_its_light_there_at_once() {
    let mut run = Run::of::<StillPage>();
    aim(&mut run.app, [350, 40]);
    moment(&mut run.app, &run.seen, "box0");
    let all = moment(&mut run.app, &run.seen, "box0");
    let (said, at) = tag_in(&all).unwrap();
    assert_eq!(said, "0");
    assert!(((at[0] + at[2]) / 2.0 - 350.0).abs() < 0.6, "{at:?}");
    assert_eq!(busy(&mut run.app, &run.seen), 0);
}

/// Each day opens into three parts of it, the second the highest.
#[component]
fn LevelsPage() -> impl IntoElement {
    let path = signal(Vec::<SharedString>::new());
    let parts = ["Morning", "Noon", "Night"];
    let inside = move |path: &[SharedString]| {
        let [day] = path else {
            return Some(Rows::default());
        };
        let (_, v) = SALES.iter().find(|r| r.0 == &**day)?;
        let parts = [0.2, 0.5, 0.3].map(|share| v[0] * share);
        Some(Rows::from_columns(3, [("a".into(), parts.to_vec())]))
    };
    let names = RowText::from_fn(move |i| match path.with(Vec::is_empty) {
        true => SALES[i].0.into(),
        false => parts[i].into(),
    });
    let c = sales(1)
        .x(names)
        .drilldown(ChartDrilldown::from_fn(inside))
        .drilldown_path(move || Some(path.get()))
        .child(chart_bar())
        // A row of the first level alone.
        .child(chart_highlight().row("Wed"));
    let go = |label: &'static str, to: &'static [&'static str]| {
        let to: Vec<SharedString> = to.iter().map(|k| (*k).into()).collect();
        let press = move || path.set(to.clone());
        view().label(label).size(px(10.0)).on_press(press)
    };
    view()
        .child(page(vec![c]))
        .child(go("In", &["Wed"]))
        .child(go("Out", &[]))
}

#[test]
fn a_level_that_opens_lights_its_own_highest() {
    let mut run = Run::of::<LevelsPage>();
    assert_eq!(run.said(0), "60");
    let bar = |all: &[Shown]| {
        let all = lit_bars(all);
        all.iter().map(|b| b.1).fold(0.0, f32::max)
    };
    for (press, said) in [("In", "30"), ("Out", "60")] {
        run.app.press(&format!("label:{press}")).unwrap();
        for i in 0..40 {
            let all = moment(&mut run.app, &run.seen, "box0");
            let least = bar(&all);
            assert!(least > 0.3, "{press}, frame {i}: the light is on {least}");
        }
        run.rest();
        assert_eq!(run.said(0), said, "{press}");
        assert_eq!(busy(&mut run.app, &run.seen), 0);
    }
}

/// A stream with its newest value lit by the end label.
#[component]
fn StreamPage() -> impl IntoElement {
    let n = signal(40_u32);
    let rows = move || {
        let x: Vec<f64> = (n.get() - 40..n.get()).map(f64::from).collect();
        let v = x.iter().map(|x| 50.0 + (x % 7.0)).collect();
        Rows::from_columns(40, [("t".into(), x), ("a".into(), v)])
    };
    let c = chart()
        .data(rows)
        .x("t")
        .series(vec![ChartSeries::new("a", "a")])
        .live(true)
        .child(chart_line())
        .child(chart_end_label())
        .child(chart_highlight().name_class("hidden"));
    let next = move || n.update(|n| *n += 1);
    view()
        .child(page(vec![aims(c, [[200, 40]])]))
        .child(view().label("Next").size(px(10.0)).on_press(next))
}

#[test]
fn a_streams_newest_value_is_what_is_lit() {
    let mut run = Run::of::<StreamPage>();
    // The end label's words are the tag's: 50 and 39 % 7.
    let (said, at) = run.tag(0).unwrap();
    assert_eq!(said, "54");
    assert!(at[0] > 400.0, "{at:?}");
    run.app.press("label:Next").unwrap();
    run.rest();
    assert_eq!(run.said(0), "55");
    run.aim([200, 40]);
    let words = common::light(CHART_HIGHLIGHT_FOREGROUND);
    let near = |run: &Run| {
        settle(&run.seen, 50.0);
        let all = run.all(0);
        let tags = all.iter().filter(|s| s.alpha > 0.5 && s.color == words);
        let mut near = tags.filter(|s| (s.middle()[0] - 200.0).abs() < 20.0);
        near.next().and_then(|s| s.text.clone())
    };
    let first = near(&run).expect("its own tag is at the row");
    // The rows pass under a pointer that rests.
    run.app.press("label:Next").unwrap();
    run.rest();
    assert_ne!(near(&run), Some(first), "the row there now");
}

page_of!(
    PlainPage,
    sales(1).child(chart_bar()),
    sales(1).child(chart_bar()).child(chart_highlight()),
    sales(2).child(chart_line()),
    sales(2).child(chart_line()).child(chart_highlight()),
);

#[test]
fn a_chart_that_says_nothing_has_the_same_light() {
    let run = Run::of::<PlainPage>();
    for (plain, told) in [(0, 1), (2, 3)] {
        let at = |i: usize| {
            let [_, y] = run.all(i)[0].at;
            let (said, [left, top, right, bottom]) = run.tag(i).unwrap();
            (said, [left, top - y, right, bottom - y].map(f32::round))
        };
        assert_eq!(at(plain), at(told));
        let count = |i: usize| (lit_bars(&run.all(i)).len(), shines(&run.all(i)));
        assert_eq!(count(plain), count(told));
    }
}

page_of!(
    TurnedPage,
    sales(1)
        .y_scale(Some(ChartScale::Linear {
            domain: Some([0.0, 100.0]),
            reverse: true,
        }))
        .child(chart_line()),
);

#[test]
fn where_less_is_higher_the_least_is_lit() {
    let run = Run::of::<TurnedPage>();
    assert_eq!(run.said(0), "Thu 0");
}

page_of!(
    BelowPage,
    aims(
        piled(
            [[-10.0, -5.0], [0.0, -50.0], [-3.0, -4.0]],
            chart_bar().stack("s")
        ),
        [[250, 40]]
    ),
    piled(
        [[-10.0, -5.0], [-50.0, 0.0], [-3.0, -4.0]],
        chart_bar().stack("s")
    ),
    piled(
        [[-10.0, -5.0], [-50.0, 0.0], [-3.0, -4.0]],
        chart_area().stack("s")
    ),
    piled(
        [[-10.0, -5.0], [0.0, 0.0], [-3.0, -4.0]],
        chart_bar().stack("s")
    ),
);

#[test]
fn a_zero_in_a_stack_is_not_its_total() {
    let mut run = Run::of::<BelowPage>();
    assert_eq!(run.said(0), "\u{2212}7");
    run.aim([250, 40]);
    assert_eq!(run.said(0), "\u{2212}50");
    assert_eq!(run.said(1), "\u{2212}7");
    assert_eq!(run.said(2), "Wed \u{2212}7");
    assert_eq!(run.said(3), "0", "there is no more than that in the row");
}

page_of!(
    NoSuchRowPage,
    sales(1)
        .child(chart_line())
        .child(chart_end_label())
        .child(chart_highlight().row("Sun")),
    sales(1)
        .child(chart_bar())
        .child(chart_brush().default_value(Some(ChartBrushValue::new(3, 4))))
        .child(chart_highlight().row("Sun")),
);

#[test]
fn a_row_that_is_not_there_counts_as_left_out() {
    let run = Run::of::<NoSuchRowPage>();
    assert_eq!(run.said(0), "72", "the newest, which the end label says");
    assert_eq!(run.tag(1), None, "the stretch is the answer");
}

page_of!(
    SharedPage,
    aims(
        sales(2).child(chart_bar()).child(chart_tooltip()),
        [[150, 100]]
    ),
    sales(1).child(chart_line()).child(chart_end_label()),
);

#[test]
fn what_says_the_value_too_has_no_tag_beside_it() {
    let mut run = Run::of::<SharedPage>();
    assert_eq!(run.said(0), "90");
    // The tooltip says all of the row's.
    run.app.hover("label:Chart 0 >> label:150,100").unwrap();
    run.rest();
    settle(&run.seen, 50.0);
    assert_eq!(run.tag(0), None);
    let lit = lit_bars(&run.all(0));
    assert_eq!(lit.len(), 1, "its bar is lit all the same");
    run.away();
    settle(&run.seen, 100.0);
    assert_eq!(run.said(0), "90");
    // The newest value is what is lit, and its own tag says it.
    assert_eq!(run.said(1), "72");
    assert!(!shines(&run.all(1)), "not the highest");
}

fn brushed(mark: impl IntoElement) -> ChartElement {
    let brush = chart_brush().default_value(Some(ChartBrushValue::new(1, 2)));
    aims(sales(1).child(mark).child(brush), [[450, 60]])
}

page_of!(BrushedPage, brushed(chart_bar()));
page_of!(BrushedLinePage, brushed(chart_line()));

#[test]
fn the_rows_in_a_brush_are_lit_and_those_outside_are_not() {
    let lit = common::light(CHART_HIGHLIGHT).unwrap();
    for bars in [true, false] {
        let mut run = match bars {
            true => Run::of::<BrushedPage>(),
            false => Run::of::<BrushedLinePage>(),
        };
        assert_eq!(run.tag(0), None, "the stretch is the answer");
        let all = run.all(0);
        // Cut to the stretch.
        let cut = all.iter().filter_map(|s| s.drawing.as_ref()).any(|d| {
            let clips = d.ops.iter().any(|op| matches!(op, CanvasOp::Clip(..)));
            let is = |op: &CanvasOp| match op {
                CanvasOp::FillStyle(Paint::Color(c)) => bars && c.0 == lit,
                CanvasOp::StrokeStyle(Paint::Color(c)) => !bars && c.0 == lit,
                _ => false,
            };
            clips && d.ops.iter().any(is)
        });
        assert!(cut);
        let seen = run.seen.lock().unwrap();
        assert!(seen.masks.values().all(Vec::is_empty), "nothing is dimmed");
        drop(seen);
        // And the row the user is on says its value.
        run.aim([450, 60]);
        assert!(run.said(0).ends_with("72"), "{}", run.said(0));
    }
}

fn readings() -> ChartElement {
    let (at, level) = (vec![0.0, 22.0, 95.0], vec![96.0, 91.0, 68.0]);
    chart()
        .data(Rows::from_columns(
            3,
            [("t".into(), at), ("a".into(), level)],
        ))
        .x("t")
        .series(vec![ChartSeries::new("a", "a")])
        .child(chart_line())
}

page_of!(
    NumbersPage,
    readings().x_scale(Some(ChartScale::Linear {
        domain: None,
        reverse: false,
    })),
    readings(),
);

#[test]
fn a_place_on_a_scale_is_no_name() {
    let run = Run::of::<NumbersPage>();
    assert_eq!(run.said(0), "96");
    // A year, say, is one.
    assert_eq!(run.said(1), "0 96");
}

page_of!(
    AcrossPage,
    sales(3)
        .layout(Axis::Vertical)
        .child(chart_axis().placement(Placement::Left))
        .child(chart_bar().stack("s")),
);

#[test]
fn bars_that_lie_across_leave_room_for_the_tag() {
    let run = Run::of::<AcrossPage>();
    let (said, tag) = run.tag(0).unwrap();
    assert_eq!(said, "155");
    let all = run.all(0);
    let ends = all.iter().filter(|s| s.drawing.is_some());
    assert!(ends.count() > 0);
    let bar = lit_bars(&all)[0].0;
    assert!(tag[0] > bar[2] + 7.0 && tag[2] <= 500.0, "{tag:?} {bar:?}");
}

fn bars_and_line(h: ChartHighlightElement) -> ChartElement {
    let bars = sales(2).child(chart_bar().series_key("a"));
    bars.child(chart_line().series_key("b")).child(h)
}

page_of!(
    LinePage,
    aims(bars_and_line(chart_highlight()), [[250, 40]]),
    bars_and_line(
        chart_highlight()
            .scope(ChartHighlightScope::Series)
            .series_key(Some("a".into()))
    ),
    sales(2).child(chart_line()),
);

/// In the light's own color a line would be gone over a lit bar.
#[test]
fn a_line_over_a_lit_bar_has_the_color_for_what_is_on_it() {
    let mut run = Run::of::<LinePage>();
    run.rest();
    let now = |run: &Run, i: usize| {
        let all = run.all(i);
        let bars: Vec<_> = lit_bars(&all).into_iter().map(|b| b.0).collect();
        (lines_over(&all), bars)
    };
    let (at_rest, bars) = now(&run, 0);
    assert_eq!(at_rest.len(), 1, "the row it rests on: {at_rest:?}");
    assert_eq!(at_rest, bars);
    run.aim([250, 40]);
    let (there, bars) = now(&run, 0);
    assert_eq!(there, bars, "the row the user is on");
    assert!(there[0][0] > at_rest[0][0], "{there:?} {at_rest:?}");
    let (all, bars) = now(&run, 1);
    assert!(all.len() > 3, "every bar of a lit series: {all:?}");
    assert_eq!(all, bars);
    assert_eq!(now(&run, 2).0, Vec::<[f32; 4]>::new(), "no bars");
}
