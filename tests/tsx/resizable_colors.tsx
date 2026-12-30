// The color of the words in a `ResizablePanel` that have none of their own:
// on the page, with the app's color, in nested groups, in a card, a dialog
// and scopes; and that of the library's parts among them.
import { mount, Text, View } from "nsh";
import {
  Card, CardContent, Dialog, DialogContent, DialogTitle, Icon, Item, ResizablePanel, ResizablePanelGroup, ThemeScope,
} from "nsh-ui";

type Look = { class?: string; style?: { color: string } };

const Panel = (props: Look & { group?: Look; children?: JSX.Element }) => (
  <View style={{ height: 40 }}>
    <ResizablePanelGroup class={props.group?.class} style={props.group?.style}>
      <ResizablePanel class={props.class} style={props.style}>{props.children}</ResizablePanel>
    </ResizablePanelGroup>
  </View>
);

const colors = { foreground: { light: "#7c3aed", dark: "#16a34a" } };

function App() {
  return (
    <View style={{ flexDirection: "row" }}>
      <View style={{ width: 400 }}>
        <Panel><Text>On the page</Text></Panel>
        <Panel>A string on the page</Panel>
        <Panel group={{ class: "text-[#e11d48]" }}><Text>By the group's class</Text></Panel>
        <Panel group={{ style: { color: "#e11d48" } }}><Text>By the group's style</Text></Panel>
        <Panel class="text-[#e11d48]"><Text>By the panel's class</Text></Panel>
        <Panel style={{ color: "#e11d48" }}><Text>By the panel's style</Text></Panel>
        <Panel><Text class="text-[#e11d48]">By its Text</Text></Panel>
        <View class="text-[#e11d48]">
          <Panel><Text>In a colored View</Text></Panel>
        </View>
        <Panel>
          <View class="text-[#e11d48]"><Text>Around a colored View</Text></View>
        </Panel>

        <Panel><Panel><Text>In a nested group</Text></Panel></Panel>
        <Panel class="text-[#e11d48]"><Panel><Text>Nested in a colored panel</Text></Panel></Panel>
        <Panel class="text-[#e11d48]">
          <Panel group={{ class: "text-[#2563eb]" }}><Text>Nested, by its own group</Text></Panel>
        </Panel>
      </View>

      <View style={{ width: 400 }}>
        <ThemeScope tokens={{ "card-foreground": "#2563eb" }}>
          <Card><CardContent><Panel><Text>In a card</Text></Panel></CardContent></Card>
        </ThemeScope>
        <ThemeScope tokens={{ "dialog-foreground": "#0891b2" }}>
          <Dialog defaultOpen>
            <DialogContent>
              <DialogTitle>Title</DialogTitle>
              <Panel><Text>In a dialog</Text></Panel>
            </DialogContent>
          </Dialog>
        </ThemeScope>
        <ThemeScope appearance="dark" tokens={colors}>
          <Panel><Text>In a scope</Text></Panel>
          <ThemeScope appearance="light">
            <Panel><Text>In the inner scope</Text></Panel>
          </ThemeScope>
        </ThemeScope>
        <Panel>
          <ThemeScope appearance="dark" tokens={colors}>
            <Panel><Text>Nested in a scope in a panel</Text></Panel>
          </ThemeScope>
        </Panel>
        <Panel>
          <ThemeScope appearance="dark" tokens={colors} surface>
            <Panel><Text>Nested in a surface in a panel</Text></Panel>
          </ThemeScope>
        </Panel>

        <Panel class="text-[#e11d48]"><Icon testID="panel-icon" name="check" /></Panel>
        <Panel>
          <ThemeScope appearance="dark" tokens={colors}>
            <Icon testID="scope-icon" name="check" />
            <Item><Text>An item in a scope in a panel</Text></Item>
          </ThemeScope>
        </Panel>
      </View>
    </View>
  );
}

mount(App);
