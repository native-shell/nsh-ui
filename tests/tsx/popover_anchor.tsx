// `Popover`'s `anchor` from TSX: a button inside a field opens a popover
// placed along the whole field; a popover without a trigger, opened by the
// app as the user types, is placed at the field its ref names.
import { mount, signal, Text, View, type ViewRef } from "nsh";
import { Button, Input, InputGroup, InputGroupAddon, type InputRef, Popover } from "nsh-ui";

function App() {
  const field = signal<ViewRef | null>(null);
  const people = signal<InputRef>();
  const open = signal(false);
  const focused = signal(false);
  return (
    <View style={{ paddingTop: 40, paddingLeft: 40, gap: 80, alignItems: "flex-start" }}>
      <View testID="field" ref={(r: ViewRef) => field.set(r)} style={{ width: 320 }}>
        <InputGroup>
          <Input placeholder="Search" />
          <InputGroupAddon align="inlineEnd">
            <Popover
              anchor={field()}
              align="start"
              trigger={<Button testID="options" size="xs" variant="ghost" iconOnly icon="chevron-down" accessibilityLabel="Options" />}
            >
              <Text testID="content">Search options</Text>
            </Popover>
          </InputGroupAddon>
        </InputGroup>
      </View>
      <Input
        ref={people}
        testID="people"
        style={{ width: 320 }}
        onChange={({ value }) => open.set(value !== "")}
        onFocus={() => focused.set(true)}
        onBlur={() => focused.set(false)}
      />
      <Popover anchor={people()?.node} align="start" open={open()} onOpenChange={(e) => open.set(e.open)}>
        <Text testID="content">Ada</Text>
      </Popover>
      <Text>{focused() ? "people focused" : "people not focused"}</Text>
    </View>
  );
}

mount(App);
