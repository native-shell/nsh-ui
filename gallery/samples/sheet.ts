// Generated from `../pages/sheet.tsx` and `tests/samples/sheet.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { signal, type Signal, Text, View } from "nsh";
import {
  Input,
  type InputRef,
  Label,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  toast,
} from "nsh-ui";

function ProfileFields(props: { name?: Signal<InputRef | undefined> }) {
  const name = props.name ?? signal<InputRef>();
  const username = signal<InputRef>();
  return (
    <View class="gap-4 px-4">
      <View class="gap-2">
        <Label htmlFor={name()}>
          <Text>Name</Text>
        </Label>
        <Input ref={name} defaultValue="Pedro Duarte" />
      </View>
      <View class="gap-2">
        <Label htmlFor={username()}>
          <Text>Username</Text>
        </Label>
        <Input ref={username} defaultValue="@peduarte" />
      </View>
    </View>
  );
}

function ProfileBody() {
  return (
    <>
      <SheetHeader>
        <SheetTitle>
          <Text>Edit profile</Text>
        </SheetTitle>
        <SheetDescription>
          <Text>
            Make changes to your profile here. Click save when you're done.
          </Text>
        </SheetDescription>
      </SheetHeader>
      <ProfileFields />
      <SheetFooter>
        <SheetClose
          variant="default"
          onPress={() => toast("Profile saved", { kind: "success" })}
        >
          <Text>Save changes</Text>
        </SheetClose>
        <SheetClose>
          <Text>Close</Text>
        </SheetClose>
      </SheetFooter>
    </>
  );
}

export function SheetOverview() {
  return (
    <SheetContent class="h-[420px]">
      <ProfileBody />
    </SheetContent>
  );
}`,
    rust: ``,
  },

  edges: {
    tsx: `import { signal, type Signal, Text, View } from "nsh";
import {
  Button,
  Input,
  type InputRef,
  Label,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  toast,
} from "nsh-ui";

function ProfileFields(props: { name?: Signal<InputRef | undefined> }) {
  const name = props.name ?? signal<InputRef>();
  const username = signal<InputRef>();
  return (
    <View class="gap-4 px-4">
      <View class="gap-2">
        <Label htmlFor={name()}>
          <Text>Name</Text>
        </Label>
        <Input ref={name} defaultValue="Pedro Duarte" />
      </View>
      <View class="gap-2">
        <Label htmlFor={username()}>
          <Text>Username</Text>
        </Label>
        <Input ref={username} defaultValue="@peduarte" />
      </View>
    </View>
  );
}

function ProfileBody() {
  return (
    <>
      <SheetHeader>
        <SheetTitle>
          <Text>Edit profile</Text>
        </SheetTitle>
        <SheetDescription>
          <Text>
            Make changes to your profile here. Click save when you're done.
          </Text>
        </SheetDescription>
      </SheetHeader>
      <ProfileFields />
      <SheetFooter>
        <SheetClose
          variant="default"
          onPress={() => toast("Profile saved", { kind: "success" })}
        >
          <Text>Save changes</Text>
        </SheetClose>
        <SheetClose>
          <Text>Close</Text>
        </SheetClose>
      </SheetFooter>
    </>
  );
}

function EditProfileSheet() {
  return (
    <Sheet
      trigger={
        <Button variant="outline">
          <Text>Right</Text>
        </Button>
      }
    >
      <SheetContent>
        <ProfileBody />
      </SheetContent>
    </Sheet>
  );
}

const places = ["Inbox", "Drafts", "Sent", "Archive", "Trash"];

function NavigationSheet() {
  const current = signal("Inbox");
  return (
    <Sheet
      trigger={
        <Button variant="outline">
          <Text>Left</Text>
        </Button>
      }
    >
      <SheetContent side="left">
        <SheetHeader>
          <SheetTitle>
            <Text>Mail</Text>
          </SheetTitle>
        </SheetHeader>
        <View class="gap-1 px-2">
          {places.map((place) => (
            <SheetClose
              variant={current() === place ? "secondary" : "ghost"}
              class="justify-start"
              onPress={() => current.set(place)}
            >
              <Text>{place}</Text>
            </SheetClose>
          ))}
        </View>
      </SheetContent>
    </Sheet>
  );
}

function SearchSheet() {
  return (
    <Sheet
      trigger={
        <Button variant="outline">
          <Text>Top</Text>
        </Button>
      }
    >
      <SheetContent side="top">
        <SheetHeader>
          <SheetTitle>
            <Text>Search</Text>
          </SheetTitle>
          <SheetDescription>
            <Text>Find a page, a person or a file.</Text>
          </SheetDescription>
        </SheetHeader>
        <View class="px-4 pb-4">
          <Input placeholder="Type to search…" accessibilityLabel="Search" />
        </View>
      </SheetContent>
    </Sheet>
  );
}

function ActionsSheet() {
  return (
    <Sheet
      trigger={
        <Button variant="outline">
          <Text>Bottom</Text>
        </Button>
      }
    >
      <SheetContent side="bottom" closeButton={false}>
        <SheetHeader>
          <SheetTitle>
            <Text>Share this page</Text>
          </SheetTitle>
          <SheetDescription>
            <Text>Anyone who has the link will be able to view it.</Text>
          </SheetDescription>
        </SheetHeader>
        <SheetFooter class="pt-0">
          <SheetClose variant="default" onPress={() => toast("Link copied")}>
            <Text>Copy link</Text>
          </SheetClose>
          <SheetClose>
            <Text>Cancel</Text>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

export function SheetEdges() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <EditProfileSheet />
      <NavigationSheet />
      <SearchSheet />
      <ActionsSheet />
    </View>
  );
}`,
    rust: ``,
  },

  longBody: {
    tsx: `import { Scroll, signal, Text, View } from "nsh";
import {
  Button,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  Switch,
} from "nsh-ui";

const settings = [
  ["Email notifications", "Get a message for every reply."],
  ["Push notifications", "On this device only."],
  ["Weekly digest", "A summary every Monday."],
  ["Mentions only", "Ignore the rest of a thread."],
  ["Sounds", "Play a sound for new messages."],
  ["Badges", "Count unread messages on the icon."],
  ["Previews", "Show the first line of a message."],
  ["Read receipts", "Let others know when you read."],
];

export function SheetLongBody() {
  // Controlled switches: each row's value, kept here.
  const on = settings.map((_, i) => signal(i % 3 !== 2));
  return (
    <Sheet
      trigger={
        <Button variant="outline">
          <Text>Notification settings</Text>
        </Button>
      }
    >
      <SheetContent>
        <SheetHeader>
          <SheetTitle>
            <Text>Notifications</Text>
          </SheetTitle>
          <SheetDescription>
            <Text>Choose what reaches you, and how.</Text>
          </SheetDescription>
        </SheetHeader>
        <Scroll class="flex-auto" contentClass="gap-5 px-4">
          {settings.map(([title, detail], i) => (
            <View class="flex-row items-center gap-3">
              <View class="flex-1 gap-1">
                <Text class="text-sm font-medium">{title}</Text>
                <Text class="text-sm text-muted-foreground">{detail}</Text>
              </View>
              <Switch
                checked={on[i]()}
                onChange={({ checked }) => on[i].set(checked)}
                accessibilityLabel={title}
              />
            </View>
          ))}
        </Scroll>
        <SheetFooter>
          <SheetClose variant="default">
            <Text>Done</Text>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}`,
    rust: ``,
  },

  bottomSheet: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Button,
  Sheet,
  SheetClose,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  ThemeScope,
  toast,
} from "nsh-ui";

const accounts = ["Main account", "Savings", "Joint account"];

function PickSheet(props: {
  label: string;
  radius: number;
  overlap?: boolean;
}) {
  const picked = signal(accounts[0]);
  return (
    <ThemeScope
      tokens={{
        "sheet-radius": \`\${props.radius}px\`,
        "sheet-footer-layout": 2,
        "sheet-footer-gap": "12px",
        "sheet-close-icon-size": "20px",
        "sheet-close-foreground": "var(--muted-foreground)",
        "sheet-close-opacity": 1,
        "sheet-float-max-width": "560px",
        "sheet-safe-area-overlap": props.overlap ? 1 : 0,
      }}
    >
      <Sheet
        closeOnSwipe
        trigger={
          <Button variant="outline">
            <Text>{props.label}</Text>
          </Button>
        }
      >
        <SheetContent side="bottom" grabber>
          <SheetHeader>
            <SheetTitle>
              <Text>Choose an account</Text>
            </SheetTitle>
          </SheetHeader>
          <View class="px-4">
            {accounts.map((name) => (
              <Button
                variant={picked() === name ? "secondary" : "ghost"}
                class="justify-start"
                onPress={() => picked.set(name)}
              >
                <Text>{name}</Text>
              </Button>
            ))}
          </View>
          <SheetFooter>
            <SheetClose>
              <Text>Cancel</Text>
            </SheetClose>
            <SheetClose
              variant="default"
              onPress={() => toast(\`\${picked()} chosen\`)}
            >
              <Text>Confirm</Text>
            </SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </ThemeScope>
  );
}

export function SheetBottomSheet() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <PickSheet label="Square" radius={0} />
      <PickSheet label="Rounded" radius={20} />
      <PickSheet label="On the safe area" radius={20} overlap />
    </View>
  );
}`,
    rust: ``,
  },

  controlled: {
    tsx: `import { signal, type Signal, Text, View } from "nsh";
import {
  Button,
  Input,
  type InputRef,
  Label,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "nsh-ui";

function ProfileFields(props: { name?: Signal<InputRef | undefined> }) {
  const name = props.name ?? signal<InputRef>();
  const username = signal<InputRef>();
  return (
    <View class="gap-4 px-4">
      <View class="gap-2">
        <Label htmlFor={name()}>
          <Text>Name</Text>
        </Label>
        <Input ref={name} defaultValue="Pedro Duarte" />
      </View>
      <View class="gap-2">
        <Label htmlFor={username()}>
          <Text>Username</Text>
        </Label>
        <Input ref={username} defaultValue="@peduarte" />
      </View>
    </View>
  );
}

export function SheetControlled() {
  const open = signal(false);
  const log = signal<string[]>([]);
  const first = signal<InputRef>();
  const note = (entry: string) => log.set([...log().slice(-3), entry]);
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Button onPress={() => open.set(true)}>
        <Text>Open from the app</Text>
      </Button>
      <Sheet
        open={open()}
        onOpenChange={(e) => {
          open.set(e.open);
          note(\`openChange: \${e.open} (\${e.reason})\`);
        }}
        onOpen={() => {
          first()?.focus();
          note("open");
        }}
        onClose={() => note("close")}
      >
        <SheetContent>
          <SheetHeader>
            <SheetTitle>
              <Text>Edit profile</Text>
            </SheetTitle>
            <SheetDescription>
              <Text>The name field has the focus as it opens.</Text>
            </SheetDescription>
          </SheetHeader>
          <ProfileFields name={first} />
          <SheetFooter>
            <SheetClose variant="default">
              <Text>Save changes</Text>
            </SheetClose>
            <SheetClose>
              <Text>Cancel</Text>
            </SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </View>
  );
}`,
    rust: ``,
  },

  events: {
    tsx: `import { signal, Text, View } from "nsh";

export function SheetEvents() {
  const log = signal<string[]>([]);
  return (
    <View class="gap-4 items-start">
      {log().length === 0 ? (
        <Text class="text-sm text-muted-foreground">Nothing yet</Text>
      ) : (
        log().map((l) => (
          <Text class="font-mono text-xs text-foreground">{l}</Text>
        ))
      )}
    </View>
  );
}`,
    rust: ``,
  },
};
