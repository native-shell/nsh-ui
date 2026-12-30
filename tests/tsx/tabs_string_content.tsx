// The panels of a `Tabs`, each a string: alone, beside elements spaced by
// the panel's own class, and following a signal; with tabs of their own
// inside a panel.
import { mount, signal, View } from "nsh";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "nsh-ui";

const n = signal(1);
const Mark = (props: { testID: string }) => <View testID={props.testID} style={{ width: 12, height: 12 }} />;

function App() {
  return (
    <View style={{ width: 400 }}>
      <View testID="more" style={{ width: 20, height: 20 }} onPress={() => n.set(n() + 1)} />
      <Tabs defaultValue="account">
        <TabsList>
          <TabsTrigger value="account">Account</TabsTrigger>
          <TabsTrigger value="team">Team</TabsTrigger>
        </TabsList>
        <TabsContent value="account">Your account</TabsContent>
        <TabsContent value="team" testID="team" class="gap-3">
          <Mark testID="before" />
          {`Members: ${n()}`}
          <Mark testID="after" />
          <Tabs defaultValue="open">
            <TabsList>
              <TabsTrigger value="open">Open</TabsTrigger>
              <TabsTrigger value="closed">Closed</TabsTrigger>
            </TabsList>
            <TabsContent value="open">Open requests</TabsContent>
            <TabsContent value="closed">Closed requests</TabsContent>
          </Tabs>
        </TabsContent>
      </Tabs>
    </View>
  );
}

mount(App);
