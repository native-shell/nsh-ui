//! `Toggle`: a button that is on or off, on `nsh/base`'s `Toggle`
//! (presses, the keyboard, the disabled state, the toggle button role and
//! its pressed state for screen readers, its place in a toolbar). This file
//! owns the toggle look (the `toggle-*` tokens), which `ToggleGroup`'s
//! items share. API: `docs/components/toggle.md`.

use nsh_base::{button as base_button, radio as base_radio, toggle as base_toggle};
use nsh_core::{
    AccessibilityState, Checked, element::Style, element::TextPartStyle, geometry::Bounds,
    prelude::*,
};

use crate::{
    components::button::{ButtonVariant, content_gap, rest_fill as button_fill},
    foundation::{
        focus::drawn_ring,
        glass::{self, ControlGlass, GlassRow, ROW_ITEM},
        icon::{provide_icon_size, provide_text_color},
        motion,
        press::{PressEvent, Reports, press_scale},
        shadow,
        size::{Size, hit_slop},
        trigger::{self, Trigger},
        typography::{font_size_token, label_or_as_is, line_height, medium},
    },
    theme::{
        TRANSPARENT, Theme, Token, kind,
        seeds::SPACING,
        semantic::{
            ACCENT, ACCENT_FOREGROUND, BORDER_WIDTH, CONTROL_HEIGHT_LG, CONTROL_HEIGHT_MD,
            CONTROL_HEIGHT_SM, CONTROL_HEIGHT_TOUCH_LG, CONTROL_HEIGHT_TOUCH_MD,
            CONTROL_HEIGHT_TOUCH_SM, CONTROL_HEIGHT_TOUCH_XS, CONTROL_HEIGHT_XS, DESTRUCTIVE,
            FOREGROUND, INPUT, MUTED, MUTED_FOREGROUND, OPACITY_DISABLED, RADIUS_MD, RING,
            RING_INVALID, RING_OPACITY, SCALE_ACTIVE,
        },
        theme,
    },
    tokens,
};

tokens! {
    /// The corner radius.
    TOGGLE_RADIUS: Length = "toggle-radius" => |t| t.length(RADIUS_MD),
    /// An extra small toggle's height (and least width).
    TOGGLE_HEIGHT_XS: Length = "toggle-height-xs" => |t| t.pointer_touch(t.length(CONTROL_HEIGHT_XS), t.length(CONTROL_HEIGHT_TOUCH_XS)),
    /// A small toggle's height.
    TOGGLE_HEIGHT_SM: Length = "toggle-height-sm" => |t| t.pointer_touch(t.length(CONTROL_HEIGHT_SM), t.length(CONTROL_HEIGHT_TOUCH_SM)),
    /// A medium toggle's height.
    TOGGLE_HEIGHT_MD: Length = "toggle-height-md" => |t| t.pointer_touch(t.length(CONTROL_HEIGHT_MD), t.length(CONTROL_HEIGHT_TOUCH_MD)),
    /// A large toggle's height.
    TOGGLE_HEIGHT_LG: Length = "toggle-height-lg" => |t| t.pointer_touch(t.length(CONTROL_HEIGHT_LG), t.length(CONTROL_HEIGHT_TOUCH_LG)),
    /// An extra small toggle's horizontal padding.
    TOGGLE_PADDING_X_XS: Length = "toggle-padding-x-xs" => |t| t.length(SPACING),
    /// A small toggle's horizontal padding.
    TOGGLE_PADDING_X_SM: Length = "toggle-padding-x-sm" => |t| t.length(SPACING) * 1.5,
    /// A medium toggle's horizontal padding.
    TOGGLE_PADDING_X_MD: Length = "toggle-padding-x-md" => |t| t.length(SPACING) * 2.0,
    /// A large toggle's horizontal padding.
    TOGGLE_PADDING_X_LG: Length = "toggle-padding-x-lg" => |t| t.length(SPACING) * 2.5,
    /// The text and icons while off.
    TOGGLE_FOREGROUND: Color = "toggle-foreground" => |t| t.color(FOREGROUND),
    /// The fill under the pointer while off (`default` variant): `muted`
    /// at 50 %, lighter than the fill while on (`accent`, which every preset
    /// gives `muted`'s value), so hover never reads as on.
    TOGGLE_HOVER: Color = "toggle-hover" => |t| t.color(MUTED).opacity(0.5),
    /// The text under the pointer while off (`default` variant).
    TOGGLE_HOVER_FOREGROUND: Color = "toggle-hover-foreground" => |t| t.color(MUTED_FOREGROUND),
    /// The fill while on.
    TOGGLE_PRESSED: Color = "toggle-pressed" => |t| t.color(ACCENT),
    /// The text and icons while on.
    TOGGLE_PRESSED_FOREGROUND: Color = "toggle-pressed-foreground" => |t| t.color(ACCENT_FOREGROUND),
    /// The `outline` variant's edge.
    TOGGLE_OUTLINE_BORDER: Color = "toggle-outline-border" => |t| t.color(INPUT),
    /// The `outline` variant's fill while off: none.
    TOGGLE_OUTLINE: Color = "toggle-outline" => |_| TRANSPARENT,
    /// The `outline` variant's edge while on.
    TOGGLE_PRESSED_BORDER: Color = "toggle-pressed-border" => |t| t.color(TOGGLE_OUTLINE_BORDER),
    /// The fill under the pointer while off (`outline` variant): `accent`
    /// at 50 %, lighter than the fill while on, so hover never reads as on.
    TOGGLE_OUTLINE_HOVER: Color = "toggle-outline-hover" => |t| t.color(ACCENT).opacity(0.5),
    /// The text under the pointer while off (`outline` variant).
    TOGGLE_OUTLINE_HOVER_FOREGROUND: Color = "toggle-outline-hover-foreground" => |t| t.color(ACCENT_FOREGROUND),
    /// The `outline` variant's shadow level (1: `xs`; 0 for none).
    TOGGLE_OUTLINE_SHADOW: Number = "toggle-outline-shadow" => |t| t.value(1.0),
    /// The edge while focused (`outline` variant).
    TOGGLE_BORDER_FOCUS: Color = "toggle-border-focus" => |t| t.color(RING),
    /// The focus ring.
    TOGGLE_RING: Color = "toggle-ring" => |t| t.color(RING).opacity(t.number(RING_OPACITY)),
    /// The `outline` variant's edge in an invalid `ToggleGroup`, focused
    /// or not.
    TOGGLE_BORDER_INVALID: Color = "toggle-border-invalid" => |t| t.color(DESTRUCTIVE),
    /// The focus ring in an invalid `ToggleGroup`.
    TOGGLE_RING_INVALID: Color = "toggle-ring-invalid" => |t| t.color(RING_INVALID),
}

/// A toggle's look.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default, PropEnum)]
pub enum ToggleVariant {
    /// No fill or edge while off: toolbars.
    #[default]
    Default,
    /// An edge and a shadow: a toggle standing alone, a segmented row.
    Outline,
}

/// The props of [`Toggle`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct ToggleProps {
    /// On or off. The app owns the value: a press reports the next one with
    /// `onChange`, and the toggle shows the value passed back.
    #[prop(default)]
    pub pressed: Prop<bool>,
    /// Its look: `default` (no fill while off) or `outline` (an edge).
    #[prop(default)]
    pub variant: Prop<ToggleVariant>,
    /// Its size (`xs`, `sm`, `md`, `lg`): height, text, icons and padding
    /// change together.
    #[prop(default)]
    pub size: Prop<Size>,
    /// No presses, no hover or press feedback, at half opacity.
    #[prop(default)]
    pub disabled: Prop<bool>,
    /// What screen readers say: what it turns on. Required when its content
    /// is an icon alone.
    pub accessibility_label: Prop<Option<SharedString>>,
    /// How far outside its bounds presses still count. Left out: on touch
    /// screens a toggle smaller than 44 points takes presses up to 44
    /// points around it; nothing otherwise.
    pub hit_slop: Prop<Option<EdgeInsets>>,
    /// Tailwind classes of the label parts (one around each string
    /// child).
    pub label_class: Prop<Option<SharedString>>,
    /// The inline style of the label parts.
    #[prop(default)]
    pub label_style: Prop<TextPartStyle>,
    /// The content: an icon (the app's), a word, or both.
    pub children: Prop<Children>,
}

/// The events of a [`Toggle`].
#[derive(Debug, Clone, PartialEq, Event)]
pub enum ToggleEvent {
    /// It was pressed (a tap, a click, Space or Return): the value it asks
    /// for, the opposite of `pressed`.
    #[args(pressed)]
    Change(bool),
    /// It was pressed, after each `Change`: where, with which modifier
    /// keys, how many clicks and by which pointer (`null` from the
    /// keyboard).
    #[args(event)]
    Press(PressEvent),
    /// It took the keyboard focus (Tab, or an arrow in its group).
    Focus,
    /// It lost the keyboard focus.
    Blur,
}

/// A toggle: a button that is on or off (bold, a favorite, a view option),
/// two variants, four sizes. On, it takes the `accent` fill; under the
/// pointer, a muted one; a press sinks it slightly (not with reduced
/// motion); the keyboard focus draws a ring around it. On touch screens it
/// is taller and takes presses up to 44 points around it. As the `trigger`
/// of an overlay (a `Popover`, a `DropdownMenu`) a press also opens it, and
/// it is lit while it is open.
#[component]
pub fn Toggle(props: ToggleProps, cx: Scope<ToggleEvent>) -> impl IntoElement {
    let trigger = trigger::current();
    let root = trigger.clone().map_or(Root::Toggle, Root::Trigger);
    let pressed = props.pressed;
    let reports = Reports::new(
        move |e| {
            let Some(trigger) = &trigger else {
                return cx.emit(ToggleEvent::Press(e));
            };
            // `Root::Trigger` asks for no value itself: `nsh/base`'s
            // `Button` tells of its press after this, and `onChange` comes
            // before `onPress`.
            cx.emit(ToggleEvent::Change(!pressed.get_untracked()));
            cx.emit(ToggleEvent::Press(e));
            trigger.toggle();
        },
        move |focused| {
            cx.emit(if focused {
                ToggleEvent::Focus
            } else {
                ToggleEvent::Blur
            })
        },
    );
    draw(props, None, root, reports, move |pressed| {
        cx.emit(ToggleEvent::Change(pressed))
    })
}

/// What tints an `outline` toggle's glass: `toggle-outline`, or an `outline`
/// button's fill where that is transparent (the default): bare glass is
/// darker than the page, so an item that is on would look off.
pub(super) fn glass_fill(t: Theme) -> AdaptiveColor {
    match t.color(TOGGLE_OUTLINE) {
        fill if fill == AdaptiveColor::TRANSPARENT => button_fill(t, ButtonVariant::Outline),
        fill => fill,
    }
}

/// What a [`ToggleGroup`](super::toggle_group::ToggleGroup)'s item draws
/// apart from a lone toggle.
#[derive(Clone, Copy)]
pub(crate) struct ItemLook {
    /// The items touch (`spacing` 0): one shape.
    pub joined: Memo<bool>,
    /// The gap between the items.
    pub gap: Memo<Points>,
    /// The group is invalid: the edge and the ring say so.
    pub invalid: Memo<bool>,
    /// The glass behind a joined `outline` row, where the system draws it.
    pub glass: Option<GlassRow>,
}

/// The `nsh/base` control a toggle is drawn on.
pub(crate) enum Root {
    /// Its `Toggle`.
    Toggle,
    /// Its `Radio`: a group's item that is one of a set for screen readers.
    /// It asks only to be on.
    Radio,
    /// Its `Button`: an overlay's trigger (`foundation::trigger`), lit while
    /// the overlay is open. `nsh/base`'s `Toggle` cannot say that it opens a
    /// popup beside whether it is on. It reports the press alone, to
    /// `reports`.
    Trigger(Trigger),
}

/// The drawing of a toggle with `props` on `root`, alone or as a group's
/// item (`item`), whose presses report the value they ask for to
/// `on_change`, then the press to `reports`.
pub(crate) fn draw(
    props: ToggleProps,
    item: Option<ItemLook>,
    root: Root,
    reports: Reports,
    on_change: impl Fn(bool) + 'static,
) -> impl IntoElement {
    let t = theme();
    let variant = move || props.variant.get();
    let size = move || props.size.get();
    let pressed = props.pressed;
    let disabled = props.disabled;
    let outline = move || variant() == ToggleVariant::Outline;
    let joined = move || item.is_some_and(|i| i.joined.get());
    let invalid = move || item.is_some_and(|i| i.invalid.get());
    let height = move || t.length(height_token(size()));
    let font_size = move || t.length(font_size_token(size()));
    let trigger = match &root {
        Root::Trigger(trigger) => Some(trigger.clone()),
        _ => None,
    };
    let open = computed(move || trigger.as_ref().is_some_and(|t| t.open()));
    provide_icon_size(size);
    provide_text_color();

    let under_pointer_fill = move || {
        if outline() {
            t.color(TOGGLE_OUTLINE_HOVER)
        } else {
            t.color(TOGGLE_HOVER)
        }
    };
    let under_pointer_foreground = move || {
        if outline() {
            t.color(TOGGLE_OUTLINE_HOVER_FOREGROUND)
        } else {
            t.color(TOGGLE_HOVER_FOREGROUND)
        }
    };
    // On wins over an open overlay, which wins over off.
    let rest_fill = move || {
        if pressed.get() {
            t.color(TOGGLE_PRESSED)
        } else if open.get() {
            under_pointer_fill()
        } else if outline() {
            t.color(TOGGLE_OUTLINE)
        } else {
            AdaptiveColor::TRANSPARENT
        }
    };
    let rest_foreground = move || {
        if pressed.get() {
            t.color(TOGGLE_PRESSED_FOREGROUND)
        } else if open.get() {
            under_pointer_foreground()
        } else {
            t.color(TOGGLE_FOREGROUND)
        }
    };
    // On wins over the pointer; a disabled toggle shows no hover.
    let hover_fill = move || {
        if pressed.get() || disabled.get() {
            rest_fill()
        } else {
            under_pointer_fill()
        }
    };
    let hover_foreground = move || {
        if pressed.get() || disabled.get() {
            rest_foreground()
        } else {
            under_pointer_foreground()
        }
    };
    // On Liquid Glass (`glass`), as a quiet `Button`: an `outline` toggle
    // alone has a piece of its own, a joined one lies on its row's.
    let glass = ControlGlass::here(t);
    let on_glass = move || outline() && !joined() && glass.is_some_and(ControlGlass::on);
    let on_row = move || item.and_then(|i| i.glass).is_some_and(GlassRow::on);
    // On, it tints its glass; on a row's, a layer draws its fill.
    let colored = move |color: AdaptiveColor| {
        let rest = color == t.color(TOGGLE_OUTLINE);
        match glass {
            Some(glass) if on_glass() && rest => glass.quiet(glass_fill(t)),
            Some(glass) if on_glass() && pressed.get() => glass.color(glass::chosen(color)),
            _ if on_row() => (AdaptiveColor::TRANSPARENT, None),
            _ => (color, None),
        }
    };
    let border = move || {
        // The material has a rim of its own; an invalid one keeps its edge.
        if on_glass() && !invalid() {
            px(0.0)
        } else if outline() {
            t.length(BORDER_WIDTH)
        } else {
            px(0.0)
        }
    };
    let edge = move || {
        if invalid() {
            t.color(TOGGLE_BORDER_INVALID)
        } else if on_row() {
            // It keeps its width: the item does not move.
            AdaptiveColor::TRANSPARENT
        } else if pressed.get() {
            t.color(TOGGLE_PRESSED_BORDER)
        } else {
            t.color(TOGGLE_OUTLINE_BORDER)
        }
    };
    let row = item.and_then(|i| i.glass);
    // Where it is in the row, and whether the pointer is over it: what the
    // lines beside it depend on.
    let beside = row
        .filter(|_| glass::lines_part_items())
        .map(|_| (signal(None), signal(false)));
    // Counted from the outer edge: an outline toggle's edge takes its width
    // off the padding, so an icon alone is as square in `outline` as in
    // `default` (24 / 28 / 32 / 36 at any size). A joined item counts from
    // its dividers instead (its least width, below).
    let padding_x = move || {
        let base = t.length(padding_token(size()));
        if joined() { base } else { base - border() }
    };
    let slop = move || {
        if let Some(given) = props.hit_slop.get() {
            return given;
        }
        let around = hit_slop(t, height());
        match item {
            // Side by side: the slop reaches at most half the gap sideways.
            Some(i) => {
                let side = if i.joined.get() {
                    px(0.0)
                } else {
                    around.left.min(i.gap.get() / 2.0)
                };
                EdgeInsets {
                    left: side,
                    right: side,
                    ..around
                }
            }
            None => around,
        }
    };
    // A joined item's corners, start edge and least width depend on its
    // place in the row: `first:` and `last:` classes, made from the tokens.
    // Its least width keeps the space between its dividers as wide as the
    // item is tall, so an icon alone sits in a square, the same in every
    // segment: an outline item draws its end edge (the first also its start
    // edge) outside that space.
    let place_class = move || {
        if !joined() {
            return None;
        }
        let radius = t.length(TOGGLE_RADIUS).0;
        let side = height().0;
        let mut class = format!("first:rounded-s-[{radius}px] last:rounded-e-[{radius}px]");
        if outline() {
            let width = t.length(BORDER_WIDTH).0;
            class.push_str(&format!(
                " border-s-0 first:border-s-[{width}px] min-w-[{}px] first:min-w-[{}px]",
                side + width,
                side + 2.0 * width
            ));
        } else {
            class.push_str(&format!(" min-w-[{side}px]"));
        }
        Some(SharedString::from(class))
    };

    // The look, on whichever `nsh/base` control the item is.
    macro_rules! look {
        ($root:expr) => {{
            let root = $root
                .flex_row()
                .items_center()
                .justify_center()
                .flex_shrink_0()
                // One binding for its size and shape, one for its state, and
                // one for each state below: a list may hold one per row.
                .style_with(move |s| {
                    let (height, font_size, border) = (height(), font_size(), border());
                    let s = s
                        .gap(content_gap(t, size()))
                        .h(height)
                        .px(padding_x())
                        .text_size(font_size)
                        .line_height(line_height(font_size))
                        .border_t(border)
                        .border_b(border)
                        .border_e(border);
                    // A joined item's corners, start edge and least width
                    // are its class's.
                    if joined() {
                        s.rounded(px(0.0))
                    } else {
                        s.rounded(t.length(TOGGLE_RADIUS))
                            .min_w(height)
                            .border_s(border)
                    }
                })
                .style_with(move |s| {
                    let s = s.text_color(rest_foreground()).border_color(edge());
                    let look = colored(rest_fill());
                    match glass {
                        Some(glass) if on_glass() => glass.style(s, look),
                        _ => {
                            // A joined row carries the shadow; its items none.
                            let level = if outline() && !joined() {
                                shadow::level(t.number(TOGGLE_OUTLINE_SHADOW))
                            } else {
                                0
                            };
                            s.bg(look.0).shadow(shadow::box_shadows(t, level))
                        }
                    }
                })
                .font_weight(medium(t))
                .whitespace_nowrap()
                .cursor(Cursor::Default)
                .hover(move |s| {
                    s.style_with(move |s| {
                        let (painted, tint) = colored(hover_fill());
                        let s = s.bg(painted).text_color(hover_foreground());
                        if on_glass() {
                            s.glass_tint_color(tint)
                        } else {
                            s
                        }
                    })
                })
                .active(move |s| {
                    s.style_with(move |s| {
                        s.bg(colored(hover_fill()).0)
                            .text_color(hover_foreground())
                            .scale(press_scale(t, SCALE_ACTIVE, disabled.get()))
                    })
                })
                .focus_visible(move |s| {
                    s.style_with(move |s| {
                        // The edge, where there is one.
                        let (ring, edge) = if invalid() {
                            (TOGGLE_RING_INVALID, TOGGLE_BORDER_INVALID)
                        } else {
                            (TOGGLE_RING, TOGGLE_BORDER_FOCUS)
                        };
                        drawn_ring(s, t, t.color(ring)).border_color(if outline() {
                            t.color(edge)
                        } else {
                            AdaptiveColor::TRANSPARENT
                        })
                    })
                })
                // A joined item's ring is drawn inside its edge: outside, the
                // next item would cover part of it. It is not raised over
                // its neighbors: a `zIndex` that comes with the focus moves
                // it last in the order of Tab and screen readers.
                .style_when(joined, |s| s.ring_inset())
                .disabled_style(move |s| {
                    // As a `Button`'s: on glass of its own only the label
                    // fades.
                    s.style_with(move |s| {
                        if on_glass() {
                            s.text_color(glass::faint())
                        } else {
                            s.opacity(t.number(OPACITY_DISABLED))
                        }
                    })
                })
                .app_class(place_class);
            let root = reports.listen(root, || false);
            motion::transition_all(root, t)
                .when_some(row, |el, row| {
                    el.group_named(ROW_ITEM)
                        .when_some(beside, |el, (frame, hovered)| {
                            el.on_layout(move |b: &Bounds<Points>| glass::record(frame, b))
                                .on_mouse_enter(move |_: &MouseEvent| hovered.set(true))
                                .on_mouse_leave(move |_: &MouseEvent| hovered.set(false))
                        })
                        .child(row.layers(move || {
                            let capsule = row.capsule(
                                t,
                                move || t.length(TOGGLE_RADIUS),
                                border,
                                move || (pressed.get() || open.get()).then(rest_fill),
                                move || (!disabled.get()).then(hover_fill),
                            );
                            let line = beside.map(|(frame, hovered)| {
                                row.line(frame, border, move || {
                                    pressed.get()
                                        || open.get()
                                        || (hovered.get() && !disabled.get())
                                })
                            });
                            std::iter::once(capsule).chain(line).collect()
                        }))
                })
                .children_each(props.children, move |child, _| {
                    label_or_as_is(child, || {
                        text("")
                            .app_class(props.label_class)
                            .inline_style(move || Style::from(props.label_style.get()))
                    })
                })
                .into_element()
        }};
    }
    match root {
        // Asks to be checked (a press, an arrow reaching it) and never to
        // be unchecked.
        Root::Radio => look!(
            base_radio()
                .checked(pressed)
                .disabled(disabled)
                .accessibility_label(props.accessibility_label)
                .hit_slop(slop)
                .on_change(move |_: &bool| on_change(true))
        ),
        Root::Trigger(_) => look!(
            base_button()
                .accessibility_state(move || AccessibilityState {
                    pressed: Some(if pressed.get() {
                        Checked::True
                    } else {
                        Checked::False
                    }),
                    has_popup: true,
                    expanded: Some(open.get()),
                    ..AccessibilityState::default()
                })
                .disabled(disabled)
                .accessibility_label(props.accessibility_label)
                .hit_slop(slop)
        ),
        Root::Toggle => look!(
            base_toggle()
                .pressed(pressed)
                .disabled(disabled)
                .accessibility_label(props.accessibility_label)
                .hit_slop(slop)
                .on_change(move |next: &bool| on_change(*next))
        ),
    }
}

/// The height token of `size` (also a lone toggle's least width).
pub fn height_token(size: Size) -> Token<kind::Length> {
    size.pick(
        TOGGLE_HEIGHT_XS,
        TOGGLE_HEIGHT_SM,
        TOGGLE_HEIGHT_MD,
        TOGGLE_HEIGHT_LG,
    )
}

fn padding_token(size: Size) -> Token<kind::Length> {
    size.pick(
        TOGGLE_PADDING_X_XS,
        TOGGLE_PADDING_X_SM,
        TOGGLE_PADDING_X_MD,
        TOGGLE_PADDING_X_LG,
    )
}
