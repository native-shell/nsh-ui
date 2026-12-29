//! `Label`: a label, the text naming a field; pressing it moves
//! the focus into the field `htmlFor` names (or presses a checkbox-like
//! control). API: `docs/components/label.md`.

use nsh_core::{geometry::auto, prelude::*};

use crate::{
    foundation::{
        field,
        field_ref::{self, FieldRef},
        icon::provide_text_color,
        typography::{string_in, weight, wrapping_text},
    },
    theme::{
        seeds::SPACING,
        semantic::{FONT_WEIGHT_MEDIUM, FOREGROUND, OPACITY_DISABLED, TEXT_CONTROL_MD},
        theme,
    },
    tokens,
};

tokens! {
    /// The label's text size.
    LABEL_FONT_SIZE: Length = "label-font-size" => |t| t.length(TEXT_CONTROL_MD),
    /// The label's text weight (also the choice controls' label parts').
    LABEL_FONT_WEIGHT: Number = "label-font-weight" => |t| t.number(FONT_WEIGHT_MEDIUM),
    /// The label's text color (also the choice controls' label parts').
    LABEL_FOREGROUND: Color = "label-foreground" => |t| t.color(FOREGROUND),
    /// The space between the label's children (an icon and its text).
    LABEL_GAP: Length = "label-gap" => |t| t.length(SPACING) * 2.0,
}

/// The props of [`Label`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct LabelProps {
    /// The control a press reaches: a text control's ref (an `Input`'s, a
    /// `Textarea`'s, a `Select`'s), which it focuses, or a `Checkbox`'s or a
    /// `Switch`'s, which it toggles.
    #[prop(default)]
    pub html_for: Prop<FieldRef>,
    /// Dimmed, and a press focuses nothing. The label is also dimmed while
    /// the control `htmlFor` names is disabled.
    #[prop(default)]
    pub disabled: Prop<bool>,
    /// The label: its text, possibly with an icon or a badge.
    pub children: Prop<Children>,
}

/// A label: medium 14-point text in a row with what it holds. A string
/// child is its words; an element child (an icon, a badge) sits beside them.
/// Pressing it moves the focus into the field `htmlFor` names, or toggles
/// the checkbox or switch it names. It is no control: no focus, no press
/// feedback, its text not selectable.
#[component]
pub fn Label(props: LabelProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    provide_text_color();
    let t = theme();
    let font_size = move || t.length(LABEL_FONT_SIZE);
    // Dimmed with the control it names, as with its own `disabled`.
    let controls = field_ref::watch_controls();
    let disabled = move || {
        controls.get();
        props.disabled.get() || props.html_for.with(FieldRef::disabled)
    };
    // Beside the control of a horizontal field, a label shrinks to its longest
    // word, as a `FieldLabel`. In a row of the app's it keeps its width: a
    // control there does not shrink, and would leave a short label no room.
    let field = field::current();
    let in_row = move || field.is_some_and(|f| f.in_row());
    view()
        .disabled(disabled)
        .focusable(false)
        .role(AccessibilityRole::Text)
        .on_press(move || {
            if !props.disabled.get_untracked() {
                props.html_for.get_untracked().press();
            }
        })
        .flex_row()
        .items_center()
        .gap(move || t.length(LABEL_GAP))
        .text_size(font_size)
        // `leading-none`: the one line height a component sets
        // itself.
        .line_height(font_size)
        // Not bindable: read when it is built.
        .font_weight(weight(t.number(LABEL_FONT_WEIGHT)))
        .text_color(move || t.color(LABEL_FOREGROUND))
        .select_none()
        .cursor(Cursor::Default)
        .disabled_style(move |s| s.opacity(move || t.number(OPACITY_DISABLED)))
        .app_class(move || {
            Some(SharedString::from(if in_row() {
                "max-w-full shrink min-w-auto"
            } else {
                "max-w-full"
            }))
        })
        .children_each(props.children, move |child, _| {
            string_in(child, || {
                wrapping_text().style_when(in_row, |s| s.min_w(auto()))
            })
        })
}
