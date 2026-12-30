// Generated from `../pages/card.tsx` and `tests/samples/card.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  Input,
  type InputRef,
  Label,
} from "nsh-ui";

export function CardOverview() {
  const email = signal<InputRef>();
  const password = signal<InputRef>();
  const remember = signal(true);
  return (
    <Card class="w-full sm:max-w-[380px]">
      <CardHeader>
        <CardTitle>Sign in</CardTitle>
        <CardDescription>
          Enter your email below to sign in to your account.
        </CardDescription>
        <CardAction>
          {/* The button is taller than the title's line: centered on it, not below it. */}
          <Button variant="link" size="sm" class="-my-1.5 px-0">
            Sign up
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent class="gap-4">
        <View class="gap-2">
          <Label htmlFor={email()}>
            <Text>Email</Text>
          </Label>
          <Input
            ref={email}
            placeholder="m@example.com"
            accessibilityLabel="Email"
            autoComplete="email"
          />
        </View>
        <View class="gap-2">
          <View class="flex-row items-center justify-between">
            <Label htmlFor={password()}>
              <Text>Password</Text>
            </Label>
            <Button variant="link" size="xs" class="px-0">
              Forgot your password?
            </Button>
          </View>
          <Input
            ref={password}
            masked
            defaultValue="hunter22"
            accessibilityLabel="Password"
          />
        </View>
        <Checkbox
          checked={remember()}
          onChange={(e) => remember.set(e.checked)}
        >
          Remember me for 30 days
        </Checkbox>
      </CardContent>
      <CardFooter class="flex-col items-stretch gap-2">
        <Button>Sign in</Button>
        <Button variant="outline">Sign in with GitHub</Button>
      </CardFooter>
    </Card>
  );
}`,
    rust: ``,
  },

  figures: {
    tsx: `import { Text, View } from "nsh";
import {
  Badge,
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "nsh-ui";

const stats = [
  {
    title: "Total revenue",
    value: "$15,231.89",
    note: "+20.1% from last month",
    trend: "+20.1%",
  },
  {
    title: "Subscriptions",
    value: "+2,350",
    note: "+180.1% from last month",
    trend: "+180%",
  },
];

export function CardFigures() {
  return (
    <View class="flex-row flex-wrap items-center gap-4">
      {stats.map((s) => (
        <Card class="w-full sm:w-[260px]">
          <CardHeader>
            <CardDescription>
              <Text>{s.title}</Text>
            </CardDescription>
            <CardTitle class="text-2xl leading-none tabular-nums">
              <Text>{s.value}</Text>
            </CardTitle>
            <CardAction>
              <Badge variant="outline">
                <Text>{s.trend}</Text>
              </Badge>
            </CardAction>
          </CardHeader>
          <CardFooter>
            <Text class="text-xs text-muted-foreground">{s.note}</Text>
          </CardFooter>
        </Card>
      ))}
    </View>
  );
}`,
    rust: ``,
  },

  dividers: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Switch,
} from "nsh-ui";

const messages = [
  { title: "Your call has been confirmed.", time: "1 hour ago" },
  { title: "You have a new message.", time: "1 hour ago" },
  { title: "Your subscription is expiring soon.", time: "2 hours ago" },
];

export function CardDividers() {
  const push = signal(false);
  return (
    <Card class="w-full sm:max-w-[380px]">
      <CardHeader class="border-b border-border pb-6">
        <CardTitle>
          <Text>Notifications</Text>
        </CardTitle>
        <CardDescription>
          <Text>You have 3 unread messages.</Text>
        </CardDescription>
      </CardHeader>
      <CardContent class="gap-4">
        <View class="flex-row items-center gap-4 rounded-md border border-border p-4">
          <View class="flex-1 gap-1">
            <Text class="text-sm font-medium text-card-foreground">
              Push notifications
            </Text>
            <Text class="text-sm text-muted-foreground">
              Send notifications to this device.
            </Text>
          </View>
          <Switch
            checked={push()}
            onChange={(e) => push.set(e.checked)}
            accessibilityLabel="Push notifications"
          />
        </View>
        {messages.map((m) => (
          <View class="flex-row items-start gap-3">
            <View class="mt-1.5 size-2 rounded-full bg-primary" />
            <View class="flex-1 gap-1">
              <Text class="text-sm font-medium text-card-foreground">
                {m.title}
              </Text>
              <Text class="text-sm text-muted-foreground">{m.time}</Text>
            </View>
          </View>
        ))}
      </CardContent>
      <CardFooter class="border-t border-border pt-6">
        <Button class="flex-1" icon="check">
          <Text>Mark all as read</Text>
        </Button>
      </CardFooter>
    </Card>
  );
}`,
    rust: ``,
  },

  plain: {
    tsx: `import { Text, View } from "nsh";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "nsh-ui";

const projects = [
  { name: "acme-web", note: "Deployed 2 minutes ago" },
  { name: "acme-api", note: "Deployed yesterday" },
];

export function CardPlain() {
  return (
    <Card class="w-full sm:w-[260px]">
      <CardHeader>
        <CardTitle>
          <Text>Projects</Text>
        </CardTitle>
        <CardDescription>
          <Text>Two active.</Text>
        </CardDescription>
      </CardHeader>
      <CardContent class="gap-3">
        {projects.map((p) => (
          <View class="gap-0.5">
            <Text class="font-mono text-sm text-card-foreground">{p.name}</Text>
            <Text class="text-xs text-muted-foreground">{p.note}</Text>
          </View>
        ))}
      </CardContent>
    </Card>
  );
}`,
    rust: ``,
  },

  dense: {
    tsx: `import { Text, View } from "nsh";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ThemeScope,
} from "nsh-ui";

const projects = [
  { name: "acme-web", note: "Deployed 2 minutes ago" },
  { name: "acme-api", note: "Deployed yesterday" },
];

function ProjectsCard() {
  return (
    <Card class="w-full sm:w-[260px]">
      <CardHeader>
        <CardTitle>
          <Text>Projects</Text>
        </CardTitle>
        <CardDescription>
          <Text>Two active.</Text>
        </CardDescription>
      </CardHeader>
      <CardContent class="gap-3">
        {projects.map((p) => (
          <View class="gap-0.5">
            <Text class="font-mono text-sm text-card-foreground">{p.name}</Text>
            <Text class="text-xs text-muted-foreground">{p.note}</Text>
          </View>
        ))}
      </CardContent>
    </Card>
  );
}

export function CardDense() {
  return (
    <ThemeScope
      tokens={{ "card-shadow": 0, "card-padding": "16px", "card-gap": "12px" }}
    >
      <ProjectsCard />
    </ThemeScope>
  );
}`,
    rust: ``,
  },
};
