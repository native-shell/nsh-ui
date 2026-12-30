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
    rust: `use nsh_base::theme;
use nsh_core::{geometry::Axis, prelude::*};
use nsh_ui::{resizable_panel, resizable_panel_group};

fn pane(label: &'static str) -> View {
    view().flex_1().items_center().justify_center().p_6().child(
        text(label)
            .text_sm()
            .font_weight(FontWeight::SEMIBOLD)
            .text_color(move || theme().foreground),
    )
}

fn frame() -> View {
    view()
        .w_full()
        .overflow_hidden()
        .rounded_lg()
        .border_1()
        .border_color(move || theme().border)
}

#[component]
pub fn ResizableOverview() -> impl IntoElement {
    frame().h(px(320.0)).max_w(px(560.0)).self_center().child(
        resizable_panel_group()
            .handle_accessibility_label("Sidebar width")
            .child(
                resizable_panel()
                    .preferred_size(px(180.0))
                    .min_size(px(120.0))
                    .max_size(px(280.0))
                    .child(pane("Sidebar")),
            )
            .child(
                resizable_panel().child(
                    resizable_panel_group()
                        .axis(Axis::Vertical)
                        .handle_accessibility_label("Output height")
                        .child(resizable_panel().child(pane("Editor")))
                        .child(
                            resizable_panel()
                                .preferred_size(px(110.0))
                                .min_size(px(60.0))
                                .child(pane("Output")),
                        ),
                ),
            ),
    )
}`,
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
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{resizable_panel, resizable_panel_group};

fn pane(label: &'static str) -> View {
    view().flex_1().items_center().justify_center().p_6().child(
        text(label)
            .text_sm()
            .font_weight(FontWeight::SEMIBOLD)
            .text_color(move || theme().foreground),
    )
}

fn frame() -> View {
    view()
        .w_full()
        .overflow_hidden()
        .rounded_lg()
        .border_1()
        .border_color(move || theme().border)
}

#[component]
pub fn ResizableHorizontal() -> impl IntoElement {
    frame().h(px(200.0)).child(
        resizable_panel_group()
            .handle_accessibility_label("Width")
            .child(resizable_panel().child(pane("One")))
            .child(resizable_panel().child(pane("Two"))),
    )
}`,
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
    rust: `use nsh_base::theme;
use nsh_core::{geometry::Axis, prelude::*};
use nsh_ui::{resizable_panel, resizable_panel_group};

fn pane(label: &'static str) -> View {
    view().flex_1().items_center().justify_center().p_6().child(
        text(label)
            .text_sm()
            .font_weight(FontWeight::SEMIBOLD)
            .text_color(move || theme().foreground),
    )
}

fn frame() -> View {
    view()
        .w_full()
        .overflow_hidden()
        .rounded_lg()
        .border_1()
        .border_color(move || theme().border)
}

#[component]
pub fn ResizableVertical() -> impl IntoElement {
    frame().h(px(200.0)).child(
        resizable_panel_group()
            .axis(Axis::Vertical)
            .handle_accessibility_label("Height")
            .child(
                resizable_panel()
                    .preferred_size(px(60.0))
                    .min_size(px(40.0))
                    .child(pane("Header")),
            )
            .child(resizable_panel().min_size(px(60.0)).child(pane("Content"))),
    )
}`,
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
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{resizable_panel, resizable_panel_group};

fn pane(label: &'static str) -> View {
    view().flex_1().items_center().justify_center().p_6().child(
        text(label)
            .text_sm()
            .font_weight(FontWeight::SEMIBOLD)
            .text_color(move || theme().foreground),
    )
}

fn frame() -> View {
    view()
        .w_full()
        .overflow_hidden()
        .rounded_lg()
        .border_1()
        .border_color(move || theme().border)
}

#[component]
pub fn ResizableKeepingSizes() -> impl IntoElement {
    let sizes = signal(SharedString::from("Drag a handle"));
    let show = move |now: &Vec<Points>| {
        let now: Vec<_> =
            now.iter().map(|size| size.0.round().to_string()).collect();
        sizes.set(now.join(" · ").into());
    };
    view()
        .w_full()
        .gap_3()
        .child(
            frame().h(px(160.0)).child(
                resizable_panel_group()
                    .handle_thumb(true)
                    .handle_accessibility_label("Column width")
                    .on_resize(show)
                    .children(["A", "B", "C"].map(|label| {
                        resizable_panel().min_size(px(80.0)).child(pane(label))
                    })),
            ),
        )
        .child(
            text(sizes)
                .text_sm()
                .tabular_nums()
                .text_color(move || theme().muted_foreground),
        )
}`,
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
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{resizable_panel, resizable_panel_group};

fn pane(label: &'static str) -> View {
    view().flex_1().items_center().justify_center().p_6().child(
        text(label)
            .text_sm()
            .font_weight(FontWeight::SEMIBOLD)
            .text_color(move || theme().foreground),
    )
}

fn frame() -> View {
    view()
        .w_full()
        .overflow_hidden()
        .rounded_lg()
        .border_1()
        .border_color(move || theme().border)
}

#[component]
pub fn ResizableLocked() -> impl IntoElement {
    frame().h(px(160.0)).child(
        resizable_panel_group()
            .handle_class("w-[3px] bg-muted")
            .handle_accessibility_label("Width")
            .child(resizable_panel().child(pane("One")))
            .child(
                resizable_panel()
                    .child(pane("Two").bg(move || theme().muted.opacity(0.4))),
            ),
    )
}`,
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
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{resizable_panel, resizable_panel_group};

fn pane(label: &'static str) -> View {
    view().flex_1().items_center().justify_center().p_6().child(
        text(label)
            .text_sm()
            .font_weight(FontWeight::SEMIBOLD)
            .text_color(move || theme().foreground),
    )
}

fn frame() -> View {
    view()
        .w_full()
        .overflow_hidden()
        .rounded_lg()
        .border_1()
        .border_color(move || theme().border)
}

#[component]
pub fn ResizableDisabled() -> impl IntoElement {
    frame().h(px(160.0)).child(
        resizable_panel_group()
            .disabled(true)
            .handle_thumb(true)
            .handle_accessibility_label("Width")
            .child(
                resizable_panel()
                    .preferred_size(px(120.0))
                    .child(pane("Fixed")),
            )
            .child(resizable_panel().child(pane("Rest"))),
    )
}`,
  },
};
