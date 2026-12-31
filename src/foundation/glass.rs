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
//! - On iOS and macOS a gray fill is left out: the system's plain glass has
//!   no tint, and the material draws its own rim and shadow ([`plain`]). A
//!   fill with a hue tints it.
//! - What else a control shows (an off switch's track, a slider's rail, an
//!   item that is on, a disabled one) takes the translucent grays of iOS's
//!   and macOS's controls in place of a gray token. That is so on every
//!   system: the others have no glass controls to take theirs from.
//! - A popup's window on macOS, and a surface on Android, draw their own
//!   hairline and one soft shadow, as the material alone shows no edge
//!   there. The light line of a dark surface is inside its edge: outside,
//!   the glass refracts it into bright smears.
//! - Where the system has no glass, a blur under a firmer fill stands in
//!   for it, and where it has no blur either, the theme's own opaque
//!   surface.

use nsh_base::terminal::is_terminal;
use nsh_core::{
    GlassEffect,
    element::{
        AdaptiveColor, AnyElement, StyleRefinement, color,
        desktop::{WindowRef, current_window},
        os, os_version, rgba,
    },
    geometry::{Bounds, relative},
    platform::Os,
    prelude::*,
};

use super::motion;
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

    /// A disabled main button's, whatever its color was: plain glass on
    /// macOS, else a gray tint, measured on the system's own button. (It is
    /// none of the system's fills: `UIButton` does not name it, and
    /// `systemFill` is up to 28 levels of 255 away.)
    pub(crate) fn disabled(self) -> (AdaptiveColor, Option<AdaptiveColor>) {
        if os() == Os::MacOs {
            (AdaptiveColor::TRANSPARENT, None)
        } else {
            self.on_glass(light_dark(0x82828270, 0x90909057), 1.0)
        }
    }

    /// The same of a quiet control's `fill` at rest: nothing where the
    /// system's own is plain glass.
    pub(crate) fn quiet(self, fill: AdaptiveColor) -> (AdaptiveColor, Option<AdaptiveColor>) {
        if plain(fill) {
            (AdaptiveColor::TRANSPARENT, None)
        } else {
            self.on_glass(fill, QUIET_TINT)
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

    /// `fill` on it, at rest: painted, and as the tint.
    pub(crate) fn quiet(self, fill: AdaptiveColor) -> (AdaptiveColor, Option<AdaptiveColor>) {
        self.dye.quiet(fill)
    }

    /// All of `color` on it: painted, and as the tint.
    pub(crate) fn color(self, color: AdaptiveColor) -> (AdaptiveColor, Option<AdaptiveColor>) {
        self.dye.on_glass(color, 1.0)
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
            .shadow(cut_rim())
    }
}

/// The items of a row that lies on one piece of glass. What an item shows of
/// its own (it is on, or the pointer is over it) is a capsule inside the row,
/// as the system's selected segment: a square one would cut the glass's rim.
/// On macOS a line parts two items that show nothing, as in the system's
/// toolbars and segmented controls; iOS's have none.
#[derive(Clone, Copy)]
pub(crate) struct GlassRow {
    on: Memo<bool>,
    vertical: Memo<bool>,
    items: Signal<Vec<RowItem>>,
}

impl GlassRow {
    /// A row that is glass while `on`, and runs top to bottom while
    /// `vertical`.
    pub(crate) fn new(
        on: impl Fn() -> bool + 'static,
        vertical: impl Fn() -> bool + 'static,
    ) -> Self {
        Self {
            on: computed(on),
            vertical: computed(vertical),
            items: signal(Vec::new()),
        }
    }

    /// Whether the row is glass. Read it in a binding.
    pub(crate) fn on(self) -> bool {
        self.on.get()
    }

    /// What an item draws on the row, as layers, so that the item keeps its
    /// size and its presses: made while the row is glass. A flat one, which
    /// every row is without the token, mounts none.
    pub(crate) fn layers(self, layers: impl Fn() -> Vec<AnyElement> + 'static) -> AnyElement {
        dynamic(move || {
            if self.on() {
                untracked(&layers)
            } else {
                Vec::new()
            }
        })
    }

    /// The capsule of an item, filled with `on` while it shows a fill by
    /// itself and with `lit`, fainter, as that is no choice, under the
    /// pointer or a press. The item has corners of `radius` and an edge of
    /// `edge`, and is the view group [`ROW_ITEM`].
    pub(crate) fn capsule(
        self,
        t: Theme,
        radius: impl Fn() -> Points + 'static,
        edge: impl Fn() -> Points + Copy + 'static,
        on: impl Fn() -> Option<AdaptiveColor> + Copy + 'static,
        lit: impl Fn() -> Option<AdaptiveColor> + Copy + 'static,
    ) -> AnyElement {
        let inset = move || (px(SWITCH_INSET) - edge()).max(px(0.0));
        let rest = move || on().map(chosen);
        let pointed = move || {
            rest()
                .or_else(|| Some(part_of(chosen(lit()?), 0.5)))
                .unwrap_or(AdaptiveColor::TRANSPARENT)
        };
        let capsule = layer()
            .top(inset)
            .bottom(inset)
            .left(inset)
            .right(inset)
            .rounded(move || (radius() - px(SWITCH_INSET)).max(px(0.0)))
            .bg(move || rest().unwrap_or(AdaptiveColor::TRANSPARENT))
            .group_hover_named(ROW_ITEM, move |s| s.bg(pointed))
            .group_active_named(ROW_ITEM, move |s| s.bg(pointed));
        motion::transition_all(capsule, t).into_element()
    }

    /// The line before an item at `frame`, which shows a fill of its own
    /// while `filled`, on the edge of `edge` it shares with the one before.
    pub(crate) fn line(
        self,
        frame: ItemFrame,
        edge: impl Fn() -> Points + 'static,
        filled: impl Fn() -> bool + 'static,
    ) -> AnyElement {
        let item = self.item(frame, filled);
        layer()
            .style_with(move |s| {
                let (at, inset, width) = (px(-edge().0), relative(0.22), px(1.0));
                let s = if self.vertical.get() {
                    s.top(at).left(inset).right(inset).h(width)
                } else {
                    s.left(at).top(inset).bottom(inset).w(width)
                };
                s.bg(if item.parted() {
                    // The system darkens the glass by a fixed amount (and in
                    // dark lightens it); these come nearest to it.
                    light_dark(0x0000003d, 0xffffff4d)
                } else {
                    AdaptiveColor::TRANSPARENT
                })
            })
            .into_element()
    }

    /// The item at `frame`, in the row until the caller goes.
    fn item(self, frame: ItemFrame, filled: impl Fn() -> bool + 'static) -> RowItem {
        let item = RowItem {
            row: self,
            frame,
            filled: computed(filled),
        };
        // Once it has a place: a component's body writes no signal.
        effect(move || {
            if item.frame.with(|frame| frame.is_some()) {
                untracked(|| {
                    if !self.items.with(|items| items.contains(&item)) {
                        self.items.update(|items| items.push(item));
                    }
                });
            }
        });
        cleanup(move || {
            if let Some(mut items) = untracked(|| self.items.try_get()) {
                items.retain(|i| *i != item);
                self.items.try_set(items);
            }
        });
        item
    }
}

/// Where an item is in its row, once its root was laid out.
pub(crate) type ItemFrame = Signal<Option<Bounds<Points>>>;

/// Whether lines part a row's items, for which each keeps its
/// [`ItemFrame`]: on macOS alone.
pub(crate) fn lines_part_items() -> bool {
    os() == Os::MacOs
}

/// An item's root was laid out at `at` in its row.
pub(crate) fn record(frame: ItemFrame, at: &Bounds<Points>) {
    if frame.get_untracked() != Some(*at) {
        frame.set(Some(*at));
    }
}

/// The view group an item is to its capsule ([`GlassRow::capsule`]).
pub(crate) const ROW_ITEM: &str = "glass-row-item";

/// An item of a [`GlassRow`] whose items are parted by lines.
#[derive(Clone, Copy)]
pub(crate) struct RowItem {
    row: GlassRow,
    frame: ItemFrame,
    filled: Memo<bool>,
}

impl PartialEq for RowItem {
    fn eq(&self, other: &Self) -> bool {
        self.frame == other.frame
    }
}

impl RowItem {
    /// Where it starts and ends along its row.
    fn span(self) -> Option<(f32, f32)> {
        let frame = self.frame.get()?;
        let (from, length) = if self.row.vertical.get() {
            (frame.origin.y, frame.size.height)
        } else {
            (frame.origin.x, frame.size.width)
        };
        Some((from.0, from.0 + length.0))
    }

    /// Whether a line parts it from the item before it. Beside what is not
    /// an item of the row (a field, a separator) there is none.
    fn parted(self) -> bool {
        // Two items with an edge share it, so they overlap by its width.
        const TOUCHES: f32 = 1.5;
        if self.filled.get() {
            return false;
        }
        let Some((start, _)) = self.span() else {
            return false;
        };
        self.row.items.with(|items| {
            items
                .iter()
                .filter(|i| **i != self)
                .find(|i| {
                    i.span()
                        .is_some_and(|(from, end)| from < start && (end - start).abs() < TOUCHES)
                })
                .is_some_and(|before| !before.filled.get())
        })
    }
}

/// A layer over an item that is only looked at.
fn layer() -> View {
    view()
        .absolute()
        .pointer_events(PointerEvents::None)
        .accessibility_elements_hidden(true)
}

/// The hairline NSH 0.12 cuts off glass that answers no press on macOS (its
/// host crops what the material draws past its frame): drawn by us until a
/// release keeps it ("NSH gaps" in the spec). In dark the material has none.
pub(crate) fn cut_rim() -> Vec<BoxShadow> {
    if os() != Os::MacOs || dark() {
        return Vec::new();
    }
    vec![BoxShadow {
        offset_x: px(0.0),
        offset_y: px(0.0),
        blur: px(0.0),
        spread: px(0.5),
        color: rgba(0x0000001a).into(),
        inset: false,
    }]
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

/// The shadow of a popup drawn in the page's own window, as the system's
/// popovers and menus: the material of a view has next to none.
fn popup_lift(t: Theme) -> Vec<BoxShadow> {
    vec![BoxShadow {
        offset_x: px(0.0),
        offset_y: px(6.0),
        blur: px(27.0),
        spread: px(0.0),
        color: color(t.color(SHADOW))
            .opacity(if dark() { 0.18 } else { 0.12 })
            .into(),
        inset: false,
    }]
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
            let own_window = matches!(dye, Dye::Paint);
            let (painted, tint) = if !own_window && plain(colors.fill) {
                (AdaptiveColor::TRANSPARENT, None)
            } else {
                dye.on_glass(surface_tint(colors.fill), 1.0)
            };
            if !own_window && draws_as_the_system() {
                return s
                    .bg(painted)
                    .glass_effect(GlassEffect::Regular)
                    .glass_tint_color(tint)
                    .border(px(0.0))
                    .shadow(cut_rim());
            }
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
    popup_in(s, t, colors, Material::here(), Dye::Tint)
}

/// A popup's: [`surface`] while the theme asks for glass.
pub(crate) fn popup_surface(s: StyleRefinement, t: Theme, colors: Colors) -> StyleRefinement {
    popup_in(s, t, colors, Material::of_popups(), Dye::of_popups())
}

fn popup_in(
    s: StyleRefinement,
    t: Theme,
    colors: Colors,
    material: Material,
    dye: Dye,
) -> StyleRefinement {
    let s = floating_surface(s, t, colors, material, dye);
    if enabled(t) && material.is_liquid() && os() == Os::Ios {
        s.shadow(popup_lift(t))
    } else {
        s
    }
}

/// A thumb's fill at rest: a theme's near white is the system's white, in
/// dark too. Any other color is the theme's own.
pub(crate) fn thumb_fill(own: AdaptiveColor) -> AdaptiveColor {
    let pick = |c: Hsla| {
        if c.a == 1.0 && c.l > 0.95 {
            Hsla { l: 1.0, ..c }
        } else {
            c
        }
    };
    AdaptiveColor {
        light: pick(own.light),
        dark: pick(own.dark),
    }
}

/// The shadow of a `Slider`'s capsule, all around it as the system's: it has
/// no edge, and is white on what may be a white page. macOS draws it closer
/// and lower.
pub(crate) fn thumb_shadow(t: Theme) -> Vec<BoxShadow> {
    let (y, blur, share) = if os() == Os::MacOs {
        (1.25, 6.0, 0.14)
    } else {
        (1.0, 12.0, 0.13)
    };
    vec![BoxShadow {
        offset_x: px(0.0),
        offset_y: px(y),
        blur: px(blur),
        spread: px(0.0),
        color: color(t.color(SHADOW)).opacity(share).into(),
        inset: false,
    }]
}

/// Whether a `Switch`'s capsule casts [`thumb_shadow`]: only macOS's does.
pub(crate) fn switch_thumb_lifts() -> bool {
    os() == Os::MacOs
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

/// The systems whose own controls the material is compared with.
fn draws_as_the_system() -> bool {
    matches!(os(), Os::Ios | Os::MacOs)
}

/// Whether `c` says no hue of its own: white, black, a gray, or one with the
/// slight cast of a theme's neutrals.
fn is_gray(c: Hsla) -> bool {
    c.a == 0.0 || (1.0 - (2.0 * c.l - 1.0).abs()) * c.s < 0.12
}

/// Whether `fill` is left out of the glass, as the system leaves its own
/// plain: read it in a binding.
fn plain(fill: AdaptiveColor) -> bool {
    draws_as_the_system() && is_gray(if dark() { fill.dark } else { fill.light })
}

/// `own` where it has a hue, else `system`.
fn over_gray(own: AdaptiveColor, system: AdaptiveColor) -> AdaptiveColor {
    let pick = |own: Hsla, system: Hsla| if is_gray(own) { system } else { own };
    AdaptiveColor {
        light: pick(own.light, system.light),
        dark: pick(own.dark, system.dark),
    }
}

fn light_dark(light: u32, dark: u32) -> AdaptiveColor {
    AdaptiveColor {
        light: rgba(light).into(),
        dark: rgba(dark).into(),
    }
}

/// An off switch's track, for the token's `own`: the system's own shows the
/// page through it.
pub(crate) fn off_track(own: AdaptiveColor) -> AdaptiveColor {
    if os() == Os::MacOs {
        rail(own)
    } else {
        over_gray(own, light_dark(0x3c3c434d, 0xebebf54d))
    }
}

/// A slider's rail past its thumb, for the token's `own`.
pub(crate) fn rail(own: AdaptiveColor) -> AdaptiveColor {
    over_gray(own, light_dark(0x0000001a, 0xffffff1a))
}

/// An item that is on, over the glass it lies on, for the token's `own`: in
/// dark it is lighter than the glass, as the system's selected segment; an
/// opaque dark gray would be the glass's own color.
pub(crate) fn chosen(own: AdaptiveColor) -> AdaptiveColor {
    over_gray(own, light_dark(0x78788033, 0xebebf54d))
}

/// The label of a disabled control on glass: the material stays as it is.
pub(crate) fn faint() -> AdaptiveColor {
    if os() == Os::MacOs {
        light_dark(0x0000003f, 0xffffff3f)
    } else {
        light_dark(0x3c3c434d, 0xebebf54d)
    }
}

/// `fill` without its own transparency, which on glass would only dim it.
pub(crate) fn solid(fill: AdaptiveColor) -> AdaptiveColor {
    AdaptiveColor {
        light: Hsla {
            a: 1.0,
            ..fill.light
        },
        dark: Hsla {
            a: 1.0,
            ..fill.dark
        },
    }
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
