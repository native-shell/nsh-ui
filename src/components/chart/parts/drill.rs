//! Which rows are open: the app's path, or the chart's own, led through what
//! the app's function says is inside each row, and the row the user asked to
//! open before its rows were there.

use nsh_core::{
    AccessibilityActionDef, EventKind, EventPayload,
    element::Listener,
    keymap::{OverFocused, When},
};

use super::*;

/// The keys of the rows from the outermost level in.
type Path = Vec<SharedString>;

type Give = dyn Fn(&[SharedString]) -> Option<Rows>;

/// The rows inside the row at a path of a [`Chart`] (TS `(path: string[]) =>
/// T[] | null`): `None` while they are not loaded, none at all where the row
/// does not open. The path has the keys of the rows, the outermost first. A
/// function of the app's in JS is called in the next JS turn.
#[derive(Clone)]
pub struct ChartDrilldown(Of);

#[derive(Clone)]
enum Of {
    /// Behind an `Rc` of its own: clones of a prop are the same function, a
    /// function set again is another.
    Js(Rc<Callback<Path, Option<Rows>>>),
    Rust(Rc<Give>),
}

impl ChartDrilldown {
    /// The rows `f` gives a path (Rust). It may read signals: the chart asks
    /// again when they change.
    pub fn from_fn(f: impl Fn(&[SharedString]) -> Option<Rows> + 'static) -> Self {
        Self(Of::Rust(Rc::new(f)))
    }
}

impl fmt::Debug for ChartDrilldown {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(match self.0 {
            Of::Js(_) => "Js",
            Of::Rust(_) => "Rust",
        })
    }
}

/// The same function.
impl PartialEq for ChartDrilldown {
    fn eq(&self, other: &Self) -> bool {
        match (&self.0, &other.0) {
            (Of::Js(a), Of::Js(b)) => Rc::ptr_eq(a, b),
            (Of::Rust(a), Of::Rust(b)) => Rc::ptr_eq(a, b),
            _ => false,
        }
    }
}

impl JsValue for ChartDrilldown {
    fn ts_type(_types: &mut TsTypes) -> String {
        "((path: string[]) => T[] | null)".into()
    }

    fn from_js(value: JsIn<'_>) -> Result<Self, PropError> {
        match value.kind() {
            JsKind::Function => <Callback<Path, Option<Rows>> as Arg>::from_js(value)
                .map(|f| Self(Of::Js(Rc::new(f)))),
            _ => Err(value.expected("a function of a path")),
        }
    }

    fn to_js<'a>(&self, host: &'a dyn JsHost) -> Result<JsOwned<'a>, PropError> {
        // A function stays the app's: it is not handed back.
        Ok(JsOwned::new(host, host.undefined()))
    }
}

/// What the user did to open a row of a [`Chart`], or to go back
/// (`onDrilldownPathChange`'s `reason`).
#[derive(Debug, Clone, Copy, PartialEq, Eq, PropEnum)]
#[non_exhaustive]
pub enum ChartDrilldownReason {
    /// A row was pressed, or opened by a screen reader's action.
    Press,
    /// Return, on the row the keys are on.
    Key,
    /// Escape, the Android back button, or a screen reader's action for back.
    Cancel,
}

/// What is inside a row, as far as the app has said.
#[derive(Debug, Clone, PartialEq)]
pub(super) enum Inside {
    /// Nothing: it does not open.
    Nothing,
    /// The app does not have the rows yet.
    Later,
    /// The app's function has not answered.
    Unknown,
    Rows(Rows),
}

impl Inside {
    fn of(rows: Option<Rows>) -> Self {
        match rows {
            None => Self::Later,
            Some(rows) if rows.is_empty() => Self::Nothing,
            Some(rows) => Self::Rows(rows),
        }
    }

    pub(super) fn opens(&self) -> bool {
        matches!(self, Self::Rows(_))
    }
}

/// The keys of a level's rows: what tells them apart, and what a path names
/// them by.
pub(super) enum Keys<'a> {
    /// Numbers are told apart as they are, without a text for each.
    Numbers(&'a [f64]),
    Texts(Rc<[SharedString]>),
    /// A Rust function of the index, which counts in the rows shown.
    Calls(Rc<dyn Fn(usize) -> SharedString>),
    /// The app's function has not answered.
    Unknown,
}

fn hash(of: impl FnOnce(&mut DefaultHasher)) -> u64 {
    let mut hasher = DefaultHasher::new();
    of(&mut hasher);
    hasher.finish()
}

/// `id`, of a row inside row `around`: a key counts within its level.
fn within(id: u64, around: Option<u64>) -> u64 {
    match around {
        Some(row) => hash(|h| (row, id).hash(h)),
        None => id,
    }
}

impl<'a> Keys<'a> {
    /// The field `key` of `rows`, else what `x` names them by; `said`, the
    /// answers of a JS function.
    pub(super) fn of(
        key: Option<ChartRowKey>,
        x: RowText,
        rows: &'a Rows,
        said: impl FnOnce() -> Option<Rc<[SharedString]>>,
    ) -> Self {
        let by = key.map_or(x, |ChartRowKey(field)| RowText::Key(field));
        match by {
            RowText::Key(field) => match rows.column(&field) {
                Some(all) if !all.iter().any(|n| n.is_nan()) => Self::Numbers(all),
                _ => {
                    let texts = RowText::Key(field).texts_now(rows).unwrap_or_default();
                    Self::Texts(texts.iter().cloned().collect())
                }
            },
            RowText::Rust(f) => Self::Calls(f),
            RowText::Js(_) => said().map_or(Self::Unknown, Self::Texts),
        }
    }

    /// The key of row `i`.
    pub(super) fn text(&self, i: usize) -> Option<SharedString> {
        match self {
            Self::Numbers(all) => all.get(i).map(|n| number_text(*n)),
            Self::Texts(all) => all.get(i).cloned(),
            Self::Calls(f) => Some(f(i)),
            Self::Unknown => None,
        }
    }

    /// Each row's id: what tells it from the others when the rows change. The
    /// same key twice is told apart by its order.
    pub(super) fn ids(&self, len: usize, around: Option<u64>) -> Rc<[u64]> {
        let text = |t: &str| hash(|h| t.hash(h));
        let mut ids: Vec<u64> = match self {
            Self::Numbers(all) => all
                .iter()
                .map(|n| hash(|h| (n + 0.0).to_bits().hash(h)))
                .collect(),
            Self::Texts(all) => (0..len)
                .map(|i| text(all.get(i).map_or("", |t| t)))
                .collect(),
            Self::Calls(f) => (0..len).map(|i| text(&f(i))).collect(),
            Self::Unknown => vec![text(""); len],
        };
        let mut seen = HashMap::with_capacity(ids.len());
        for one in &mut ids {
            let count = seen.entry(*one).or_insert(0_u32);
            *count += 1;
            if *count > 1 {
                *one = hash(|h| (*one, *count).hash(h));
            }
            *one = within(*one, around);
        }
        ids.into()
    }

    /// The first row called `name`.
    fn find(&self, name: &str) -> Option<usize> {
        match self {
            Self::Numbers(all) => {
                let n: f64 = name.parse().ok()?;
                all.iter().position(|v| *v == n && number_text(*v) == name)
            }
            Self::Texts(all) => all.iter().position(|t| **t == *name),
            Self::Calls(_) | Self::Unknown => None,
        }
    }
}

/// A level: its rows, and the row they are inside of; none, the app's `data`.
#[derive(Debug, Clone, PartialEq)]
pub(super) struct Level {
    pub(super) rows: Rows,
    pub(super) row: Option<Around>,
}

/// An open row.
#[derive(Debug, Clone, PartialEq)]
pub(super) struct Around {
    pub(super) id: u64,
    key: SharedString,
    /// Its name on its level; its key, where that is not known here.
    name: SharedString,
    /// Its index in its level, where that can be told from here.
    index: Option<usize>,
}

/// What the way along a path waits for.
#[derive(Debug, Clone, PartialEq)]
enum Need {
    /// The names of these rows.
    Names(Rows),
    /// The rows inside the row at this path.
    Rows(Path),
}

/// The answers of a JS function.
#[derive(Default, PartialEq)]
struct Known {
    of: Option<ChartDrilldown>,
    rows: HashMap<Path, Option<Rows>>,
}

/// How many answers are kept: each has the rows of a level.
const KEPT: usize = 200;

/// The names a JS function gave the rows of the levels around, newest last.
pub(super) type Named = Rc<Vec<(RowText, Rows, Rc<[SharedString]>)>>;

/// A row the user asked to open whose rows are not there.
#[derive(Debug, Clone, PartialEq)]
struct Wish {
    path: Path,
    row: usize,
    reason: ChartDrilldownReason,
    /// The path then: on another one, late rows open nothing.
    from: Path,
}

/// What a chart takes for its levels from its props.
#[derive(Clone, Copy)]
pub(super) struct Asked {
    pub(super) drilldown: Prop<Option<ChartDrilldown>>,
    pub(super) path: Prop<Option<Vec<SharedString>>>,
    pub(super) row_key: Prop<Option<ChartRowKey>>,
    pub(super) x: Prop<RowText>,
}

/// The levels of a chart.
#[derive(Clone, Copy)]
pub(super) struct Drill {
    asked: Asked,
    /// Rows may open.
    pub(super) on: Memo<bool>,
    own: Signal<Path>,
    /// The path last reported, until the app has answered it.
    told: Signal<Option<Path>>,
    /// Those open, the outermost first; the last one is shown.
    levels: Memo<Rc<[Level]>>,
    /// The open rows, the outermost first.
    pub(super) open: Memo<Rc<[Around]>>,
    /// An answer is missing on the way along the path.
    pub(super) waits: Memo<bool>,
    known: Signal<Rc<Known>>,
    wish: Signal<Option<Wish>>,
    /// Opens the row at a place in the plot, once its press layer is there.
    press: Stored<Option<Rc<Pressed>>>,
}

type Pressed = dyn Fn(Point<Points>);

/// Whether the same rows are open.
pub(super) fn same(a: &[Around], b: &[Around]) -> bool {
    a.iter().map(|r| r.id).eq(b.iter().map(|r| r.id))
}

impl Drill {
    /// A press at `at` in the plot, from what lies over the press layer.
    pub(super) fn pressed(self, at: Point<Points>) {
        if let Some(press) = self.press.with(|p| p.clone()) {
            press(at);
        }
    }

    /// The levels over `top`, the rows of the app's `data`; none but that in a
    /// stream (`live`).
    pub(super) fn new(
        asked: Asked,
        first: Vec<SharedString>,
        top: Memo<Rows>,
        live: impl Fn() -> bool + Copy + 'static,
        named: Signal<Named>,
    ) -> Self {
        let warned = stored(false);
        let on = computed(move || {
            let there = asked.drilldown.with(Option::is_some);
            if there && live() && !warned.replace(true) {
                log::warn!("a `live` `Chart` has no `drilldown`");
            }
            there && !live()
        });
        let (own, known) = (signal(first), signal(Rc::<Known>::default()));
        let target = move || asked.path.get().unwrap_or_else(|| own.get());
        let find = move || -> Result<Rc<[Level]>, Need> {
            let mut levels = vec![Level {
                rows: top.get(),
                row: None,
            }];
            if !on.get() {
                return Ok(levels.into());
            }
            let mut path = Vec::new();
            for key in target() {
                let Some(Level { rows, row }) = levels.last().cloned() else {
                    break;
                };
                let around = row.map(|r| r.id);
                let x = asked.x.get();
                let said = || {
                    named.with(|all| {
                        let is = |(of, r, _): &&(RowText, Rows, _)| *of == x && *r == rows;
                        all.iter().find(is).map(|(.., names)| names.clone())
                    })
                };
                let field = asked.row_key.get();
                let (index, id) = match Keys::of(field.clone(), x.clone(), &rows, said) {
                    Keys::Unknown => return Err(Need::Names(rows)),
                    // It names the rows shown, which these may not be: whether
                    // there is such a row, the app's `drilldown` says.
                    Keys::Calls(_) => (None, within(hash(|h| (*key).hash(h)), around)),
                    keys => match keys.find(&key) {
                        Some(i) => (Some(i), keys.ids(rows.len(), around)[i]),
                        None => break,
                    },
                };
                // Without a `rowKey` a row's key is its name.
                let name = match field.and(index) {
                    Some(i) => match Keys::of(None, x.clone(), &rows, said) {
                        Keys::Unknown => return Err(Need::Names(rows)),
                        Keys::Calls(_) => None,
                        names => names.text(i),
                    },
                    None => None,
                };
                path.push(key.clone());
                let rows = match inside(asked.drilldown, known, &path) {
                    Inside::Unknown => return Err(Need::Rows(path)),
                    Inside::Nothing | Inside::Later => break,
                    Inside::Rows(rows) => rows,
                };
                levels.push(Level {
                    rows,
                    row: Some(Around {
                        id,
                        name: name.unwrap_or_else(|| key.clone()),
                        key,
                        index,
                    }),
                });
            }
            Ok(levels.into())
        };
        let found = computed(find);
        let last = stored(None::<Rc<[Level]>>);
        let levels = computed(move || match found.get() {
            Ok(levels) => {
                last.replace(Some(levels.clone()));
                levels
            }
            // What is shown stays until the answer is there.
            Err(_) => last.get().unwrap_or_else(|| {
                Rc::from([Level {
                    rows: top.get(),
                    row: None,
                }])
            }),
        });
        let need = computed(move || found.with(|f| f.as_ref().err().cloned()));
        effect(move || {
            let (Some(need), x) = (need.get(), asked.x.get()) else {
                return;
            };
            match need {
                Need::Rows(path) => ask(asked.drilldown.get(), known, vec![path]),
                Need::Names(rows) => {
                    spawn(async move {
                        let names = x.texts(&rows).await;
                        keep_names(named, x, rows, names.iter().cloned().collect());
                    });
                }
            }
        });
        let this = Self {
            asked,
            on,
            own,
            told: signal(None),
            levels,
            open: computed(move || {
                levels.with(|all| all.iter().filter_map(|l| l.row.clone()).collect())
            }),
            waits: computed(move || need.with(Option::is_some)),
            known,
            wish: signal(None),
            press: stored(None),
        };
        effect(move || {
            // The path is another one: what was asked for before is over.
            let to = target();
            untracked(|| {
                if this.wish.with(|w| w.as_ref().is_some_and(|w| w.from != to)) {
                    this.wish.set(None);
                }
            });
        });
        this
    }

    /// The path the chart is at.
    fn path(&self) -> Path {
        self.open
            .with(|all| all.iter().map(|r| r.key.clone()).collect())
    }

    /// The name of the row around those shown.
    pub(super) fn name(&self) -> SharedString {
        let last = |all: &Rc<[Around]>| all.last().map(|r| r.name.clone());
        self.open.with(last).unwrap_or_default()
    }

    /// The rows shown.
    pub(super) fn rows(&self) -> Rows {
        let last = |all: &Rc<[Level]>| all.last().map(|l| l.rows.clone());
        self.levels.with(last).unwrap_or_default()
    }

    /// The id of the row around those shown.
    pub(super) fn around(&self) -> Option<u64> {
        self.open.with(|all| all.last().map(|r| r.id))
    }

    /// The path of the row called `key` among those shown.
    fn path_to(&self, key: SharedString) -> Path {
        let mut path = self.path();
        path.push(key);
        path
    }

    /// Asks what is inside the row the user is on, whose key `key` gives, and
    /// what is inside the one to be opened.
    pub(super) fn follow(
        &self,
        key: impl Fn() -> Option<SharedString> + Copy + 'static,
        change: impl Fn(Vec<SharedString>, ChartDrilldownReason) + Copy + 'static,
        waits: impl Fn(usize) + 'static,
    ) -> Memo<Inside> {
        let this = *self;
        let (known, of) = (this.known, this.asked.drilldown);
        let here = computed(move || {
            let key = key().filter(|_| this.on.get())?;
            Some(this.path_to(key))
        });
        effect(move || {
            let wish = this.wish.with(|w| w.as_ref().map(|w| w.path.clone()));
            let (of, here) = (of.get(), here.get());
            let paths: Vec<Path> = here.into_iter().chain(wish).collect();
            // Rows that were not there may be by now: the app is asked again
            // when the user comes to the row, but not by its own answer.
            let new = |path: &Path| {
                known.with_untracked(|k| {
                    k.of != of || !k.rows.get(path).is_some_and(Option::is_some)
                })
            };
            ask(of.clone(), known, paths.into_iter().filter(new).collect());
        });
        let last = stored(None::<(Path, Inside)>);
        let there = computed(move || {
            let Some(path) = here.get() else {
                return Inside::Nothing;
            };
            match inside(of, known, &path) {
                // Another function says the same for as long as it takes it to
                // answer.
                Inside::Unknown => last.with(|last| match last {
                    Some((of, was)) if *of == path => was.clone(),
                    _ => Inside::Unknown,
                }),
                now => {
                    last.replace(Some((path, now.clone())));
                    now
                }
            }
        });
        effect(move || {
            let Some(wish) = this.wish.get() else { return };
            match inside(of, known, &wish.path) {
                Inside::Rows(_) => untracked(|| {
                    this.wish.set(None);
                    this.go(wish.path, wish.reason, change);
                }),
                Inside::Nothing => untracked(|| this.wish.set(None)),
                Inside::Later => untracked(|| waits(wish.row)),
                Inside::Unknown => {}
            }
        });
        there
    }

    /// The user opens `row`, called `key`: now, or once its rows are there.
    fn open(&self, row: usize, key: SharedString, reason: ChartDrilldownReason) {
        let wish = Wish {
            path: self.path_to(key),
            row,
            reason,
            from: self
                .asked
                .path
                .get_untracked()
                .unwrap_or_else(|| self.own.get_untracked()),
        };
        self.wish.set(Some(wish));
    }

    /// The user no longer wants the row that is not there yet.
    fn forget(&self) {
        if self.wish.with_untracked(Option::is_some) {
            self.wish.set(None);
        }
    }

    /// The path a level up; none at the outermost one. The path the app has
    /// just been told counts, so that no press of a key is lost to its answer.
    fn up(&self) -> Option<Path> {
        let mut path = self.told.get().unwrap_or_else(|| self.path());
        path.pop().map(|_| path)
    }

    /// The path is `to` from here on: the app is told, and the chart's own is
    /// that at once.
    fn go(
        &self,
        to: Path,
        reason: ChartDrilldownReason,
        change: impl Fn(Vec<SharedString>, ChartDrilldownReason),
    ) {
        change(to.clone(), reason);
        if self.asked.path.with_untracked(Option::is_none) {
            self.own.set(to);
            return;
        }
        let told = self.told;
        told.set(Some(to));
        after_answer(move || told.set(None));
    }
}

/// What the app says is inside the row at `path`.
fn inside(
    of: Prop<Option<ChartDrilldown>>,
    known: Signal<Rc<Known>>,
    path: &[SharedString],
) -> Inside {
    match of.get() {
        None => Inside::Nothing,
        Some(ChartDrilldown(Of::Rust(f))) => Inside::of(f(path)),
        of => known.with(|known| match known.rows.get(path) {
            Some(rows) if known.of == of => Inside::of(rows.clone()),
            _ => Inside::Unknown,
        }),
    }
}

/// Asks a JS function for the rows at `paths`: its answers end with the run of
/// the effect that asks.
fn ask(of: Option<ChartDrilldown>, known: Signal<Rc<Known>>, paths: Vec<Path>) {
    let Some(ChartDrilldown(Of::Js(f))) = &of else {
        return;
    };
    if paths.is_empty() {
        return;
    }
    let answers: Vec<_> = paths
        .into_iter()
        .map(|path| (path.clone(), f.call_async(path)))
        .collect();
    spawn(async move {
        let mut got = Vec::with_capacity(answers.len());
        for (path, answer) in answers {
            // One that throws has no rows for now.
            got.push((path, answer.await.unwrap_or_default()));
        }
        let mut all = known.with_untracked(|k| match k.of == of && k.rows.len() < KEPT {
            true => k.rows.clone(),
            false => HashMap::new(),
        });
        all.extend(got);
        known.set(Rc::new(Known { of, rows: all }));
    });
}

/// Keeps the names of `rows`: of the levels around, and of the one shown.
pub(super) fn keep_names(named: Signal<Named>, x: RowText, rows: Rows, names: Rc<[SharedString]>) {
    let mut all = named.with_untracked(|n| (**n).clone());
    all.retain(|(of, r, _)| *of == x && *r != rows);
    // Deeper than any chart goes.
    let more = all.len().saturating_sub(15);
    all.drain(..more);
    all.push((x, rows, names));
    named.set(Rc::new(all));
}

/// Where the keys, or a screen reader's step, take the user.
#[derive(Debug, Clone, Copy, PartialEq)]
pub(super) enum Step {
    Previous,
    Next,
    First,
    Last,
}

/// What the user does.
#[derive(Debug, Clone, Copy, PartialEq)]
pub(super) enum Act {
    Step(Step),
    /// Opens a row: the one the user is on, or the one at an index.
    Open(Option<usize>, ChartDrilldownReason),
    Back,
}

/// What the user is on a row with.
#[derive(Debug, Clone, Copy, PartialEq)]
pub(super) enum By {
    Mouse,
    Finger,
    Keys,
}

/// Where the user is on a chart.
#[derive(Clone, Copy)]
pub(super) struct User {
    pub(super) interactive: Prop<bool>,
    /// The plot has the keyboard focus.
    pub(super) focused: Signal<bool>,
    /// The mouse over the plot, for the row under it when others come there.
    pub(super) over: Stored<Option<Point<Points>>>,
    pub(super) by: Stored<By>,
}

impl User {
    /// The user came to row `row` while the rows `then` were open: the row they
    /// are on now, of the `len` shown. `under`, the row at a place.
    pub(super) fn row(
        self,
        (row, then): (usize, &[Around]),
        drill: Drill,
        len: usize,
        names: Names,
        under: impl Fn(Point<Points>) -> Option<usize>,
    ) -> Option<usize> {
        let now = drill.open.get();
        if same(then, &now) && row < len {
            return Some(row);
        }
        match self.by.get() {
            By::Mouse => self.over.get().and_then(under),
            By::Finger => None,
            By::Keys if same(then, &now) => None,
            By::Keys => {
                // Back at the row they were in, else at the first one.
                let back = then.len() > now.len() && same(&then[..now.len()], &now);
                let shut = then.get(now.len()).filter(|_| back);
                let named = |r: &Around| (0..len).find(|i| names.get(*i).as_ref() == Some(&r.name));
                let shut = shut.and_then(|r| r.index.or_else(|| named(r)));
                shut.filter(|i| *i < len).or((len > 0).then_some(0))
            }
        }
    }

    /// Hears the focus come to `plot` and go: `leave` takes the user off the
    /// row, where only the keys were on it.
    pub(super) fn focus<B: ComponentBuilder>(self, plot: B, leave: impl Fn() + 'static) -> B {
        let on = move |_: &EventPayload| self.focused.set(true);
        let off = move |_: &EventPayload| {
            self.focused.set(false);
            if self.over.with(|o| o.is_none()) {
                leave();
            }
        };
        plot.__listen(EventKind::Focus, Listener::from(on))
            .__listen(EventKind::Blur, Listener::from(off))
    }
}

/// What the user does. `land` puts them on a row, or on none; `name` is the
/// chart's.
pub(super) fn hands(
    chart: ChartContext,
    user: User,
    name: Prop<Option<SharedString>>,
    change: impl Fn(Vec<SharedString>, ChartDrilldownReason) + Copy + 'static,
    land: impl Fn(Option<usize>) + Copy + 'static,
) -> impl Fn(Act) + Copy + 'static {
    let (drill, hovered) = (chart.drill, chart.hovered);
    let placed = move |i: &usize| row_at(chart, *i).is_some();
    let len = move || chart.rows.with(Rows::len);
    let before = stored(None::<Rc<[Around]>>);
    effect(move || {
        let now = drill.open.get();
        // The level the chart starts with is no news, however late it comes.
        if before.with(|b| b.is_none()) && drill.waits.get() {
            return;
        }
        let was = before.replace(Some(now.clone()));
        if was.is_some_and(|was| !same(&was, &now)) {
            untracked(|| announce_for_accessibility(level_words(chart, name)));
        }
    });
    effect(move || {
        if !user.interactive.get() && drill.on.get() {
            untracked(|| {
                drill.forget();
                if hovered.get().is_some() {
                    land(None);
                }
            });
        }
    });
    move |act| {
        untracked(|| match act {
            Act::Step(step) => {
                user.by.replace(By::Keys);
                let (on, len) = (hovered.get(), len());
                let mut after = on.map_or(0, |i| i + 1)..len;
                let mut until = 0..on.unwrap_or(len).min(len);
                let to = match step {
                    Step::First => (0..len).find(placed),
                    Step::Last => (0..len).rev().find(placed),
                    Step::Next => after.find(placed).or(on),
                    Step::Previous => until.rfind(placed).or(on),
                };
                if to != on {
                    land(to);
                }
            }
            Act::Open(row, reason) => {
                let row = row.or(hovered.get());
                if let Some((row, key)) = row.and_then(|i| Some((i, chart.names.key(i)?))) {
                    drill.open(row, key, reason);
                }
            }
            Act::Back => {
                drill.forget();
                match drill.up() {
                    Some(path) => drill.go(path, ChartDrilldownReason::Cancel, change),
                    None if hovered.get().is_some() => land(None),
                    None => {}
                }
            }
        });
    }
}

/// The keys of a chart whose rows open, while it has the focus, and Android's
/// Back while a row is open. `nsh/base` binds the arrows and Escape too, but for
/// the row it was on last, which may be one of another level.
pub(super) fn keys(chart: ChartContext, user: User, act: impl Fn(Act) + Copy + 'static) {
    let (drill, hovered) = (chart.drill, chart.hovered);
    let takes = computed(move || drill.on.get() && user.interactive.get());
    let active = computed(move || takes.get() && user.focused.get());
    let on = computed(move || active.get() && hovered.with(Option::is_some));
    let inside = computed(move || drill.open.with(|all| !all.is_empty()));
    let bind = move |key: &str, repeat: bool, what: Act| {
        let options = KeyOptions {
            when: When::NotEditing,
            repeat,
            for_focus: true,
            over_focused: OverFocused::Always,
            ..KeyOptions::default()
        };
        on_key_with(key, options, move |_| act(what));
    };
    effect(move || {
        if !active.get() {
            return;
        }
        let back = !chart.vertical.get() && chart.row_place.get().reverse;
        let (left, right) = match back {
            true => (Step::Next, Step::Previous),
            false => (Step::Previous, Step::Next),
        };
        bind("left", true, Act::Step(left));
        bind("right", true, Act::Step(right));
        bind("home", false, Act::Step(Step::First));
        bind("end", false, Act::Step(Step::Last));
    });
    effect(move || {
        if on.get() {
            bind("enter", false, Act::Open(None, ChartDrilldownReason::Key));
        }
    });
    effect(move || {
        if on.get() || active.get() && inside.get() {
            bind("escape", false, Act::Back);
        }
    });
    effect(move || {
        if takes.get() && inside.get() {
            on_back_press(move || {
                act(Act::Back);
                true
            });
        }
    });
}

/// What takes a press on the plot, under all that is drawn there: only where rows
/// open, so that a press elsewhere is of what is around the chart.
pub(super) fn press(
    chart: ChartContext,
    user: User,
    act: impl Fn(Act) + Copy + 'static,
    under: impl Fn(Point<Points>) -> Option<usize> + Copy + 'static,
    plot: ElementRef,
) -> impl IntoElement {
    let takes = move || chart.drill.on.get() && user.interactive.get();
    let press = move |at: Point<Points>| {
        if !untracked(takes) {
            return;
        }
        let mouse = user.over.with(|o| o.is_some());
        user.by.replace(if mouse { By::Mouse } else { By::Finger });
        // Escape goes back from here.
        if pointer() && !user.focused.get_untracked() {
            plot.focus();
        }
        let row = untracked(|| under(at));
        act(Act::Open(row, ChartDrilldownReason::Press));
    };
    chart.drill.press.replace(Some(Rc::new(press)));
    when(takes, move || {
        layer()
            .pointer_events(PointerEvents::Auto)
            .focusable(false)
            .style_with(move |s| match chart.inside.with(Inside::opens) {
                true => s.cursor(Cursor::Pointer),
                false => s,
            })
            .on_press(move |e: &PressEvent| press(e.position))
    })
}

/// The chart's name, and after it the open rows'.
pub(super) fn label(chart: ChartContext, name: Prop<Option<SharedString>>) -> Option<SharedString> {
    let open = chart.drill.open.get();
    if open.is_empty() {
        return name.get();
    }
    let open = open.iter().map(|r| r.name.clone());
    let all: Vec<_> = name.get().into_iter().chain(open).collect();
    Some(all.join(", ").into())
}

/// What a screen reader says when other rows are there.
fn level_words(chart: ChartContext, name: Prop<Option<SharedString>>) -> String {
    let open = chart.drill.open.get();
    let path: Vec<_> = match open.is_empty() {
        true => name.get().into_iter().collect(),
        false => open.iter().map(|r| r.name.clone()).collect(),
    };
    let count = chart.rows.with(Rows::len).to_string();
    let words = labels::text(Label::ChartLevel).replace("{count}", &count);
    match path.is_empty() {
        // A chart without a name.
        true => words.replace("{path}, ", "").replace("{path}", ""),
        false => words.replace("{path}", &path.join(", ")),
    }
}

/// The actions of a screen reader on a chart whose rows open.
pub(super) fn actions(chart: ChartContext, user: User) -> Vec<AccessibilityActionDef> {
    if !chart.drill.on.get() || !user.interactive.get() {
        return Vec::new();
    }
    let action = |name: &str, label: Option<Label>| AccessibilityActionDef {
        name: name.into(),
        label: label.map(|l| (*labels::text(l)).into()),
    };
    // On a phone, activating what has no such action taps its middle: a row
    // the user is not on.
    let mut all = vec![action("activate", None)];
    let here = chart.hovered.with(Option::is_some);
    if here && chart.inside.with(|i| *i != Inside::Nothing) {
        all.push(action("open", Some(Label::ChartOpen)));
    }
    if chart.drill.open.with(|all| !all.is_empty()) {
        all.push(action("back", Some(Label::ChartBack)));
    }
    all
}

/// What the action `name` does, of these and of `nsh/base`'s, which steps from
/// the row it was on last.
pub(super) fn action(chart: ChartContext, user: User, name: &str) -> Option<Act> {
    if !chart.drill.on.get_untracked() || !user.interactive.get_untracked() {
        return None;
    }
    Some(match name {
        "increment" => Act::Step(Step::Next),
        "decrement" => Act::Step(Step::Previous),
        "activate" | "open" => Act::Open(None, ChartDrilldownReason::Press),
        "back" => Act::Back,
        _ => return None,
    })
}
