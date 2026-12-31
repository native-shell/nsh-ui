//! Liquid Glass: which material the system draws, and the look of a
//! surface and of a button on it. `Glass` always takes it; popups, menus
//! and buttons do while the theme's `glass` is 1.
//!
//! What makes glass look right, held by `tests/glass.rs`:
//!
//! - Nothing is filled over the material. A fill, even a translucent one,
//!   turns it into a flat gray slab; the color goes in the glass's tint.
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
    element::{AdaptiveColor, StyleRefinement, color, os, os_version},
    platform::Os,
    prelude::*,
};

use crate::{
    theme::{Theme, semantic::SHADOW},
    tokens,
};

tokens! {
    /// Whether popups, menus and buttons are Liquid Glass (1) where the
    /// system draws it, or flat (0).
    GLASS: Number = "glass" => |t| t.value(0.0),
}

/// How much of its fill a light surface keeps as the glass's tint.
const LIGHT_TINT: f32 = 0.34;
/// How much of its fill a dark one keeps: more, or what is behind reads
/// through the text on it.
const DARK_TINT: f32 = 0.55;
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
}

/// Tells what is inside the current component that it lies on glass.
pub(crate) fn inside() {
    provide_context(Under::Glass);
}

/// Tells what is inside the current component that it lies in a popup.
pub(crate) fn inside_popup() {
    provide_context(Under::Popup);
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
    let under = use_context::<Under>().unwrap_or(Under::Page);
    move || match under {
        Under::Page => false,
        Under::Glass => true,
        Under::Popup => enabled(t),
    }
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
) -> StyleRefinement {
    let s = match material {
        Material::Opaque => return s,
        Material::Liquid { .. } => s
            .bg(AdaptiveColor::TRANSPARENT)
            .glass_effect(GlassEffect::Regular)
            .glass_tint_color(Some(surface_tint(colors.fill))),
        Material::Blur => s
            .bg(colors.fill.opacity(BLUR_FILL))
            .backdrop_blur(px(BLUR_RADIUS))
            .backdrop_saturate(BLUR_SATURATION),
    };
    s.border(px(0.0)).shadow(edge(t, colors))
}

/// A popup's: [`surface`] while the theme asks for glass.
pub(crate) fn popup_surface(s: StyleRefinement, t: Theme, colors: Colors) -> StyleRefinement {
    if enabled(t) {
        surface(s, t, colors, Material::of_popups())
    } else {
        s
    }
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

/// A button's fill as its glass's tint, `share` of it: a nearly solid tint
/// is a flat button again. A share, not a cap: a hover fill is the fill at
/// less opacity, which a cap would make the same.
pub(crate) fn button_tint(fill: AdaptiveColor, share: f32) -> AdaptiveColor {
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
