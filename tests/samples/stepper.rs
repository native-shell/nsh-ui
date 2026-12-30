//! The Stepper page's examples.

samples! {
    overview: StepperOverview,
    vertical: StepperVertical,
    states: StepperStates,
    progress: StepperProgress,
}

mod overview {
    use nsh_base::theme;
    use nsh_core::{geometry::Axis, prelude::*};
    use nsh_ui::{ButtonVariant, button, stepper, stepper_item};

    struct Step {
        title: &'static str,
        description: &'static str,
        body: &'static str,
    }

    const CHECKOUT: [Step; 3] = [
        Step {
            title: "Account",
            description: "Your details",
            body: "Sign in, or continue as a guest with an email address.",
        },
        Step {
            title: "Shipping",
            description: "Where to send it",
            body: "A delivery address and how fast it should arrive.",
        },
        Step {
            title: "Payment",
            description: "How to pay",
            body: "A card, or a payment method saved to your account.",
        },
    ];

    const LAST: u32 = CHECKOUT.len() as u32;

    #[component]
    pub fn StepperOverview() -> impl IntoElement {
        let step = signal(2);
        // The step shown, or `None` once every step is done.
        let current = move || CHECKOUT.get(step.get() as usize - 1);
        view()
            .w_full()
            .max_w(px(640.0))
            .self_center()
            .gap_8()
            .child(
                stepper()
                    .step(step)
                    .selectable(true)
                    .orientation(Axis::Horizontal)
                    .on_change(move |to: &u32| step.set(*to))
                    .accessibility_label("Checkout steps")
                    .children((1..).zip(&CHECKOUT).map(|(step, s)| {
                        stepper_item()
                            .step(step)
                            .description(s.description)
                            .child(s.title)
                    })),
            )
            .child(
                view()
                    .gap_1()
                    .rounded_lg()
                    .border_1()
                    .border_color(move || theme().border)
                    .px_4()
                    .py_3()
                    .child(
                        text(move || current().map_or("Order placed", |s| s.title))
                            .text_sm()
                            .font_weight(FontWeight::MEDIUM)
                            .text_color(move || theme().foreground),
                    )
                    .child(
                        text(move || {
                            current().map_or(
                                "A receipt is on its way. Press a step to look at \
                                 it again.",
                                |s| s.body,
                            )
                        })
                        .text_sm()
                        .text_color(move || theme().muted_foreground),
                    ),
            )
            .child(
                view()
                    .flex_row()
                    .justify_end()
                    .gap_2()
                    .child(
                        button()
                            .variant(ButtonVariant::Outline)
                            .disabled(move || step.get() == 1)
                            .on_press(move |_: &_| step.update(|step| *step -= 1))
                            .child("Back"),
                    )
                    .child(
                        button()
                            .disabled(move || step.get() > LAST)
                            .on_press(move |_: &_| step.update(|step| *step += 1))
                            .child(text(move || {
                                if step.get() == LAST {
                                    "Place order"
                                } else {
                                    "Next"
                                }
                            })),
                    ),
            )
    }
}

mod vertical {
    use nsh_core::{geometry::Axis, prelude::*};
    use nsh_ui::{IconName, stepper, stepper_item};

    #[component]
    pub fn StepperVertical() -> impl IntoElement {
        view().w_full().max_w(px(360.0)).self_center().child(
            stepper()
                .step(3)
                .orientation(Axis::Vertical)
                .accessibility_label("Import contacts")
                .child(
                    stepper_item()
                        .step(1)
                        .icon(IconName::Archive)
                        .description("contacts.csv, 1,204 rows")
                        .child("Upload a file"),
                )
                .child(
                    stepper_item()
                        .step(2)
                        .icon(IconName::Settings)
                        .invalid(true)
                        .description("3 rows have no email address")
                        .child("Map the columns"),
                )
                .child(
                    stepper_item()
                        .step(3)
                        .icon(IconName::User)
                        .description("Check who will be added")
                        .child("Review"),
                )
                .child(
                    stepper_item()
                        .step(4)
                        .icon(IconName::Download)
                        .child("Import"),
                ),
        )
    }
}

mod states {
    use nsh_base::theme;
    use nsh_core::{geometry::Axis, prelude::*};
    use nsh_ui::{stepper, stepper_item};

    #[component]
    pub fn StepperStates() -> impl IntoElement {
        view().gap_8().children([1, 3, 5].map(|at| {
            let caption = if at > 4 {
                "step 5: every step done".to_owned()
            } else {
                format!("step {at}")
            };
            view()
                .w_full()
                .max_w(px(560.0))
                .self_center()
                .gap_2()
                .child(
                    text(caption)
                        .text_xs()
                        .text_color(move || theme().muted_foreground),
                )
                .child(
                    stepper()
                        .step(at)
                        .orientation(Axis::Horizontal)
                        .accessibility_label(format!("Setup, step {at}"))
                        .child(stepper_item().step(1).child("Project"))
                        .child(stepper_item().step(2).child("Team"))
                        .child(stepper_item().step(3).child("Domain"))
                        .child(stepper_item().step(4).child("Deploy")),
                )
        }))
    }
}

mod progress {
    use nsh_core::{geometry::Axis, prelude::*};
    use nsh_ui::{stepper, stepper_item};

    #[component]
    pub fn StepperProgress() -> impl IntoElement {
        view().w_full().max_w(px(560.0)).self_center().child(
            stepper()
                .step(3)
                .orientation(Axis::Horizontal)
                .accessibility_label("Order status")
                .child(stepper_item().step(1).description("Dec 2").child("Ordered"))
                .child(stepper_item().step(2).description("Dec 3").child("Shipped"))
                .child(
                    stepper_item()
                        .step(3)
                        .description("Expected Dec 5")
                        .child("Out for delivery"),
                )
                .child(stepper_item().step(4).child("Delivered")),
        )
    }
}
