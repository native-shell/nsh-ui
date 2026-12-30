// `DatePicker` from TSX with a trigger of the app's own: a library
// `Button`, one wrapped in a view, and a plain view.
import { mount, Text, View } from "nsh";
import { Button, DatePicker } from "nsh-ui";

function App() {
  return (
    <View style={{ padding: 40, gap: 20, alignItems: "flex-start" }}>
      <DatePicker
        value="2026-03-12"
        accessibilityLabel="Button"
        trigger={<Button variant="outline"><Text>From a button</Text></Button>}
      />
      <DatePicker
        value="2026-04-12"
        accessibilityLabel="Wrapped"
        trigger={<View><Button variant="outline"><Text>In a view</Text></Button></View>}
      />
      <DatePicker
        value="2026-05-12"
        accessibilityLabel="View"
        trigger={<View testID="view" style={{ width: 40, height: 20 }} />}
      />
    </View>
  );
}

mount(App);
