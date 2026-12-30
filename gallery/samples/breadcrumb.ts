// Generated from `../pages/breadcrumb.tsx` and `tests/samples/breadcrumb.rs` by `website/scripts/samples.ts`.

export default {
  slash: {
    tsx: `import { Text } from "nsh";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "nsh-ui";

export function BreadcrumbSlash() {
  return (
    <Breadcrumb accessibilityLabel="Docs, with slashes">
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="/">
            <Text>Home</Text>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator>
          <Text>/</Text>
        </BreadcrumbSeparator>
        <BreadcrumbItem>
          <BreadcrumbLink href="/docs">
            <Text>Docs</Text>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator>
          <Text>/</Text>
        </BreadcrumbSeparator>
        <BreadcrumbItem>
          <BreadcrumbPage>
            <Text>Themes</Text>
          </BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}`,
    rust: ``,
  },

  icon: {
    tsx: `import { Text } from "nsh";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Icon,
} from "nsh-ui";

export function BreadcrumbIcon() {
  return (
    <Breadcrumb accessibilityLabel="Dashboard, with an icon">
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="/" accessibilityLabel="Dashboard">
            <Icon name="layout-dashboard" />
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="/team">
            <Icon name="user" />
            <Text>Team</Text>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>
            <Text>Settings</Text>
          </BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}`,
    rust: ``,
  },

  longTrail: {
    tsx: `import { Text, View } from "nsh";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "nsh-ui";

export function BreadcrumbLongTrail() {
  return (
    <View class="w-full sm:max-w-[300px] self-center">
      <Breadcrumb accessibilityLabel="A long trail">
        <BreadcrumbList>
          {[
            "Organization",
            "Engineering",
            "Platform",
            "Design system",
            "Components",
          ].flatMap((level, i) => [
            <BreadcrumbItem>
              <BreadcrumbLink href={\`/\${i}\`}>
                <Text>{level}</Text>
              </BreadcrumbLink>
            </BreadcrumbItem>,
            <BreadcrumbSeparator />,
          ])}
          <BreadcrumbItem>
            <BreadcrumbPage>
              <Text>Breadcrumb</Text>
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    </View>
  );
}`,
    rust: ``,
  },

  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
} from "nsh-ui";

const folders = ["Home", "Projects", "Website", "Assets", "Icons"];

const pathOf = (depth: number) =>
  "/" +
  folders
    .slice(1, depth + 1)
    .map((f) => f.toLowerCase())
    .join("/");

export function BreadcrumbOverview() {
  const depth = signal(folders.length - 1);
  return (
    <View class="w-full sm:max-w-[520px] self-center gap-4">
      <Breadcrumb accessibilityLabel="Folders">
        <BreadcrumbList>
          {folders.slice(0, depth() + 1).flatMap((folder, i) =>
            i < depth()
              ? [
                  <BreadcrumbItem>
                    <BreadcrumbLink
                      href={pathOf(i)}
                      onOpen={() => depth.set(i)}
                    >
                      <Text>{folder}</Text>
                    </BreadcrumbLink>
                  </BreadcrumbItem>,
                  <BreadcrumbSeparator />,
                ]
              : [
                  <BreadcrumbItem>
                    <BreadcrumbPage>
                      <Text>{folder}</Text>
                    </BreadcrumbPage>
                  </BreadcrumbItem>,
                ],
          )}
        </BreadcrumbList>
      </Breadcrumb>
      <View class="gap-1 rounded-lg border border-border px-4 py-3">
        <Text class="text-sm font-medium text-foreground">
          {folders[depth()]}
        </Text>
        <Text class="text-xs text-muted-foreground">{pathOf(depth())}</Text>
      </View>
      <Button
        variant="outline"
        size="sm"
        class="self-start"
        onPress={() => depth.set(folders.length - 1)}
      >
        <Text>Back to Icons</Text>
      </Button>
    </View>
  );
}`,
    rust: ``,
  },

  collapsed: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  DropdownMenu,
  DropdownMenuItem,
} from "nsh-ui";

export function BreadcrumbCollapsed() {
  const opened = signal("");
  return (
    <View class="w-full sm:max-w-[520px] self-center gap-3">
      <Breadcrumb accessibilityLabel="Docs">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/" onOpen={({ href }) => opened.set(href)}>
              <Text>Home</Text>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <DropdownMenu
              trigger={
                <Button
                  variant="ghost"
                  size="xs"
                  iconOnly
                  accessibilityLabel="Show more levels"
                >
                  <BreadcrumbEllipsis />
                </Button>
              }
            >
              <DropdownMenuItem onSelect={() => opened.set("/docs")}>
                <Text>Documentation</Text>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => opened.set("/docs/themes")}>
                <Text>Themes</Text>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => opened.set("/docs/github")}>
                <Text>GitHub</Text>
              </DropdownMenuItem>
            </DropdownMenu>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink
              href="/docs/components"
              onOpen={({ href }) => opened.set(href)}
            >
              <Text>Components</Text>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>
              <Text>Breadcrumb</Text>
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <Text class="text-xs text-muted-foreground">
        {opened()
          ? \`Opened \${opened()}\`
          : "Press a link or a level in the menu."}
      </Text>
    </View>
  );
}`,
    rust: ``,
  },

  menu: {
    tsx: `import { signal } from "nsh";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  DropdownMenu,
  DropdownMenuItem,
  Icon,
} from "nsh-ui";

export function BreadcrumbMenu() {
  const section = signal("Components");
  return (
    <Breadcrumb accessibilityLabel="Docs, with a menu">
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="/">Home</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <DropdownMenu
            trigger={
              <BreadcrumbLink>
                {section()}
                <Icon name="chevron-down" />
              </BreadcrumbLink>
            }
          >
            {["Components", "Themes", "Guides"].map((name) => (
              <DropdownMenuItem onSelect={() => section.set(name)}>
                {name}
              </DropdownMenuItem>
            ))}
          </DropdownMenu>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Overview</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}`,
    rust: ``,
  },
};
