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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
  },

  title: {
    tsx: `import { Text } from "nsh";
import { Alert } from "nsh-ui";

export function AlertTitle() {
  return (
    <Alert icon="info" role="none">
      <AlertTitle>
        <Text>This project is read-only because its owner archived it</Text>
      </AlertTitle>
    </Alert>
  );
}`,
    rust: ``,
  },

  description: {
    tsx: `import { Text } from "nsh";
import { Alert } from "nsh-ui";

export function AlertDescription() {
  return (
    <Alert icon="info" role="none">
      <AlertDescription>
        <Text>Only members with the Admin role can change these settings.</Text>
      </AlertDescription>
    </Alert>
  );
}`,
    rust: ``,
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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
  },
};
