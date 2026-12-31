//! Liquid Glass: which material the system draws, and the look of a
//! surface, a control and a held thumb on it. `Glass` always takes it;
//! what floats (popups, menus, a `SelectionBar`) and what is operated
//! (buttons, toggles, a thumb) do while the theme's `glass` is 1.
//!
//! What makes glass look right, held by `tests/glass.rs`:
//!
//! - Nothing is filled over the material while it takes a tint. A fill,
//!   even a translucent one, flattens it; the color goes in the glass's
//!   tint.
//! - macOS drops the tint of glass in a window without the keyboard, and a
//!   popup's panel is one until a view in it is focused. The labels keep
//!   their color, so a main button's would be white on light gray. There
//!   the same share of the color is painted over the glass ([`Dye`]).
//! - `regular`, never `clear`, under text: with Reduce Transparency on,
//!   macOS draws `clear` as an opaque dark gray, in the light appearance
//!   too.
//! - A surface draws its own hairline and one soft shadow: on a white page,
//!   or in a popup's window, the material alone shows no edge. The light
//!   line of a dark surface is inside its edge: outside, the glass refracts
//!   it into bright smears.
//! - Where the system has no glass, a blur under a firmer fill stands in
//!   for it, and where it has no blur either, the theme's own opaque
//!   surface.

use nsh_base::terminal::is_terminal;
use nsh_core::{
    GlassEffect,
    element::{
        AdaptiveColor, StyleRefinement, color,
        desktop::{WindowRef, current_window},
        os, os_version,
    },
    platform::Os,
    prelude::*,
};

use crate::{
    theme::{Theme, semantic::SHADOW},
    tokens,
};

tokens! {
    /// Whether what floats (popups, menus, a `SelectionBar`) and the
    /// controls (buttons, toggles, a held thumb) are Liquid Glass (1) where
    /// the system draws it, or flat (0).
    GLASS: Number = "glass" => |t| t.value(0.0),
}

/// How much of its fill a light surface keeps as the glass's tint.
const LIGHT_TINT: f32 = 0.34;
/// How much of its fill a dark one keeps: more, or what is behind reads
/// through the text on it.
const DARK_TINT: f32 = 0.55;
/// How much of its fill a quiet control keeps: a `secondary` or `outline`
/// button, a toggle, a joined row of either. Little: a light tint covers the
/// material's own rim, which is all that shows its edge on a white page.
pub(crate) const QUIET_TINT: f32 = 0.2;
/// How far a held thumb grows, out over its track.
pub(crate) const THUMB_GROWTH: f32 = 1.4;
/// A `Switch`'s shape in the style of glass, by the system's own (63 x 28
/// around a thumb of 37 x 24, 2 in from its edge): the track's width by its
/// height, the thumb's by its own, and the inset.
pub(crate) const SWITCH_ASPECT: f32 = 2.25;
pub(crate) const THUMB_ASPECT: f32 = 1.55;
pub(crate) const SWITCH_INSET: f32 = 2.0;
/// A `Slider`'s thumb under a pointer, which is shorter than a switch's
/// (20 x 16).
pub(crate) const SLIDER_THUMB_ASPECT: f32 = 1.25;
/// How much of its fill a surface keeps over a blur.
const BLUR_FILL: f32 = 0.8;
/// How far the blur that stands in for glass reaches.
const BLUR_RADIUS: f32 = 24.0;
/// The saturation of what that blur shows.
const BLUR_SATURATION: f32 = 1.6;

/// What the system draws behind a glass surface.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) enum Material {
    /// Liquid Glass; `reacts`, whether it answers a press by itself.
    Liquid {
        /// iOS 26, macOS 27, Android 13 and later.
        reacts: bool,
    },
    /// A blur of what is behind.
    Blur,
    /// Neither.
    Opaque,
}

impl Material {
    /// The material of `os` at `version` (its major version; Android's API
    /// level).
    fn of(os: Os, version: u16) -> Self {
        match os {
            Os::Ios if version >= 26 => Self::Liquid { reacts: true },
            Os::MacOs if version >= 26 => Self::Liquid {
                reacts: version >= 27,
            },
            Os::Android if version >= 33 => Self::Liquid { reacts: true },
            Os::Android if version < 31 => Self::Opaque,
            Os::Linux => Self::Opaque,
            _ => Self::Blur,
        }
    }

    /// This system's; it does not change. A terminal draws neither glass
    /// nor a blur, whatever system it runs on.
    pub(crate) fn here() -> Self {
        if is_terminal() {
            Self::Opaque
        } else {
            Self::of(os(), os_version().0)
        }
    }

    /// This system's behind a popup: on Windows a popup's window does not
    /// blur what is behind it.
    fn of_popups() -> Self {
        if os() == Os::Windows {
            Self::Opaque
        } else {
            Self::here()
        }
    }

    /// The system draws Liquid Glass.
    pub(crate) fn is_liquid(self) -> bool {
        matches!(self, Self::Liquid { .. })
    }
}

/// How a color gets on the glass of the current component: as its tint, or
/// painted over it where the system drops the tint.
#[derive(Clone, Copy)]
pub(crate) enum Dye {
    /// Always the tint: every system but macOS.
    Tint,
    /// The tint while the window has the keyboard: a view of a window on
    /// macOS.
    Focused(Stored<WindowRef>),
    /// Never the tint: a popup's panel on macOS.
    Paint,
}

impl Dye {
    /// For what the current component draws where it is.
    pub(crate) fn here() -> Self {
        if os() != Os::MacOs {
            Self::Tint
        } else if Under::here() == Under::Popup {
            Self::Paint
        } else {
            Self::Focused(stored(current_window()))
        }
    }

    /// For a popup's own surface.
    fn of_popups() -> Self {
        if os() == Os::MacOs {
            Self::Paint
        } else {
            Self::Tint
        }
    }

    /// Whether the glass shows a tint now. Read it in a binding.
    pub(crate) fn tints(self) -> bool {
        match self {
            Self::Tint => true,
            Self::Paint => false,
            // Unknown before the window shows: as it will be then.
            Self::Focused(window) => window.with(|w| w.state().is_none_or(|w| w.focused)),
        }
    }

    /// The window is not the one in use, where macOS shows a main button as
    /// any other: gray, whatever its color. Read it in a binding.
    pub(crate) fn away(self) -> bool {
        matches!(self, Self::Focused(_)) && !self.tints()
    }

    /// `color` on glass, `share` of it: what to paint over the material,
    /// and its tint.
    pub(crate) fn on_glass(
        self,
        color: AdaptiveColor,
        share: f32,
    ) -> (AdaptiveColor, Option<AdaptiveColor>) {
        let color = part_of(color, share);
        if self.tints() {
            (AdaptiveColor::TRANSPARENT, Some(color))
        } else {
            (color, None)
        }
    }
}

/// The glass of a control that is not a button: a toggle, or the row a
/// `ButtonGroup` or a `ToggleGroup` joins.
#[derive(Clone, Copy)]
pub(crate) struct ControlGlass {
    t: Theme,
    under: Under,
    dye: Dye,
}

impl ControlGlass {
    /// The current component's; `None` where the system draws no glass.
    pub(crate) fn here(t: Theme) -> Option<Self> {
        Material::here().is_liquid().then(|| Self {
            t,
            under: Under::here(),
            dye: Dye::here(),
        })
    }

    /// Whether the control is glass: the theme asks for it, and it does not
    /// lie on glass. Read it in a binding.
    pub(crate) fn on(self) -> bool {
        enabled(self.t) && !self.under.is_glass(self.t)
    }

    /// `color` on it, `share` of it: painted, and as the tint.
    pub(crate) fn color(
        self,
        color: AdaptiveColor,
        share: f32,
    ) -> (AdaptiveColor, Option<AdaptiveColor>) {
        self.dye.on_glass(color, share)
    }

    /// `s` as glass of what [`Self::color`] gave.
    pub(crate) fn style(
        self,
        s: StyleRefinement,
        (painted, tint): (AdaptiveColor, Option<AdaptiveColor>),
    ) -> StyleRefinement {
        s.bg(painted)
            .glass_effect(GlassEffect::Regular)
            .glass_tint_color(tint)
    }
}

/// What the current component lies on.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum Under {
    /// The page, or a surface that is never glass.
    Page,
    /// A `Glass`.
    Glass,
    /// A popup: glass while the theme asks for it.
    Popup,
    /// A `SelectionBar`: as a popup, but in the page's own window.
    Bar,
}

impl Under {
    fn here() -> Self {
        use_context::<Self>().unwrap_or(Self::Page)
    }

    /// It is glass. Tracks the theme.
    fn is_glass(self, t: Theme) -> bool {
        match self {
            Self::Page => false,
            Self::Glass => true,
            Self::Popup | Self::Bar => enabled(t),
        }
    }
}

/// Tells what is inside the current component that it lies on glass.
pub(crate) fn inside() {
    provide_context(Under::Glass);
}

/// Tells what is inside the current component that it lies in a popup.
pub(crate) fn inside_popup() {
    provide_context(Under::Popup);
}

/// Tells what is inside the current component that it lies on a
/// `SelectionBar`.
pub(crate) fn inside_bar() {
    provide_context(Under::Bar);
}

/// Ends both for what is below: a modal's content, opened from a popup or
/// a `Glass`, lies on the modal's own panel.
pub(crate) fn clear() {
    provide_context(Under::Page);
}

/// Whether the current component lies on a glass surface, whose own quiet
/// buttons are then flat washes (glass over glass doubles the tint and the
/// rims). Read where the component is made; the closure tracks the theme.
pub(crate) fn covered(t: Theme) -> impl Fn() -> bool + Copy + 'static {
    let under = Under::here();
    move || under.is_glass(t)
}

/// Whether the theme asks for glass. Read it in a binding.
pub(crate) fn enabled(t: Theme) -> bool {
    t.number(GLASS) != 0.0
}

/// The colors of a surface: its fill, its text.
#[derive(Clone, Copy)]
pub(crate) struct Colors {
    pub fill: AdaptiveColor,
    pub text: AdaptiveColor,
}

/// `s` over a flat surface of `colors` in `material`: the glass or the
/// blur in place of its fill, edge and shadow; as it is where neither is
/// drawn.
pub(crate) fn surface(
    s: StyleRefinement,
    t: Theme,
    colors: Colors,
    material: Material,
    dye: Dye,
) -> StyleRefinement {
    let s = match material {
        Material::Opaque => return s,
        Material::Liquid { .. } => {
            let (painted, tint) = dye.on_glass(surface_tint(colors.fill), 1.0);
            s.bg(painted)
                .glass_effect(GlassEffect::Regular)
                .glass_tint_color(tint)
        }
        Material::Blur => s
            .bg(colors.fill.opacity(BLUR_FILL))
            .backdrop_blur(px(BLUR_RADIUS))
            .backdrop_saturate(BLUR_SATURATION),
    };
    s.border(px(0.0)).shadow(edge(t, colors))
}

/// A `SelectionBar`'s: [`surface`] while the theme asks for glass.
pub(crate) fn floating_surface(
    s: StyleRefinement,
    t: Theme,
    colors: Colors,
    material: Material,
    dye: Dye,
) -> StyleRefinement {
    if enabled(t) {
        surface(s, t, colors, material, dye)
    } else {
        s
    }
}

/// A popup's that is a sheet on a touch screen, drawn in its window:
/// [`surface`] while the theme asks for glass.
pub(crate) fn sheet_surface(s: StyleRefinement, t: Theme, colors: Colors) -> StyleRefinement {
    floating_surface(s, t, colors, Material::here(), Dye::Tint)
}

/// A popup's: [`surface`] while the theme asks for glass.
pub(crate) fn popup_surface(s: StyleRefinement, t: Theme, colors: Colors) -> StyleRefinement {
    floating_surface(s, t, colors, Material::of_popups(), Dye::of_popups())
}

/// The shadow of a `Slider`'s capsule, all around it as the system's: it has
/// no edge, and is white on what may be a white page.
pub(crate) fn thumb_shadow(t: Theme) -> Vec<BoxShadow> {
    vec![BoxShadow {
        offset_x: px(0.0),
        offset_y: px(1.0),
        blur: px(12.0),
        spread: px(0.0),
        color: color(t.color(SHADOW)).opacity(0.13).into(),
        inset: false,
    }]
}

/// `length` at `aspect`, on a whole point: a capsule's edge between two
/// would blur.
pub(crate) fn stretched(length: Points, aspect: f32) -> Points {
    px((length.0 * aspect).round())
}

/// `s` over a held thumb: the bare material, which shows the track it slides
/// on, as the system's own switches and sliders do while a finger is on them.
/// At rest a thumb is solid.
pub(crate) fn held_thumb(s: StyleRefinement) -> StyleRefinement {
    s.bg(AdaptiveColor::TRANSPARENT)
        .glass_effect(GlassEffect::Regular)
}

fn is_dark(c: Hsla) -> bool {
    c.l < 0.5
}

/// A surface's fill as its glass's tint.
fn surface_tint(fill: AdaptiveColor) -> AdaptiveColor {
    let part = |c: Hsla| c.opacity(if is_dark(c) { DARK_TINT } else { LIGHT_TINT });
    AdaptiveColor {
        light: part(fill.light),
        dark: part(fill.dark),
    }
}

/// `share` of `fill`. A share, not a cap: a hover fill is the fill at less
/// opacity, which a cap would make the same.
pub(crate) fn part_of(fill: AdaptiveColor, share: f32) -> AdaptiveColor {
    let part = |c: Hsla| c.opacity(share);
    AdaptiveColor {
        light: part(fill.light),
        dark: part(fill.dark),
    }
}

/// The edge and the lift of a glass surface.
fn edge(t: Theme, colors: Colors) -> Vec<BoxShadow> {
    let fill = if dark() {
        colors.fill.dark
    } else {
        colors.fill.light
    };
    let shade = color(t.color(SHADOW));
    let (line, lift) = if is_dark(fill) {
        (0.48, 0.42)
    } else {
        (0.16, 0.1)
    };
    let layer = |y: f32, blur: f32, spread: f32, color: Hsla, inset: bool| BoxShadow {
        offset_x: px(0.0),
        offset_y: px(y),
        blur: px(blur),
        spread: px(spread),
        color: color.into(),
        inset,
    };
    let mut layers = vec![
        layer(0.0, 0.0, 0.5, shade.opacity(line), false),
        layer(6.0, 20.0, 0.0, shade.opacity(lift), false),
    ];
    if is_dark(fill) {
        layers.push(layer(0.0, 0.0, 0.5, color(colors.text).opacity(0.14), true));
    }
    layers
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn each_system_has_its_material() {
        let of = Material::of;
        assert_eq!(of(Os::Ios, 26), Material::Liquid { reacts: true });
        assert_eq!(of(Os::Ios, 18), Material::Blur);
        assert_eq!(of(Os::MacOs, 27), Material::Liquid { reacts: true });
        assert_eq!(of(Os::MacOs, 26), Material::Liquid { reacts: false });
        assert_eq!(of(Os::MacOs, 15), Material::Blur);
        assert_eq!(of(Os::Android, 33), Material::Liquid { reacts: true });
        assert_eq!(of(Os::Android, 32), Material::Blur);
        assert_eq!(of(Os::Android, 30), Material::Opaque);
        assert_eq!(of(Os::Windows, 10), Material::Blur);
        assert_eq!(of(Os::Web, 0), Material::Blur);
        assert_eq!(of(Os::Linux, 6), Material::Opaque);
    }
}
