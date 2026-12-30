//! The Icons page's examples.

samples! {
    inButtons: IconsInButtons,
    inBadges: IconsInBadges,
}

mod inButtons {
    use nsh_core::prelude::*;
    use nsh_ui::{ButtonVariant, IconName, Size, button};

    #[component]
    pub fn IconsInButtons() -> impl IntoElement {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_3()
            .children([Size::Xs, Size::Sm, Size::Md, Size::Lg].map(|size| {
                button()
                    .size(size)
                    .variant(ButtonVariant::Outline)
                    .icon(IconName::Plus)
                    .child("Add")
            }))
    }
}

mod inBadges {
    use nsh_core::prelude::*;
    use nsh_ui::{BadgeVariant, IconName, badge, icon};

    #[component]
    pub fn IconsInBadges() -> impl IntoElement {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_3()
            .child(badge().child(icon().name(IconName::Check)).child("Done"))
            .child(
                badge()
                    .variant(BadgeVariant::Destructive)
                    .child(icon().name(IconName::Trash2))
                    .child("Removed"),
            )
            .child(
                badge()
                    .variant(BadgeVariant::Outline)
                    .child("Next")
                    .child(icon().name(IconName::ArrowRight)),
            )
    }
}
