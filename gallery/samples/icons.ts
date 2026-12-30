// Generated from `../pages/icons.tsx` and `tests/samples/icons.rs` by `website/scripts/samples.ts`.

export default {
  inButtons: {
    tsx: `import { Text, View } from "nsh";
import { Button, type Size } from "nsh-ui";

const sizes: Size[] = ["xs", "sm", "md", "lg"];

export function IconsInButtons() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      {sizes.map((size) => (
        <Button size={size} variant="outline" icon="plus">
          <Text>Add</Text>
        </Button>
      ))}
    </View>
  );
}`,
    rust: ``,
  },

  inBadges: {
    tsx: `import { Text, View } from "nsh";
import { Badge, Icon } from "nsh-ui";

export function IconsInBadges() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Badge>
        <Icon name="check" />
        <Text>Done</Text>
      </Badge>
      <Badge variant="destructive">
        <Icon name="trash-2" />
        <Text>Removed</Text>
      </Badge>
      <Badge variant="outline">
        <Text>Next</Text>
        <Icon name="arrow-right" />
      </Badge>
    </View>
  );
}`,
    rust: ``,
  },
};
