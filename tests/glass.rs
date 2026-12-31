//! `Glass`, and the popups and buttons a theme's `glass` 1 draws on Liquid
//! Glass: nothing filled over the material, a tint that lets it show, an
//! edge of its own, and what stands in for it on each system.

use std::{
    collections::HashMap,
    sync::{Arc, Mutex},
    time::Duration,
};

use nsh_core::{
    Color, GlassEffect, MountItem, NodeId, Size as Viewport, TransformKind, ViewStyle,
    geometry::Axis,
    platform::{ColorScheme, Os},
    prelude::*,
};
use nsh_engine::EngineConfig;
use nsh_testing::Headless;
use nsh_ui::{
    ButtonVariant, ScopeTokens, Size, ToggleVariant, button, button_group, glass, input, popover,
    selection_bar, slider, switch, tabs, tabs_list, tabs_trigger, theme_scope, toggle,
    toggle_group, toggle_group_item,
};

/// A surface, the buttons on the page and on the surface, and an open
/// popover, in a theme with glass.
#[component]
fn Surfaces() -> impl IntoElement {
    let variants = [
        ButtonVariant::Default,
        ButtonVariant::Secondary,
        ButtonVariant::Outline,
        ButtonVariant::Destructive,
        ButtonVariant::Ghost,
    ];
    let buttons = |ids: [&'static str; 5]| {
        ids.into_iter()
            .zip(variants)
            .map(|(id, variant)| button().test_id(id).variant(variant).child("Go"))
            .collect::<Vec<_>>()
    };
    theme_scope()
        .tokens(ScopeTokens::new().set("glass", 1))
        .child(
            view()
                .items_start()
                .children(buttons([
                    "page-default",
                    "page-secondary",
                    "page-outline",
                    "page-destructive",
                    "page-ghost",
                ]))
                .child(glass().test_id("glass").p(px(8.0)).children(buttons([
                    "on-default",
                    "on-secondary",
                    "on-outline",
                    "on-destructive",
                    "on-ghost",
                ])))
                .child(button().test_id("off").disabled(true).child("Go"))
                .child(
                    nsh_base::toolbar()
                        .disabled(true)
                        .child(button().test_id("off-by-toolbar").child("Go")),
                )
                .child(
                    button()
                        .test_id("invalid")
                        .variant(ButtonVariant::Outline)
                        .invalid(true)
                        .child("Go"),
                )
                .child(
                    glass()
                        .test_id("own")
                        .rounded(px(3.0))
                        .glass_tint_color(Some(rgba(0xff000033).into()))
                        .child("Mine"),
                )
                .child(button_group().child(button().test_id("joined").child("Go")))
                .child(
                    popover()
                        .default_open(true)
                        .trigger(button().child("Open"))
                        .child(view().test_id("in-popover").h(px(20.0)))
                        .child(
                            button()
                                .test_id("popover-secondary")
                                .variant(ButtonVariant::Secondary)
                                .child("Go"),
                        ),
                ),
        )
}

/// The same button and popover with no theme of the app's.
#[component]
fn Flat() -> impl IntoElement {
    view()
        .items_start()
        .child(button().test_id("page-default").child("Go"))
        .child(
            button()
                .test_id("page-outline")
                .variant(ButtonVariant::Outline)
                .child("Go"),
        )
        .child(
            popover()
                .default_open(true)
                .trigger(button().child("Open"))
                .child(view().test_id("in-popover").h(px(20.0))),
        )
}

/// The app and the latest style of each view.
struct Run {
    app: Headless,
    styles: Arc<Mutex<HashMap<NodeId, ViewStyle>>>,
}

fn start<C: Component<Props = ()>>(os: Os, version: u16, scheme: ColorScheme) -> Run {
    let mut config = EngineConfig {
        viewport: Viewport::new(px(800.0), px(900.0)),
        clock: nsh_engine::Clock::manual(std::time::SystemTime::now()),
        ..EngineConfig::new(nsh_testing::windowed_root::<C>())
    };
    config.environment.os = os;
    config.environment.os_version = (version, 0);
    config.environment.color_scheme = scheme;
    let mut app = Headless::start(config).unwrap();
    let styles = Arc::new(Mutex::new(HashMap::new()));
    let seen = styles.clone();
    app.observe(move |_, batch| {
        for item in &batch.items {
            if let MountItem::ViewStyle { id, style } = item {
                seen.lock().unwrap().insert(*id, (**style).clone());
            }
        }
    });
    app.first_render().unwrap();
    app.run_for(Duration::from_millis(400)).unwrap();
    Run { app, styles }
}

impl Run {
    fn style(&self, selector: &str) -> ViewStyle {
        let id = self.app.screen().id(selector).unwrap();
        self.styles.lock().unwrap()[&id].clone()
    }

    /// The popover's panel: what holds its content.
    fn panel(&self) -> ViewStyle {
        let content = self.app.screen().id("id:in-popover").unwrap();
        let panel = self
            .app
            .screen()
            .layout_nodes()
            .iter()
            .find(|n| n.id == content)
            .unwrap()
            .parent;
        self.styles.lock().unwrap()[&panel].clone()
    }
}

fn alpha(Color(color): Color) -> f32 {
    (color & 0xff) as f32 / 255.0
}

fn tint(style: &ViewStyle) -> f32 {
    alpha(style.glass_tint_color.expect("a tint"))
}

fn shadows(style: &ViewStyle) -> Vec<BoxShadow> {
    style
        .effects
        .as_ref()
        .map(|e| e.box_shadows.clone())
        .unwrap_or_default()
}

fn blurred(style: &ViewStyle) -> bool {
    style
        .effects
        .as_ref()
        .is_some_and(|e| !e.backdrop_filters.is_empty())
}

const LIQUID: [(Os, u16); 3] = [(Os::Ios, 26), (Os::MacOs, 27), (Os::Android, 33)];
const SCHEMES: [ColorScheme; 2] = [ColorScheme::Light, ColorScheme::Dark];

#[test]
fn a_surface_shows_the_material_through_a_tint() {
    for (os, version) in LIQUID {
        for scheme in SCHEMES {
            let app = start::<Surfaces>(os, version, scheme);
            for (surface, popup) in [(app.style("id:glass"), false), (app.panel(), true)] {
                assert_eq!(surface.glass_effect, GlassEffect::Regular);
                assert!(!surface.glass_interactive);
                // The system's own: a gray fill is no tint, and the material
                // draws the rim. Only an iOS popup adds a shadow.
                if os == Os::Ios || (os == Os::MacOs && !popup) {
                    assert_eq!(surface.glass_tint_color, None, "{os:?} {scheme:?}");
                    assert_eq!(alpha(surface.background_color), 0.0);
                    // On macOS the hairline NSH cuts off, in light.
                    let own = popup || (os == Os::MacOs && scheme == ColorScheme::Light);
                    assert_eq!(shadows(&surface).len(), usize::from(own));
                    continue;
                }
                // macOS drops the tint in a popup's panel: painted there.
                let (color, other) = if popup && os == Os::MacOs {
                    assert_eq!(surface.glass_tint_color, None);
                    (alpha(surface.background_color), 0.0)
                } else {
                    (tint(&surface), alpha(surface.background_color))
                };
                assert_eq!(other, 0.0, "{os:?} {scheme:?}");
                assert!((0.2..=0.6).contains(&color), "{os:?} {scheme:?}: {color}");
                // A hairline and a lift; the light line of the dark
                // appearance inside the edge, never outside it.
                let dark = scheme == ColorScheme::Dark;
                assert_eq!(shadows(&surface).len(), if dark { 3 } else { 2 });
                assert_eq!(shadows(&surface).iter().any(|l| l.inset), dark);
            }
        }
    }
}

#[test]
fn a_blur_or_the_flat_surface_stands_in_for_glass() {
    let blur = start::<Surfaces>(Os::MacOs, 15, ColorScheme::Light);
    for surface in [blur.style("id:glass"), blur.panel()] {
        assert_eq!(surface.glass_effect, GlassEffect::None);
        assert!(blurred(&surface));
        assert!((0.7..0.9).contains(&alpha(surface.background_color)));
    }
    let none = start::<Surfaces>(Os::Linux, 6, ColorScheme::Light);
    for surface in [none.style("id:glass"), none.panel()] {
        assert!(!blurred(&surface));
        assert_eq!(alpha(surface.background_color), 1.0);
    }
    // A popup's window on Windows blurs nothing behind it.
    let windows = start::<Surfaces>(Os::Windows, 10, ColorScheme::Light);
    assert!(alpha(windows.style("id:glass").background_color) < 1.0);
    assert_eq!(alpha(windows.panel().background_color), 1.0);
}

#[test]
fn a_button_is_glass_in_its_own_color() {
    for (os, version) in LIQUID {
        for scheme in SCHEMES {
            let app = start::<Surfaces>(os, version, scheme);
            for id in ["default", "secondary", "outline", "destructive"] {
                let look = app.style(&format!("id:page-{id}"));
                assert_eq!(look.glass_effect, GlassEffect::Regular, "{id}");
                assert!(look.glass_interactive, "{id}");
                assert_eq!(alpha(look.background_color), 0.0, "{id}");
                assert!(shadows(&look).is_empty(), "{id}");
                if matches!(id, "default" | "destructive") {
                    assert_eq!(tint(&look), 1.0, "{id}");
                } else if os == Os::Android {
                    assert!((0.0..0.5).contains(&tint(&look)), "{id}");
                } else {
                    // Any tint covers the material's rim.
                    assert_eq!(look.glass_tint_color, None, "{id}");
                }
            }
            assert_eq!(app.style("id:page-ghost").glass_effect, GlassEffect::None);
        }
    }
}

#[test]
fn quiet_buttons_on_glass_are_flat() {
    let app = start::<Surfaces>(Os::Ios, 26, ColorScheme::Light);
    for (id, effect) in [
        ("on-default", GlassEffect::Regular),
        ("on-destructive", GlassEffect::Regular),
        ("on-secondary", GlassEffect::None),
        ("on-outline", GlassEffect::None),
        ("joined", GlassEffect::None),
        ("popover-secondary", GlassEffect::None),
    ] {
        assert_eq!(app.style(&format!("id:{id}")).glass_effect, effect, "{id}");
    }
    // A disabled one does not answer presses, whoever disabled it.
    for id in ["id:off", "id:off-by-toolbar"] {
        let off = app.style(id);
        assert_eq!(off.glass_effect, GlassEffect::Regular, "{id}");
        assert!(!off.glass_interactive, "{id}");
        // Half of the material is no material: only the label fades.
        assert_eq!(off.opacity, 1.0, "{id}");
    }
}

/// A disabled main button loses its color, as the system's: gray on iOS,
/// plain glass on macOS.
#[test]
fn a_disabled_main_button_loses_its_color() {
    let ios = start::<Surfaces>(Os::Ios, 26, ColorScheme::Light);
    assert_eq!(
        ios.style("id:off").glass_tint_color,
        Some(Color(0x82828270))
    );
    let mac = start::<Surfaces>(Os::MacOs, 27, ColorScheme::Light);
    assert_eq!(mac.style("id:off").glass_tint_color, None);
}

#[test]
fn a_glass_button_shows_its_states() {
    let mut app = start::<Surfaces>(Os::MacOs, 26, ColorScheme::Light);
    // Only an invalid one draws its edge; the width is the same.
    let (rest, invalid) = (app.style("id:page-outline"), app.style("id:invalid"));
    assert_eq!(alpha(rest.borders.colors[0]), 0.0);
    assert!(alpha(invalid.borders.colors[0]) > 0.0);
    assert_eq!(rest.borders.widths, invalid.borders.widths);
    // The pointer lights the tint, with nothing painted over the glass.
    let rest = app.style("id:page-secondary");
    app.app.hover("id:page-secondary").unwrap();
    app.app.run_for(Duration::from_millis(400)).unwrap();
    let lit = app.style("id:page-secondary");
    assert_ne!(lit.glass_tint_color, rest.glass_tint_color);
    assert_eq!(alpha(lit.background_color), 0.0);
}

#[test]
fn the_apps_style_wins() {
    let app = start::<Surfaces>(Os::Ios, 26, ColorScheme::Light);
    let own = app.style("id:own");
    assert_eq!(own.glass_tint_color, Some(Color(0xff000033)));
    assert_eq!(own.border_radius, px(3.0));
}

#[test]
fn without_the_token_nothing_changes() {
    let app = start::<Flat>(Os::MacOs, 27, ColorScheme::Light);
    for look in [app.style("id:page-default"), app.panel()] {
        assert_eq!(look.glass_effect, GlassEffect::None);
        assert!(!blurred(&look));
        assert_eq!(alpha(look.background_color), 1.0);
    }
    // The edges and the lift of the flat look.
    for look in [app.style("id:page-outline"), app.panel()] {
        assert!(look.borders.widths.top > px(0.0));
        assert!(!shadows(&look).is_empty());
    }
}

#[test]
fn buttons_stay_flat_where_there_is_no_glass() {
    for (os, version) in [(Os::MacOs, 15), (Os::Linux, 6), (Os::Web, 0)] {
        let app = start::<Surfaces>(os, version, ColorScheme::Light);
        let look = app.style("id:page-default");
        assert_eq!(look.glass_effect, GlassEffect::None);
        assert_eq!(alpha(look.background_color), 1.0);
    }
}

/// The controls that are not buttons, in a theme with glass.
#[component]
fn Controls() -> impl IntoElement {
    let on = signal(false);
    let segments = |id: &'static str| {
        tabs().default_value("a").child(
            tabs_list()
                .test_id(id)
                .child(tabs_trigger().value("a").child("Day"))
                .child(tabs_trigger().value("b").child("Week")),
        )
    };
    theme_scope()
        .tokens(ScopeTokens::new().set("glass", 1))
        .child(
            view()
                .items_start()
                .child(segments("segments"))
                .child(
                    toggle()
                        .test_id("toggle")
                        .variant(ToggleVariant::Outline)
                        .child("Bold"),
                )
                .child(toggle().test_id("quiet-toggle").child("Bold"))
                .child(
                    toggle_group()
                        .test_id("row")
                        .variant(ToggleVariant::Outline)
                        .default_value(vec!["b".into()])
                        .child(toggle_group_item().test_id("row-a").value("a").child("A"))
                        .child(toggle_group_item().test_id("row-b").value("b").child("B")),
                )
                .child(
                    button_group()
                        .test_id("group")
                        .child(
                            button()
                                .test_id("group-quiet")
                                .variant(ButtonVariant::Outline)
                                .child("Copy"),
                        )
                        .child(button().test_id("group-main").child("Save")),
                )
                .child(
                    switch()
                        .test_id("switch")
                        .checked(on)
                        .on_change(move |v: &bool| on.set(*v)),
                )
                .child(
                    slider()
                        .test_id("slider")
                        .accessibility_label("Volume")
                        .w(px(200.0))
                        .default_value(50.0),
                )
                .child(selection_bar().test_id("bar").count(2)),
        )
}

impl Run {
    /// The styles of what lies inside `selector`, outermost first.
    fn inside(&self, selector: &str) -> Vec<ViewStyle> {
        let root = self.app.screen().id(selector).unwrap();
        let styles = self.styles.lock().unwrap();
        let mut found = vec![root];
        let mut looks = Vec::new();
        for node in self.app.screen().layout_nodes() {
            if found.contains(&node.parent) {
                found.push(node.id);
                looks.extend(styles.get(&node.id).cloned());
            }
        }
        looks
    }

    fn glass_inside(&self, selector: &str) -> Vec<ViewStyle> {
        let mut looks = self.inside(selector);
        looks.retain(|s| s.glass_effect != GlassEffect::None);
        looks
    }
}

#[test]
fn the_selected_segment_is_solid() {
    let app = start::<Controls>(Os::Ios, 26, ColorScheme::Light);
    assert!(app.glass_inside("id:segments").is_empty());
}

#[test]
fn a_joined_row_is_one_piece_of_glass() {
    let app = start::<Controls>(Os::Ios, 26, ColorScheme::Light);
    for (row, quiet) in [("id:row", "id:row-a"), ("id:group", "id:group-quiet")] {
        assert_eq!(app.style(row).glass_effect, GlassEffect::Regular, "{row}");
        assert!(app.glass_inside(row).is_empty(), "{row}: no glass over it");
        assert_eq!(alpha(app.style(quiet).background_color), 0.0, "{quiet}");
    }
    // The main action keeps its fill.
    assert_eq!(alpha(app.style("id:group-main").background_color), 1.0);
}

/// The item that is on is a capsule inside the row, lighter than the glass
/// in dark, where an opaque gray would be the glass's own color.
#[test]
fn a_rows_chosen_item_is_an_inset_capsule() {
    for (scheme, color) in [
        (ColorScheme::Light, Color(0x78788033)),
        (ColorScheme::Dark, Color(0xebebf54d)),
    ] {
        let app = start::<Controls>(Os::Ios, 26, scheme);
        assert_eq!(alpha(app.style("id:row-b").background_color), 0.0);
        assert_eq!(app.inside("id:row-b")[0].background_color, color);
        assert_eq!(alpha(app.inside("id:row-a")[0].background_color), 0.0);
        for id in ["id:row-a", "id:row-b", "id:group-quiet"] {
            let colors = app.style(id).borders.colors;
            assert!(colors.iter().all(|c| alpha(*c) == 0.0), "{id}: a divider");
        }
        let node = |id: &str| app.app.screen().layout(id).unwrap().unwrap().bounds;
        let (row, item) = (node("id:row"), node("id:row-b"));
        assert_eq!(row.size.height, item.size.height);
        let id = app.app.screen().id("id:row-b").unwrap();
        let nodes = app.app.screen().layout_nodes();
        let chip = nodes.iter().find(|n| n.parent == id).unwrap().bounds;
        assert_eq!(item.size.height.0 - chip.size.height.0, 4.0);
    }
}

/// The page shows through the gray of an off switch and of a rail, by the
/// system's own amounts.
#[test]
fn the_page_shows_through_a_track_and_a_rail() {
    for (os, version, off) in [
        (Os::Ios, 26, Color(0x3c3c434d)),
        (Os::MacOs, 27, Color(0x0000001a)),
    ] {
        let app = start::<Controls>(os, version, ColorScheme::Light);
        let fills = |id| -> Vec<Color> {
            let looks = app.inside(id);
            looks.iter().map(|s| s.background_color).collect()
        };
        assert!(fills("id:switch").contains(&off), "{os:?}");
        assert!(fills("id:slider").contains(&Color(0x0000001a)), "{os:?}");
    }
}

#[test]
fn an_outline_toggle_is_glass() {
    let app = start::<Controls>(Os::Ios, 26, ColorScheme::Light);
    let look = app.style("id:toggle");
    assert_eq!(look.glass_effect, GlassEffect::Regular);
    assert_eq!(alpha(look.background_color), 0.0);
    assert_eq!(look.borders.widths.top, px(0.0));
    let quiet = app.style("id:quiet-toggle");
    assert_eq!(quiet.glass_effect, GlassEffect::None);
}

#[test]
fn a_thumb_is_glass_only_while_it_is_held() {
    let mut app = start::<Controls>(Os::Ios, 26, ColorScheme::Light);
    for id in ["id:switch", "id:slider"] {
        assert!(app.glass_inside(id).is_empty(), "{id} at rest");
    }
    let switch = app.app.screen().id("id:switch").unwrap();
    app.app
        .engine()
        .control()
        .set_states(switch, nsh_core::tailwind::state::PRESSED);
    app.app.run_for(Duration::from_millis(16)).unwrap();
    assert_eq!(app.glass_inside("id:switch").len(), 1);
    app.app.engine().control().set_states(switch, 0);
    app.app.run_for(Duration::from_millis(16)).unwrap();
    assert!(app.glass_inside("id:switch").is_empty());

    app.app
        .drag_and_hold("label:Volume", point(px(30.0), px(0.0)), Default::default())
        .unwrap();
    assert_eq!(app.glass_inside("id:slider").len(), 1);
    app.app.drop_held().unwrap();
    app.app.run_for(Duration::from_millis(400)).unwrap();
    assert!(app.glass_inside("id:slider").is_empty());
}

/// On macOS NSH cuts off the hairline of glass that answers no press: drawn
/// here, where the system's own shows one.
#[test]
fn resting_glass_has_its_hairline_on_macos() {
    for (scheme, lines) in [(ColorScheme::Light, 1), (ColorScheme::Dark, 0)] {
        let controls = start::<Controls>(Os::MacOs, 27, scheme);
        for id in ["id:toggle", "id:row", "id:group"] {
            assert_eq!(shadows(&controls.style(id)).len(), lines, "{id} {scheme:?}");
        }
        let page = start::<Surfaces>(Os::MacOs, 27, scheme);
        assert_eq!(shadows(&page.style("id:off")).len(), lines, "{scheme:?}");
        assert!(shadows(&page.style("id:page-secondary")).is_empty());
    }
}

const SIZES: [Size; 4] = [Size::Xs, Size::Sm, Size::Md, Size::Lg];

/// Each size of each control, on glass and in a scope without it.
#[component]
fn Sizes() -> impl IntoElement {
    let row = |glass: i32| {
        let mut all = view().items_start();
        for (i, size) in SIZES.into_iter().enumerate() {
            all = all
                .child(
                    button()
                        .size(size)
                        .variant(ButtonVariant::Outline)
                        .test_id(&format!("button-{i}-{glass}"))
                        .child("Edit"),
                )
                .child(
                    toggle()
                        .size(size)
                        .variant(ToggleVariant::Outline)
                        .test_id(&format!("toggle-{i}-{glass}"))
                        .child("Bold"),
                )
                .child(
                    switch()
                        .size(size)
                        .checked(true)
                        .test_id(&format!("switch-{i}-{glass}")),
                );
        }
        theme_scope()
            .tokens(ScopeTokens::new().set("glass", glass))
            .child(all)
    };
    view().child(row(0)).child(row(1))
}

#[test]
fn glass_keeps_a_controls_size() {
    let app = start::<Sizes>(Os::Ios, 26, ColorScheme::Light);
    for i in 0..SIZES.len() {
        for control in ["button", "toggle"] {
            let size = |glass: i32| {
                let id = format!("id:{control}-{i}-{glass}");
                app.app.screen().layout(&id).unwrap().unwrap().bounds.size
            };
            assert_eq!(size(0), size(1), "{control} {i}");
        }
    }
}

/// The capsule stops as far from the track's end as from its top, on whole
/// points: a fraction would blur its edge.
#[test]
fn a_switchs_capsule_is_as_far_from_every_edge() {
    for (os, version) in LIQUID {
        let app = start::<Sizes>(os, version, ColorScheme::Light);
        for i in 0..SIZES.len() {
            let root = app.app.screen().id(&format!("id:switch-{i}-1")).unwrap();
            let nodes = app.app.screen().layout_nodes();
            let track = nodes.iter().filter(|n| n.parent == root).nth(1).unwrap();
            let thumb = nodes.iter().find(|n| n.parent == track.id).unwrap();
            let style = app.styles.lock().unwrap()[&thumb.id].clone();
            let travel = style
                .transform
                .ops()
                .iter()
                .find(|o| o.kind == TransformKind::TranslateX)
                .unwrap()
                .value;
            let end = track.bounds.size.width.0 - thumb.bounds.size.width.0 - 2.0 - travel;
            assert_eq!(end, 2.0, "{os:?} {i}");
            assert_eq!(
                track.bounds.size.height.0 - thumb.bounds.size.height.0,
                4.0,
                "{os:?} {i}"
            );
        }
    }
}

#[test]
fn a_selection_bar_is_a_glass_surface() {
    let app = start::<Controls>(Os::Ios, 26, ColorScheme::Light);
    // Its root takes no id: the glass on the page that is no control's.
    let controls = ["id:toggle", "id:row", "id:group"];
    let controls: Vec<_> = (controls.iter())
        .map(|id| app.app.screen().id(id).unwrap())
        .collect();
    let styles = app.styles.lock().unwrap();
    let bars: Vec<_> = (styles.iter())
        .filter(|(id, s)| s.glass_effect != GlassEffect::None && !controls.contains(*id))
        .map(|(_, s)| s)
        .collect();
    assert_eq!(bars.len(), 1);
    assert_eq!(alpha(bars[0].background_color), 0.0);
    assert_eq!(bars[0].glass_tint_color, None);
    assert!(bars[0].radii().top_left > px(0.0));
}

/// The buttons, and a second window that "open" opens in front.
#[component]
fn TwoWindows() -> impl IntoElement {
    let open = signal(false);
    view()
        .child(
            button()
                .test_id("open")
                .child("Open")
                .on_press(move |_: &_| open.set(true)),
        )
        .child(surfaces())
        .child(
            nsh_core::element::desktop::window()
                .id("other")
                .default_size(size(px(300.0), px(200.0)))
                .open(move || open.get())
                .content(|| text("Other")),
        )
}

/// macOS drops the tint of glass in a window that is not in use, and shows
/// its own main buttons as any other there: so do ours, in place of a white
/// label on light gray.
#[test]
fn a_main_button_is_gray_while_the_window_is_not_in_use() {
    let mut app = start::<TwoWindows>(Os::MacOs, 27, ColorScheme::Light);
    let used = app.style("id:page-default");
    assert!(tint(&used) > 0.5);
    app.app.press("id:open").unwrap();
    app.app.run_for(Duration::from_millis(400)).unwrap();
    let quiet = app.style("id:page-secondary");
    assert_eq!(quiet.glass_tint_color, None);
    assert_eq!(alpha(quiet.background_color), 0.0, "plain glass");
    for id in ["id:page-default", "id:page-destructive"] {
        let look = app.style(id);
        assert_eq!(look.glass_effect, GlassEffect::Regular, "{id}");
        assert_eq!(look.background_color, quiet.background_color, "{id}");
        assert_eq!(
            look.borders.widths, used.borders.widths,
            "{id}: it does not move"
        );
    }
}

/// Rows of four: one with its second item on, and one of buttons.
#[component]
fn Rows() -> impl IntoElement {
    let row = |vertical: bool| {
        button_group()
            .orientation(if vertical {
                Axis::Vertical
            } else {
                Axis::Horizontal
            })
            .children(["back", "today", "next"].map(|name| {
                button()
                    .test_id(&format!("{}{name}", if vertical { "v-" } else { "" }))
                    .variant(ButtonVariant::Outline)
                    .child(name)
            }))
            .child(input().w(px(80.0)))
            .child(
                button()
                    .test_id(if vertical { "v-go" } else { "go" })
                    .variant(ButtonVariant::Outline)
                    .child("Go"),
            )
    };
    theme_scope()
        .tokens(ScopeTokens::new().set("glass", 1))
        .child(
            view()
                .items_start()
                .child(
                    toggle_group()
                        .variant(ToggleVariant::Outline)
                        .default_value(vec!["b".into()])
                        .children(
                            ["a", "b", "c", "d", "e"].map(|name| {
                                toggle_group_item().value(name).test_id(name).child(name)
                            }),
                        ),
                )
                .child(row(false))
                .child(row(true)),
        )
}

impl Run {
    /// How many layers `item` holds beside its words.
    fn layers(&self, item: &str) -> usize {
        let screen = self.app.screen();
        let id = screen.id(&format!("id:{item}")).unwrap();
        let nodes = screen.layout_nodes();
        nodes.iter().filter(|n| n.parent == id).count() - 1
    }

    /// Whether a line is drawn before `item`.
    fn parted(&self, item: &str) -> bool {
        let looks = self.inside(&format!("id:{item}"));
        looks
            .iter()
            .skip(1)
            .any(|s| alpha(s.background_color) > 0.0)
    }

    fn hover(&mut self, item: &str) {
        self.app.hover(&format!("id:{item}")).unwrap();
        self.app.run_for(Duration::from_millis(400)).unwrap();
    }
}

/// As the system's toolbars: a line between two items, and none beside one
/// that is on or under the pointer.
#[test]
fn lines_part_a_rows_quiet_items_on_macos() {
    let mut app = start::<Rows>(Os::MacOs, 27, ColorScheme::Light);
    let parted = |app: &Run, items: &[&str]| -> Vec<bool> {
        items.iter().map(|item| app.parted(item)).collect()
    };
    let row = ["a", "b", "c", "d", "e"];
    assert_eq!(parted(&app, &row), [false, false, false, true, true]);
    app.hover("d");
    assert_eq!(parted(&app, &row), [false, false, false, false, false]);
    app.app.press("id:e").unwrap();
    app.hover("back");
    assert_eq!(parted(&app, &row), [false, true, true, true, false]);

    // The field draws its own edge.
    let buttons = ["back", "today", "next", "go"];
    assert_eq!(parted(&app, &buttons), [false, false, true, false]);
    app.hover("a");
    assert_eq!(parted(&app, &buttons), [false, true, true, false]);
    let column = ["v-back", "v-today", "v-next", "v-go"];
    assert_eq!(parted(&app, &column), [false, true, true, false]);

    let app = start::<Rows>(Os::Ios, 26, ColorScheme::Light);
    assert_eq!(parted(&app, &row), [false; 5]);
    assert_eq!(parted(&app, &buttons), [false; 4]);
}

/// A button lights in a row's glass as a toggle does.
#[test]
fn a_rows_button_lights_as_an_inset_capsule() {
    let mut app = start::<Rows>(Os::MacOs, 27, ColorScheme::Light);
    let capsule = |app: &Run| alpha(app.inside("id:today")[0].background_color);
    assert_eq!(capsule(&app), 0.0);
    app.hover("today");
    assert!(capsule(&app) > 0.0);
    assert_eq!(alpha(app.style("id:today").background_color), 0.0);
    let screen = app.app.screen();
    let id = screen.id("id:today").unwrap();
    let nodes = screen.layout_nodes();
    let capsule = nodes.iter().find(|n| n.parent == id).unwrap().bounds;
    let item = nodes.iter().find(|n| n.id == id).unwrap().bounds;
    assert_eq!(item.size.height.0 - capsule.size.height.0, 4.0);
}

/// An `outline` button and a row of two in a theme whose glass a press turns
/// off and on.
#[component]
fn Switched() -> impl IntoElement {
    let on = signal(true);
    view()
        .items_start()
        .child(
            view()
                .test_id("switch")
                .size(px(20.0))
                .on_press(move |_: &PressEvent| on.set(!on.get_untracked())),
        )
        .child(
            theme_scope()
                .tokens(move || ScopeTokens::new().set("glass", i32::from(on.get())))
                .child(
                    button()
                        .test_id("outline")
                        .variant(ButtonVariant::Outline)
                        .child("Go"),
                )
                .child(button_group().children(["left", "right"].map(|name| {
                    button()
                        .test_id(name)
                        .variant(ButtonVariant::Outline)
                        .child(name)
                })))
                .child(
                    toggle_group()
                        .variant(ToggleVariant::Outline)
                        .default_value(vec!["on".into()])
                        .children(
                            ["on", "off", "last"].map(|name| {
                                toggle_group_item().value(name).test_id(name).child(name)
                            }),
                        ),
                ),
        )
}

#[test]
fn a_button_follows_the_token() {
    let flat = start::<Flat>(Os::MacOs, 27, ColorScheme::Light).style("id:page-outline");
    let mut app = start::<Switched>(Os::MacOs, 27, ColorScheme::Light);
    let glass = app.style("id:outline");
    assert_eq!(glass.glass_effect, GlassEffect::Regular);
    for expected in [&flat, &glass] {
        app.app.press("id:switch").unwrap();
        app.app.run_for(Duration::from_millis(400)).unwrap();
        let look = app.style("id:outline");
        assert_eq!(look.glass_effect, expected.glass_effect);
        assert_eq!(look.background_color, expected.background_color);
        assert_eq!(look.borders, expected.borders);
        assert_eq!(shadows(&look), shadows(expected));
    }
}

/// Without the token a row's items mount nothing for glass: what they draw
/// on it comes and goes with it.
#[test]
fn a_flat_rows_items_hold_no_layers() {
    let mut app = start::<Switched>(Os::MacOs, 27, ColorScheme::Light);
    let layers = |app: &Run| ["left", "right", "on", "off"].map(|i| app.layers(i));
    assert_eq!(layers(&app), [2; 4]);
    assert!(app.parted("right"));
    app.app.press("id:switch").unwrap();
    app.app.run_for(Duration::from_millis(400)).unwrap();
    assert_eq!(layers(&app), [0; 4]);
    app.app.press("id:switch").unwrap();
    app.app.run_for(Duration::from_millis(400)).unwrap();
    assert_eq!(layers(&app), [2; 4]);
    assert!(app.parted("right"));
    assert!(!app.parted("off"), "beside the one that is on");
    assert!(app.parted("last"));

    // iOS parts nothing.
    let app = start::<Switched>(Os::Ios, 26, ColorScheme::Light);
    assert_eq!(layers(&app), [1; 4]);
}
