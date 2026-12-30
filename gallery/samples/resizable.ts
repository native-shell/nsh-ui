// Generated from `../pages/resizable.tsx` and `tests/samples/resizable.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { Text, View } from "nsh";
import { ResizablePanel, ResizablePanelGroup } from "nsh-ui";

function Pane(props: { label: string; class?: string }) {
  return (
    <View class={\`flex-1 items-center justify-center p-6 \${props.class ?? ""}\`}>
      <Text class="text-sm font-semibold text-foreground">{props.label}</Text>
    </View>
  );
}

const frame = "w-full overflow-hidden rounded-lg border border-border";

export function ResizableOverview() {
  return (
    <View class={\`\${frame} h-[320px] max-w-[560px] self-center\`}>
      <ResizablePanelGroup handleAccessibilityLabel="Sidebar width">
        <ResizablePanel preferredSize={180} minSize={120} maxSize={280}>
          <Pane label="Sidebar" />
        </ResizablePanel>
        <ResizablePanel>
          <ResizablePanelGroup
            axis="vertical"
            handleAccessibilityLabel="Output height"
          >
            <ResizablePanel>
              <Pane label="Editor" />
            </ResizablePanel>
            <ResizablePanel preferredSize={110} minSize={60}>
              <Pane label="Output" />
            </ResizablePanel>
          </ResizablePanelGroup>
        </ResizablePanel>
      </ResizablePanelGroup>
    </View>
  );
}`,
    rust: ``,
  },

  horizontal: {
    tsx: `import { Text, View } from "nsh";
import { ResizablePanel, ResizablePanelGroup } from "nsh-ui";

function Pane(props: { label: string; class?: string }) {
  return (
    <View class={\`flex-1 items-center justify-center p-6 \${props.class ?? ""}\`}>
      <Text class="text-sm font-semibold text-foreground">{props.label}</Text>
    </View>
  );
}

const frame = "w-full overflow-hidden rounded-lg border border-border";

export function ResizableHorizontal() {
  return (
    <View class={\`\${frame} h-[200px]\`}>
      <ResizablePanelGroup handleAccessibilityLabel="Width">
        <ResizablePanel>
          <Pane label="One" />
        </ResizablePanel>
        <ResizablePanel>
          <Pane label="Two" />
        </ResizablePanel>
      </ResizablePanelGroup>
    </View>
  );
}`,
    rust: ``,
  },

  vertical: {
    tsx: `import { Text, View } from "nsh";
import { ResizablePanel, ResizablePanelGroup } from "nsh-ui";

function Pane(props: { label: string; class?: string }) {
  return (
    <View class={\`flex-1 items-center justify-center p-6 \${props.class ?? ""}\`}>
      <Text class="text-sm font-semibold text-foreground">{props.label}</Text>
    </View>
  );
}

const frame = "w-full overflow-hidden rounded-lg border border-border";

export function ResizableVertical() {
  return (
    <View class={\`\${frame} h-[200px]\`}>
      <ResizablePanelGroup axis="vertical" handleAccessibilityLabel="Height">
        <ResizablePanel preferredSize={60} minSize={40}>
          <Pane label="Header" />
        </ResizablePanel>
        <ResizablePanel minSize={60}>
          <Pane label="Content" />
        </ResizablePanel>
      </ResizablePanelGroup>
    </View>
  );
}`,
    rust: ``,
  },

  keepingSizes: {
    tsx: `import { signal, Text, View } from "nsh";
import { ResizablePanel, ResizablePanelGroup } from "nsh-ui";

function Pane(props: { label: string; class?: string }) {
  return (
    <View class={\`flex-1 items-center justify-center p-6 \${props.class ?? ""}\`}>
      <Text class="text-sm font-semibold text-foreground">{props.label}</Text>
    </View>
  );
}

const frame = "w-full overflow-hidden rounded-lg border border-border";

export function ResizableKeepingSizes() {
  const sizes = signal("Drag a handle");
  return (
    <View class="w-full gap-3">
      <View class={\`\${frame} h-[160px]\`}>
        <ResizablePanelGroup
          handleThumb
          handleAccessibilityLabel="Column width"
          onResize={({ sizes: s }) =>
            sizes.set(s.map((n) => Math.round(n)).join(" · "))
          }
        >
          <ResizablePanel minSize={80}>
            <Pane label="A" />
          </ResizablePanel>
          <ResizablePanel minSize={80}>
            <Pane label="B" />
          </ResizablePanel>
          <ResizablePanel minSize={80}>
            <Pane label="C" />
          </ResizablePanel>
        </ResizablePanelGroup>
      </View>
      <Text class="text-sm tabular-nums text-muted-foreground">{sizes()}</Text>
    </View>
  );
}`,
    rust: ``,
  },

  locked: {
    tsx: `import { Text, View } from "nsh";
import { ResizablePanel, ResizablePanelGroup } from "nsh-ui";

function Pane(props: { label: string; class?: string }) {
  return (
    <View class={\`flex-1 items-center justify-center p-6 \${props.class ?? ""}\`}>
      <Text class="text-sm font-semibold text-foreground">{props.label}</Text>
    </View>
  );
}

const frame = "w-full overflow-hidden rounded-lg border border-border";

export function ResizableLocked() {
  return (
    <View class={\`\${frame} h-[160px]\`}>
      <ResizablePanelGroup
        handleClass="w-[3px] bg-muted"
        handleAccessibilityLabel="Width"
      >
        <ResizablePanel>
          <Pane label="One" />
        </ResizablePanel>
        <ResizablePanel>
          <Pane label="Two" class="bg-muted/40" />
        </ResizablePanel>
      </ResizablePanelGroup>
    </View>
  );
}`,
    rust: ``,
  },

  disabled: {
    tsx: `import { Text, View } from "nsh";
import { ResizablePanel, ResizablePanelGroup } from "nsh-ui";

function Pane(props: { label: string; class?: string }) {
  return (
    <View class={\`flex-1 items-center justify-center p-6 \${props.class ?? ""}\`}>
      <Text class="text-sm font-semibold text-foreground">{props.label}</Text>
    </View>
  );
}

const frame = "w-full overflow-hidden rounded-lg border border-border";

export function ResizableDisabled() {
  return (
    <View class={\`\${frame} h-[160px]\`}>
      <ResizablePanelGroup
        disabled
        handleThumb
        handleAccessibilityLabel="Width"
      >
        <ResizablePanel preferredSize={120}>
          <Pane label="Fixed" />
        </ResizablePanel>
        <ResizablePanel>
          <Pane label="Rest" />
        </ResizablePanel>
      </ResizablePanelGroup>
    </View>
  );
}`,
    rust: ``,
  },
};
