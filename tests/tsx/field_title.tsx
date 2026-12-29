// `FieldTitle` and `FieldLabel` from TSX with string children: alone,
// beside an element, following a signal, in an invalid and a disabled
// field, and too long for the row.
import { mount, signal, Text, View } from "nsh";
import { Button, Field, FieldContent, FieldDescription, FieldLabel, FieldTitle, Input, Switch } from "nsh-ui";

const plan = signal("Starter");

function App() {
  return (
    <View style={{ padding: 20, width: 320, alignItems: "flex-start" }}>
      <FieldTitle>Kubernetes</FieldTitle>
      <FieldTitle>
        <Text>Wrapped</Text>
      </FieldTitle>
      <FieldTitle>
        Backups
        <View testID="badge" style={{ width: 12, height: 12 }} />
      </FieldTitle>
      <FieldTitle>{plan()}</FieldTitle>
      <Button onPress={() => plan.set("Team")}>Upgrade</Button>
      <Field invalid>
        <FieldTitle>Refused</FieldTitle>
      </Field>
      <Field disabled>
        <FieldTitle testID="locked">Locked</FieldTitle>
      </Field>
      <Field>
        <FieldLabel>Name</FieldLabel>
        <Input accessibilityLabel="Name box" />
      </Field>
      <Field orientation="horizontal" invalid>
        <FieldLabel>Alert volume level for this device</FieldLabel>
        <Input accessibilityLabel="Level box" />
      </Field>
      <FieldLabel>
        <Field orientation="horizontal">
          <FieldContent testID="content">
            <FieldTitle>Usage alerts for every cluster of this organization</FieldTitle>
            <FieldDescription>Sent by email.</FieldDescription>
          </FieldContent>
          <Switch accessibilityLabel="Usage alerts" />
        </Field>
      </FieldLabel>
    </View>
  );
}

mount(App);
