//! `Glass`: a surface of Liquid Glass that floats over content. The
//! material and its details are `foundation::glass`'s, which popups, menus
//! and buttons share. API: `docs/components/glass.md`.

use nsh_core::prelude::*;

use crate::{
    foundation::{
        class::Classes,
        glass::{self, Colors, Dye, Material},
        icon::provide_text_color,
        popup::POPOVER_BORDER,
        shadow,
        typography::string_in_text,
    },
    theme::{
        semantic::{BORDER_WIDTH, POPOVER, POPOVER_FOREGROUND, RADIUS_XL},
        theme,
    },
};

/// The props of [`Glass`].
#[derive(Debug, Clone, PartialEq, Props)]
pub struct GlassProps {
    /// What lies on the glass.
    pub children: Prop<Children>,
}

/// A surface of the system's Liquid Glass for what floats over content: a
/// message composer, a toolbar over a map, a notice over a list. A blur
/// stands in for the glass on systems without it, and the theme's popover
/// surface where there is no blur.
#[component]
pub fn Glass(props: GlassProps, _cx: Scope<NoEvent>) -> impl IntoElement {
    provide_text_color();
    glass::inside();
    let t = theme();
    let material = Material::here();
    let dye = Dye::here();
    view()
        .bg(move || t.color(POPOVER))
        .text_color(move || t.color(POPOVER_FOREGROUND))
        .border(move || t.length(BORDER_WIDTH))
        .border_color(move || t.color(POPOVER_BORDER))
        .style_with(move |s| s.shadow(shadow::box_shadows(t, 3)))
        .style_with(move |s| {
            let colors = Colors {
                fill: t.color(POPOVER),
                text: t.color(POPOVER_FOREGROUND),
            };
            glass::surface(s, t, colors, material, dye)
        })
        // A class, so that the app's `rounded-full` wins over it.
        .app_class(move || {
            Some(
                Classes::new()
                    .length("", "rounded", t.length(RADIUS_XL))
                    .build(),
            )
        })
        .children_each(props.children, |child, _| string_in_text(child))
}
