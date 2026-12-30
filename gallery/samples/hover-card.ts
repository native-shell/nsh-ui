// Generated from `../pages/hover-card.tsx` and `tests/samples/hover_card.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { Text, View } from "nsh";
import { Avatar, Button, HoverCard } from "nsh-ui";

const people = {
  ada: {
    name: "Ada Lovelace",
    handle: "@ada",
    about:
      "Writes the notes nobody else reads twice. Maps, engines and long footnotes.",
    joined: "Joined December 2021",
  },
  grace: {
    name: "Grace Hopper",
    handle: "@grace",
    about: "Compilers, nanoseconds and plain words for machines.",
    joined: "Joined March 2022",
  },
};

type Person = (typeof people)["ada"];

function Profile(props: { person: Person }) {
  return (
    <View class="flex-row gap-4">
      <Avatar name={props.person.name} />
      <View class="flex-1 gap-1">
        <Text class="text-sm font-semibold">{props.person.name}</Text>
        <Text class="text-xs text-muted-foreground">{props.person.handle}</Text>
        <Text class="text-sm">{props.person.about}</Text>
        <Text class="pt-1 text-xs text-muted-foreground">
          {props.person.joined}
        </Text>
      </View>
    </View>
  );
}

export function HoverCardOverview() {
  return (
    <HoverCard
      trigger={
        <Button variant="link">
          <Text>@ada</Text>
        </Button>
      }
    >
      <Profile person={people.ada} />
    </HoverCard>
  );
}`,
    rust: ``,
  },

  mentions: {
    tsx: `import { Text, View } from "nsh";
import { Avatar, HoverCard } from "nsh-ui";

const people = {
  ada: {
    name: "Ada Lovelace",
    handle: "@ada",
    about:
      "Writes the notes nobody else reads twice. Maps, engines and long footnotes.",
    joined: "Joined December 2021",
  },
  grace: {
    name: "Grace Hopper",
    handle: "@grace",
    about: "Compilers, nanoseconds and plain words for machines.",
    joined: "Joined March 2022",
  },
};

type Person = (typeof people)["ada"];

function Profile(props: { person: Person }) {
  return (
    <View class="flex-row gap-4">
      <Avatar name={props.person.name} />
      <View class="flex-1 gap-1">
        <Text class="text-sm font-semibold">{props.person.name}</Text>
        <Text class="text-xs text-muted-foreground">{props.person.handle}</Text>
        <Text class="text-sm">{props.person.about}</Text>
        <Text class="pt-1 text-xs text-muted-foreground">
          {props.person.joined}
        </Text>
      </View>
    </View>
  );
}

function Mention(props: { person: Person }) {
  return (
    <HoverCard
      trigger={
        <Text class="text-sm font-medium text-foreground underline">
          {props.person.handle}
        </Text>
      }
    >
      <Profile person={props.person} />
    </HoverCard>
  );
}

function LinkPreview() {
  return (
    <View class="gap-2">
      <View class="h-24 rounded-md bg-muted" />
      <Text class="text-sm font-semibold">Search, rebuilt: the design</Text>
      <Text class="text-sm text-muted-foreground">
        Why results come back in pages, how ranking is tuned, and what we left
        for later.
      </Text>
      <Text class="text-xs text-muted-foreground">docs.example.com</Text>
    </View>
  );
}

export function HoverCardMentions() {
  return (
    <View class="w-full sm:max-w-[560px] gap-3 rounded-lg border border-border p-4">
      <View class="flex-row flex-wrap items-center gap-x-3 gap-y-1">
        <Text class="text-sm text-muted-foreground">Reviewed by</Text>
        <Mention person={people.ada} />
        <Mention person={people.grace} />
      </View>
      <View class="flex-row flex-wrap items-center gap-x-3 gap-y-1">
        <Text class="text-sm text-muted-foreground">Notes</Text>
        <HoverCard
          placement="top"
          align="start"
          class="w-80"
          trigger={
            <Text class="text-sm font-medium text-foreground underline">
              Search, rebuilt: the design
            </Text>
          }
        >
          <LinkPreview />
        </HoverCard>
      </View>
    </View>
  );
}`,
    rust: ``,
  },

  sides: {
    tsx: `import { Text, View } from "nsh";
import { Button, HoverCard } from "nsh-ui";

const sides = ["top", "right", "bottom", "left"] as const;

const title = (s: string) => s[0].toUpperCase() + s.slice(1);

export function HoverCardSides() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      {sides.map((p) => (
        <HoverCard
          placement={p}
          class="w-44 p-3"
          trigger={
            <Button variant="outline">
              <Text>{title(p)}</Text>
            </Button>
          }
        >
          <Text class="text-sm">{\`Placed \${p}.\`}</Text>
        </HoverCard>
      ))}
    </View>
  );
}`,
    rust: ``,
  },

  delays: {
    tsx: `import { Text, View } from "nsh";
import { Avatar, Badge, HoverCard } from "nsh-ui";

const people = {
  ada: {
    name: "Ada Lovelace",
    handle: "@ada",
    about:
      "Writes the notes nobody else reads twice. Maps, engines and long footnotes.",
    joined: "Joined December 2021",
  },
  grace: {
    name: "Grace Hopper",
    handle: "@grace",
    about: "Compilers, nanoseconds and plain words for machines.",
    joined: "Joined March 2022",
  },
};

type Person = (typeof people)["ada"];

function Profile(props: { person: Person }) {
  return (
    <View class="flex-row gap-4">
      <Avatar name={props.person.name} />
      <View class="flex-1 gap-1">
        <Text class="text-sm font-semibold">{props.person.name}</Text>
        <Text class="text-xs text-muted-foreground">{props.person.handle}</Text>
        <Text class="text-sm">{props.person.about}</Text>
        <Text class="pt-1 text-xs text-muted-foreground">
          {props.person.joined}
        </Text>
      </View>
    </View>
  );
}

export function HoverCardDelays() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      {[
        { label: "At once", open: 0, close: 300 },
        { label: "Default", open: 600, close: 300 },
        { label: "Slow, stays", open: 1000, close: Infinity },
      ].map((d) => (
        <HoverCard
          openDelay={d.open}
          closeDelay={d.close}
          trigger={
            <Badge variant="secondary">
              <Text>{d.label}</Text>
            </Badge>
          }
        >
          <Profile person={people.grace} />
        </HoverCard>
      ))}
    </View>
  );
}`,
    rust: ``,
  },

  controlled: {
    tsx: `import { signal, Text, View } from "nsh";
import { Avatar, Button, HoverCard, Switch } from "nsh-ui";

const people = {
  ada: {
    name: "Ada Lovelace",
    handle: "@ada",
    about:
      "Writes the notes nobody else reads twice. Maps, engines and long footnotes.",
    joined: "Joined December 2021",
  },
  grace: {
    name: "Grace Hopper",
    handle: "@grace",
    about: "Compilers, nanoseconds and plain words for machines.",
    joined: "Joined March 2022",
  },
};

type Person = (typeof people)["ada"];

function Profile(props: { person: Person }) {
  return (
    <View class="flex-row gap-4">
      <Avatar name={props.person.name} />
      <View class="flex-1 gap-1">
        <Text class="text-sm font-semibold">{props.person.name}</Text>
        <Text class="text-xs text-muted-foreground">{props.person.handle}</Text>
        <Text class="text-sm">{props.person.about}</Text>
        <Text class="pt-1 text-xs text-muted-foreground">
          {props.person.joined}
        </Text>
      </View>
    </View>
  );
}

export function HoverCardControlled() {
  const open = signal(false);
  const reason = signal("—");
  return (
    <View class="flex-row flex-wrap items-center gap-6">
      <HoverCard
        open={open()}
        onOpenChange={(e) => {
          open.set(e.open);
          reason.set(e.reason);
        }}
        trigger={
          <Button variant="link">
            <Text>@grace</Text>
          </Button>
        }
      >
        <Profile person={people.grace} />
      </HoverCard>
      <Switch checked={open()} onChange={(e) => open.set(e.checked)}>
        <Text>Open</Text>
      </Switch>
    </View>
  );
}`,
    rust: ``,
  },
};
