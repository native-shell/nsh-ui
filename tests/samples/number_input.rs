//! The Number Input page's examples.

samples! {
    overview: NumberInputOverview,
    default: NumberInputDefault,
    controlsRight: NumberInputControlsRight,
    sizes: NumberInputSizes,
    states: NumberInputStates,
    price: NumberInputPrice,
    percentage: NumberInputPercentage,
    weight: NumberInputWeight,
    field: NumberInputField,
}

mod overview {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::number_input;

    #[component]
    pub fn NumberInputOverview() -> impl IntoElement {
        let quantity = signal(Some(1.0));
        view()
            .items_center()
            .gap_3()
            .child(
                view().w_36().child(
                    number_input()
                        .value(quantity)
                        .on_change(move |value: &Option<f64>| quantity.set(*value))
                        .min(1.0)
                        .max(10.0)
                        .accessibility_label("Quantity"),
                ),
            )
            .child(
                text(move || match quantity.get() {
                    None => "No quantity".to_owned(),
                    Some(quantity) => format!("{quantity} in the cart, at most 10"),
                })
                .text_xs()
                .text_color(move || theme().muted_foreground),
            )
    }
}

mod default {
    use nsh_core::prelude::*;
    use nsh_ui::number_input;

    #[component]
    pub fn NumberInputDefault() -> impl IntoElement {
        view().w_40().child(
            number_input()
                .default_value(2.0)
                .min(0.0)
                .accessibility_label("Tickets"),
        )
    }
}

mod controlsRight {
    use nsh_core::prelude::*;
    use nsh_ui::number_input;

    #[component]
    pub fn NumberInputControlsRight() -> impl IntoElement {
        view().w_48().child(
            number_input()
                .controls_right(true)
                .default_value(250.0)
                .step(50.0)
                .min(0.0)
                .accessibility_label("Delay"),
        )
    }
}

mod sizes {
    use nsh_core::prelude::*;
    use nsh_ui::{ButtonVariant, Size, button, input, number_input};

    const SIZES: [(Size, &str); 4] = [
        (Size::Xs, "xs"),
        (Size::Sm, "sm"),
        (Size::Md, "md"),
        (Size::Lg, "lg"),
    ];

    #[component]
    pub fn NumberInputSizes() -> impl IntoElement {
        view().gap_4().children(SIZES.map(|(size, name)| {
            view()
                .flex_row()
                .flex_wrap()
                .items_center()
                .gap_3()
                .child(
                    view().flex_none().min_w_32().w_32().child(
                        number_input()
                            .size(size)
                            .default_value(1.0)
                            .min(0.0)
                            .accessibility_label(format!("Quantity, {name}")),
                    ),
                )
                .child(
                    view().flex_none().min_w_32().w_36().child(
                        number_input()
                            .size(size)
                            .controls_right(true)
                            .default_value(14.0)
                            .accessibility_label(format!("Font size, {name}")),
                    ),
                )
                .child(
                    view().flex_none().min_w_32().w_40().child(
                        input()
                            .size(size)
                            .placeholder("Note")
                            .accessibility_label(format!("Note, {name}")),
                    ),
                )
                .child(
                    button()
                        .size(size)
                        .variant(ButtonVariant::Outline)
                        .child("Add"),
                )
        }))
    }
}

mod states {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::number_input;

    #[derive(Default)]
    struct State {
        label: &'static str,
        note: &'static str,
        value: Option<f64>,
        invalid: bool,
        readonly: bool,
        disabled: bool,
        min: Option<f64>,
    }

    #[component]
    pub fn NumberInputStates() -> impl IntoElement {
        let states = [
            State {
                label: "Guests",
                note: "Empty, with a placeholder",
                ..State::default()
            },
            State {
                label: "Rooms",
                note: "At its minimum: − dims",
                value: Some(1.0),
                min: Some(1.0),
                ..State::default()
            },
            State {
                label: "Nights",
                note: "Invalid",
                value: Some(40.0),
                invalid: true,
                ..State::default()
            },
            State {
                label: "Seats",
                note: "Read-only: focusable, selectable",
                value: Some(12.0),
                readonly: true,
                ..State::default()
            },
            State {
                label: "Copies",
                note: "Disabled",
                value: Some(3.0),
                disabled: true,
                ..State::default()
            },
        ];
        view()
            .w_full()
            .flex_row()
            .flex_wrap()
            .gap_x_8()
            .gap_y_6()
            .children(states.map(|state| {
                view()
                    .w_44()
                    .gap_2()
                    .child(
                        text(state.label)
                            .text_sm()
                            .font_weight(FontWeight::MEDIUM)
                            .text_color(move || theme().foreground),
                    )
                    .child(
                        number_input()
                            .default_value(state.value)
                            .min(state.min)
                            .invalid(state.invalid)
                            .readonly(state.readonly)
                            .disabled(state.disabled)
                            .placeholder("Any")
                            .accessibility_label(state.label),
                    )
                    .child(
                        text(state.note)
                            .text_xs()
                            .text_color(move || theme().muted_foreground),
                    )
            }))
    }
}

mod price {
    use nsh_core::prelude::*;
    use nsh_ui::number_input;

    #[component]
    pub fn NumberInputPrice() -> impl IntoElement {
        view().w_48().child(
            number_input()
                .controls_right(true)
                .default_value(9.99)
                .step(0.01)
                .min(0.0)
                .prefix(text("$"))
                .accessibility_label("Price"),
        )
    }
}

mod percentage {
    use nsh_core::prelude::*;
    use nsh_ui::number_input;

    #[component]
    pub fn NumberInputPercentage() -> impl IntoElement {
        view().w_40().child(
            number_input()
                .default_value(50.0)
                .step(5.0)
                .min(0.0)
                .max(100.0)
                .input_style(|s| s.text_right())
                .suffix(text("%"))
                .accessibility_label("Opacity"),
        )
    }
}

mod weight {
    use nsh_core::prelude::*;
    use nsh_ui::number_input;

    #[component]
    pub fn NumberInputWeight() -> impl IntoElement {
        view().w_48().child(
            number_input()
                .controls_right(true)
                .default_value(2.5)
                .step(0.1)
                .min(0.0)
                .suffix(text("kg"))
                .accessibility_label("Weight"),
        )
    }
}

mod field {
    use nsh_core::prelude::*;
    use nsh_ui::{field, field_description, field_label, number_input};

    fn timeout_field() -> impl IntoElement {
        let seconds = signal(Some(30.0));
        let invalid = move || seconds.get().is_some_and(|s| s > 60.0);
        field()
            .invalid(invalid)
            .child(field_label().child("Timeout"))
            .child(
                number_input()
                    .controls_right(true)
                    .value(seconds)
                    .on_change(move |value: &Option<f64>| seconds.set(*value))
                    .min(0.0)
                    .suffix(text("s"))
                    .accessibility_label("Timeout"),
            )
            .child(field_description().child(text(move || {
                if invalid() {
                    "At most 60 seconds."
                } else {
                    "How long to wait for a reply."
                }
            })))
    }

    #[component]
    pub fn NumberInputField() -> impl IntoElement {
        view().w_full().max_w_80().child(timeout_field())
    }
}
