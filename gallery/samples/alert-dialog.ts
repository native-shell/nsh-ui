// Generated from `../pages/alert-dialog.tsx` and `tests/samples/alert_dialog.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { Text } from "nsh";
import {
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "nsh-ui";

export function AlertDialogOverview() {
  return (
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>
          <Text>Are you absolutely sure?</Text>
        </AlertDialogTitle>
        <AlertDialogDescription>
          <Text>
            This action cannot be undone. This will permanently delete your
            account and remove your data from our servers.
          </Text>
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>
          <Text>Cancel</Text>
        </AlertDialogCancel>
        <AlertDialogAction>
          <Text>Continue</Text>
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  );
}`,
    rust: ``,
  },

  small: {
    tsx: `import { Text, View } from "nsh";
import {
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  Icon,
} from "nsh-ui";

function DeleteFilesPanel() {
  return (
    <AlertDialogContent size="sm">
      <AlertDialogHeader>
        <AlertDialogMedia>
          <Icon name="trash-2" />
        </AlertDialogMedia>
        <AlertDialogTitle>
          <Text>Delete 3 files?</Text>
        </AlertDialogTitle>
        <AlertDialogDescription>
          <Text>They will be removed for everyone.</Text>
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>
          <Text>Cancel</Text>
        </AlertDialogCancel>
        <AlertDialogAction variant="destructive">
          <Text>Delete</Text>
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  );
}

export function AlertDialogSmall() {
  return (
    <View class="w-full items-center">
      <DeleteFilesPanel />
    </View>
  );
}`,
    rust: ``,
  },

  medium: {
    tsx: `import { Text } from "nsh";
import {
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  Icon,
} from "nsh-ui";

export function AlertDialogMedium() {
  return (
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogMedia>
          <Icon name="triangle-alert" />
        </AlertDialogMedia>
        <AlertDialogTitle>
          <Text>Leave without saving?</Text>
        </AlertDialogTitle>
        <AlertDialogDescription>
          <Text>Your changes to this page will be lost.</Text>
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>
          <Text>Keep editing</Text>
        </AlertDialogCancel>
        <AlertDialogAction>
          <Text>Leave</Text>
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  );
}`,
    rust: ``,
  },

  open: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  Button,
  Icon,
  toast,
} from "nsh-ui";

function ShowDialog() {
  return (
    <AlertDialog
      trigger={
        <Button variant="outline">
          <Text>Show dialog</Text>
        </Button>
      }
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            <Text>Are you absolutely sure?</Text>
          </AlertDialogTitle>
          <AlertDialogDescription>
            <Text>
              This action cannot be undone. This will permanently delete your
              account and remove your data from our servers.
            </Text>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>
            <Text>Cancel</Text>
          </AlertDialogCancel>
          <AlertDialogAction
            onPress={() => toast("Account deleted", { kind: "success" })}
          >
            <Text>Continue</Text>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function DeleteDialog() {
  return (
    <AlertDialog
      trigger={
        <Button variant="destructive" icon="trash-2">
          <Text>Delete files</Text>
        </Button>
      }
    >
      <AlertDialogContent size="sm">
        <AlertDialogHeader>
          <AlertDialogMedia>
            <Icon name="trash-2" />
          </AlertDialogMedia>
          <AlertDialogTitle>
            <Text>Delete 3 files?</Text>
          </AlertDialogTitle>
          <AlertDialogDescription>
            <Text>They will be removed for everyone.</Text>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>
            <Text>Cancel</Text>
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onPress={() =>
              toast("3 files deleted", {
                action: { id: "undo", label: "Undo" },
              })
            }
          >
            <Text>Delete</Text>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function SlowActionDialog() {
  const open = signal(false);
  const busy = signal(false);
  return (
    <AlertDialog
      open={open()}
      onOpenChange={(e) => {
        if (e.reason === "select") {
          busy.set(true);
          setTimeout(() => {
            busy.set(false);
            open.set(false);
            toast("Signed out of every device", { kind: "success" });
          }, 1500);
        } else if (!busy()) {
          open.set(e.open);
        }
      }}
      trigger={
        <Button variant="outline">
          <Text>Sign out everywhere</Text>
        </Button>
      }
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            <Text>Sign out of every device?</Text>
          </AlertDialogTitle>
          <AlertDialogDescription>
            <Text>
              You will need to sign in again on your phone and your other
              computers.
            </Text>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={busy()}>
            <Text>Cancel</Text>
          </AlertDialogCancel>
          <AlertDialogAction loading={busy()}>
            <Text>{busy() ? "Signing out…" : "Sign out"}</Text>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function AlertDialogOpen() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <ShowDialog />
      <DeleteDialog />
      <SlowActionDialog />
    </View>
  );
}`,
    rust: ``,
  },

  bottomSheet: {
    tsx: `import { Text } from "nsh";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Button,
  ThemeScope,
  toast,
} from "nsh-ui";

export function AlertDialogBottomSheet() {
  return (
    <ThemeScope
      tokens={{
        "dialog-presentation": 1,
        "sheet-radius": "16px",
        "sheet-footer-layout": 2,
      }}
    >
      <AlertDialog
        trigger={
          <Button variant="outline">
            <Text>Remove device</Text>
          </Button>
        }
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              <Text>Remove this device?</Text>
            </AlertDialogTitle>
            <AlertDialogDescription>
              <Text>
                It will be signed out and need a new code to sign in again.
              </Text>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              <Text>Cancel</Text>
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onPress={() => toast("Device removed")}
            >
              <Text>Remove</Text>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </ThemeScope>
  );
}`,
    rust: ``,
  },
};
