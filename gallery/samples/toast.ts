// Generated from `../pages/toast.tsx` and `tests/samples/toast.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  toast,
} from "nsh-ui";

export function ToastOverview() {
  const created = signal(false);
  const create = async () => {
    created.set(true);
    const { action } = await toast("Event has been created", {
      description: "Sunday, December 03, 2023 at 9:00 AM",
      action: { id: "undo", label: "Undo" },
    });
    if (action === "undo") created.set(false);
  };
  return (
    <Card class="w-full sm:max-w-[360px]">
      <CardHeader>
        <CardTitle>
          <Text>Team sync</Text>
        </CardTitle>
        <CardDescription>
          <Text>Sunday, December 03 · 9:00 – 9:30 AM</Text>
        </CardDescription>
      </CardHeader>
      <CardContent class="gap-3">
        <View class="flex-row items-center gap-2">
          <Badge variant={created() ? "default" : "outline"}>
            <Text>{created() ? "On your calendar" : "Not added"}</Text>
          </Badge>
        </View>
        <Text class="text-sm text-muted-foreground">
          Weekly planning with the design and platform teams.
        </Text>
      </CardContent>
      <CardFooter>
        <Button class="flex-1" disabled={created()} onPress={create}>
          <Text>Add to calendar</Text>
        </Button>
      </CardFooter>
    </Card>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{
    BadgeVariant, badge, button, card, card_content, card_description,
    card_footer, card_header, card_title, toast,
};

#[component]
pub fn ToastOverview() -> impl IntoElement {
    let created = signal(false);
    let create = move |_: &_| {
        created.set(true);
        spawn(async move {
            let answer = toast("Event has been created")
                .description("Sunday, December 03, 2023 at 9:00 AM")
                .action("undo", "Undo")
                .show()
                .await;
            if answer.action.as_deref() == Some("undo") {
                created.set(false);
            }
        });
    };
    card()
        .w_full()
        .max_w(px(360.0))
        .child(card_header().child(card_title().child("Team sync")).child(
            card_description().child("Sunday, December 03 · 9:00 – 9:30 AM"),
        ))
        .child(
            card_content()
                .gap_3()
                .child(
                    view().flex_row().items_center().gap_2().child(
                        badge()
                            .variant(move || {
                                if created.get() {
                                    BadgeVariant::Default
                                } else {
                                    BadgeVariant::Outline
                                }
                            })
                            .child(text(move || {
                                if created.get() {
                                    "On your calendar"
                                } else {
                                    "Not added"
                                }
                            })),
                    ),
                )
                .child(
                    text("Weekly planning with the design and platform teams.")
                        .text_sm()
                        .text_color(move || theme().muted_foreground),
                ),
        )
        .child(
            card_footer().child(
                button()
                    .flex_1()
                    .disabled(created)
                    .on_press(create)
                    .child("Add to calendar"),
            ),
        )
}`,
  },

  kinds: {
    tsx: `import { Text, View } from "nsh";
import { Button, dismissToast, toast, type ToastKind } from "nsh-ui";

const kinds: {
  kind: ToastKind;
  label: string;
  title: string;
  description?: string;
}[] = [
  {
    kind: "default",
    label: "Default",
    title: "Event has been created",
    description: "Sunday, December 03, 2023 at 9:00 AM",
  },
  { kind: "success", label: "Success", title: "Changes saved" },
  {
    kind: "info",
    label: "Info",
    title: "Be at the area 10 minutes before the event time",
  },
  {
    kind: "warning",
    label: "Warning",
    title: "Event start time cannot be earlier than 8am",
  },
  {
    kind: "error",
    label: "Error",
    title: "Event has not been created",
    description: "Check your connection and try again.",
  },
  { kind: "loading", label: "Loading", title: "Syncing your calendar…" },
];

export function ToastKinds() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      {kinds.map((k) => (
        <Button
          variant="outline"
          onPress={() =>
            toast(k.title, {
              kind: k.kind,
              description: k.description,
              id: k.kind === "loading" ? "sync" : undefined,
            })
          }
        >
          <Text>{k.label}</Text>
        </Button>
      ))}
      <Button variant="ghost" onPress={() => dismissToast()}>
        <Text>Dismiss all</Text>
      </Button>
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    ButtonVariant, ToastBuilder, ToastKind, button, dismiss_toast, toast,
};

fn kinds() -> [(&'static str, ToastBuilder); 6] {
    [
        (
            "Default",
            toast("Event has been created")
                .description("Sunday, December 03, 2023 at 9:00 AM"),
        ),
        ("Success", toast("Changes saved").kind(ToastKind::Success)),
        (
            "Info",
            toast("Be at the area 10 minutes before the event time")
                .kind(ToastKind::Info),
        ),
        (
            "Warning",
            toast("Event start time cannot be earlier than 8am")
                .kind(ToastKind::Warning),
        ),
        (
            "Error",
            toast("Event has not been created")
                .kind(ToastKind::Error)
                .description("Check your connection and try again."),
        ),
        (
            "Loading",
            toast("Syncing your calendar…")
                .kind(ToastKind::Loading)
                .id("sync"),
        ),
    ]
}

#[component]
pub fn ToastKinds() -> impl IntoElement {
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_3()
        .children(kinds().map(|(label, toast)| {
            button()
                .variant(ButtonVariant::Outline)
                .on_press(move |_: &_| {
                    toast.clone().show();
                })
                .child(label)
        }))
        .child(
            button()
                .variant(ButtonVariant::Ghost)
                .on_press(|_: &_| dismiss_toast(None))
                .child("Dismiss all"),
        )
}`,
  },

  answer: {
    tsx: `import { signal, Text } from "nsh";
import { Button, toast } from "nsh-ui";

export function ToastAnswer() {
  const answer = signal("—");
  const ask = async () => {
    answer.set("waiting…");
    const { action } = await toast("Message archived", {
      description: "It is out of your inbox.",
      cancel: { id: "open", label: "Open" },
      action: { id: "undo", label: "Undo" },
      duration: 8000,
    });
    answer.set(action ?? "null (it went by itself, a swipe or ×)");
  };
  return (
    <Button variant="outline" onPress={ask}>
      <Text>Archive</Text>
    </Button>
  );
}`,
    rust: `use std::time::Duration;

use nsh_core::prelude::*;
use nsh_ui::{ButtonVariant, button, toast};

#[component]
pub fn ToastAnswer() -> impl IntoElement {
    let answer = signal(SharedString::from("—"));
    let ask = move |_: &_| {
        answer.set("waiting…".into());
        spawn(async move {
            let result = toast("Message archived")
                .description("It is out of your inbox.")
                .cancel("open", "Open")
                .action("undo", "Undo")
                .duration(Some(Duration::from_secs(8)))
                .show()
                .await;
            // None: it went by itself, a swipe or ×.
            answer.set(result.action.unwrap_or("none".into()));
        });
    };
    button()
        .variant(ButtonVariant::Outline)
        .on_press(ask)
        .child("Archive")
}`,
  },

  upload: {
    tsx: `import { signal, Text, View } from "nsh";
import { Button, toast } from "nsh-ui";

export function ToastUpload() {
  const busy = signal(false);
  const upload = (fails: boolean) => {
    busy.set(true);
    toast("Uploading report.pdf…", { id: "upload", kind: "loading" });
    setTimeout(async () => {
      busy.set(false);
      if (fails) {
        // It stays until answered, so it gives its own way out: no "×" shows under the default tokens.
        const { action } = await toast("Upload failed", {
          id: "upload",
          kind: "error",
          description: "Check your connection.",
          duration: Infinity,
          action: { id: "retry", label: "Retry" },
        });
        if (action === "retry") upload(false);
      } else {
        toast("Uploaded report.pdf", { id: "upload", kind: "success" });
      }
    }, 2000);
  };
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Button variant="outline" disabled={busy()} onPress={() => upload(false)}>
        <Text>Upload</Text>
      </Button>
      <Button variant="outline" disabled={busy()} onPress={() => upload(true)}>
        <Text>Upload, failing</Text>
      </Button>
    </View>
  );
}`,
    rust: `use std::time::Duration;

use nsh_core::prelude::*;
use nsh_ui::{ButtonVariant, ToastKind, button, toast};

fn upload(busy: Signal<bool>, fails: bool) {
    busy.set(true);
    toast("Uploading report.pdf…")
        .id("upload")
        .kind(ToastKind::Loading)
        .show();
    spawn(async move {
        timer(Duration::from_secs(2)).await;
        busy.set(false);
        if !fails {
            toast("Uploaded report.pdf")
                .id("upload")
                .kind(ToastKind::Success)
                .show();
            return;
        }
        // It stays until answered, so it gives its own way out: no "×"
        // shows under the default tokens.
        let answer = toast("Upload failed")
            .id("upload")
            .kind(ToastKind::Error)
            .description("Check your connection.")
            .duration(None)
            .action("retry", "Retry")
            .show()
            .await;
        if answer.action.as_deref() == Some("retry") {
            upload(busy, false);
        }
    });
}

#[component]
pub fn ToastUpload() -> impl IntoElement {
    let busy = signal(false);
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_3()
        .child(
            button()
                .variant(ButtonVariant::Outline)
                .disabled(busy)
                .on_press(move |_: &_| upload(busy, false))
                .child("Upload"),
        )
        .child(
            button()
                .variant(ButtonVariant::Outline)
                .disabled(busy)
                .on_press(move |_: &_| upload(busy, true))
                .child("Upload, failing"),
        )
}`,
  },

  undo: {
    tsx: `import { signal, Text, View } from "nsh";
import { Button, toast } from "nsh-ui";

export function ToastUndo() {
  const projects = signal(3);
  const remove = async () => {
    projects.set(projects() - 1);
    const { action } = await toast("Project deleted", {
      description: "“Website redesign” and its 12 tasks.",
      action: { id: "undo", label: "Undo" },
      duration: 6000,
    });
    if (action === "undo") projects.set(projects() + 1);
  };
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Button variant="outline" disabled={projects() === 0} onPress={remove}>
        <Text>Delete project</Text>
      </Button>
      <Button
        variant="ghost"
        disabled={projects() === 3}
        onPress={() => projects.set(3)}
      >
        <Text>Reset</Text>
      </Button>
    </View>
  );
}`,
    rust: `use std::time::Duration;

use nsh_core::prelude::*;
use nsh_ui::{ButtonVariant, button, toast};

#[component]
pub fn ToastUndo() -> impl IntoElement {
    let projects = signal(3);
    let remove = move |_: &_| {
        projects.update(|n| *n -= 1);
        spawn(async move {
            let answer = toast("Project deleted")
                .description("“Website redesign” and its 12 tasks.")
                .action("undo", "Undo")
                .duration(Some(Duration::from_secs(6)))
                .show()
                .await;
            if answer.action.as_deref() == Some("undo") {
                projects.update(|n| *n += 1);
            }
        });
    };
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_3()
        .child(
            button()
                .variant(ButtonVariant::Outline)
                .disabled(move || projects.get() == 0)
                .on_press(remove)
                .child("Delete project"),
        )
        .child(
            button()
                .variant(ButtonVariant::Ghost)
                .disabled(move || projects.get() == 3)
                .on_press(move |_: &_| projects.set(3))
                .child("Reset"),
        )
}`,
  },

  retry: {
    tsx: `import { signal, Text } from "nsh";
import { Button, toast } from "nsh-ui";

export function ToastRetry() {
  const state = signal("—");
  const send = async (): Promise<void> => {
    state.set("failed");
    const { action } = await toast("Message not sent", {
      id: "send",
      kind: "error",
      description: "The connection dropped.",
      action: { id: "retry", label: "Retry" },
      duration: 8000,
    });
    if (action !== "retry") return;
    state.set("sending…");
    toast("Sending…", { id: "send", kind: "loading" });
    setTimeout(() => {
      state.set("sent");
      toast("Message sent", { id: "send", kind: "success" });
    }, 1500);
  };
  return (
    <Button variant="outline" onPress={send}>
      <Text>Send, failing</Text>
    </Button>
  );
}`,
    rust: `use std::time::Duration;

use nsh_core::prelude::*;
use nsh_ui::{ButtonVariant, ToastKind, button, toast};

#[component]
pub fn ToastRetry() -> impl IntoElement {
    let state = signal("—");
    let send = move |_: &_| {
        state.set("failed");
        spawn(async move {
            let answer = toast("Message not sent")
                .id("send")
                .kind(ToastKind::Error)
                .description("The connection dropped.")
                .action("retry", "Retry")
                .duration(Some(Duration::from_secs(8)))
                .show()
                .await;
            if answer.action.as_deref() != Some("retry") {
                return;
            }
            state.set("sending…");
            toast("Sending…").id("send").kind(ToastKind::Loading).show();
            timer(Duration::from_millis(1500)).await;
            state.set("sent");
            toast("Message sent")
                .id("send")
                .kind(ToastKind::Success)
                .show();
        });
    };
    button()
        .variant(ButtonVariant::Outline)
        .on_press(send)
        .child("Send, failing")
}`,
  },
};
