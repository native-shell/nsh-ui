// Generated from `../pages/alert.tsx` and `tests/samples/alert.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { Text, View } from "nsh";
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
  Button,
} from "nsh-ui";

export function AlertOverview() {
  return (
    <View class="w-full sm:max-w-[480px] gap-4">
      <Alert icon="circle-check" role="none">
        <AlertTitle>
          <Text>Your changes have been saved</Text>
        </AlertTitle>
        <AlertDescription>
          <Text>They apply to every member of the workspace.</Text>
        </AlertDescription>
      </Alert>
      <Alert variant="destructive" icon="octagon-x" role="none">
        <AlertTitle>
          <Text>Payment failed</Text>
        </AlertTitle>
        <AlertDescription>
          <Text>
            Your card was declined. Update your billing details to keep your
            plan.
          </Text>
        </AlertDescription>
        <AlertAction>
          <Button size="xs" variant="outline">
            <Text>Update</Text>
          </Button>
        </AlertAction>
      </Alert>
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
                    "Your card was declined. Update your billing details to \\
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
}`,
  },

  default: {
    tsx: `import { Text } from "nsh";
import { Alert, AlertDescription, AlertTitle } from "nsh-ui";

export function AlertDefault() {
  return (
    <Alert icon="info" role="none">
      <AlertTitle>
        <Text>Heads up</Text>
      </AlertTitle>
      <AlertDescription>
        <Text>You can add components to your app with the command line.</Text>
      </AlertDescription>
    </Alert>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
}`,
  },

  destructive: {
    tsx: `import { Text } from "nsh";
import { Alert, AlertDescription, AlertTitle } from "nsh-ui";

export function AlertDestructive() {
  return (
    <Alert variant="destructive" icon="triangle-alert" role="none">
      <AlertTitle>
        <Text>Unable to process your payment</Text>
      </AlertTitle>
      <AlertDescription>
        <Text>Please verify your billing information and try again.</Text>
      </AlertDescription>
    </Alert>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
}`,
  },

  success: {
    tsx: `import { Text } from "nsh";
import { Alert, AlertDescription, AlertTitle } from "nsh-ui";

export function AlertSuccess() {
  return (
    <Alert variant="success" icon="circle-check" role="none">
      <AlertTitle>
        <Text>Changes saved</Text>
      </AlertTitle>
      <AlertDescription>
        <Text>Your settings apply from the next sign-in.</Text>
      </AlertDescription>
    </Alert>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
}`,
  },

  warning: {
    tsx: `import { Text } from "nsh";
import { Alert, AlertDescription, AlertTitle } from "nsh-ui";

export function AlertWarning() {
  return (
    <Alert variant="warning" icon="triangle-alert" role="none">
      <AlertTitle>
        <Text>Your trial ends in 3 days</Text>
      </AlertTitle>
      <AlertDescription>
        <Text>Choose a plan to keep your projects.</Text>
      </AlertDescription>
    </Alert>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
}`,
  },

  info: {
    tsx: `import { Text } from "nsh";
import { Alert, AlertDescription, AlertTitle } from "nsh-ui";

export function AlertInfo() {
  return (
    <Alert variant="info" icon="info" role="none">
      <AlertTitle>
        <Text>Sync in progress</Text>
      </AlertTitle>
      <AlertDescription>
        <Text>Large folders can take a few minutes.</Text>
      </AlertDescription>
    </Alert>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
}`,
  },

  noIcon: {
    tsx: `import { Text } from "nsh";
import { Alert, AlertDescription, AlertTitle } from "nsh-ui";

export function AlertNoIcon() {
  return (
    <Alert role="none">
      <AlertTitle>
        <Text>Scheduled maintenance</Text>
      </AlertTitle>
      <AlertDescription>
        <Text>The service is read-only on Sunday from 02:00 to 04:00 UTC.</Text>
      </AlertDescription>
    </Alert>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{alert, alert_description, alert_title};

#[component]
pub fn AlertNoIcon() -> impl IntoElement {
    alert()
        .role(AccessibilityRole::None)
        .child(alert_title().child("Scheduled maintenance"))
        .child(alert_description().child(
            "The service is read-only on Sunday from 02:00 to 04:00 UTC.",
        ))
}`,
  },

  titleAlone: {
    tsx: `import { Text } from "nsh";
import { Alert, AlertTitle } from "nsh-ui";

export function AlertTitleAlone() {
  return (
    <Alert icon="info" role="none">
      <AlertTitle>
        <Text>This project is read-only because its owner archived it</Text>
      </AlertTitle>
    </Alert>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
}`,
  },

  descriptionAlone: {
    tsx: `import { Text } from "nsh";
import { Alert, AlertDescription } from "nsh-ui";

export function AlertDescriptionAlone() {
  return (
    <Alert icon="info" role="none">
      <AlertDescription>
        <Text>Only members with the Admin role can change these settings.</Text>
      </AlertDescription>
    </Alert>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{IconName, alert, alert_description};

#[component]
pub fn AlertDescriptionAlone() -> impl IntoElement {
    alert()
        .icon(IconName::Info)
        .role(AccessibilityRole::None)
        .child(alert_description().child(
            "Only members with the Admin role can change these settings.",
        ))
}`,
  },

  paragraphs: {
    tsx: `import { Text, View } from "nsh";
import { Alert, AlertDescription, AlertTitle } from "nsh-ui";

export function AlertParagraphs() {
  return (
    <Alert variant="destructive" icon="octagon-x" role="none">
      <AlertTitle>
        <Text>The import stopped</Text>
      </AlertTitle>
      <AlertDescription>
        <Text>Fix these rows, then import the file again:</Text>
        <View class="gap-1 pl-2">
          <Text>• Row 12: the date is missing</Text>
          <Text>• Row 31: the amount is not a number</Text>
        </View>
      </AlertDescription>
    </Alert>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
}`,
  },

  button: {
    tsx: `import { Text } from "nsh";
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
  Button,
} from "nsh-ui";

export function AlertButton() {
  return (
    <Alert icon="info" role="none">
      <AlertTitle>
        <Text>A new version is available</Text>
      </AlertTitle>
      <AlertDescription>
        <Text>Restart to update; your work is kept.</Text>
      </AlertDescription>
      <AlertAction>
        <Button size="xs">
          <Text>Restart</Text>
        </Button>
      </AlertAction>
    </Alert>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
}`,
  },

  close: {
    tsx: `import { Text } from "nsh";
import { Alert, AlertAction, AlertTitle, Button } from "nsh-ui";

export function AlertClose() {
  return (
    <Alert icon="circle-check" role="none">
      <AlertTitle>
        <Text>Invitation sent</Text>
      </AlertTitle>
      <AlertAction>
        <Button
          size="xs"
          variant="ghost"
          iconOnly
          icon="x"
          accessibilityLabel="Dismiss"
        />
      </AlertAction>
    </Alert>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
}`,
  },

  colors: {
    tsx: `import { Text } from "nsh";
import { Alert, AlertDescription, AlertTitle, ThemeScope } from "nsh-ui";

export function AlertColors() {
  return (
    <ThemeScope
      tokens={{
        alert: "#f59e0b1a",
        "alert-border": { light: "#fcd34d", dark: "#92400e" },
        "alert-foreground": { light: "#b45309", dark: "#fbbf24" },
      }}
    >
      <Alert icon="triangle-alert" role="none">
        <AlertTitle>
          <Text>Your trial ends in 3 days</Text>
        </AlertTitle>
        <AlertDescription>
          <Text>Choose a plan to keep your projects.</Text>
        </AlertDescription>
      </Alert>
    </ThemeScope>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
}`,
  },

  dense: {
    tsx: `import { Text } from "nsh";
import { Alert, AlertTitle, ThemeScope } from "nsh-ui";

export function AlertDense() {
  return (
    <ThemeScope tokens={{ "alert-padding-y": "8px", "alert-radius": "4px" }}>
      <Alert icon="info" role="none">
        <AlertTitle>
          <Text>A denser notice</Text>
        </AlertTitle>
      </Alert>
    </ThemeScope>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
}`,
  },
};
