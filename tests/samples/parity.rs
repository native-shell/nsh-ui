//! Holds a page's Rust samples to its TSX ones: what each draws, and what it
//! draws once hovered and pressed.

use std::{
    collections::HashMap,
    fmt::Write,
    fs,
    marker::PhantomData,
    path::{Path, PathBuf},
    sync::{Arc, Mutex},
    time::{Duration, SystemTime},
};

use nsh_core::{
    MountItem, NodeId, Size as Viewport,
    element::{Component, NoEvent, Root, Scope},
    platform::Os,
    prelude::*,
};
use nsh_engine::{Clock, EngineConfig};
use nsh_testing::Headless;

/// One example: its name in `gallery/samples/<page>.ts` and its component as
/// an app's root.
pub(crate) struct Sample {
    pub(crate) name: &'static str,
    pub(crate) root: fn() -> Root,
}

/// `C` where a sample stands: in a view across the window, with room.
pub(crate) struct Stage<C>(PhantomData<C>);

impl<C: Component<Props = ()>> Component for Stage<C> {
    type Props = ();
    type Event = NoEvent;

    fn view((): (), _: Scope<NoEvent>) -> impl IntoElement {
        view().w_full().p_10().child(C::element(()))
    }
}

fn root() -> PathBuf {
    PathBuf::from(env!("CARGO_MANIFEST_DIR"))
}

/// The pages with samples, as Rust modules are named.
pub(crate) fn pages() -> Vec<String> {
    let mut out: Vec<String> = fs::read_dir(root().join("gallery/samples"))
        .unwrap()
        .map(|e| e.unwrap().path())
        .map(|p| p.file_stem().unwrap().to_str().unwrap().replace('-', "_"))
        .collect();
    out.sort();
    out
}

/// The TSX samples of a page, by name, out of the module
/// `website/scripts/samples.ts` writes: `  <name>: {`, then `    tsx: `
/// and a template literal.
fn tsx_samples(page: &str) -> Vec<(String, String)> {
    let path =
        root().join(format!("gallery/samples/{}.ts", page.replace('_', "-")));
    let file = fs::read_to_string(&path).unwrap();
    let mut out = Vec::new();
    let mut rest = file.as_str();
    while let Some(at) = rest.find(": {\n    tsx: `") {
        let name = rest[..at].rsplit(char::is_whitespace).next().unwrap();
        rest = &rest[at + ": {\n    tsx: `".len()..];
        let mut code = String::new();
        let mut chars = rest.char_indices();
        while let Some((i, c)) = chars.next() {
            match c {
                '\\' => code.push(chars.next().unwrap().1),
                '`' => {
                    rest = &rest[i + 1..];
                    break;
                }
                c => code.push(c),
            }
        }
        out.push((name.to_owned(), code));
    }
    assert!(!out.is_empty(), "no samples in {}", path.display());
    out
}

/// A running sample and what its views were last given.
struct Running {
    app: Headless,
    given: Arc<Mutex<HashMap<NodeId, HashMap<&'static str, String>>>>,
}

/// `debug` without the numbers that count what was made before: a view's,
/// and those of a drawing's bound values.
fn unnumbered(debug: &str) -> String {
    let mut out = debug.to_owned();
    for (open, close) in [("NodeId(", ")"), ("slots: [", "]")] {
        let mut kept = String::new();
        let mut rest = out.as_str();
        while let Some(at) = rest.find(open) {
            kept.push_str(&rest[..at + open.len()]);
            rest = &rest[at + open.len()..];
            rest = &rest[rest.find(close).unwrap()..];
        }
        kept.push_str(rest);
        out = kept;
    }
    out
}

impl Running {
    fn start(mut config: EngineConfig, now: SystemTime) -> Running {
        config.viewport = Viewport::new(px(1000.0), px(800.0));
        config.clock = Clock::manual(now);
        config.environment.os = Os::MacOs;
        let mut app = Headless::start(config).unwrap();
        let given: Arc<Mutex<HashMap<NodeId, HashMap<_, _>>>> = Arc::default();
        let seen = given.clone();
        app.observe(move |_, batch| {
            for item in &batch.items {
                let (id, what, value) = match item {
                    MountItem::ViewStyle { id, style } => {
                        (id, "style", format!("{style:?}"))
                    }
                    MountItem::Text { id, text, .. } => {
                        (id, "text", format!("{text:?}"))
                    }
                    MountItem::Canvas { id, drawing } => {
                        (id, "drawing", format!("{drawing:?}"))
                    }
                    MountItem::Image { id, source, .. } => {
                        (id, "image", format!("{source:?}"))
                    }
                    _ => continue,
                };
                let mut seen = seen.lock().unwrap();
                seen.entry(*id)
                    .or_default()
                    .insert(what, unnumbered(&value));
            }
        });
        app.first_render().unwrap();
        Running { app, given }
    }

    /// Every view on screen, a line each: how deep it is, its kind, its
    /// place, then what it was given.
    fn picture(&self) -> Vec<String> {
        let given = self.given.lock().unwrap();
        let mut depths: HashMap<NodeId, usize> = HashMap::new();
        let mut out = Vec::new();
        for node in self.app.screen().layout_nodes() {
            let depth = depths.get(&node.parent).copied().unwrap_or(0);
            depths.insert(node.id, depth + 1);
            let b = node.bounds;
            let mut line = format!(
                "{}{:?} {:.1},{:.1} {:.1}x{:.1}{}",
                "  ".repeat(depth),
                node.kind,
                b.origin.x.0,
                b.origin.y.0,
                b.size.width.0,
                b.size.height.0,
                if node.hidden { " hidden" } else { "" },
            );
            if let Some(given) = given.get(&node.id) {
                for what in ["text", "drawing", "image", "style"] {
                    if let Some(value) = given.get(what) {
                        write!(line, " | {what}: {value}").unwrap();
                    }
                }
            }
            out.push(line);
        }
        out
    }
}

/// Where two pictures first differ, or `None`.
fn difference(tsx: &[String], rust: &[String]) -> Option<String> {
    let at = (0..tsx.len().max(rust.len())).find(|&i| tsx.get(i) != rust.get(i))?;
    let (a, b) = (
        tsx.get(at).map_or("(nothing)", |s| s),
        rust.get(at).map_or("(nothing)", |s| s),
    );
    // A line is long: its head, then from a little before where they part.
    let same = a.chars().zip(b.chars()).take_while(|(a, b)| a == b).count();
    let cut = |s: &str| {
        let head: String = s.trim_start().chars().take(90).collect();
        let part: String =
            s.chars().skip(same.saturating_sub(60)).take(260).collect();
        format!("{head}\n        …{part}")
    };
    Some(format!(
        "view {at} of {} (TSX) and {} (Rust)\n    TSX:  {}\n    Rust: {}",
        tsx.len(),
        rust.len(),
        cut(a),
        cut(b)
    ))
}

/// What is hovered and pressed in a sample, in this order.
const PRESSED: &[&str] = &[
    "role:button",
    "role:checkbox",
    "role:switch",
    "role:radio",
    "role:tab",
    "role:combobox",
    "role:link",
];
/// How many of each.
const EACH: usize = 4;

/// The sample in both languages, or what differs.
fn compare(
    page: &str,
    sample: &Sample,
    tsx: &str,
    now: SystemTime,
) -> Result<(), String> {
    let sets = vec![
        nsh_base::registry(),
        nsh_ui::registry(),
        nsh_icon::registry(),
    ];
    let dir = Path::new(env!("CARGO_TARGET_TMPDIR"))
        .join("samples")
        .join(page);
    fs::create_dir_all(&dir).unwrap();
    let component = tsx
        .rsplit("export function ")
        .next()
        .and_then(|s| s.split('(').next())
        .unwrap();
    let entry = dir.join(format!("{}.tsx", sample.name));
    let code = tsx.replace("\"nsh-icon-lucide\"", "\"./lucide\"");
    fs::write(dir.join("lucide.ts"), lucide()).unwrap();
    fs::write(
        &entry,
        format!(
            "import {{ mount as mountStage, View as Stage }} from \"nsh\";\n{code}\n\
             mountStage(() => <Stage class=\"w-full p-10\"><{component} /></Stage>);\n"
        ),
    )
    .unwrap();
    let bundle = nsh_testing::compile_tsx(&entry, &sets)?;
    let mut a = Running::start(
        EngineConfig {
            ui_sets: sets,
            ..EngineConfig::new(bundle)
        },
        now,
    );
    let mut b = Running::start(EngineConfig::new((sample.root)()), now);
    let same = |a: &Running, b: &Running, when: &str| match difference(
        &a.picture(),
        &b.picture(),
    ) {
        Some(d) => Err(format!("{when}: {d}")),
        None => Ok(()),
    };
    same(&a, &b, "at first")?;
    for role in PRESSED {
        let count = a.app.screen().count(role)?.min(EACH);
        for n in 0..count {
            let at = format!("{role} >> nth={n}");
            for (what, time) in [("hover", 1000), ("press", 600)] {
                let act = |r: &mut Running| {
                    let done = match what {
                        "hover" => r.app.hover(&at),
                        _ => r.app.press(&at),
                    };
                    r.app.run_for(Duration::from_millis(time)).unwrap();
                    done.is_ok()
                };
                let (x, y) = (act(&mut a), act(&mut b));
                if x != y {
                    return Err(format!(
                        "{what} {at}: works in TSX {x}, in Rust {y}"
                    ));
                }
                same(&a, &b, &format!("after {what} {at}"))?;
            }
        }
    }
    Ok(())
}

/// The icons the samples use, as `nsh-icon-lucide` gives them to TSX.
#[allow(deprecated)] // The names the gallery has them by.
fn lucide() -> String {
    use nsh_icon_lucide::Lucide;
    macro_rules! icons {
        ($($name:ident),* $(,)?) => {
            [$((stringify!($name), Lucide::$name.data_uri())),*]
        };
    }
    icons![
        AlignCenter,
        AlignLeft,
        AlignRight,
        Bold,
        Bookmark,
        Calendar,
        CloudOff,
        FileText,
        Heart,
        Inbox,
        Italic,
        LayoutGrid,
        LayoutList,
        Lock,
        Search,
        Star,
        Strikethrough,
        Sun,
        Underline,
        User,
        Volume2,
    ]
    .iter()
    .map(|(name, uri)| format!("export const {name} = {uri:?};\n"))
    .collect()
}

/// Fails with every sample of `page` that is missing or differs.
pub(crate) fn check(page: &str, samples: &[Sample]) {
    let shown = tsx_samples(page);
    let now = SystemTime::now();
    let mut failed = Vec::new();
    for (name, tsx) in &shown {
        match samples.iter().find(|s| s.name == name) {
            None => failed.push(format!("{name}: no Rust")),
            Some(sample) => {
                if let Err(e) = compare(page, sample, tsx, now) {
                    failed.push(format!("{name}: {e}"));
                }
            }
        }
    }
    for s in samples {
        if !shown.iter().any(|(name, _)| name == s.name) {
            failed.push(format!("{}: no such example", s.name));
        }
    }
    assert!(failed.is_empty(), "{page}:\n  {}", failed.join("\n  "));
}
