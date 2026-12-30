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
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    alert_dialog_action, alert_dialog_cancel, alert_dialog_content,
    alert_dialog_description, alert_dialog_footer, alert_dialog_header,
    alert_dialog_title,
};

#[component]
pub fn AlertDialogOverview() -> impl IntoElement {
    alert_dialog_content()
        .child(
            alert_dialog_header()
                .child(alert_dialog_title().child("Are you absolutely sure?"))
                .child(alert_dialog_description().child(
                    "This action cannot be undone. This will permanently \\
                     delete your account and remove your data from our \\
                     servers.",
                )),
        )
        .child(
            alert_dialog_footer()
                .child(alert_dialog_cancel().child("Cancel"))
                .child(alert_dialog_action().child("Continue")),
        )
}`,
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
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    ButtonVariant, IconName, Size, alert_dialog_action, alert_dialog_cancel,
    alert_dialog_content, alert_dialog_description, alert_dialog_footer,
    alert_dialog_header, alert_dialog_media, alert_dialog_title, icon,
};

fn delete_files_panel() -> impl IntoElement {
    alert_dialog_content()
        .size(Size::Sm)
        .child(
            alert_dialog_header()
                .child(
                    alert_dialog_media().child(icon().name(IconName::Trash2)),
                )
                .child(alert_dialog_title().child("Delete 3 files?"))
                .child(
                    alert_dialog_description()
                        .child("They will be removed for everyone."),
                ),
        )
        .child(
            alert_dialog_footer()
                .child(alert_dialog_cancel().child("Cancel"))
                .child(
                    alert_dialog_action()
                        .variant(ButtonVariant::Destructive)
                        .child("Delete"),
                ),
        )
}

#[component]
pub fn AlertDialogSmall() -> impl IntoElement {
    view().w_full().items_center().child(delete_files_panel())
}`,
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
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    IconName, alert_dialog_action, alert_dialog_cancel, alert_dialog_content,
    alert_dialog_description, alert_dialog_footer, alert_dialog_header,
    alert_dialog_media, alert_dialog_title, icon,
};

#[component]
pub fn AlertDialogMedium() -> impl IntoElement {
    alert_dialog_content()
        .child(
            alert_dialog_header()
                .child(
                    alert_dialog_media()
                        .child(icon().name(IconName::TriangleAlert)),
                )
                .child(alert_dialog_title().child("Leave without saving?"))
                .child(
                    alert_dialog_description()
                        .child("Your changes to this page will be lost."),
                ),
        )
        .child(
            alert_dialog_footer()
                .child(alert_dialog_cancel().child("Keep editing"))
                .child(alert_dialog_action().child("Leave")),
        )
}`,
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
    rust: `use std::time::Duration;

use nsh_base::OpenChangeReason;
use nsh_core::prelude::*;
use nsh_ui::{
    AlertDialogEvent, ButtonVariant, IconName, Size, ToastKind, alert_dialog,
    alert_dialog_action, alert_dialog_cancel, alert_dialog_content,
    alert_dialog_description, alert_dialog_footer, alert_dialog_header,
    alert_dialog_media, alert_dialog_title, button, icon, toast,
};

fn show_dialog() -> impl IntoElement {
    alert_dialog()
        .trigger(
            button()
                .variant(ButtonVariant::Outline)
                .child("Show dialog"),
        )
        .child(
            alert_dialog_content()
                .child(
                    alert_dialog_header()
                        .child(
                            alert_dialog_title()
                                .child("Are you absolutely sure?"),
                        )
                        .child(alert_dialog_description().child(
                            "This action cannot be undone. This will \\
                             permanently delete your account and remove your \\
                             data from our servers.",
                        )),
                )
                .child(
                    alert_dialog_footer()
                        .child(alert_dialog_cancel().child("Cancel"))
                        .child(
                            alert_dialog_action()
                                .on_press(|_: &_| {
                                    toast("Account deleted")
                                        .kind(ToastKind::Success)
                                        .show();
                                })
                                .child("Continue"),
                        ),
                ),
        )
}

fn delete_dialog() -> impl IntoElement {
    alert_dialog()
        .trigger(
            button()
                .variant(ButtonVariant::Destructive)
                .icon(IconName::Trash2)
                .child("Delete files"),
        )
        .child(
            alert_dialog_content()
                .size(Size::Sm)
                .child(
                    alert_dialog_header()
                        .child(
                            alert_dialog_media()
                                .child(icon().name(IconName::Trash2)),
                        )
                        .child(alert_dialog_title().child("Delete 3 files?"))
                        .child(
                            alert_dialog_description()
                                .child("They will be removed for everyone."),
                        ),
                )
                .child(
                    alert_dialog_footer()
                        .child(alert_dialog_cancel().child("Cancel"))
                        .child(
                            alert_dialog_action()
                                .variant(ButtonVariant::Destructive)
                                .on_press(|_: &_| {
                                    toast("3 files deleted")
                                        .action("undo", "Undo")
                                        .show();
                                })
                                .child("Delete"),
                        ),
                ),
        )
}

fn slow_action_dialog() -> impl IntoElement {
    let open = signal(false);
    let busy = signal(false);
    alert_dialog()
        .open(move || open.get())
        .on_open_change(move |e: &AlertDialogEvent| {
            let AlertDialogEvent::OpenChange(next, reason) = e else {
                return;
            };
            if *reason == OpenChangeReason::Select {
                busy.set(true);
                set_timeout(Duration::from_millis(1500), move || {
                    busy.set(false);
                    open.set(false);
                    toast("Signed out of every device")
                        .kind(ToastKind::Success)
                        .show();
                });
            } else if !busy.get() {
                open.set(*next);
            }
        })
        .trigger(
            button()
                .variant(ButtonVariant::Outline)
                .child("Sign out everywhere"),
        )
        .child(
            alert_dialog_content()
                .child(
                    alert_dialog_header()
                        .child(
                            alert_dialog_title()
                                .child("Sign out of every device?"),
                        )
                        .child(alert_dialog_description().child(
                            "You will need to sign in again on your phone and \\
                             your other computers.",
                        )),
                )
                .child(
                    alert_dialog_footer()
                        .child(
                            alert_dialog_cancel()
                                .disabled(move || busy.get())
                                .child("Cancel"),
                        )
                        .child(
                            alert_dialog_action()
                                .loading(move || busy.get())
                                .child(text(move || {
                                    if busy.get() {
                                        "Signing out…"
                                    } else {
                                        "Sign out"
                                    }
                                })),
                        ),
                ),
        )
}

#[component]
pub fn AlertDialogOpen() -> impl IntoElement {
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_3()
        .child(show_dialog())
        .child(delete_dialog())
        .child(slow_action_dialog())
}`,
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
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    ButtonVariant, ScopeTokens, alert_dialog, alert_dialog_action,
    alert_dialog_cancel, alert_dialog_content, alert_dialog_description,
    alert_dialog_footer, alert_dialog_header, alert_dialog_title, button,
    theme_scope, toast,
};

#[component]
pub fn AlertDialogBottomSheet() -> impl IntoElement {
    theme_scope()
        .tokens(
            ScopeTokens::new()
                .set("dialog-presentation", 1)
                .set("sheet-radius", "16px")
                .set("sheet-footer-layout", 2),
        )
        .child(
            alert_dialog()
                .trigger(
                    button()
                        .variant(ButtonVariant::Outline)
                        .child("Remove device"),
                )
                .child(
                    alert_dialog_content()
                        .child(
                            alert_dialog_header()
                                .child(
                                    alert_dialog_title()
                                        .child("Remove this device?"),
                                )
                                .child(alert_dialog_description().child(
                                    "It will be signed out and need a new code \\
                                     to sign in again.",
                                )),
                        )
                        .child(
                            alert_dialog_footer()
                                .child(alert_dialog_cancel().child("Cancel"))
                                .child(
                                    alert_dialog_action()
                                        .variant(ButtonVariant::Destructive)
                                        .on_press(|_: &_| {
                                            toast("Device removed").show();
                                        })
                                        .child("Remove"),
                                ),
                        ),
                ),
        )
}`,
  },
};
