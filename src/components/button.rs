//! `Button`: a button on `nsh/base`'s `Button` (presses, the
//! disabled and busy states, its role for screen readers). API:
//! `docs/components/button.md`.

use nsh_base::button as base_button;
use std::rc::Rc;

use nsh_core::{
    GlassEffect,
    element::{Style, StyleRefinement, TextPartStyle},
    geometry::Bounds,
    prelude::*,
};

use crate::{
    components::{button_group, spinner, table},
    foundation::{
        focus::focus_ring,
        glass::{self, Dye, Material, QUIET_TINT, ROW_ITEM},
        icon::{IconName, icon_size_token, icon_view, provide_icon_size, provide_text_color},
        labels::{self, Label},
        motion,
        press::{PressEvent, Reports, press_scale},
        shadow,
        size::{Size, hit_slop},
        trigger,
        typography::{font_size_token, font_weight, label_or_as_is, line_height},
    },
    theme::{
        Theme, Token, kind,
        seeds::SPACING,
        semantic::{
            ACCENT, ACCENT_FOREGROUND, BACKGROUND, BORDER, BORDER_WIDTH, CONTROL_HEIGHT_LG,
            CONTROL_HEIGHT_MD, CONTROL_HEIGHT_SM, CONTROL_HEIGHT_TOUCH_LG, CONTROL_HEIGHT_TOUCH_MD,
            CONTROL_HEIGHT_TOUCH_SM, CONTROL_HEIGHT_TOUCH_XS, CONTROL_HEIGHT_XS, DESTRUCTIVE,
            DESTRUCTIVE_FOREGROUND, FONT_WEIGHT_MEDIUM, FOREGROUND, INPUT, LINK_CURSOR,
            LINK_HOVER_UNDERLINE, MUTED, MUTED_FOREGROUND, OPACITY_DISABLED, PRIMARY,
            PRIMARY_FOREGROUND, RADIUS_MD, RING, RING_INVALID, RING_OPACITY, SCALE_ACTIVE,
            SECONDARY, SECONDARY_FOREGROUND,
        },
        theme,
    },
    tokens,
};

/// What a `Button` gives what is inside it: its text color at rest (lit
/// while expanded or selected), which a `Kbd` there takes.
#[derive(Debug, Clone, Copy)]
pub(crate) struct InButton(pub(crate) Memo<AdaptiveColor>);

/// The text color of the `Button` the current component is inside, if any.
pub(crate) fn button_foreground() -> Option<Memo<AdaptiveColor>> {
    use_context::<InButton>().map(|InButton(color)| color)
}

tokens! {
    /// The corner radius.
    BUTTON_RADIUS: Length = "button-radius" => |t| t.length(RADIUS_MD),
    /// A `round` button's corner radius (`shape="round"`): `button-radius`
    /// until a theme sets it, so the two shapes differ only where a design
    /// system tells them apart.
    BUTTON_ROUND_RADIUS: Length = "button-round-radius" => |t| t.length(BUTTON_RADIUS),
    /// An extra small button's height (and an icon-only one's side).
    BUTTON_HEIGHT_XS: Length = "button-height-xs" => |t| t.pointer_touch(t.length(CONTROL_HEIGHT_XS), t.length(CONTROL_HEIGHT_TOUCH_XS)),
    /// A small button's height.
    BUTTON_HEIGHT_SM: Length = "button-height-sm" => |t| t.pointer_touch(t.length(CONTROL_HEIGHT_SM), t.length(CONTROL_HEIGHT_TOUCH_SM)),
    /// A medium button's height.
    BUTTON_HEIGHT_MD: Length = "button-height-md" => |t| t.pointer_touch(t.length(CONTROL_HEIGHT_MD), t.length(CONTROL_HEIGHT_TOUCH_MD)),
    /// A large button's height.
    BUTTON_HEIGHT_LG: Length = "button-height-lg" => |t| t.pointer_touch(t.length(CONTROL_HEIGHT_LG), t.length(CONTROL_HEIGHT_TOUCH_LG)),
    /// An extra small button's horizontal padding (`px-2`); with an icon,
    /// `button-with-icon-padding-x-reduction-xs` less on each side.
    BUTTON_PADDING_X_XS: Length = "button-padding-x-xs" => |t| t.length(SPACING) * 2.0,
    /// A small button's horizontal padding (`px-3`); with an icon,
    /// `button-with-icon-padding-x-reduction-sm` less on each side.
    BUTTON_PADDING_X_SM: Length = "button-padding-x-sm" => |t| t.length(SPACING) * 3.0,
    /// A medium button's horizontal padding (`px-4`); with an icon,
    /// `button-with-icon-padding-x-reduction-md` less on each side.
    BUTTON_PADDING_X_MD: Length = "button-padding-x-md" => |t| t.length(SPACING) * 4.0,
    /// A large button's horizontal padding (`px-6`); with an icon,
    /// `button-with-icon-padding-x-reduction-lg` less on each side.
    BUTTON_PADDING_X_LG: Length = "button-padding-x-lg" => |t| t.length(SPACING) * 6.0,
    /// How much less an extra small button's horizontal padding is, on each
    /// side, with an icon (`icon`, `iconEnd` or loading): 0 pads it as one
    /// without, and the padding stops at 0.
    BUTTON_WITH_ICON_PADDING_X_REDUCTION_XS: Length = "button-with-icon-padding-x-reduction-xs" => |t| t.length(SPACING) * 0.5,
    /// How much less a small button's horizontal padding is, on each side,
    /// with an icon (`icon`, `iconEnd` or loading).
    BUTTON_WITH_ICON_PADDING_X_REDUCTION_SM: Length = "button-with-icon-padding-x-reduction-sm" => |t| t.length(SPACING) * 0.5,
    /// How much less a medium button's horizontal padding is, on each side,
    /// with an icon (`icon`, `iconEnd` or loading).
    BUTTON_WITH_ICON_PADDING_X_REDUCTION_MD: Length = "button-with-icon-padding-x-reduction-md" => |t| t.length(SPACING),
    /// How much less a large button's horizontal padding is, on each side,
    /// with an icon (`icon`, `iconEnd` or loading).
    BUTTON_WITH_ICON_PADDING_X_REDUCTION_LG: Length = "button-with-icon-padding-x-reduction-lg" => |t| t.length(SPACING) * 2.0,

    /// The default variant's fill.
    BUTTON_DEFAULT: Color = "button-default" => |t| t.color(PRIMARY),
    /// The default variant's text and icons.
    BUTTON_DEFAULT_FOREGROUND: Color = "button-default-foreground" => |t| t.color(PRIMARY_FOREGROUND),
    /// The default variant's fill under the pointer and while pressed.
    BUTTON_DEFAULT_HOVER: Color = "button-default-hover" => |t| t.color(BUTTON_DEFAULT).opacity(0.9),
    /// The secondary variant's fill.
    BUTTON_SECONDARY: Color = "button-secondary" => |t| t.color(SECONDARY),
    /// The secondary variant's text and icons.
    BUTTON_SECONDARY_FOREGROUND: Color = "button-secondary-foreground" => |t| t.color(SECONDARY_FOREGROUND),
    /// The secondary variant's fill under the pointer and while pressed.
    BUTTON_SECONDARY_HOVER: Color = "button-secondary-hover" => |t| t.color(BUTTON_SECONDARY).opacity(0.8),
    /// The outline variant's fill: `background`, `input` at 30 % in the dark.
    BUTTON_OUTLINE: Color = "button-outline" => |t| t.light_dark(t.color(BACKGROUND), t.color(INPUT).opacity(0.3)),
    /// The outline variant's text and icons.
    BUTTON_OUTLINE_FOREGROUND: Color = "button-outline-foreground" => |t| t.color(FOREGROUND),
    /// The outline variant's edge: `border`, `input` in the dark.
    BUTTON_OUTLINE_BORDER: Color = "button-outline-border" => |t| t.light_dark(t.color(BORDER), t.color(INPUT)),
    /// The outline variant's fill under the pointer: `accent`, `input` at 50 % in the dark.
    BUTTON_OUTLINE_HOVER: Color = "button-outline-hover" => |t| t.light_dark(t.color(ACCENT), t.color(INPUT).opacity(0.5)),
    /// The outline variant's text under the pointer.
    BUTTON_OUTLINE_HOVER_FOREGROUND: Color = "button-outline-hover-foreground" => |t| t.color(ACCENT_FOREGROUND),
    /// The outline variant's shadow level (1: `xs`).
    BUTTON_OUTLINE_SHADOW: Number = "button-outline-shadow" => |t| t.value(1.0),
    /// The ghost variant's text and icons.
    BUTTON_GHOST_FOREGROUND: Color = "button-ghost-foreground" => |t| t.color(FOREGROUND),
    /// The ghost variant's fill under the pointer: `accent`, at 50 % in the dark.
    BUTTON_GHOST_HOVER: Color = "button-ghost-hover" => |t| t.light_dark(t.color(ACCENT), t.color(ACCENT).opacity(0.5)),
    /// The ghost variant's text under the pointer.
    BUTTON_GHOST_HOVER_FOREGROUND: Color = "button-ghost-hover-foreground" => |t| t.color(ACCENT_FOREGROUND),
    /// The destructive variant's fill: `destructive`, at 60 % in the dark.
    BUTTON_DESTRUCTIVE: Color = "button-destructive" => |t| t.light_dark(t.color(DESTRUCTIVE), t.color(DESTRUCTIVE).opacity(0.6)),
    /// The destructive variant's text and icons.
    BUTTON_DESTRUCTIVE_FOREGROUND: Color = "button-destructive-foreground" => |t| t.color(DESTRUCTIVE_FOREGROUND),
    /// The destructive variant's fill under the pointer and while pressed.
    BUTTON_DESTRUCTIVE_HOVER: Color = "button-destructive-hover" => |t| t.color(DESTRUCTIVE).opacity(0.9),
    /// The destructive variant's focus ring: `destructive` at 20 %, 40 % in the dark.
    BUTTON_DESTRUCTIVE_RING: Color = "button-destructive-ring" => |t| t.light_dark(t.color(DESTRUCTIVE).opacity(0.2), t.color(DESTRUCTIVE).opacity(0.4)),
    /// The link variant's text.
    BUTTON_LINK_FOREGROUND: Color = "button-link-foreground" => |t| t.color(PRIMARY),
    /// Whether the link variant keeps its horizontal padding (1) or has
    /// none (0), for a host whose text buttons line up with the content
    /// around them.
    BUTTON_LINK_PADDING_VISIBLE: Number = "button-link-padding-visible" => |t| t.value(1.0),
    /// The edge while focused, of a button with an edge: the outline
    /// variant, and the others while `button-selected-border-width` is
    /// above 0.
    BUTTON_BORDER_FOCUS: Color = "button-border-focus" => |t| t.color(RING),
    /// The outline variant's edge while `invalid`.
    BUTTON_BORDER_INVALID: Color = "button-border-invalid" => |t| t.color(DESTRUCTIVE),
    /// The focus ring.
    BUTTON_RING: Color = "button-ring" => |t| t.color(RING).opacity(t.number(RING_OPACITY)),
    /// The focus ring while `invalid`.
    BUTTON_RING_INVALID: Color = "button-ring-invalid" => |t| t.color(RING_INVALID),
    /// The label's weight. Read when the button is made.
    BUTTON_FONT_WEIGHT: Number = "button-font-weight" => |t| t.number(FONT_WEIGHT_MEDIUM),
    /// The secondary variant's fill while `selected`: its hover fill until
    /// a theme sets it.
    BUTTON_SECONDARY_SELECTED: Color = "button-secondary-selected" => |t| t.color(BUTTON_SECONDARY_HOVER),
    /// The edge while `selected`, of every variant but outline, drawn
    /// while `button-selected-border-width` is above 0.
    BUTTON_SELECTED_BORDER: Color = "button-selected-border" => |t| t.color(FOREGROUND),
    /// The width of the edge `selected` draws on every variant but outline:
    /// 0, no edge. Above 0, a button that is not selected keeps the width
    /// in a transparent edge, so selecting it does not resize it.
    BUTTON_SELECTED_BORDER_WIDTH: Length = "button-selected-border-width" => |t| t.px(0.0),
    /// The label's weight while `selected`. Read when the button is made.
    BUTTON_SELECTED_FONT_WEIGHT: Number = "button-selected-font-weight" => |t| t.number(BUTTON_FONT_WEIGHT),
    /// The opacity of the whole button while `disabled` (not while
    /// `loading`, which dims nothing).
    BUTTON_OPACITY_DISABLED: Number = "button-opacity-disabled" => |t| t.number(OPACITY_DISABLED),
    /// Which colors a `disabled` button takes: 0, its variant's own (at
    /// `button-opacity-disabled`); 1, `button-disabled`,
    /// `button-border-disabled` and `button-foreground-disabled`, whatever
    /// the variant (a ghost or link button keeps no fill, an edge is drawn
    /// only where the variant has one).
    BUTTON_PRESENTATION_DISABLED: Number = "button-presentation-disabled" => |t| t.value(0.0),
    /// The fill while `disabled`, with `button-presentation-disabled` 1:
    /// `muted`.
    BUTTON_DISABLED: Color = "button-disabled" => |t| t.color(MUTED),
    /// The edge while `disabled`, with `button-presentation-disabled` 1: the
    /// outline variant's, and a selected button's while
    /// `button-selected-border-width` is above 0.
    BUTTON_BORDER_DISABLED: Color = "button-border-disabled" => |t| t.color(BUTTON_DISABLED),
    /// The text and icons while `disabled`, with `button-presentation-disabled`
    /// 1.
    BUTTON_FOREGROUND_DISABLED: Color = "button-foreground-disabled" => |t| t.color(MUTED_FOREGROUND),
}

/// A button's look.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default, PropEnum)]
pub enum ButtonVariant {
    /// The main action: the `primary` fill.
    #[default]
    Default,
    /// A secondary action: the `secondary` fill.
    Secondary,
    /// An edge over the background, a shadow: the ordinary action beside a
    /// main one.
    Outline,
    /// Bare until the pointer is over it: toolbars, inline actions.
    Ghost,
    /// Deletes or destroys something.
    Destructive,
    /// Looks like a link (underlined under the pointer). For an action, not
    /// for opening a URL.
    Link,
}

nsh_core::static_reactive!(ButtonVariant: ButtonVariant);

/// A button's corners.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default, PropEnum)]
pub enum ButtonShape {
    /// `button-radius` corners.
    #[default]
    Square,
    /// `button-round-radius` corners: a pill where a theme sets it so (a
    /// screen's main action on a phone).
    Round,
}

nsh_core::static_reactive!(ButtonShape: ButtonShape);

/// The props of [`Button`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct ButtonProps {
    /// Its look: `default`, `secondary`, `outline`, `ghost`, `destructive`
    /// or `link`.
    #[prop(default)]
    pub variant: Prop<ButtonVariant>,
    /// Its size (`xs`, `sm`, `md`, `lg`): height, text, icon and padding
    /// change together.
    #[prop(default)]
    pub size: Prop<Size>,
    /// A square button showing its icon alone (`icon`, or the spinner while
    /// loading; without `icon`, its element children: an icon of the app's
    /// own set); give it an `accessibilityLabel`. Its side is the height of
    /// its `size`.
    #[prop(default)]
    pub icon_only: Prop<bool>,
    /// Its corners: `square` (`button-radius`) or `round`
    /// (`button-round-radius`, the same until a theme sets it).
    #[prop(default)]
    pub shape: Prop<ButtonShape>,
    /// An icon before the content.
    pub icon: Prop<Option<IconName>>,
    /// An icon after the content (a menu's chevron, a next step's arrow).
    pub icon_end: Prop<Option<IconName>>,
    /// Its action is running: a spinner takes the place of `icon` (or comes
    /// before the content), presses do nothing, nothing dims, and screen
    /// readers say it is busy.
    #[prop(default)]
    pub loading: Prop<bool>,
    /// No presses and no hover or press feedback, at half opacity.
    #[prop(default)]
    pub disabled: Prop<bool>,
    /// The app's checks reject it (a form's submit with errors): the
    /// destructive edge (outline) and focus ring.
    #[prop(default)]
    pub invalid: Prop<bool>,
    /// What screen readers say, when the content is not enough (an
    /// icon-only button).
    pub accessibility_label: Prop<Option<SharedString>>,
    /// What pressing it does, for screen readers.
    pub accessibility_hint: Prop<Option<SharedString>>,
    /// It is the chosen one of a set, or stays on (the current view's
    /// button in a toolbar): drawn as under the pointer, or as the theme's
    /// selected tokens say, and screen readers say it is selected. The app
    /// owns the value.
    #[prop(default)]
    pub selected: Prop<bool>,
    /// What it opens is open (a menu or a panel the app shows itself):
    /// drawn as under the pointer until it closes, and with `hasPopup`
    /// announced as expanded or collapsed. With `expandable`, the content
    /// it shows in place is shown: announced, not drawn. A `trigger`
    /// slot's button needs none: its popup lights it and announces it.
    #[prop(default)]
    pub expanded: Prop<bool>,
    /// It shows and hides content in place (a collapsible section's
    /// trigger, a "Show more"): screen readers say whether it is expanded
    /// (`expanded`), without saying it opens a popup. Drawn as at rest
    /// either way: its content (a chevron, its words) shows the state.
    #[prop(default)]
    pub expandable: Prop<bool>,
    /// It opens a popup the app shows itself (a menu, a popover): screen
    /// readers say so, and whether it is open (`expanded`). Not needed in
    /// a `trigger` slot, whose popup says both.
    #[prop(default)]
    pub has_popup: Prop<bool>,
    /// What it is for screen readers, when not a button (`"link"` for one
    /// that opens a page, `"menuitem"`, `"tab"`).
    pub role: Prop<Option<AccessibilityRole>>,
    /// How far outside its bounds presses still count. Left out: on touch
    /// screens a button smaller than 44 points takes presses up to 44
    /// points around it; nothing otherwise.
    pub hit_slop: Prop<Option<EdgeInsets>>,
    /// Tailwind classes of the label: the part each string child sits in
    /// (its text takes the label's text classes).
    pub label_class: Prop<Option<SharedString>>,
    /// The inline style of the label part.
    #[prop(default)]
    pub label_style: Prop<TextPartStyle>,
    /// Tailwind classes of the icons (`icon`, `iconEnd`, the spinner).
    pub icon_class: Prop<Option<SharedString>>,
    /// The inline style of the icons.
    #[prop(default)]
    pub icon_style: Prop<Style>,
    /// The content: its label (a string), or anything else.
    pub children: Prop<Children>,
}

/// The events of a [`Button`].
#[derive(Debug, Clone, PartialEq, Event)]
pub enum ButtonEvent {
    /// The button was pressed (never while `disabled` or `loading`): where,
    /// with which modifier keys, how many clicks and by which pointer
    /// (`null` from the keyboard).
    #[args(event)]
    Press(PressEvent),
    /// It took the keyboard focus (Tab, or `focus()`).
    Focus,
    /// It lost the keyboard focus.
    Blur,
}

/// A button: six variants, four sizes, icons before and after
/// its label, an icon-only square, a loading state. Press feedback sinks it
/// slightly (not with reduced motion); the keyboard focus draws a ring
/// around it. On touch screens it is taller and takes presses up to 44
/// points around it.
#[component]
pub fn Button(props: ButtonProps, cx: Scope<ButtonEvent>) -> impl IntoElement {
    // In a `TableHead` / `TableCell`: the cell places it as it is, centered
    // on the row (in the cell's text it would sit on the baseline).
    table::register_cell_block();
    draw(props, None, cx, move |e| cx.emit(ButtonEvent::Press(e)))
}

/// A `Button` with `props` whose presses run `on_press` (never while
/// `disabled` or `loading`): the drawing of `Button` and of the buttons
/// that are one with a role of their own (`DialogClose`,
/// `AlertDialogAction`, a toast's action), its root named by `node` when
/// one is given (to focus it). `cx` gets its `onFocus` and `onBlur`;
/// `onPress` is `on_press`'s to emit.
pub(crate) fn draw(
    props: ButtonProps,
    node: Option<ElementRef>,
    cx: Scope<ButtonEvent>,
    on_press: impl Fn(PressEvent) + 'static,
) -> impl IntoElement {
    draw_with(props, node, on_press, Extras::reporting(cx))
}

/// What a button drawn for another component adds to `Button`'s drawing.
#[derive(Default)]
pub(crate) struct Extras {
    /// Words drawn after the children, in a label part of their own: the
    /// text of a component whose words are a prop (a selection bar's
    /// action).
    pub(crate) words: Option<Rc<dyn Fn() -> SharedString>>,
    /// A hint layer (a `Tooltip`) anchored to the button itself, as an
    /// element's `tooltip` is, for a button drawn as part of another
    /// component's view (no element of its own to give it one).
    pub(crate) hint: Option<AnyElement>,
    /// Hears the keyboard focus coming (`true`) and going (`onFocus`,
    /// `onBlur`).
    pub(crate) on_focus_change: Option<Rc<dyn Fn(bool)>>,
}

impl Extras {
    /// A button that reports `onFocus` and `onBlur` to `cx` (`Button`, and
    /// the buttons that are one with a role of their own).
    pub(crate) fn reporting(cx: Scope<ButtonEvent>) -> Self {
        Self {
            on_focus_change: Some(Rc::new(move |focused| {
                cx.emit(if focused {
                    ButtonEvent::Focus
                } else {
                    ButtonEvent::Blur
                })
            })),
            ..Self::default()
        }
    }
}

/// [`draw`] with `extras`.
pub(crate) fn draw_with(
    props: ButtonProps,
    node: Option<ElementRef>,
    on_press: impl Fn(PressEvent) + 'static,
    extras: Extras,
) -> impl IntoElement {
    let t = theme();
    let material = Material::here();
    let dye = material.is_liquid().then(Dye::here);
    // An item of a `ButtonGroup`: joined to its neighbors by its place.
    // What it makes inside is not.
    let join = button_group::join();
    let joined = join.joined();
    // The variant it is drawn as and, on Liquid Glass (`glass`), the share
    // of its fill that is the material's tint. Worked out once for all of
    // its bindings: a list may hold a button per row.
    //
    // In a window that is not in use, the main action and a destructive one
    // lose their color, as the system's do. Only those two stay glass on a
    // glass surface. Joined in a group, it lies on the group's glass and has
    // none of its own.
    let on_liquid = dye.map(|dye| {
        let covered = glass::covered(t);
        computed(move || {
            let variant = props.variant.get();
            if !glass::enabled(t) {
                return (variant, None);
            }
            let variant = if solid(variant) && dye.away() {
                ButtonVariant::Secondary
            } else {
                variant
            };
            let share = if joined {
                None
            } else {
                glass_tint_share(variant, covered())
            };
            (variant, share)
        })
    });
    let drawn = move || match on_liquid {
        Some(drawn) => drawn.get(),
        None => (props.variant.get(), None),
    };
    let size = move || props.size.get();
    let idle = move || props.disabled.get() || props.loading.get();
    let height = move || t.length(height_token(size()));
    let has_icon =
        move || props.loading.get() || props.icon.get().is_some() || props.icon_end.get().is_some();
    let padding = move || {
        let flush = props.variant.get() == ButtonVariant::Link
            && t.number(BUTTON_LINK_PADDING_VISIBLE) == 0.0;
        if props.icon_only.get() || flush {
            return px(0.0);
        }
        padding_x(t, size(), has_icon())
    };
    let font_size = move || t.length(font_size_token(size()));
    let icon_side = move || t.length(icon_size_token(size()));
    provide_icon_size(size);
    provide_text_color();

    let icon_part = move |name: IconName| {
        icon_view(t, move || name, icon_side)
            .app_class(props.icon_class)
            .inline_style(move || props.icon_style.get())
    };
    // Loading, the spinner's arc stands where the leading icon is.
    let leading = move || {
        if props.loading.get() {
            Some(
                spinner::arc_view(t, icon_side)
                    .app_class(props.icon_class)
                    .inline_style(move || props.icon_style.get())
                    .into_element(),
            )
        } else {
            props.icon.get().map(|name| icon_part(name).into_element())
        }
    };

    // A `link` underlines under the pointer and shows the pointing hand,
    // unless the host's convention says not (`link-hover-underline`,
    // `link-cursor`); `underline()` and `cursor()` take no binding, so each
    // is a layer switched by the variant and the token (`style_when`), which
    // follows a change.
    let link = move || props.variant.get() == ButtonVariant::Link;
    let link_underline = move || link() && t.number(LINK_HOVER_UNDERLINE) != 0.0;
    let link_hand = move || link() && t.number(LINK_CURSOR) != 0.0;
    // An overlay's trigger: wrapped in a view of the app's, the press stops
    // here, so it opens the overlay from here (`foundation::trigger`).
    let trigger = trigger::current();
    let expanded = trigger.clone();
    // Its overlay is open: lit as under the pointer, until it closes.
    // So is one the app says is expanded or selected.
    // In a trigger slot it announces the overlay's state itself (opens a
    // popup, expanded while it is open), whatever the app's props say. The
    // slot gives the same state to its element: this button (one node, one
    // state), or the view the app wrapped it in (a badge over it). The
    // button is announced either way.
    let in_slot = trigger.is_some();
    let popup_state = expanded.clone();
    // It shows content in place: `expanded` is announced, not drawn.
    let in_place = move || !in_slot && props.expandable.get() && !props.has_popup.get();
    // Under the pointer, for the expanded look of one that shows content
    // in place.
    let hovered = signal(false);
    let pointed = move || hovered.get() && !idle();
    let lit = computed(move || {
        (props.expanded.get() && !in_place())
            || props.selected.get()
            || expanded.as_ref().is_some_and(|t| t.open())
    });
    // Disabled in the disabled colors (`button-disabled`,
    // `button-border-disabled`, `button-foreground-disabled`): drawn in
    // them in every state, lit or under the pointer.
    let flat_when_disabled = move || t.number(BUTTON_PRESENTATION_DISABLED) != 0.0;
    let flat = move || props.disabled.get() && flat_when_disabled();
    // The fill and text while no press or pointer lights it.
    let idle_fill = move |variant: ButtonVariant| {
        if flat() {
            disabled_fill(t, variant)
        } else {
            rest_fill(t, variant)
        }
    };
    let idle_foreground = move |variant: ButtonVariant| {
        if flat() {
            t.color(BUTTON_FOREGROUND_DISABLED)
        } else {
            rest_foreground(t, variant)
        }
    };
    // A selected secondary button has a fill of its own (the hover fill
    // until a theme sets it); every other lit one takes its hover fill.
    let lit_fill = move |variant: ButtonVariant| {
        if props.selected.get() && variant == ButtonVariant::Secondary {
            t.color(BUTTON_SECONDARY_SELECTED)
        } else {
            hover_fill(t, variant)
        }
    };
    let fill = move |variant: ButtonVariant| {
        if lit.get() && !flat() {
            lit_fill(variant)
        } else {
            idle_fill(variant)
        }
    };
    let foreground = move |variant: ButtonVariant| {
        if lit.get() && !flat() {
            hover_foreground(t, variant)
        } else {
            idle_foreground(variant)
        }
    };
    let outlined = move || props.variant.get() == ButtonVariant::Outline;
    // In a row of glass all but the main action and a destructive one show
    // the glass itself, and their fill, once they have one, as a capsule on
    // it.
    let on_row = move |variant: ButtonVariant| joined && !solid(variant) && join.on_glass();
    let (row, row_frame) = (join.row(), join.row_frame());
    // `color` painted, and as the glass's tint: the hover fill lights glass
    // as it does a flat button. Nothing is painted over the material while
    // the system shows the tint.
    let colored = move |(variant, share): (ButtonVariant, Option<f32>), color: AdaptiveColor| match (
        dye, share,
    ) {
        (Some(dye), Some(share)) if color == rest_fill(t, variant) => {
            if quiet(variant) {
                dye.quiet(color)
            } else if variant == ButtonVariant::Destructive {
                // In dark its token lets the page through, to calm a flat
                // fill; the system's red glass is a full red.
                dye.on_glass(glass::solid(color), share)
            } else {
                dye.on_glass(color, share)
            }
        }
        (Some(dye), Some(share)) => dye.on_glass(color, share),
        _ if on_row(variant) => (AdaptiveColor::TRANSPARENT, None),
        _ => (color, None),
    };
    let filled =
        move |s: StyleRefinement, drawn: (ButtonVariant, Option<f32>), color: AdaptiveColor| {
            dyed(s, colored(drawn, color), drawn.1.is_some())
        };
    // The other variants' edge is `button-selected-border-width` wide (0
    // by default): drawn while selected, transparent otherwise.
    // Glass has a rim of its own, so an outline button's edge is drawn only
    // for a state; it keeps its width, and the button its size.
    let edge = move |on_glass: bool| {
        let drawn = props.selected.get()
            || (outlined() && (props.invalid.get() || !(on_glass || join.on_glass())));
        if !drawn {
            AdaptiveColor::TRANSPARENT
        } else if flat() {
            t.color(BUTTON_BORDER_DISABLED)
        } else if !outlined() {
            t.color(BUTTON_SELECTED_BORDER)
        } else if props.invalid.get() {
            t.color(BUTTON_BORDER_INVALID)
        } else {
            t.color(BUTTON_OUTLINE_BORDER)
        }
    };
    // A `Kbd` inside takes its colors from the text's (`components::kbd`).
    provide_context(InButton(computed(move || foreground(drawn().0))));
    let says_expanded = move || !in_slot && (props.has_popup.get() || props.expandable.get());
    let root = base_button()
        .disabled(props.disabled)
        .busy(props.loading)
        .selected(props.selected)
        .has_popup(move || in_slot || props.has_popup.get())
        .expanded(move || match &popup_state {
            Some(trigger) => Some(trigger.open()),
            None => says_expanded().then(|| props.expanded.get()),
        })
        .role(props.role)
        .accessibility_label(move || {
            props.accessibility_label.get().or_else(|| {
                (props.icon_only.get() && props.loading.get()).then(|| labels::text(Label::Loading))
            })
        })
        .accessibility_hint(props.accessibility_hint)
        .hit_slop(move || {
            props.hit_slop.get().unwrap_or_else(|| {
                let slop = hit_slop(t, height());
                join.slop(slop)
            })
        })
        .flex_row()
        .items_center()
        .justify_center()
        .flex_shrink_0()
        // One binding for what its size changes, one for its state, and one
        // for each state below: a list may hold a button per row.
        .style_with(move |s| {
            let (height, font_size) = (height(), font_size());
            let s = s
                .gap(content_gap(t, size()))
                .h(height)
                .px(padding())
                .text_size(font_size)
                .line_height(line_height(font_size));
            if props.icon_only.get() {
                s.w(height)
            } else {
                s
            }
        })
        .style_with(move |s| {
            let (variant, share) = drawn();
            let s = filled(s, (variant, share), fill(variant))
                .border_color(edge(share.is_some()))
                .text_color(foreground(variant));
            if share.is_none() {
                let level = if outlined() {
                    shadow::level(t.number(BUTTON_OUTLINE_SHADOW))
                } else {
                    0
                };
                return s.shadow(shadow::box_shadows(t, level));
            }
            s.shadow(Vec::new()).glass_effect(if idle() {
                GlassEffect::Regular.into()
            } else {
                GlassEffect::Regular.interactive()
            })
        })
        .font_weight(font_weight(t, BUTTON_FONT_WEIGHT))
        // The weight takes no binding: a layer `selected` switches.
        .style_when(props.selected, move |s| {
            s.font_weight(font_weight(t, BUTTON_SELECTED_FONT_WEIGHT))
        })
        .whitespace_nowrap()
        .hover(move |s| {
            s.style_when(link_underline, |s| s.underline().underline_offset(px(4.0)))
                .style_with(move |s| {
                    let (variant, share) = drawn();
                    let (color, text) = if idle() {
                        (idle_fill(variant), idle_foreground(variant))
                    } else {
                        (hover_fill(t, variant), hover_foreground(t, variant))
                    };
                    filled(s, (variant, share), color).text_color(text)
                })
        })
        .active(move |s| {
            s.style_with(move |s| {
                let (idle, (variant, share)) = (idle(), drawn());
                let color = if idle {
                    idle_fill(variant)
                } else {
                    hover_fill(t, variant)
                };
                // The material answers the press itself, in place of the
                // sink.
                let swells = share.is_some() && material == Material::Liquid { reacts: true };
                filled(s, (variant, share), color).scale(press_scale(
                    t,
                    SCALE_ACTIVE,
                    idle || swells,
                ))
            })
        });
    // Its corners and edge: by its place in a group.
    let radius = move || {
        t.length(match props.shape.get() {
            ButtonShape::Square => BUTTON_RADIUS,
            ButtonShape::Round => BUTTON_ROUND_RADIUS,
        })
    };
    let edge_width = move || {
        t.length(if outlined() {
            BORDER_WIDTH
        } else {
            BUTTON_SELECTED_BORDER_WIDTH
        })
    };
    let root = join.edged(root, radius, edge_width);
    // The popup it opens is open (a dialog's, a popover's, a menu's): lit
    // as under the pointer, until it closes. (Its own state when the
    // trigger slot's view is laid out as it, or with `has_popup`; else
    // `lit`.) One that shows content in place (`expandable`) keeps the
    // look it has without it, and lights under the pointer as at rest
    // (`pointed`: `aria-expanded:` comes after `hover:`, so its hover look
    // is drawn here). Called through the trait: `nsh/base`'s
    // `Button` has an `expanded` prop, whose setter comes first.
    let root = Styled::expanded(root, move |s| {
        s.style_with(move |s| {
            let (variant, share) = drawn();
            let (color, text) = if flat() || (in_place() && !pointed()) {
                (fill(variant), foreground(variant))
            } else {
                (hover_fill(t, variant), hover_foreground(t, variant))
            };
            filled(s, (variant, share), color).text_color(text)
        })
    })
    .focus_visible(move |s| {
        focus_ring(
            s,
            t,
            move || ring(t, drawn().0, props.invalid.get()),
            Some(BUTTON_BORDER_FOCUS),
        )
    })
    .disabled_style(move |s| {
        // Disabled by an `nsh/base` container (a `Toolbar`) as well as by
        // its own prop: the colors follow the state, not only `disabled`.
        // On glass only the label fades, and a main button's color goes, as
        // the system's do: half of the material is no material.
        s.style_when(link, |s| s.no_underline())
            .style_with(move |s| {
                let ((variant, share), flat) = (drawn(), flat_when_disabled());
                let fades = share.is_some() && !flat;
                let s = match dye {
                    Some(dye) if fades && !quiet(variant) => dyed(s, dye.disabled(), true),
                    _ if flat => filled(s, (variant, share), disabled_fill(t, variant)),
                    _ => filled(s, (variant, share), fill(variant)),
                };
                let s = s
                    .opacity(if fades {
                        1.0
                    } else {
                        t.number(BUTTON_OPACITY_DISABLED)
                    })
                    .text_color(if flat {
                        t.color(BUTTON_FOREGROUND_DISABLED)
                    } else if fades {
                        glass::faint()
                    } else {
                        foreground(variant)
                    })
                    .border_color(if flat && (outlined() || props.selected.get()) {
                        t.color(BUTTON_BORDER_DISABLED)
                    } else {
                        edge(share.is_some())
                    });
                // It does not answer a press, whoever disabled it.
                if share.is_some() {
                    s.glass_effect(GlassEffect::Regular)
                        .shadow(glass::cut_rim())
                } else {
                    s
                }
            })
    });
    // Presses are heard on the root, with their data (`foundation::press`).
    let reports = Reports {
        on_press: Some(Rc::new(move |e| {
            on_press(e);
            if let Some(trigger) = &trigger {
                trigger.toggle();
            }
        })),
        on_focus_change: extras.on_focus_change,
    };
    let root = reports.listen(root, move || props.loading.get_untracked());
    let root = root
        .on_mouse_enter(move |_: &MouseEvent| hovered.set(true))
        .on_mouse_leave(move |_: &MouseEvent| hovered.set(false));
    let root = motion::transition_all(root, t);
    let root = match node {
        Some(node) => root.element_ref(&node),
        None => root,
    };
    let root = root
        .cursor(Cursor::Default)
        .style_when(link_hand, |s| s.cursor_pointer());
    let words = extras.words.map(|words| {
        text(move || words())
            .app_class(props.label_class)
            .inline_style(move || Style::from(props.label_style.get()))
            .style_when(props.icon_only, |s| s.hidden())
    });
    root.when_some(row, |el, row| {
        el.group_named(ROW_ITEM)
            .when_some(row_frame.filter(|_| !join.placed()), |el, frame| {
                el.on_layout(move |b: &Bounds<Points>| glass::record(frame, b))
            })
            .child(row.layers(move || {
                let capsule = row.capsule(
                    t,
                    radius,
                    edge_width,
                    move || {
                        let variant = drawn().0;
                        (on_row(variant) && lit.get() && !flat()).then(|| lit_fill(variant))
                    },
                    move || {
                        let variant = drawn().0;
                        (on_row(variant) && !idle()).then(|| hover_fill(t, variant))
                    },
                );
                let filled = move || solid(drawn().0) || (lit.get() && !flat()) || pointed();
                let line = row_frame.map(|frame| row.line(frame, edge_width, filled));
                std::iter::once(capsule).chain(line).collect()
            }))
    })
    .child(dynamic(leading))
    .children_each(props.children, move |child, _| {
        content_part(
            child,
            props.label_class,
            props.label_style,
            props.icon_only,
            move || props.loading.get() || props.icon.get().is_some(),
        )
    })
    .children(words)
    .child(dynamic(move || {
        (!props.icon_only.get())
            .then(|| props.icon_end.get())
            .flatten()
            .map(icon_part)
    }))
    .children(extras.hint)
}

/// A child of a button (`Button`, `InputGroupButton`): a string in the
/// `label` part, any other element as it is
/// ([`label_or_as_is`]). An icon-only button shows no string; an element
/// is its icon when it draws none of its own (`has_glyph`: `icon`, or the
/// spinner while loading), so an icon of the app's own set makes the
/// square too.
pub(crate) fn content_part(
    child: Child,
    class: Prop<Option<SharedString>>,
    style: Prop<TextPartStyle>,
    icon_only: Prop<bool>,
    has_glyph: impl Fn() -> bool + 'static,
) -> AnyElement {
    if child.is_text() {
        return label_or_as_is(child, || {
            text("")
                .app_class(class)
                .inline_style(move || Style::from(style.get()))
                .style_when(icon_only, |s| s.hidden())
        });
    }
    dynamic(move || (!icon_only.get() || !has_glyph()).then_some(child)).into_element()
}

/// The gap between a control's icon and its label (and between its parts):
/// `spacing` (4) at `xs` and `sm`, `spacing` × 2 (8) at `md` and `lg`
/// (gpui-kit's Design Guides: 4 at small sizes, 8 at normal ones). Button,
/// Toggle, a tab and Pagination's steps share it.
pub(crate) fn content_gap(t: Theme, size: Size) -> Points {
    t.length(SPACING) * size.pick(1.0, 1.0, 2.0, 2.0)
}

/// A button's horizontal padding at `size`: `button-padding-x-<size>`, less
/// `button-with-icon-padding-x-reduction-<size>` on each side `with_icon`, so
/// the icon and the label sit balanced (Pagination's Previous and Next take it
/// too). A reduction larger than the padding leaves none: it is never negative,
/// which would push the content past the button's edges.
pub(crate) fn padding_x(t: Theme, size: Size, with_icon: bool) -> Points {
    let base = t.length(padding_token(size));
    if with_icon {
        let reduction = t.length(size.pick(
            BUTTON_WITH_ICON_PADDING_X_REDUCTION_XS,
            BUTTON_WITH_ICON_PADDING_X_REDUCTION_SM,
            BUTTON_WITH_ICON_PADDING_X_REDUCTION_MD,
            BUTTON_WITH_ICON_PADDING_X_REDUCTION_LG,
        ));
        (base - reduction).max(px(0.0))
    } else {
        base
    }
}

pub(crate) fn height_token(size: Size) -> Token<kind::Length> {
    size.pick(
        BUTTON_HEIGHT_XS,
        BUTTON_HEIGHT_SM,
        BUTTON_HEIGHT_MD,
        BUTTON_HEIGHT_LG,
    )
}

pub(crate) fn padding_token(size: Size) -> Token<kind::Length> {
    size.pick(
        BUTTON_PADDING_X_XS,
        BUTTON_PADDING_X_SM,
        BUTTON_PADDING_X_MD,
        BUTTON_PADDING_X_LG,
    )
}

pub(crate) fn rest_fill(t: Theme, variant: ButtonVariant) -> AdaptiveColor {
    match variant {
        ButtonVariant::Default => t.color(BUTTON_DEFAULT),
        ButtonVariant::Secondary => t.color(BUTTON_SECONDARY),
        ButtonVariant::Outline => t.color(BUTTON_OUTLINE),
        ButtonVariant::Destructive => t.color(BUTTON_DESTRUCTIVE),
        ButtonVariant::Ghost | ButtonVariant::Link => AdaptiveColor::TRANSPARENT,
    }
}

/// How much of its fill a button on Liquid Glass keeps as the material's
/// tint, on the page or on a glass surface (`covered`); `None` for one that
/// stays flat. The main action and `destructive` keep all of theirs: less
/// makes a near-black fill gray over a white page, and takes from the
/// contrast of a white label.
fn glass_tint_share(variant: ButtonVariant, covered: bool) -> Option<f32> {
    match variant {
        ButtonVariant::Default | ButtonVariant::Destructive => Some(1.0),
        _ if quiet(variant) && !covered => Some(QUIET_TINT),
        _ => None,
    }
}

/// `s` with a color as [`Dye`] gives it: painted, and as the tint of the
/// glass it is `on_glass`. In one binding, so a button that is not glass has
/// none more for it.
fn dyed(
    s: StyleRefinement,
    (painted, tint): (AdaptiveColor, Option<AdaptiveColor>),
    on_glass: bool,
) -> StyleRefinement {
    let s = s.bg(painted);
    // Also without a tint: a state's plain glass over a tinted one.
    if on_glass {
        s.glass_tint_color(tint)
    } else {
        s
    }
}

/// The main action or a destructive one.
fn solid(variant: ButtonVariant) -> bool {
    matches!(variant, ButtonVariant::Default | ButtonVariant::Destructive)
}

/// A button with a fill or an edge that is not the main action.
fn quiet(variant: ButtonVariant) -> bool {
    matches!(variant, ButtonVariant::Secondary | ButtonVariant::Outline)
}

/// A disabled button's fill with `button-presentation-disabled` 1: a ghost or
/// link button, which has none at rest, keeps none.
fn disabled_fill(t: Theme, variant: ButtonVariant) -> AdaptiveColor {
    match variant {
        ButtonVariant::Ghost | ButtonVariant::Link => AdaptiveColor::TRANSPARENT,
        _ => t.color(BUTTON_DISABLED),
    }
}

pub(crate) fn hover_fill(t: Theme, variant: ButtonVariant) -> AdaptiveColor {
    match variant {
        ButtonVariant::Default => t.color(BUTTON_DEFAULT_HOVER),
        ButtonVariant::Secondary => t.color(BUTTON_SECONDARY_HOVER),
        ButtonVariant::Outline => t.color(BUTTON_OUTLINE_HOVER),
        ButtonVariant::Ghost => t.color(BUTTON_GHOST_HOVER),
        ButtonVariant::Destructive => t.color(BUTTON_DESTRUCTIVE_HOVER),
        ButtonVariant::Link => AdaptiveColor::TRANSPARENT,
    }
}

pub(crate) fn rest_foreground(t: Theme, variant: ButtonVariant) -> AdaptiveColor {
    match variant {
        ButtonVariant::Default => t.color(BUTTON_DEFAULT_FOREGROUND),
        ButtonVariant::Secondary => t.color(BUTTON_SECONDARY_FOREGROUND),
        ButtonVariant::Outline => t.color(BUTTON_OUTLINE_FOREGROUND),
        ButtonVariant::Ghost => t.color(BUTTON_GHOST_FOREGROUND),
        ButtonVariant::Destructive => t.color(BUTTON_DESTRUCTIVE_FOREGROUND),
        ButtonVariant::Link => t.color(BUTTON_LINK_FOREGROUND),
    }
}

pub(crate) fn hover_foreground(t: Theme, variant: ButtonVariant) -> AdaptiveColor {
    match variant {
        ButtonVariant::Outline => t.color(BUTTON_OUTLINE_HOVER_FOREGROUND),
        ButtonVariant::Ghost => t.color(BUTTON_GHOST_HOVER_FOREGROUND),
        other => rest_foreground(t, other),
    }
}

pub(crate) fn ring(t: Theme, variant: ButtonVariant, invalid: bool) -> AdaptiveColor {
    if invalid {
        t.color(BUTTON_RING_INVALID)
    } else if variant == ButtonVariant::Destructive {
        t.color(BUTTON_DESTRUCTIVE_RING)
    } else {
        t.color(BUTTON_RING)
    }
}
