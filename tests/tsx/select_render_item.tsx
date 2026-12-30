import { mount, Text, View } from "nsh";
import { Select } from "nsh-ui";

function App() {
  return (
    <View class="items-start">
      <Select
        style={{ width: 90 }}
        items={[
          { value: "todo", title: "Todo" },
          { value: "done", title: "Done" },
        ]}
        accessibilityLabel="Status"
        renderItem={(entry) => (
          <View testID={entry.value} class="flex-row gap-2">
            <Text>{entry.title}</Text>
            <View testID={`note-${entry.value}`} style={{ width: 200, height: 20 }} />
          </View>
        )}
      />
    </View>
  );
}

mount(App);
