//! The Alert page's examples.

samples! {
    overview: AlertOverview,
    default: AlertDefault,
    destructive: AlertDestructive,
    success: AlertSuccess,
    warning: AlertWarning,
    info: AlertInfo,
    noIcon: AlertNoIcon,
    titleAlone: AlertTitleAlone,
    descriptionAlone: AlertDescriptionAlone,
    paragraphs: AlertParagraphs,
    button: AlertButton,
    close: AlertClose,
    colors: AlertColors,
    dense: AlertDense,
}

mod overview {
    use nsh_core::prelude::*;
    use nsh_ui::{
        AlertVariant, ButtonVariant, IconName, Size, alert, alert_action,
        alert_description, alert_title, button,
    };

    #[component]
    pub fn AlertOverview() -> impl IntoElement {
        view()
            .w_full()
            .max_w(px(480.0))
            .gap_4()
            .child(
                alert()
                    .icon(IconName::CircleCheck)
                    .role(AccessibilityRole::None)
                    .child(alert_title().child("Your changes have been saved"))
                    .child(
                        alert_description()
                            .child("They apply to every member of the workspace."),
                    ),
            )
            .child(
                alert()
                    .variant(AlertVariant::Destructive)
                    .icon(IconName::OctagonX)
                    .role(AccessibilityRole::None)
                    .child(alert_title().child("Payment failed"))
                    .child(alert_description().child(
                        "Your card was declined. Update your billing details to \
                         keep your plan.",
                    ))
                    .child(
                        alert_action().child(
                            button()
                                .size(Size::Xs)
                                .variant(ButtonVariant::Outline)
                                .child("Update"),
                        ),
                    ),
            )
    }
}

mod default {
    use nsh_core::prelude::*;
    use nsh_ui::{IconName, alert, alert_description, alert_title};

    #[component]
    pub fn AlertDefault() -> impl IntoElement {
        alert()
            .icon(IconName::Info)
            .role(AccessibilityRole::None)
            .child(alert_title().child("Heads up"))
            .child(
                alert_description().child(
                    "You can add components to your app with the command line.",
                ),
            )
    }
}

mod destructive {
    use nsh_core::prelude::*;
    use nsh_ui::{AlertVariant, IconName, alert, alert_description, alert_title};

    #[component]
    pub fn AlertDestructive() -> impl IntoElement {
        alert()
            .variant(AlertVariant::Destructive)
            .icon(IconName::TriangleAlert)
            .role(AccessibilityRole::None)
            .child(alert_title().child("Unable to process your payment"))
            .child(
                alert_description()
                    .child("Please verify your billing information and try again."),
            )
    }
}

mod success {
    use nsh_core::prelude::*;
    use nsh_ui::{AlertVariant, IconName, alert, alert_description, alert_title};

    #[component]
    pub fn AlertSuccess() -> impl IntoElement {
        alert()
            .variant(AlertVariant::Success)
            .icon(IconName::CircleCheck)
            .role(AccessibilityRole::None)
            .child(alert_title().child("Changes saved"))
            .child(
                alert_description()
                    .child("Your settings apply from the next sign-in."),
            )
    }
}

mod warning {
    use nsh_core::prelude::*;
    use nsh_ui::{AlertVariant, IconName, alert, alert_description, alert_title};

    #[component]
    pub fn AlertWarning() -> impl IntoElement {
        alert()
            .variant(AlertVariant::Warning)
            .icon(IconName::TriangleAlert)
            .role(AccessibilityRole::None)
            .child(alert_title().child("Your trial ends in 3 days"))
            .child(
                alert_description().child("Choose a plan to keep your projects."),
            )
    }
}

mod info {
    use nsh_core::prelude::*;
    use nsh_ui::{AlertVariant, IconName, alert, alert_description, alert_title};

    #[component]
    pub fn AlertInfo() -> impl IntoElement {
        alert()
            .variant(AlertVariant::Info)
            .icon(IconName::Info)
            .role(AccessibilityRole::None)
            .child(alert_title().child("Sync in progress"))
            .child(
                alert_description().child("Large folders can take a few minutes."),
            )
    }
}

mod noIcon {
    use nsh_core::prelude::*;
    use nsh_ui::{alert, alert_description, alert_title};

    #[component]
    pub fn AlertNoIcon() -> impl IntoElement {
        alert()
            .role(AccessibilityRole::None)
            .child(alert_title().child("Scheduled maintenance"))
            .child(alert_description().child(
                "The service is read-only on Sunday from 02:00 to 04:00 UTC.",
            ))
    }
}

mod titleAlone {
    use nsh_core::prelude::*;
    use nsh_ui::{IconName, alert, alert_title};

    #[component]
    pub fn AlertTitleAlone() -> impl IntoElement {
        alert()
            .icon(IconName::Info)
            .role(AccessibilityRole::None)
            .child(
                alert_title().child(
                    "This project is read-only because its owner archived it",
                ),
            )
    }
}

mod descriptionAlone {
    use nsh_core::prelude::*;
    use nsh_ui::{IconName, alert, alert_description};

    #[component]
    pub fn AlertDescriptionAlone() -> impl IntoElement {
        alert()
            .icon(IconName::Info)
            .role(AccessibilityRole::None)
            .child(alert_description().child(
                "Only members with the Admin role can change these settings.",
            ))
    }
}

mod paragraphs {
    use nsh_core::prelude::*;
    use nsh_ui::{AlertVariant, IconName, alert, alert_description, alert_title};

    #[component]
    pub fn AlertParagraphs() -> impl IntoElement {
        alert()
            .variant(AlertVariant::Destructive)
            .icon(IconName::OctagonX)
            .role(AccessibilityRole::None)
            .child(alert_title().child("The import stopped"))
            .child(
                alert_description()
                    .child("Fix these rows, then import the file again:")
                    .child(
                        view()
                            .gap_1()
                            .pl_2()
                            .child(text("• Row 12: the date is missing"))
                            .child(text("• Row 31: the amount is not a number")),
                    ),
            )
    }
}

mod button {
    use nsh_core::prelude::*;
    use nsh_ui::{
        IconName, Size, alert, alert_action, alert_description, alert_title, button,
    };

    #[component]
    pub fn AlertButton() -> impl IntoElement {
        alert()
            .icon(IconName::Info)
            .role(AccessibilityRole::None)
            .child(alert_title().child("A new version is available"))
            .child(
                alert_description().child("Restart to update; your work is kept."),
            )
            .child(alert_action().child(button().size(Size::Xs).child("Restart")))
    }
}

mod close {
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, IconName, Size, alert, alert_action, alert_title, button,
    };

    #[component]
    pub fn AlertClose() -> impl IntoElement {
        alert()
            .icon(IconName::CircleCheck)
            .role(AccessibilityRole::None)
            .child(alert_title().child("Invitation sent"))
            .child(
                alert_action().child(
                    button()
                        .size(Size::Xs)
                        .variant(ButtonVariant::Ghost)
                        .icon_only(true)
                        .icon(IconName::X)
                        .accessibility_label("Dismiss"),
                ),
            )
    }
}

mod colors {
    use nsh_core::prelude::*;
    use nsh_ui::{
        IconName, ScopeTokens, alert, alert_description, alert_title, theme_scope,
    };

    #[component]
    pub fn AlertColors() -> impl IntoElement {
        theme_scope()
            .tokens(
                ScopeTokens::new()
                    .set("alert", "#f59e0b1a")
                    .set_light_dark("alert-border", "#fcd34d", "#92400e")
                    .set_light_dark("alert-foreground", "#b45309", "#fbbf24"),
            )
            .child(
                alert()
                    .icon(IconName::TriangleAlert)
                    .role(AccessibilityRole::None)
                    .child(alert_title().child("Your trial ends in 3 days"))
                    .child(
                        alert_description()
                            .child("Choose a plan to keep your projects."),
                    ),
            )
    }
}

mod dense {
    use nsh_core::prelude::*;
    use nsh_ui::{IconName, ScopeTokens, alert, alert_title, theme_scope};

    #[component]
    pub fn AlertDense() -> impl IntoElement {
        theme_scope()
            .tokens(
                ScopeTokens::new()
                    .set("alert-padding-y", "8px")
                    .set("alert-radius", "4px"),
            )
            .child(
                alert()
                    .icon(IconName::Info)
                    .role(AccessibilityRole::None)
                    .child(alert_title().child("A denser notice")),
            )
    }
}
