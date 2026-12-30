import { mount, signal, View } from "nsh";
import { Tabs, TabsList, TabsTrigger } from "nsh-ui";

function App() {
  const tab = signal("t0");
  return (
    <View testID="strip" style={{ width: 240 }}>
      <Tabs value={tab()} onChange={(e) => e.value !== "t2" && tab.set(e.value)}>
        <TabsList overflow="scroll" accessibilityLabel="Many">
          {Array.from({ length: 12 }, (_, i) => (
            <TabsTrigger value={`t${i}`}>{`Tab ${i}`}</TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    </View>
  );
}

mount(App);
