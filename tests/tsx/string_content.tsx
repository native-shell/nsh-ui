// The parts that hold the app's own content, each with a string and with the
// same words in a `Text`; then strings beside elements, strings that follow
// a signal and strings longer than their box.
import { mount, signal, Text, View } from "nsh";
import {
  Alert, AlertAction, AlertDialogContent, AlertDialogHeader, AlertDialogMedia, Button, Card, CardAction, CardContent,
  CardFooter, CardHeader, DialogContent, DialogHeader, Empty, EmptyContent, EmptyHeader, EmptyMedia, Item, ItemActions,
  ItemContent, ItemFooter, ItemHeader, ItemMedia, Kbd, KbdGroup, PopoverHeader, ResizablePanel, ResizablePanelGroup,
  ScrollArea, SheetContent, SheetHeader, Tabs, TabsContent, ThemeScope,
} from "nsh-ui";

const next = signal(false);

const parts: [string, any][] = [
  ["Alert", Alert],
  ["AlertAction", AlertAction],
  ["AlertDialogContent", AlertDialogContent],
  ["AlertDialogHeader", AlertDialogHeader],
  ["AlertDialogMedia", AlertDialogMedia],
  ["Card", Card],
  ["CardHeader", CardHeader],
  ["CardContent", CardContent],
  ["CardFooter", CardFooter],
  ["DialogContent", DialogContent],
  ["DialogHeader", DialogHeader],
  ["Empty", Empty],
  ["EmptyHeader", EmptyHeader],
  ["EmptyMedia", EmptyMedia],
  ["EmptyContent", EmptyContent],
  ["Item", Item],
  ["ItemMedia", ItemMedia],
  ["ItemContent", ItemContent],
  ["ItemActions", ItemActions],
  ["ItemHeader", ItemHeader],
  ["ItemFooter", ItemFooter],
  ["KbdGroup", KbdGroup],
  ["PopoverHeader", PopoverHeader],
  ["ScrollArea", ScrollArea],
  ["SheetContent", SheetContent],
  ["SheetHeader", SheetHeader],
  ["ThemeScope", ThemeScope],
];

const Mark = (props: { testID: string }) => <View testID={props.testID} style={{ width: 12, height: 12 }} />;
const Box = ({ children }: { children: any }) => <View style={{ width: 200 }}>{children}</View>;

function App() {
  return (
    <View style={{ width: 600 }}>
      <Button onPress={() => next.set(true)}>Next</Button>

      {parts.map(([name, Part]) => (
        <View>
          <Part>{`in ${name}, a string`}</Part>
          <Part>
            <Text>{`in ${name}, a text`}</Text>
          </Part>
        </View>
      ))}
      <CardHeader>
        <CardAction>in CardAction, a string</CardAction>
      </CardHeader>
      <CardHeader>
        <CardAction>
          <Text>in CardAction, a text</Text>
        </CardAction>
      </CardHeader>
      <Tabs value="a">
        <TabsContent value="a">in TabsContent, a string</TabsContent>
        <TabsContent value="a">
          <Text>in TabsContent, a text</Text>
        </TabsContent>
      </Tabs>
      <View style={{ height: 60 }}>
        <ResizablePanelGroup>
          <ResizablePanel>in ResizablePanel, a string</ResizablePanel>
          <ResizablePanel>
            <Text>in ResizablePanel, a text</Text>
          </ResizablePanel>
        </ResizablePanelGroup>
      </View>
      <ScrollArea orientation="horizontal">in ScrollArea across, a string</ScrollArea>
      <ScrollArea orientation="horizontal">
        <Text>in ScrollArea across, a text</Text>
      </ScrollArea>
      <ScrollArea orientation="both">in ScrollArea both, a string</ScrollArea>
      <ScrollArea orientation="both">
        <Text>in ScrollArea both, a text</Text>
      </ScrollArea>

      <CardContent testID="mixed" class="gap-1">
        <Mark testID="first" />
        {next() ? "New words" : "Old words"}
        <Mark testID="last" />
        {next() ? <Mark testID="added" /> : null}
      </CardContent>
      <KbdGroup>
        <Kbd>Ctrl</Kbd>
        +
        <Kbd>B</Kbd>
      </KbdGroup>

      <Box>
        <CardContent>Every report of this project was saved a minute ago</CardContent>
        <CardFooter>Reports are kept for thirty days after a project ends</CardFooter>
        <Item>Everyone in this project can read the shared reports</Item>
        <ItemHeader>The reports that this project shared in the last week</ItemHeader>
        <ItemFooter>Last changed by the owner of this project on Monday</ItemFooter>
        <Empty>Nothing was found in the shared reports of this project</Empty>
        <EmptyContent>Ask the owner of this project to share a report with you</EmptyContent>
        <ScrollArea>The terms of this project apply to every shared report</ScrollArea>
      </Box>
    </View>
  );
}

mount(App);
