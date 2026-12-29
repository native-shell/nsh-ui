//! Control text: its size by `Size`, and the line height that goes with a
//! font size.

use nsh_core::{
    element::tokens,
    geometry::{Points, px},
    prelude::*,
};

use super::size::Size;
use crate::theme::{
    Theme, Token, kind,
    semantic::{
        FONT_WEIGHT_MEDIUM, FONT_WEIGHT_SEMIBOLD, TEXT_CONTROL_LG, TEXT_CONTROL_MD,
        TEXT_CONTROL_SM, TEXT_CONTROL_XS,
    },
};

/// The control text size token of `size` (`text-control-xs` to `-lg`).
pub fn font_size_token(size: Size) -> Token<kind::Length> {
    size.pick(
        TEXT_CONTROL_XS,
        TEXT_CONTROL_SM,
        TEXT_CONTROL_MD,
        TEXT_CONTROL_LG,
    )
}

/// The line height that goes with `font_size`, as Tailwind pairs them
/// (12 → 16, 13 → 18, 14 → 20, 16 → 24, 18 → 28, 20 → 28, 24 → 32): every
/// component sets its line height with this, none writes its own.
pub fn line_height(font_size: Points) -> Points {
    let f = f32::from(font_size);
    let lh = if f <= 18.0 {
        (2.0 * f - 8.0).max(f)
    } else if f <= 24.0 {
        (f * 4.0 / 3.0 / 4.0).round() * 4.0
    } else {
        (f * 1.2).round()
    };
    px(lh)
}

/// A child of a control whose string children are its `label` part (a
/// `Button`'s, a `Toggle`'s): a text child (a string, a `Text`) in the
/// text `label` makes, which gives it the part's text styles; any other
/// child (an icon, a badge) as it is, beside the label and not in a text.
/// A text's line height is its line's height on every platform, so an
/// element in it would sit on that line, and a label shorter than its words
/// would cut them.
pub(crate) fn label_or_as_is(child: Child, label: impl FnOnce() -> Text) -> AnyElement {
    if child.is_text() {
        label().child(child).into_element()
    } else {
        child.into_element()
    }
}

/// A child of a component without a `label` part, whose words take the
/// root's text style (a `Label`, an `InputGroupAddon`): a string in a text,
/// as NSH shows a string only in one; any other child as it is. A `Text` is
/// the app's own element here, unlike in [`label_or_as_is`]: in a text, its
/// layout classes (`flex-1`, `text-right`) would not apply.
pub(crate) fn string_in_text(child: Child) -> AnyElement {
    string_in(child, || text(""))
}

/// [`string_in_text`], in the text `words` makes: a [`wrapping_text`] where
/// the words can be long.
pub(crate) fn string_in(child: Child, words: impl FnOnce() -> Text) -> AnyElement {
    if child.__is_string() {
        words().child(child).into_element()
    } else {
        child.into_element()
    }
}

/// A text that wraps in a row narrower than its words, inside a word longer
/// than the row too. NSH's layout shrinks nothing by itself: a plain text in
/// a row stays on one line and runs out of it.
pub(crate) fn wrapping_text() -> Text {
    text("").flex_shrink(1.0).min_w(px(0.0))
}

/// The medium weight (`font-weight-medium`, 500): controls' labels. Read
/// when the view is made (a font weight takes no binding).
pub fn medium(t: Theme) -> FontWeight {
    weight(t.number(FONT_WEIGHT_MEDIUM))
}

/// The semibold weight (`font-weight-semibold`, 600): titles.
pub fn semibold(t: Theme) -> FontWeight {
    weight(t.number(FONT_WEIGHT_SEMIBOLD))
}

/// The font family of titles: a card's, a dialog's, a sheet's, an empty
/// state's. NSH's kind of token (a theme file's `font-*` name), which the
/// app sets: a `ThemeScope` holds no fonts, as it does not `font-sans`.
pub const FONT_HEADING: &str = "font-heading";

/// `el`, a title, in the app's `font-heading`; in the font around it where
/// the app sets none.
pub fn heading<E: Styled>(el: E) -> E {
    el.style_with(|s| match tokens().font(FONT_HEADING) {
        Some(family) => s.font_family(SharedString::from(family.to_string())),
        None => s,
    })
}

/// The weight a number token holds (`label-font-weight`), rounded to a
/// font weight. Read when the view is made, as [`medium`].
pub fn font_weight(t: Theme, token: Token<kind::Number>) -> FontWeight {
    weight(t.number(token))
}

/// A weight token's value as a font weight (`label-font-weight`'s 500).
/// Read when the view is made.
pub fn weight(n: f32) -> FontWeight {
    FontWeight(n.round().clamp(1.0, 1000.0) as u16)
}

/// Resets the text styles a layer's content would inherit from where its
/// component is placed (an overlay or a modal keeps its parent's): normal
/// wrapping, regular weight, no underline, no case change, no letter
/// spacing. A surface calls it, then sets its own size, line height and
/// color.
pub fn reset_inherited<E: Styled>(el: E) -> E {
    el.whitespace_normal()
        .font_weight(FontWeight::NORMAL)
        .no_underline()
        .normal_case()
        .letter_spacing(px(0.0))
}
