// `InputGroupButton` as the `trigger` of overlays from TSX: a popover's and
// a menu's in a field's addon, one disabled, and one a ref focuses.
import { mount, signal, Text, View, type ViewRef } from "nsh";
import { Button, DropdownMenu, DropdownMenuItem, Input, InputGroup, InputGroupAddon, InputGroupButton, Popover } from "nsh-ui";

function App() {
  const log = signal("log");
  const note = (what: string) => log.set(`${log()} ${what}`);
  const button = signal<ViewRef | null>(null);
  return (
    <View style={{ paddingTop: 40, paddingLeft: 40, gap: 120, width: 400 }}>
      <Text>{log()}</Text>
      <InputGroup>
        <Input testID="field" onFocus={() => note("field")} />
        <InputGroupAddon align="inlineEnd">
          <Popover
            onOpenChange={(e) => note(`${e.open}:${e.reason}`)}
            trigger={
              <InputGroupButton
                ref={(r: ViewRef) => button.set(r)}
                testID="options"
                iconOnly
                icon="chevron-down"
                accessibilityLabel="Options"
                onPress={() => note("press")}
              />
            }
          >
            <Text>Search options</Text>
            <InputGroupButton testID="inside">Inside</InputGroupButton>
          </Popover>
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <Input />
        <InputGroupAddon align="inlineEnd">
          <DropdownMenu trigger={<InputGroupButton testID="menu">Currency</InputGroupButton>}>
            <DropdownMenuItem>Euro</DropdownMenuItem>
          </DropdownMenu>
          <Popover trigger={<InputGroupButton testID="disabled" disabled>Off</InputGroupButton>}>
            <Text>Never shown</Text>
          </Popover>
        </InputGroupAddon>
      </InputGroup>
      <Button testID="focus" onPress={() => button()?.focus()}>Focus</Button>
    </View>
  );
}

mount(App);
