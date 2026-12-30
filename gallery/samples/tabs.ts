// Generated from `../pages/tabs.tsx` and `tests/samples/tabs.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { Text, View } from "nsh";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "nsh-ui";

export function TabsOverview() {
  return (
    <Tabs defaultValue="account" class="w-full sm:max-w-[400px] gap-3">
      <TabsList accessibilityLabel="Settings">
        <TabsTrigger value="account">
          <Text>Account</Text>
        </TabsTrigger>
        <TabsTrigger value="password">
          <Text>Password</Text>
        </TabsTrigger>
      </TabsList>
      <TabsContent value="account">
        <Card>
          <CardHeader>
            <CardTitle>
              <Text>Account</Text>
            </CardTitle>
            <CardDescription>
              <Text>
                Make changes to your account here. Click save when you're done.
              </Text>
            </CardDescription>
          </CardHeader>
          <CardContent class="gap-4">
            <View class="gap-2">
              <Label>
                <Text>Name</Text>
              </Label>
              <Input defaultValue="Pedro Duarte" accessibilityLabel="Name" />
            </View>
            <View class="gap-2">
              <Label>
                <Text>Username</Text>
              </Label>
              <Input defaultValue="@peduarte" accessibilityLabel="Username" />
            </View>
          </CardContent>
          <CardFooter>
            <Button>
              <Text>Save changes</Text>
            </Button>
          </CardFooter>
        </Card>
      </TabsContent>
      <TabsContent value="password">
        <Card>
          <CardHeader>
            <CardTitle>
              <Text>Password</Text>
            </CardTitle>
            <CardDescription>
              <Text>
                Change your password here. After saving, you'll be logged out.
              </Text>
            </CardDescription>
          </CardHeader>
          <CardContent class="gap-4">
            <View class="gap-2">
              <Label>
                <Text>Current password</Text>
              </Label>
              <Input masked accessibilityLabel="Current password" />
            </View>
            <View class="gap-2">
              <Label>
                <Text>New password</Text>
              </Label>
              <Input masked accessibilityLabel="New password" />
            </View>
          </CardContent>
          <CardFooter>
            <Button>
              <Text>Save password</Text>
            </Button>
          </CardFooter>
        </Card>
      </TabsContent>
    </Tabs>
  );
}`,
    rust: ``,
  },

  variants: {
    tsx: `import { Text, View } from "nsh";
import { Tabs, TabsList, TabsTrigger, type TabsVariant } from "nsh-ui";

const variants: TabsVariant[] = ["default", "line", "outline"];

const ranges = ["Day", "Week", "Month", "Year"];

export function TabsVariants() {
  return (
    <View class="items-center gap-6">
      {variants.map((variant) => (
        <Tabs defaultValue="week">
          <TabsList variant={variant} accessibilityLabel={\`Range, \${variant}\`}>
            {ranges.map((r) => (
              <TabsTrigger value={r.toLowerCase()}>
                <Text>{r}</Text>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      ))}
    </View>
  );
}`,
    rust: ``,
  },

  fillingRow: {
    tsx: `import { Text } from "nsh";
import { Tabs, TabsList, TabsTrigger, ThemeScope } from "nsh-ui";

export function TabsFillingRow() {
  return (
    <ThemeScope tokens={{ "tabs-list-fill": 1 }}>
      <Tabs defaultValue="following">
        <TabsList accessibilityLabel="Feed, filled">
          <TabsTrigger value="following">
            <Text>Following</Text>
          </TabsTrigger>
          <TabsTrigger value="mine">
            <Text>Mine</Text>
          </TabsTrigger>
        </TabsList>
      </Tabs>
    </ThemeScope>
  );
}`,
    rust: ``,
  },

  sizes: {
    tsx: `import { Text, View } from "nsh";
import { Button, type Size, Tabs, TabsList, TabsTrigger } from "nsh-ui";

const sizes: Size[] = ["xs", "sm", "md", "lg"];

const ranges = ["Day", "Week", "Month", "Year"];

export function TabsSizes() {
  return (
    <View class="gap-4">
      {sizes.map((size) => (
        <View class="flex-row flex-wrap items-center gap-3">
          <Tabs defaultValue="week">
            <TabsList size={size} accessibilityLabel={\`Range, \${size}\`}>
              {ranges.map((r) => (
                <TabsTrigger value={r.toLowerCase()}>
                  <Text>{r}</Text>
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <Button size={size} variant="outline">
            <Text>Export</Text>
          </Button>
        </View>
      ))}
    </View>
  );
}`,
    rust: ``,
  },

  metric: {
    tsx: `import { signal, Text, View } from "nsh";
import { Tabs, TabsList, TabsTrigger } from "nsh-ui";

export function TabsMetric() {
  const queue = signal("pending");
  const queues = [
    { value: "pending", label: "Pending", count: "128" },
    { value: "today", label: "Resolved today", count: "56" },
    { value: "overdue", label: "Overdue", count: "3" },
  ];
  return (
    <View class="w-full sm:max-w-[560px] gap-3 self-center">
      <Tabs value={queue()} onChange={(e) => queue.set(e.value)}>
        <TabsList variant="metric" accessibilityLabel="Queues">
          {queues.map((q) => (
            <TabsTrigger value={q.value} count={q.count}>
              <Text>{q.label}</Text>
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <Text class="text-sm text-muted-foreground">
        Showing: {queues.find((q) => q.value === queue())?.label}
      </Text>
    </View>
  );
}`,
    rust: ``,
  },

  countSegmentedList: {
    tsx: `import { Text } from "nsh";
import { Tabs, TabsList, TabsTrigger } from "nsh-ui";

export function TabsCountSegmentedList() {
  return (
    <Tabs defaultValue="all">
      <TabsList accessibilityLabel="Tickets">
        <TabsTrigger value="all" count="128">
          <Text>All</Text>
        </TabsTrigger>
        <TabsTrigger value="review" count="12">
          <Text>In review</Text>
        </TabsTrigger>
        <TabsTrigger value="approved" count="98">
          <Text>Approved</Text>
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}`,
    rust: ``,
  },

  projectTabs: {
    tsx: `import { Text, View } from "nsh";
import { Badge, Tabs, TabsContent, TabsList, TabsTrigger } from "nsh-ui";

export function TabsProjectTabs() {
  return (
    <Tabs defaultValue="overview" class="w-full gap-4">
      <TabsList variant="line" overflow="scroll" accessibilityLabel="Project">
        <TabsTrigger value="overview" icon="layout-dashboard">
          <Text>Overview</Text>
        </TabsTrigger>
        <TabsTrigger value="activity" icon="activity">
          <Text>Activity</Text>
        </TabsTrigger>
        <TabsTrigger value="settings" icon="settings">
          <Text>Settings</Text>
        </TabsTrigger>
        <TabsTrigger value="billing" disabled>
          <Text>Billing</Text>
        </TabsTrigger>
      </TabsList>
      <TabsContent value="overview">
        <View class="gap-1">
          <Text class="text-2xl font-semibold tabular-nums text-foreground">
            99.98%
          </Text>
          <Text class="text-sm text-muted-foreground">
            Uptime over the last 30 days.
          </Text>
        </View>
      </TabsContent>
      <TabsContent value="activity">
        <View class="flex-row items-center gap-2">
          <Badge variant="secondary">
            <Text>Ready</Text>
          </Badge>
          <Text class="text-sm text-muted-foreground">
            Olivia deployed main 2 minutes ago.
          </Text>
        </View>
      </TabsContent>
      <TabsContent value="settings">
        <Text class="text-sm text-muted-foreground">
          Domains, environment variables and build settings.
        </Text>
      </TabsContent>
    </Tabs>
  );
}`,
    rust: ``,
  },

  files: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Button,
  Tabs,
  TabsClose,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "nsh-ui";

const files = ["Report.pdf", "Notes.md", "Budget.xlsx", "Roadmap.key"];

export function TabsFiles() {
  const open = signal(files);
  const tab = signal<string | null>(files[0]);
  const close = (name: string) => {
    const list = open();
    const at = list.indexOf(name);
    const rest = list.filter((f) => f !== name);
    open.set(rest);
    if (tab() === name) tab.set(rest[Math.min(at, rest.length - 1)] ?? null);
  };
  return (
    <View class="gap-4">
      <Tabs value={tab()} onChange={(e) => tab.set(e.value)} class="w-full">
        <TabsList
          variant="enclosed"
          overflow="scroll"
          accessibilityLabel="Open files"
          class="w-full"
        >
          {open().map((name) => (
            <TabsTrigger value={name} onClose={() => close(name)}>
              <Text>{name}</Text>
              <TabsClose accessibilityLabel={\`Close \${name}\`} />
            </TabsTrigger>
          ))}
        </TabsList>
        {open().map((name) => (
          <TabsContent value={name} class="border border-t-0 border-border p-4">
            <Text class="text-sm text-muted-foreground">{\`The contents of \${name}.\`}</Text>
          </TabsContent>
        ))}
      </Tabs>
      <View class="flex-row justify-end">
        <Button
          variant="outline"
          size="sm"
          disabled={open().length === files.length}
          onPress={() => {
            open.set(files);
            tab.set(files[0]);
          }}
        >
          <Text>Reopen all</Text>
        </Button>
      </View>
    </View>
  );
}`,
    rust: ``,
  },

  filter: {
    tsx: `import { signal, Text, View } from "nsh";
import { Tabs, TabsList, TabsTrigger } from "nsh-ui";

const statuses = ["All", "Open", "Closed"];

const issues = [
  { title: "Crash on launch", open: true },
  { title: "Typo in settings", open: false },
  { title: "Slow search", open: true },
];

export function TabsFilter() {
  const status = signal("all");
  const shown = () =>
    issues.filter(
      (i) => status() === "all" || i.open === (status() === "open"),
    );
  return (
    <View class="gap-4">
      <Tabs
        value={status()}
        onChange={(e) => status.set(e.value)}
        class="gap-3"
      >
        <TabsList role="radiogroup" accessibilityLabel="Status">
          {statuses.map((s) => (
            <TabsTrigger value={s.toLowerCase()}>
              <Text>{s}</Text>
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <View class="gap-1">
        {shown().map((i) => (
          <Text class="text-sm text-foreground">{i.title}</Text>
        ))}
      </View>
    </View>
  );
}`,
    rust: ``,
  },

  scrolling: {
    tsx: `import { signal, Text, View } from "nsh";
import { Tabs, TabsList, TabsTrigger } from "nsh-ui";

const sections = [
  "Overview",
  "Analytics",
  "Reports",
  "Notifications",
  "Settings",
  "Billing",
  "Members",
  "Integrations",
];

export function TabsScrolling() {
  const tab = signal("overview");
  return (
    <View class="gap-4">
      <View class="w-full max-w-md">
        <Tabs value={tab()} onChange={(e) => tab.set(e.value)}>
          <TabsList
            overflow="scroll"
            variant="outline"
            accessibilityLabel="Sections, scrolling"
          >
            {sections.map((s) => (
              <TabsTrigger value={s.toLowerCase()}>{s}</TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </View>
      <Text class="text-sm text-muted-foreground">{\`Selected: \${tab()}\`}</Text>
    </View>
  );
}`,
    rust: ``,
  },

  overflow: {
    tsx: `import { signal, Text, View } from "nsh";
import { Tabs, TabsList, TabsTrigger, type TabsVariant } from "nsh-ui";

const sections = [
  "Overview",
  "Analytics",
  "Reports",
  "Notifications",
  "Settings",
  "Billing",
  "Members",
  "Integrations",
];

export function TabsOverflow() {
  const tab = signal("overview");
  return (
    <View class="gap-4">
      <View class="w-full max-w-md gap-4">
        {(["line", "outline"] as TabsVariant[]).map((variant) => (
          <Tabs value={tab()} onChange={(e) => tab.set(e.value)}>
            <TabsList
              overflow="menu"
              variant={variant}
              accessibilityLabel={\`Sections, \${variant}\`}
            >
              {sections.map((s) => (
                <TabsTrigger value={s.toLowerCase()} textValue={s}>
                  {s}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        ))}
      </View>
      <Text class="text-sm text-muted-foreground">{\`Selected: \${tab()}\`}</Text>
    </View>
  );
}`,
    rust: ``,
  },

  settings: {
    tsx: `import { signal, Text, View } from "nsh";
import { Switch, Tabs, TabsContent, TabsList, TabsTrigger } from "nsh-ui";

function Setting(props: { label: string; on?: boolean }) {
  const on = signal(props.on ?? false);
  return (
    <View class="h-8 justify-center">
      <Switch checked={on()} onChange={(e) => on.set(e.checked)}>
        <Text>{props.label}</Text>
      </Switch>
    </View>
  );
}

export function TabsSettings() {
  return (
    <Tabs defaultValue="general" orientation="vertical" class="gap-6">
      <TabsList variant="line" accessibilityLabel="Settings sections">
        <TabsTrigger value="general">
          <Text>General</Text>
        </TabsTrigger>
        <TabsTrigger value="notifications">
          <Text>Notifications</Text>
        </TabsTrigger>
        <TabsTrigger value="security">
          <Text>Security</Text>
        </TabsTrigger>
      </TabsList>
      <TabsContent value="general" class="flex-1">
        <Setting label="Compact sidebar" />
      </TabsContent>
      <TabsContent value="notifications" class="flex-1">
        <Setting label="Email me about mentions" on />
      </TabsContent>
      <TabsContent value="security" class="flex-1">
        <Setting label="Two-factor authentication" on />
      </TabsContent>
    </Tabs>
  );
}`,
    rust: ``,
  },

  wizard: {
    tsx: `import { signal, Text, View } from "nsh";
import { Button, Tabs, TabsContent, TabsList, TabsTrigger } from "nsh-ui";

const steps = [
  {
    value: "details",
    title: "Details",
    body: "Name the project and pick its region.",
  },
  { value: "team", title: "Team", body: "Invite the people who deploy it." },
  {
    value: "deploy",
    title: "Deploy",
    body: "Connect a repository and ship the first build.",
  },
];

export function TabsWizard() {
  const step = signal(0);
  return (
    <View class="gap-4">
      <Tabs
        value={steps[step()].value}
        onChange={(e) => step.set(steps.findIndex((s) => s.value === e.value))}
        class="gap-4"
      >
        <TabsList variant="line" accessibilityLabel="Steps">
          {steps.map((s, i) => (
            <TabsTrigger value={s.value}>
              <Text>{\`\${i + 1}. \${s.title}\`}</Text>
            </TabsTrigger>
          ))}
        </TabsList>
        {steps.map((s) => (
          <TabsContent value={s.value}>
            <Text class="text-sm text-muted-foreground">{s.body}</Text>
          </TabsContent>
        ))}
      </Tabs>
      <View class="flex-row justify-end gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={step() === 0}
          onPress={() => step.set(step() - 1)}
        >
          <Text>Back</Text>
        </Button>
        <Button
          size="sm"
          disabled={step() === steps.length - 1}
          onPress={() => step.set(step() + 1)}
        >
          <Text>Next</Text>
        </Button>
      </View>
    </View>
  );
}`,
    rust: ``,
  },
};
