// Generated from `../pages/shimmer.tsx` and `tests/samples/shimmer.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { effect, signal, Text, untracked, View } from "nsh";
import { Button, Card, CardContent, Shimmer } from "nsh-ui";

const steps = ["Thinking…", "Searching 4 sources…", "Writing the answer…"];

export function ShimmerOverview() {
  const step = signal(0);
  const round = signal(0);
  // Each round's timers go with it: Ask again starts over, and leaving the
  // page stops them.
  effect(() => {
    round();
    untracked(() => step.set(0));
    const timers = [1, 2, 3].map((n) =>
      setTimeout(() => step.set(n), n * 2400),
    );
    return () => timers.forEach(clearTimeout);
  });
  const run = () => round.set(round() + 1);
  return (
    <View class="w-full sm:max-w-[440px] gap-4">
      <View class="self-end rounded-lg bg-secondary px-3 py-2">
        <Text class="text-sm text-secondary-foreground">
          How did revenue change last quarter?
        </Text>
      </View>
      <Card class="w-full">
        <CardContent class="gap-3">
          {step() < 3 ? (
            <Shimmer class="text-sm">{steps[step()]}</Shimmer>
          ) : (
            <Text class="text-sm text-card-foreground">
              Revenue grew 12% over the quarter before, led by the new
              subscription plans.
            </Text>
          )}
        </CardContent>
      </Card>
      <View class="flex-row justify-end">
        <Button size="sm" variant="outline" onPress={run}>
          <Text>Ask again</Text>
        </Button>
      </View>
    </View>
  );
}`,
    rust: ``,
  },

  small: {
    tsx: `import { View } from "nsh";
import { Shimmer } from "nsh-ui";

const sizes = ["text-xs", "text-sm", "text-base", "text-lg"];

export function ShimmerSmall() {
  return (
    <View class="items-start gap-3">
      {sizes.map((s) => (
        <Shimmer class={s}>Generating…</Shimmer>
      ))}
    </View>
  );
}`,
    rust: ``,
  },

  medium: {
    tsx: `import { View } from "nsh";
import { Shimmer } from "nsh-ui";

export function ShimmerMedium() {
  return (
    <View class="items-start gap-3">
      <Shimmer class="text-sm font-medium">Thinking…</Shimmer>
      <View class="w-[220px]">
        <Shimmer class="text-sm">
          Reading the quarterly report and the notes from last week’s review…
        </Shimmer>
      </View>
    </View>
  );
}`,
    rust: ``,
  },

  statusLine: {
    tsx: `import { View } from "nsh";
import { Shimmer, Spinner, ThemeScope } from "nsh-ui";

export function ShimmerStatusLine() {
  return (
    <View class="items-start gap-3">
      <View class="flex-row items-center gap-2">
        <Spinner size="sm" class="text-muted-foreground" />
        <Shimmer class="text-sm">Syncing 3 of 12 files…</Shimmer>
      </View>
      <ThemeScope tokens={{ "shimmer-animate": 0 }}>
        <Shimmer class="text-sm">Syncing 3 of 12 files…</Shimmer>
      </ThemeScope>
    </View>
  );
}`,
    rust: ``,
  },

  card: {
    tsx: `import { Card, CardContent, Shimmer } from "nsh-ui";

export function ShimmerCard() {
  return (
    <Card class="w-full sm:max-w-[320px]">
      <CardContent>
        <Shimmer class="text-sm">Preparing your report…</Shimmer>
      </CardContent>
    </Card>
  );
}`,
    rust: ``,
  },
};
