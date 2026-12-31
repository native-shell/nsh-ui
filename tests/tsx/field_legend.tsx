// Headings from TSX with a description and a part after them: a set's
// legend, and the titles that share its shape.
import { mount, Text, View } from "nsh";
import {
  Button,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
  FieldDescription,
  FieldLegend,
  FieldSet,
} from "nsh-ui";

function App() {
  return (
    <View style={{ padding: 20, width: 400 }}>
      <View testID="set">
        <FieldSet>
          <FieldLegend>Address</FieldLegend>
          <FieldDescription>Where to send it.</FieldDescription>
          <Button>Edit</Button>
        </FieldSet>
      </View>
      <View testID="card">
        <CardHeader>
          <CardTitle>Plan</CardTitle>
          <CardDescription>Billed monthly.</CardDescription>
          <View>
            <Text>Renews in May</Text>
          </View>
        </CardHeader>
      </View>
      <View testID="empty">
        <EmptyHeader>
          <EmptyTitle>No projects</EmptyTitle>
          <EmptyDescription>Create the first one.</EmptyDescription>
          <View>
            <Text>Or import some</Text>
          </View>
        </EmptyHeader>
      </View>
    </View>
  );
}

mount(App);
