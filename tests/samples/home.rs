//! The home page's sample (`gallery/ui/sample.tsx`).

pub(crate) mod inviteCard {
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, button, card, card_content, card_description, card_footer,
        card_header, card_title, input, label,
    };

    #[component]
    pub fn InviteCard() -> impl IntoElement {
        let email = signal(String::new());
        card()
            .child(
                card_header()
                    .child(card_title().child("Invite a teammate"))
                    .child(card_description().child("They join every project.")),
            )
            .child(
                card_content().gap_2().child(label().child("Email")).child(
                    input()
                        .placeholder("ada@northwind.dev")
                        .accessibility_label("Email")
                        .value(move || Some(email.get().into()))
                        .on_change(move |value: &String| email.set(value.clone())),
                ),
            )
            .child(
                card_footer()
                    .justify_end()
                    .gap_2()
                    .child(button().variant(ButtonVariant::Outline).child("Cancel"))
                    .child(
                        button()
                            .disabled(move || !email.get().contains('@'))
                            .child("Send invite"),
                    ),
            )
    }
}
