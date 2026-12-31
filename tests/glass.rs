//! `Glass`, and the popups and buttons a theme's `glass` 1 draws on Liquid
//! Glass: nothing filled over the material, a tint that lets it show, an
//! edge of its own, and what stands in for it on each system.

use std::{
    collections::HashMap,
    sync::{Arc, Mutex},
    time::Duration,
};

use nsh_core::{
    Color, GlassEffect, MountItem, NodeId, Size as Viewport, ViewStyle,
    platform::{ColorScheme, Os},
    prelude::*,
};
use nsh_engine::EngineConfig;
use nsh_testing::Headless;
use nsh_ui::{ButtonVariant, ScopeTokens, button, button_group, glass, popover, theme_scope};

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
            for surface in [app.style("id:glass"), app.panel()] {
                assert_eq!(surface.glass_effect, GlassEffect::Regular);
                assert!(!surface.glass_interactive);
                assert_eq!(alpha(surface.background_color), 0.0, "{os:?} {scheme:?}");
                let tint = tint(&surface);
                assert!((0.2..=0.6).contains(&tint), "{os:?} {scheme:?}: {tint}");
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
                assert!(tint(&look) <= 0.91, "{id}: {}", tint(&look));
            }
            let main = tint(&app.style("id:page-default"));
            assert!((0.7..=0.81).contains(&main), "{main}");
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
    }
}

#[test]
fn a_glass_button_shows_its_states() {
    let mut app = start::<Surfaces>(Os::MacOs, 26, ColorScheme::Light);
    // An invalid one keeps its edge.
    assert_eq!(app.style("id:page-outline").borders.widths.top, px(0.0));
    assert!(app.style("id:invalid").borders.widths.top > px(0.0));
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
