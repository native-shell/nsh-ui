// `Toggle` as the `trigger` of overlays from TSX: a popover's with a value
// of its own, a popover's whose toggle shows that it is open, a menu's, one
// disabled, and one a ref focuses.
import { mount, signal, Text, View, type ViewRef } from "nsh";
import { Button, DropdownMenu, DropdownMenuItem, Popover, Toggle } from "nsh-ui";

function App() {
  const log = signal("log");
  const note = (what: string) => log.set(`${log()} ${what}`);
  const on = signal(false);
  const open = signal(false);
  const toggle = signal<ViewRef | null>(null);
  return (
    <View style={{ paddingTop: 40, paddingLeft: 40, gap: 70, alignItems: "flex-start" }}>
      <Text>{log()}</Text>
      <Button testID="focus" onPress={() => toggle()?.focus()}>Focus</Button>
      <Popover
        onOpenChange={(e) => note(`${e.open}:${e.reason}`)}
        trigger={
          <Toggle
            ref={(r: ViewRef) => toggle.set(r)}
            testID="filter"
            pressed={on()}
            onChange={(e) => {
              on.set(e.pressed);
              note(`change:${e.pressed}`);
            }}
            onPress={() => note("press")}
          >
            Filter
          </Toggle>
        }
      >
        <Text>Filter options</Text>
        <Toggle testID="inside">Inside</Toggle>
      </Popover>
      <Popover
        open={open()}
        onOpenChange={(e) => open.set(e.open)}
        trigger={<Toggle testID="shows" pressed={open()} onChange={(e) => note(`shows:${e.pressed}`)}>Details</Toggle>}
      >
        <Text>The details</Text>
      </Popover>
      <DropdownMenu trigger={<Toggle testID="menu" onChange={(e) => note(`menu:${e.pressed}`)}>View</Toggle>}>
        <DropdownMenuItem>Compact</DropdownMenuItem>
      </DropdownMenu>
      <Popover trigger={<Toggle testID="disabled" disabled>Off</Toggle>}>
        <Text>Never shown</Text>
      </Popover>
    </View>
  );
}

mount(App);
