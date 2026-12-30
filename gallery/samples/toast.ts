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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
  },
};
