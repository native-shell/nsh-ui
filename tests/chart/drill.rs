//! Rows that open into the rows inside them. As in [`motion`](super::motion) a
//! page has a chart that moves and one with `animated={false}` of the same
//! state, whose `drilldownPath` is where the other one went.

use nsh_core::{EventKind, EventPayload, MouseEvent, PayloadValue};
use nsh_ui::{ChartDrilldown, ChartEvent};

use super::{
    motion::{Dice, busy, lines_in, moment, picture, same, wait},
    *,
};
use nsh_core::platform::Os;

const KEYS: [&str; 2] = ["v", "w"];

#[derive(Debug, Clone, Copy, PartialEq)]
enum Mark {
    Bar,
    Piled,
    Cut,
    Line,
    Area,
    PiledArea,
}

const MARKS: [Mark; 6] = [
    Mark::Bar,
    Mark::Piled,
    Mark::Cut,
    Mark::Line,
    Mark::Area,
    Mark::PiledArea,
];

#[derive(Debug, Clone, PartialEq)]
struct State {
    mark: Mark,
    vertical: bool,
    live: bool,
    interactive: bool,
    /// Only the first chart is `interactive`: Back is of the newest that is.
    alone: bool,
    /// The app's path; the chart's own without one.
    path: Option<Vec<&'static str>>,
    first: Vec<&'static str>,
    /// What is in row 4 is there.
    loaded: bool,
    /// Nothing is in row 4, after all.
    emptied: bool,
    /// Times every value of the outermost rows and of what is in them.
    times: f64,
    /// In the default look, the highest row lit.
    lit: bool,
}

const fn first() -> State {
    State {
        mark: Mark::Bar,
        vertical: false,
        live: false,
        interactive: true,
        alone: false,
        path: None,
        first: Vec::new(),
        loaded: false,
        emptied: false,
        times: 1.0,
        lit: false,
    }
}

/// The rows inside the one at `path`: 1 has parts that add up, each with parts
/// of its own; those of 2 are means; 3 has none; those of 4 come later; 5 is
/// below 0; the parts of 6 have both signs; 7 is 0 and 8 no value, with parts.
fn inside(path: &[&str], loaded: bool) -> Option<Vec<[f64; 2]>> {
    let shares = |[v, w]: [f64; 2], shares: &[f64]| {
        let all: f64 = shares.iter().sum();
        shares.iter().map(|s| [v * s / all, w * s / all]).collect()
    };
    let top = vec![
        [240.0, 120.0],
        [300.0, 90.0],
        [180.0, 60.0],
        [260.0, 130.0],
        [-120.0, -60.0],
        [50.0, 20.0],
        [0.0, 0.0],
        [f64::NAN, f64::NAN],
    ];
    Some(match path {
        [] => top,
        ["1"] => shares(top[0], &[3.0, 1.0, 2.0, 4.0]),
        ["1", inner] => {
            let of = inside(&["1"], loaded)?;
            let row = inner.parse::<usize>().ok().and_then(|i| of.get(i - 1));
            shares(*row?, &[1.0, 2.0, 1.0])
        }
        ["2"] => vec![[310.0, 80.0], [290.0, 100.0], [300.0, 90.0]],
        ["4"] if loaded => shares(top[3], &[2.0, 1.0, 1.0]),
        ["4"] => return None,
        ["5"] => shares(top[4], &[1.0, 1.0, 3.0]),
        ["6"] => vec![[80.0, 10.0], [-30.0, 10.0]],
        ["7"] => vec![[10.0, 15.0], [20.0, 15.0]],
        ["8"] => vec![[10.0, 15.0], [20.0, 15.0], [30.0, 15.0]],
        _ => Vec::new(),
    })
}

fn rows_of(all: &[[f64; 2]], times: f64) -> Rows {
    let column = |i: usize| all.iter().map(|r| r[i] * times).collect::<Vec<_>>();
    let x: Vec<f64> = (1..=all.len()).map(|i| i as f64).collect();
    let columns = [
        ("x".into(), x),
        ("v".into(), column(0)),
        ("w".into(), column(1)),
    ];
    Rows::from_columns(all.len(), columns)
}

/// A test's page: what it shows, and what its first chart said.
struct Page {
    state: Mutex<State>,
    log: Mutex<Vec<String>>,
}

type Shared = &'static Page;

fn chart_of(
    page: Shared,
    label: &'static str,
    now: Signal<State>,
    path: Signal<Vec<SharedString>>,
) -> impl IntoElement {
    let moves = label == "Moves";
    let marks = dynamic(move || match now.with(|s| s.mark) {
        Mark::Bar => chart_bar().into_element(),
        Mark::Piled => chart_bar().stack("s").into_element(),
        Mark::Cut => chart_bar()
            .variant(ChartBarVariant::Segmented)
            .into_element(),
        Mark::Line => chart_line().into_element(),
        Mark::Area => chart_area().into_element(),
        Mark::PiledArea => chart_area().stack("s").into_element(),
    });
    let c = nsh_ui::chart()
        .variant(move || match now.with(|s| s.lit) {
            true => ChartVariant::Default,
            false => ChartVariant::Colored,
        })
        .data(move || {
            let times = now.with(|s| s.times);
            rows_of(&inside(&[], false).unwrap(), times)
        })
        .series(KEYS.map(|k| ChartSeries::new(k, k)).to_vec())
        .layout(move || {
            if now.with(|s| s.vertical) {
                Axis::Vertical
            } else {
                Axis::Horizontal
            }
        })
        .live(move || now.with(|s| s.live))
        .interactive(move || now.with(|s| s.interactive && (moves || !s.alone)))
        .animated(moves)
        .accessibility_label(label)
        .drilldown(ChartDrilldown::from_fn(move |path| {
            let (loaded, times) = now.with(|s| (s.loaded, s.times));
            let path: Vec<&str> = path.iter().map(|k| &**k).collect();
            if path == ["4"] && now.with(|s| s.emptied) {
                return Some(rows_of(&[], times));
            }
            Some(rows_of(&inside(&path, loaded)?, times))
        }))
        .drilldown_path(move || match moves {
            true => now.with(|s| Some(s.path.as_ref()?.iter().map(|k| (*k).into()).collect())),
            false => Some(path.get()),
        })
        .default_drilldown_path(move || -> Vec<SharedString> {
            now.with(|s| s.first.iter().map(|k| (*k).into()).collect())
        })
        .on_hover_change(move |e: &Option<u32>| {
            if moves {
                page.log.lock().unwrap().push(format!("hover {e:?}"));
            }
        })
        .on_drilldown_path_change(move |e: &ChartEvent| {
            if let ChartEvent::DrilldownPathChange(to, why) = e
                && moves
            {
                let words = format!("{} {why:?}", to.join("/"));
                page.log.lock().unwrap().push(words);
                path.set(to.clone());
            }
        })
        .child(chart_grid())
        .child(chart_axis().placement(Placement::Left))
        .child(chart_axis())
        .child(marks)
        .child(chart_tooltip());
    view().test_id(label).child(c)
}

fn drill_page(page: Shared) -> impl IntoElement {
    let now = signal(page.state.lock().unwrap().clone());
    let start = |s: &State| s.path.clone().unwrap_or_else(|| s.first.clone());
    let path = signal(
        now.with_untracked(start)
            .into_iter()
            .map(Into::into)
            .collect(),
    );
    view()
        .w(px(600.0))
        .child(chart_of(page, "Moves", now, path))
        .child(chart_of(page, "Still", now, path))
        .child(view().label("Next").size(px(10.0)).on_press(move || {
            let to = page.state.lock().unwrap().clone();
            if let Some(to) = &to.path {
                path.set(to.iter().map(|k| (*k).into()).collect());
            }
            now.set(to);
        }))
}

/// A page of its own for each test: they run at the same time.
macro_rules! page_of {
    ($page:ident, $state:ident) => {
        static $state: Page = Page {
            state: Mutex::new(first()),
            log: Mutex::new(Vec::new()),
        };

        #[component]
        fn $page() -> impl IntoElement {
            drill_page(&$state)
        }
    };
}

/// A page on its way: the app, what it showed, and which views take presses.
struct Run {
    app: Headless,
    seen: Arc<Mutex<Seen>>,
    page: Shared,
}

impl Run {
    fn new<C: Component<Props = ()>>(page: Shared, to: impl FnOnce(&mut State)) -> Self {
        Self::on::<C>(Os::MacOs, page, to)
    }

    fn on<C: Component<Props = ()>>(os: Os, page: Shared, to: impl FnOnce(&mut State)) -> Self {
        to(&mut page.state.lock().unwrap());
        let (mut app, seen) = watched_on::<C>(os, 1200.0);
        app.pause_clock().unwrap();
        Self { app, seen, page }
    }

    /// The state is another one now.
    fn turn(&mut self, to: impl FnOnce(&mut State)) {
        to(&mut self.page.state.lock().unwrap());
        self.app.press("label:Next").unwrap();
    }

    /// What was said since the last time.
    fn said(&self) -> Vec<String> {
        std::mem::take(&mut self.page.log.lock().unwrap())
    }

    /// What was said of the path.
    fn paths(&self) -> Vec<String> {
        let mut said = self.said();
        said.retain(|s| !s.starts_with("hover"));
        said
    }

    fn plot(&self) -> (String, Size<Points>) {
        let plot = plot_of("Moves");
        let size = bounds(&self.app, &plot).size;
        (plot, size)
    }

    /// Where row `i` of `n` is in the plot.
    fn at(&self, i: usize, n: usize) -> Point<Points> {
        let (size, share) = (self.plot().1, (i as f32 + 0.5) / n as f32);
        match self.page.state.lock().unwrap().vertical {
            true => point(size.width / 2.0, size.height * share),
            false => point(size.width * share, size.height / 2.0),
        }
    }

    /// The view under the marks that takes the presses, if there is one.
    fn layer(&self) -> Option<NodeId> {
        let seen = self.seen.lock().unwrap();
        let nodes = self.app.screen().layout_nodes();
        let chart = nodes.iter().find(|n| n.test_id.as_deref() == Some("Moves"));
        let mut within = vec![chart?.id];
        for n in &nodes {
            if within.contains(&n.parent) {
                within.push(n.id);
                if seen.presses.contains(&n.id) {
                    return Some(n.id);
                }
            }
        }
        None
    }

    /// The mouse comes over row `i` of `n`, on both charts.
    fn hover(&mut self, i: usize, n: usize) {
        let at = self.at(i, n);
        for kind in [EventKind::MouseEnter, EventKind::MouseMove] {
            self.mouse(kind, at);
        }
    }

    fn leave(&mut self) {
        self.mouse(EventKind::MouseLeave, Point::default());
    }

    fn mouse(&mut self, kind: EventKind, at: Point<Points>) {
        for chart in ["Moves", "Still"] {
            let plot = self.app.screen().id(&plot_of(chart)).unwrap();
            let event = MouseEvent::new(at, at, Default::default(), None);
            let control = self.app.engine().control();
            control.dispatch_event(plot, kind, EventPayload::Mouse(event));
        }
        // The mouse's moves come with the frames.
        self.app.run_for(Duration::from_millis(17)).unwrap();
    }

    /// The mouse presses row `i` of `n`.
    fn press(&mut self, i: usize, n: usize) {
        self.hover(i, n);
        let at = self.at(i, n);
        let layer = self.layer().expect("a layer that takes presses");
        self.app.press_at(&format!("view:{layer:?}"), at).unwrap();
    }

    fn key(&mut self, key: &str) {
        self.app.press_key(key).unwrap();
    }

    /// A key on the first chart, which the mouse is over.
    fn key_on_chart(&mut self, key: &str) {
        self.key("Tab");
        self.key(key);
    }

    /// The actions a screen reader has on the chart, besides a stepper's: name
    /// and words.
    fn own_actions(&self) -> Vec<String> {
        let plot = self.app.screen().id(&self.plot().0).unwrap();
        let mut all = self.seen.lock().unwrap().actions[&plot].clone();
        all.retain(|a| !["increment", "decrement"].contains(&&**a));
        all
    }

    /// A screen reader's action on the chart.
    fn act(&mut self, name: &str) {
        let payload = EventPayload::Map(vec![("actionName", PayloadValue::Str(name.into()))]);
        let plot = self.app.screen().id(&self.plot().0).unwrap();
        let kind = EventKind::AccessibilityAction;
        self.app
            .engine()
            .control()
            .dispatch_event(plot, kind, payload);
        self.app.run_for(Duration::from_millis(1)).unwrap();
    }

    /// Everything is where it goes, and that is what the other chart shows.
    fn rests(&mut self, what: &str) {
        wait(&mut self.app, 3_000);
        settle(&self.seen, 1e6);
        same(&self.app, &self.seen, what);
    }

    /// The chart's name, and its value.
    fn reads(&self) -> (String, String) {
        let read = self.app.screen().accessibility(Some(&self.plot().0));
        let read = read.unwrap().unwrap();
        (read.name, read.value.unwrap_or_default())
    }

    /// What was announced since the last time.
    fn announced(&mut self) -> Vec<String> {
        std::mem::take(&mut self.seen.lock().unwrap().said)
    }
}

fn plot_of(chart: &str) -> String {
    format!("id:{chart} >> role:image >> nth=0")
}

page_of!(PressPage, PRESS);

#[test]
fn a_press_opens_a_row_and_escape_goes_back_a_level() {
    let mut run = Run::new::<PressPage>(&PRESS, |_| {});
    run.rests("at first");
    run.press(0, 8);
    assert_eq!(run.said(), ["hover Some(0)", "1 Press", "hover Some(0)"]);
    wait(&mut run.app, 60);
    let half = picture(&run.app, &run.seen, "Moves");
    assert_ne!(half, picture(&run.app, &run.seen, "Still"), "it moves");
    run.rests("open");
    run.press(1, 4);
    assert_eq!(run.said(), ["hover Some(1)", "1/2 Press", "hover Some(1)"]);
    run.rests("two levels in");
    run.key("Escape");
    assert_eq!(run.said()[0], "1 Cancel");
    run.rests("back in the first");
    run.key("Escape");
    assert_eq!(run.said()[0], " Cancel");
    run.rests("back at the outermost");
    // There Escape leaves the row.
    run.key("Escape");
    assert_eq!(run.said(), ["hover None"]);
}

/// Every kind of mark, both layouts, all the way in and back, and back again
/// in the middle of it.
fn there_and_back(run: &mut Run, mark: Mark, vertical: bool) {
    run.turn(|s| (s.mark, s.vertical) = (mark, vertical));
    let what = format!("{mark:?} {vertical}");
    run.rests(&what);
    for (row, n) in [(0, 4), (1, 3), (4, 3), (5, 2), (6, 2)] {
        run.press(row, 8);
        assert_eq!(run.paths(), [format!("{} Press", row + 1)], "{what}");
        run.rests(&format!("{what}: row {row} open"));
        let level = format!("{}, {n} rows", row + 1);
        assert_eq!(
            run.announced(),
            [level.clone(), level],
            "{what}: both charts"
        );
        run.key("Escape");
        assert_eq!(run.paths(), [" Cancel"], "{what}");
        wait(&mut run.app, 90);
        run.press(row, 8);
        wait(&mut run.app, 130);
        run.key("Escape");
        run.said();
        run.rests(&format!("{what}: row {row} shut"));
        run.announced();
    }
    run.press(0, 8);
    run.press(1, 4);
    assert_eq!(run.paths(), ["1 Press", "1/2 Press"], "{what}");
    run.rests(&format!("{what}: two levels at once"));
    run.key("Escape");
    run.key("Escape");
    assert_eq!(run.paths(), ["1 Cancel", " Cancel"], "{what}");
    run.rests(&format!("{what}: two levels back at once"));
    run.announced();
}

page_of!(UprightPage, UPRIGHT);
page_of!(SidePage, SIDE);

#[test]
fn every_kind_of_mark_opens_and_closes() {
    let mut run = Run::new::<UprightPage>(&UPRIGHT, |_| {});
    for mark in MARKS {
        there_and_back(&mut run, mark, false);
    }
}

#[test]
fn bars_that_lie_across_open_and_close() {
    let mut run = Run::new::<SidePage>(&SIDE, |_| {});
    for mark in &MARKS[..3] {
        there_and_back(&mut run, *mark, true);
    }
}

page_of!(SidesPage, SIDES);

/// While other labels move the plot's edge and the rows beside the open one go
/// out over it, an area ends upright there: its line and its lower edge at one
/// place.
#[test]
fn an_areas_sides_are_upright_on_the_way() {
    let mut run = Run::new::<SidesPage>(&SIDES, |s| (s.mark, s.times) = (Mark::Area, 5.0));
    for (mark, path) in [
        (Mark::Area, vec!["1"]),
        (Mark::Area, Vec::new()),
        (Mark::PiledArea, vec!["1"]),
        (Mark::PiledArea, Vec::new()),
    ] {
        run.turn(|s| s.mark = mark);
        wait(&mut run.app, 2_000);
        run.turn(|s| s.path = Some(path.clone()));
        for i in 0..40 {
            let all = moment(&mut run.app, &run.seen, "Moves");
            let mut areas = 0;
            for line in lines_in(&all) {
                // An area's edge goes along the rows and back.
                let end = |p: &&(f32, f32)| p.0;
                let last = line.iter().map(|p| end(&p)).fold(f32::MIN, f32::max);
                let turn = line.iter().position(|p| p.0 == last).unwrap();
                if line.len() < 10 || turn + 2 > line.len() || line[turn + 1..].len() < 2 {
                    continue;
                }
                areas += 1;
                let (up, down) = (line[turn], line[turn + 1]);
                let (first, back) = (line[0], line[line.len() - 1]);
                for (a, b) in [(up, down), (first, back)] {
                    assert!(
                        (a.0 - b.0).abs() < 0.05,
                        "{mark:?} to {path:?}, frame {i}: {a:?} and {b:?}"
                    );
                }
            }
            assert_eq!(areas, 2, "{mark:?} to {path:?}, frame {i}");
        }
    }
}

page_of!(LatePage, LATE);

/// Row 4 is asked for before what is in it is there.
#[test]
fn a_row_opens_once_its_rows_are_there() {
    let mut run = Run::new::<LatePage>(&LATE, |_| {});
    run.press(3, 8);
    assert_eq!(run.said(), ["hover Some(3)"], "still whole and hovered");
    run.rests("it waits");
    run.turn(|s| s.loaded = true);
    assert_eq!(
        run.said(),
        ["4 Press", "hover Some(1)"],
        "it opens by itself"
    );
    run.rests("they came");
    run.act("back");
    run.said();

    // Escape takes it back, and so does another path.
    run.turn(|s| s.loaded = false);
    run.press(3, 8);
    run.key("Escape");
    run.turn(|s| s.loaded = true);
    assert_eq!(run.paths(), Vec::<String>::new(), "taken back");
    run.turn(|s| s.loaded = false);
    run.press(3, 8);
    run.press(0, 8);
    run.turn(|s| s.loaded = true);
    assert_eq!(run.paths(), ["1 Press"], "only the one asked for last");
    run.rests("the other one");
    run.act("back");
    run.turn(|s| s.loaded = false);
    run.press(3, 8);
    run.turn(|s| s.interactive = false);
    run.turn(|s| s.loaded = true);
    assert_eq!(run.paths(), [" Cancel"], "nobody opens a row now");
    assert!(run.layer().is_none(), "nor is there anything to press");
}

page_of!(ShutPage, SHUT);

#[test]
fn a_row_with_nothing_in_it_does_not_open() {
    let mut run = Run::new::<ShutPage>(&SHUT, |_| {});
    run.press(2, 8);
    assert_eq!(run.said(), ["hover Some(2)"]);
    assert_eq!(run.reads().1, "3, v 180, w 60", "nor does it say so");
    run.rests("as it was");
    run.hover(0, 8);
    assert_eq!(run.reads().1, "1, v 240, w 120, can be opened");
    // One not there yet does not promise anything.
    run.hover(3, 8);
    assert_eq!(run.reads().1, "4, v 260, w 130");
}

page_of!(PathPage, PATH);

#[test]
fn the_apps_path_shows_the_deepest_level_there_is_and_says_nothing() {
    let mut run = Run::new::<PathPage>(&PATH, |s| s.path = Some(Vec::new()));
    run.rests("the outermost");
    // The app does not follow: the chart stays.
    run.press(0, 8);
    assert_eq!(run.paths(), ["1 Press"]);
    run.turn(|s| s.path = Some(Vec::new()));
    run.rests("where the app has it");
    for (path, name) in [
        (vec!["1", "2"], "Moves, 1, 2"),
        (vec!["1", "2", "3"], "Moves, 1, 2"),
        (vec!["1", "none"], "Moves, 1"),
        (vec!["none", "1"], "Moves"),
        (vec!["3"], "Moves"),
        (vec!["4"], "Moves"),
        (vec!["1"], "Moves, 1"),
        (vec!["2"], "Moves, 2"),
    ] {
        run.turn(|s| s.path = Some(path.clone()));
        run.rests(&format!("{path:?}"));
        assert_eq!(run.reads().0, name, "{path:?}");
    }
    // `null` for now: it opens when they come.
    run.turn(|s| s.path = Some(vec!["4"]));
    run.turn(|s| s.loaded = true);
    run.rests("they came");
    assert_eq!(run.reads().0, "Moves, 4");
    assert_eq!(run.paths(), Vec::<String>::new(), "setting it says nothing");
}

page_of!(FirstPage, FIRST);

#[test]
fn a_chart_starts_with_its_first_rows_open() {
    let mut run = Run::new::<FirstPage>(&FIRST, |s| s.first = vec!["1", "2"]);
    let (a, b) = ("Moves", "Still");
    let [a, b] = [a, b].map(|id| picture(&run.app, &run.seen, id));
    assert_eq!(a, b, "there at once");
    assert!(run.announced().is_empty() && run.said().is_empty());
    // No level around was ever shown: their parts gather all the same.
    run.hover(0, 3);
    run.key_on_chart("Escape");
    wait(&mut run.app, 100);
    let half = picture(&run.app, &run.seen, "Moves");
    assert_ne!(half, picture(&run.app, &run.seen, "Still"));
    run.rests("a level up");
    run.key("Escape");
    run.rests("the outermost");
    assert_eq!(run.paths(), ["1 Cancel", " Cancel"]);
}

page_of!(KeyPage, KEY);

#[test]
fn the_keys_open_a_row_and_stay_on_the_chart() {
    let mut run = Run::new::<KeyPage>(&KEY, |_| {});
    run.key("Tab");
    assert_eq!(run.said(), Vec::<String>::new());
    run.key("ArrowRight");
    run.key("ArrowRight");
    assert_eq!(run.said(), ["hover Some(0)", "hover Some(1)"]);
    run.key("Home");
    run.key("Enter");
    assert_eq!(run.said(), ["hover Some(0)", "1 Key", "hover Some(0)"]);
    assert_eq!(
        run.reads(),
        ("Moves, 1".into(), "1, v 72, w 36, can be opened".into())
    );
    // The keys go on in the rows shown.
    run.key("End");
    run.key("ArrowRight");
    run.key("ArrowLeft");
    assert_eq!(run.said(), ["hover Some(3)", "hover Some(2)"]);
    run.key("Enter");
    assert_eq!(run.said(), ["1/3 Key", "hover Some(0)"]);
    // One level each, back at the row they came through.
    run.key("Escape");
    assert_eq!(run.said(), ["1 Cancel", "hover Some(2)"]);
    run.key("Escape");
    assert_eq!(run.said(), [" Cancel", "hover Some(0)"]);
    run.key("Escape");
    assert_eq!(run.said(), ["hover None"]);
    // Still there.
    run.key("ArrowLeft");
    assert_eq!(run.said(), ["hover Some(7)"]);
    // Escape on a chart without the user on a row still goes back.
    run.key("Home");
    run.key("Enter");
    run.key("Tab");
    run.said();
    assert_eq!(run.reads().1, "", "the focus went");
}

page_of!(ReaderPage, READER);

#[test]
fn a_screen_reader_opens_a_row_and_goes_back() {
    let mut run = Run::new::<ReaderPage>(&READER, |_| {});
    assert_eq!(run.own_actions(), ["activate"]);
    run.act("increment");
    assert_eq!(run.said(), ["hover Some(0)"]);
    assert_eq!(run.own_actions(), ["activate", "open Open"]);
    run.act("open");
    assert_eq!(run.said(), ["1 Press", "hover Some(0)"]);
    assert_eq!(run.announced()[0], "1, 4 rows");
    assert_eq!(run.own_actions(), ["activate", "open Open", "back Back"]);
    // A stepper counts in the rows shown, not from where `nsh/base` was.
    run.act("increment");
    run.act("decrement");
    run.act("decrement");
    assert_eq!(run.said(), ["hover Some(1)", "hover Some(0)"]);
    run.act("back");
    assert_eq!(run.said(), [" Cancel", "hover Some(0)"]);
    assert_eq!(run.announced()[0], "Moves, 8 rows");
    run.act("increment");
    run.act("increment");
    assert_eq!(run.own_actions(), ["activate"], "row 3 has nothing in it");
}

page_of!(LivePage, LIVE);

#[test]
fn a_stream_has_no_rows_to_open() {
    let run = Run::new::<LivePage>(&LIVE, |s| {
        (s.live, s.mark, s.first) = (true, Mark::Line, vec!["1"]);
    });
    assert!(run.layer().is_none());
    assert_eq!(run.reads().0, "Moves");
}

page_of!(SeamPage, SEAM);

/// What shows that a row opens: a cursor on each that does, and on bars the
/// cuts to come, where there will be any.
#[test]
fn a_row_that_opens_shows_it_and_its_seams_only_where_it_cracks() {
    let mut run = Run::new::<SeamPage>(&SEAM, |s| s.loaded = true);
    for mark in MARKS {
        run.turn(|s| s.mark = mark);
        run.leave();
        run.rests("no row");
        // Its words and what marks the row are no part of the marks.
        let drawn = |run: &Run| {
            let mut all = picture(&run.app, &run.seen, "Moves");
            all.retain(|s| s.contains("Fill"));
            all
        };
        let plain = drawn(&run);
        let bars = [Mark::Bar, Mark::Piled].contains(&mark);
        for (row, opens, sums) in [
            (0, true, true),
            (1, true, false),
            (2, false, false),
            (3, true, true),
            (4, true, true),
            (5, true, false),
            (6, true, false),
        ] {
            run.hover(row, 8);
            run.rests(&format!("{mark:?}: over row {row}"));
            let seams = drawn(&run) != plain;
            assert_eq!(seams, bars && sums, "{mark:?}: row {row}");
            let layer = run.layer().unwrap();
            let cursor = run.seen.lock().unwrap().cursors.get(&layer).copied();
            let hand = cursor == Some(Cursor::Pointer);
            assert_eq!(hand, opens, "{mark:?}: row {row} {cursor:?}");
        }
        run.leave();
        run.rests("no row again");
        assert_eq!(drawn(&run), plain, "{mark:?}: the seams are gone");
    }
}

/// A signal of the chart's written in an effect has the graph run once more, and
/// a debug build of every app says so.
fn wrote_in_an_effect() -> Vec<String> {
    let mut all = common::warnings();
    all.retain(|w| w.contains("written in an effect") && w.contains("components/chart"));
    all
}

page_of!(QuietPage, QUIET);

#[test]
fn no_signal_is_written_in_an_effect() {
    assert_eq!(wrote_in_an_effect(), Vec::<String>::new());
    let mut run = Run::new::<QuietPage>(&QUIET, |_| {});
    // Seams, an opening and a way back.
    run.hover(0, 8);
    run.rests("seams");
    run.press(0, 8);
    run.key("Escape");
    // A row waited for that turns out to have nothing in it.
    run.press(3, 8);
    run.turn(|s| s.emptied = true);
    run.rests("nothing in it");
    assert_eq!(wrote_in_an_effect(), Vec::<String>::new());
}

page_of!(OddPage, ODD);

#[test]
fn a_row_that_does_not_add_up_is_logged_once() {
    let ours = || {
        let mut all = common::warnings();
        all.retain(|w| w.contains("without a crack"));
        all
    };
    ours();
    let mut run = Run::new::<OddPage>(&ODD, |_| {});
    run.press(0, 8);
    run.key("Escape");
    // Of both signs, but a sum.
    run.press(5, 8);
    run.key("Escape");
    let of_mine = |all: &[String]| all.iter().filter(|w| w.contains("\"2\"")).count();
    let before = of_mine(&ours());
    for _ in 0..3 {
        run.press(1, 8);
        run.key("Escape");
    }
    let all = ours();
    assert!(of_mine(&all) > before, "{all:?}");
    let line = all.iter().find(|w| w.contains("\"2\"")).unwrap();
    assert!(line.contains("900") && line.contains("300"), "{line}");
    let mut once = all.clone();
    once.dedup();
    assert_eq!(once.len(), all.len(), "{all:?}");
}

page_of!(BackPage, BACK);

#[test]
fn androids_back_closes_a_row_and_is_the_apps_at_the_outermost() {
    let mut run = Run::on::<BackPage>(Os::Android, &BACK, |s| s.alone = true);
    let at = run.at(0, 8);
    let layer = format!("view:{:?}", run.layer().unwrap());
    run.app.press_at(&layer, at).unwrap();
    assert_eq!(run.paths(), ["1 Press"]);
    run.rests("open");
    // A finger is on no row once it is up.
    assert_eq!(run.reads(), ("Moves, 1".into(), String::new()));
    let at = run.at(1, 4);
    run.app.press_at(&layer, at).unwrap();
    assert_eq!(run.paths(), ["1/2 Press"]);
    run.app.back().unwrap();
    assert_eq!(run.paths(), ["1 Cancel"]);
    run.app.back().unwrap();
    assert_eq!(run.paths(), [" Cancel"]);
    run.rests("shut");
    // Nothing of the chart's hears it now.
    let _ = run.app.back();
    assert_eq!(run.said(), Vec::<String>::new());
}

page_of!(FingerPage, FINGER);

#[test]
fn a_finger_that_goes_along_the_rows_opens_none() {
    let mut run = Run::on::<FingerPage>(Os::Ios, &FINGER, |_| {});
    let step = run.plot().1.width.0 / 8.0;
    let plot = run.plot().0;
    let by = point(px(step * 2.0), px(0.0));
    run.app.drag(&plot, by, DragOptions::default()).unwrap();
    let said = run.said();
    assert!(said.iter().any(|s| s.starts_with("hover Some")), "{said:?}");
    assert_eq!(said.last().unwrap(), "hover None", "{said:?}");
    assert!(said.iter().all(|s| s.starts_with("hover")), "{said:?}");
}

page_of!(DicePageA, DICE_A);
page_of!(DicePageB, DICE_B);
page_of!(DicePageC, DICE_C);
page_of!(DicePageD, DICE_D);

#[test]
fn a_hundred_ways_in_and_out_end_right() {
    in_and_out::<DicePageA>(&DICE_A, false, 0x9e37_79b9_7f4a_7c15);
}

#[test]
fn another_hundred_ways_in_and_out_end_right() {
    in_and_out::<DicePageB>(&DICE_B, false, 0xd1b5_4a32_d192_ed03);
}

#[test]
fn a_third_hundred_ways_in_and_out_end_right() {
    in_and_out::<DicePageC>(&DICE_C, false, 0x2545_f491_4f6c_dd1d);
}

#[test]
fn a_hundred_ways_in_and_out_of_a_lit_chart_end_right() {
    in_and_out::<DicePageD>(&DICE_D, true, 0x9e37_79b9_7f4a_7c15);
}

/// Rows that open and close, other values and other marks, most of it in the
/// middle of what came before: no frame is without marks, and what is there at
/// the end is what a chart that does not move shows.
fn in_and_out<C: Component<Props = ()>>(page: Shared, lit: bool, seed: u64) {
    let mut run = Run::new::<C>(page, |s| s.lit = lit);
    let mut dice = Dice(seed);
    let mut path: Vec<String> = Vec::new();
    let mut did = Vec::new();
    let mut opened = 0;
    for round in 0..100 {
        let loaded = page.state.lock().unwrap().loaded;
        let level: Vec<&str> = path.iter().map(|k| &**k).collect();
        let rows = inside(&level, loaded).map_or(0, |r| r.len());
        let what = dice.roll(10);
        match what {
            0..=3 if rows > 0 => run.press(dice.roll(rows as u64) as usize, rows),
            4..=6 => run.act("back"),
            7 => run.turn(|s| s.mark = MARKS[dice.roll(6) as usize]),
            8 => run.turn(|s| s.times = dice.roll(9) as f64 / 2.0 + 0.5),
            _ => run.turn(|s| s.loaded = !s.loaded),
        }
        for said in run.paths() {
            let to = said.split(' ').next().unwrap();
            path = to
                .split('/')
                .filter(|k| !k.is_empty())
                .map(Into::into)
                .collect();
            opened += usize::from(said.ends_with("Press"));
        }
        did.push(format!("{what} {path:?}"));
        for _ in 0..dice.roll(12) + 1 {
            let all = moment(&mut run.app, &run.seen, "Moves");
            assert!(super::motion::draws(&all), "round {round}: {did:?}");
        }
        if round % 4 == 3 {
            // Back to the row under the mouse on both.
            run.leave();
            run.rests(&format!("round {round}: {did:?}"));
            did.clear();
        }
    }
    assert!(opened > 8, "{opened} rows opened");
}

page_of!(RestPage, REST);

#[test]
fn nothing_runs_once_a_row_is_open() {
    let mut run = Run::new::<RestPage>(&REST, |_| {});
    run.press(0, 8);
    assert!(busy(&mut run.app, &run.seen) > 20, "it opens");
    wait(&mut run.app, 2_000);
    // With the seams of the row under the mouse there, too.
    assert_eq!(busy(&mut run.app, &run.seen), 0, "open");
    run.key("Escape");
    wait(&mut run.app, 3_000);
    assert_eq!(busy(&mut run.app, &run.seen), 0, "shut");
    run.app.resume_clock().unwrap();
    let ran = run.app.next_frame(Duration::from_secs(1)).unwrap();
    assert_eq!(ran, Duration::from_secs(1), "no frame is asked for");
}

static BRUSHED: Mutex<Vec<String>> = Mutex::new(Vec::new());

#[component]
fn BrushPage() -> impl IntoElement {
    let note = |what: String| BRUSHED.lock().unwrap().push(what);
    let c = chart()
        .data(rows_of(&inside(&[], true).unwrap()[..6], 1.0))
        .series(KEYS.map(|k| ChartSeries::new(k, k)).to_vec())
        .animated(false)
        .accessibility_label("Brushed")
        .drilldown(ChartDrilldown::from_fn(|path| {
            let path: Vec<&str> = path.iter().map(|k| &**k).collect();
            Some(rows_of(&inside(&path, true)?, 1.0))
        }))
        .on_drilldown_path_change(move |e: &ChartEvent| {
            if let ChartEvent::DrilldownPathChange(to, _) = e {
                note(format!("path {}", to.join("/")));
            }
        })
        .child(chart_bar())
        .child(
            chart_brush()
                .default_value(Some(span(0, 2)))
                .on_change(move |v: &ChartBrushValue| note(format!("{:?}", ends_of(v)))),
        );
    view()
        .w(px(600.0))
        .test_id("Brushed")
        .on_press(move || note("around".into()))
        .child(c)
}

#[test]
fn a_press_on_a_brushed_stretch_opens_a_row_and_a_drag_moves_it() {
    wrote_in_an_effect();
    for os in [Os::MacOs, Os::Ios] {
        let (mut app, _) = watched_on::<BrushPage>(os, 600.0);
        let said = || std::mem::take(&mut *BRUSHED.lock().unwrap());
        let stretch = "label:Range stretch";
        let plot = bounds(&app, &plot_of("Brushed"));
        let share = |app: &Headless| {
            let is = bounds(app, stretch);
            let from = (is.origin.x.0 - plot.origin.x.0) / plot.size.width.0;
            [from, is.size.width.0 / plot.size.width.0].map(|v| (v * 100.0).round())
        };
        let near = |a: [f32; 2], b: [f32; 2]| {
            assert!(
                (a[0] - b[0]).abs() < 4.0 && (a[1] - b[1]).abs() < 6.0,
                "{a:?} {b:?}"
            );
        };
        near(share(&app), [2.5, 45.0]);
        let step = plot.size.width.0 / 6.0;
        let by = point(px(step), px(0.0));
        app.drag(stretch, by, DragOptions::default()).unwrap();
        assert_eq!(said(), ["(1, 3)"], "{os:?}: a drag");
        near(share(&app), [19.0, 45.0]);
        // Its first row, the second of the chart.
        let at = point(px(step / 2.0), px(20.0));
        app.press_at(stretch, at).unwrap();
        app.run_for(Duration::from_millis(50)).unwrap();
        assert_eq!(said(), ["path 2"], "{os:?}: a press");
        near(share(&app), [5.0, 90.0]);
        let by = point(px(20.0), px(0.0));
        app.drag(stretch, by, DragOptions::default()).unwrap();
        assert_eq!(said(), Vec::<String>::new(), "it covers them all");
        // Its own range is there again where it was set.
        app.press_at(stretch, point(px(20.0), px(20.0))).unwrap();
        assert_eq!(said(), Vec::<String>::new(), "a mean has nothing in it");
        if os == Os::MacOs {
            app.press_key("Escape").unwrap();
            assert_eq!(said(), ["path "]);
            near(share(&app), [19.0, 45.0]);
        }
    }
    assert_eq!(wrote_in_an_effect(), Vec::<String>::new());
}

/// Without a `drilldown` a press goes on to whatever is around the chart.
#[test]
fn a_chart_whose_rows_do_not_open_leaves_a_press_alone() {
    #[component]
    fn Around() -> impl IntoElement {
        let pressed = signal(0);
        let one = |on: bool| {
            let c = chart()
                .data(week())
                .x("i")
                .series(vec![ChartSeries::new("v", "Visits")])
                .accessibility_label(if on { "Opens" } else { "Plain" })
                .child(chart_bar());
            match on {
                true => c.drilldown(ChartDrilldown::from_fn(|_| Some(Rows::default()))),
                false => c,
            }
        };
        view()
            .w(px(600.0))
            .on_press(move || pressed.update(|n| *n += 1))
            .child(text(move || format!("pressed {}", pressed.get())))
            .child(one(false))
            .child(one(true))
    }
    let (mut app, seen) = watched_in::<Around>(true, 900.0);
    app.press_at("label:Plain", point(px(100.0), px(50.0)))
        .unwrap();
    assert!(app.screen().shows("pressed 1"), "{}", words(&app));
    assert_eq!(
        seen.lock().unwrap().presses.len(),
        2,
        "the page and one chart"
    );
}

#[test]
fn functions_in_javascript_lead_through_the_levels() {
    let (mut app, seen) = watched_tsx("tests/tsx/chart_drill.tsx", 700.0);
    let read = |app: &Headless| {
        let read = app.screen().accessibility(Some("role:image >> nth=0"));
        let read = read.unwrap().unwrap();
        (read.name, read.value.unwrap_or_default())
    };
    let turn = |app: &mut Headless| app.run_for(Duration::from_millis(60)).unwrap();
    // Where it starts is there at once: no frame of another level before it.
    assert_eq!(read(&app).0, "Load, Month 1");
    let first = seen.lock().unwrap().first.clone().expect("it shows");
    let is = |text: &str| first.iter().any(|t| t == text);
    assert!(is("Day 2") && !is("Month 2"), "{first:?}");
    assert!(seen.lock().unwrap().said.is_empty(), "and says nothing");
    app.press_key("Tab").unwrap();
    app.press_key("ArrowRight").unwrap();
    turn(&mut app);
    assert_eq!(read(&app).1, "Day 1, V 20");
    app.press_key("Escape").unwrap();
    turn(&mut app);
    assert_eq!(
        read(&app),
        ("Load".into(), "Month 1, V 60, can be opened".into())
    );
    // Month 2 is asked for, comes, and opens; by its key, not its name.
    app.press_key("ArrowRight").unwrap();
    turn(&mut app);
    app.press_key("Enter").unwrap();
    turn(&mut app);
    assert_eq!(read(&app), ("Load".into(), "Month 2, V 90".into()));
    app.run_for(Duration::from_millis(2_100)).unwrap();
    assert_eq!(read(&app).0, "Load, Month 2");
    let texts = app.screen().texts();
    assert!(app.screen().shows("|cancel; b|key"), "{texts:?}");
    // Nothing in month 3.
    app.press_key("Escape").unwrap();
    app.press_key("End").unwrap();
    app.press_key("Enter").unwrap();
    app.run_for(Duration::from_millis(2_100)).unwrap();
    assert_eq!(read(&app), ("Load".into(), "Month 3, V 40".into()));
}
