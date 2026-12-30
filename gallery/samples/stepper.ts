// Generated from `../pages/stepper.tsx` and `tests/samples/stepper.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import { Button, Stepper, StepperItem } from "nsh-ui";

const checkout = [
  {
    title: "Account",
    description: "Your details",
    body: "Sign in, or continue as a guest with an email address.",
  },
  {
    title: "Shipping",
    description: "Where to send it",
    body: "A delivery address and how fast it should arrive.",
  },
  {
    title: "Payment",
    description: "How to pay",
    body: "A card, or a payment method saved to your account.",
  },
];

export function StepperOverview() {
  const step = signal(2);
  const done = () => step() > checkout.length;
  const current = () => checkout[Math.min(step(), checkout.length) - 1];
  return (
    <View class="w-full sm:max-w-[640px] self-center gap-8">
      <Stepper
        step={step()}
        selectable
        orientation="horizontal"
        onChange={({ step: to }) => step.set(to)}
        accessibilityLabel="Checkout steps"
      >
        {checkout.map((s, i) => (
          <StepperItem step={i + 1} description={s.description}>
            <Text>{s.title}</Text>
          </StepperItem>
        ))}
      </Stepper>
      <View class="gap-1 rounded-lg border border-border px-4 py-3">
        <Text class="text-sm font-medium text-foreground">
          {done() ? "Order placed" : current().title}
        </Text>
        <Text class="text-sm text-muted-foreground">
          {done()
            ? "A receipt is on its way. Press a step to look at it again."
            : current().body}
        </Text>
      </View>
      <View class="flex-row justify-end gap-2">
        <Button
          variant="outline"
          disabled={step() === 1}
          onPress={() => step.set(step() - 1)}
        >
          <Text>Back</Text>
        </Button>
        <Button disabled={done()} onPress={() => step.set(step() + 1)}>
          <Text>{step() === checkout.length ? "Place order" : "Next"}</Text>
        </Button>
      </View>
    </View>
  );
}`,
    rust: ``,
  },

  vertical: {
    tsx: `import { Text, View } from "nsh";
import { Stepper, StepperItem } from "nsh-ui";

export function StepperVertical() {
  return (
    <View class="w-full sm:max-w-[360px] self-center">
      <Stepper
        step={3}
        orientation="vertical"
        accessibilityLabel="Import contacts"
      >
        <StepperItem
          step={1}
          icon="archive"
          description="contacts.csv, 1,204 rows"
        >
          <Text>Upload a file</Text>
        </StepperItem>
        <StepperItem
          step={2}
          icon="settings"
          invalid
          description="3 rows have no email address"
        >
          <Text>Map the columns</Text>
        </StepperItem>
        <StepperItem step={3} icon="user" description="Check who will be added">
          <Text>Review</Text>
        </StepperItem>
        <StepperItem step={4} icon="download">
          <Text>Import</Text>
        </StepperItem>
      </Stepper>
    </View>
  );
}`,
    rust: ``,
  },

  states: {
    tsx: `import { Text, View } from "nsh";
import { Stepper, StepperItem } from "nsh-ui";

export function StepperStates() {
  return (
    <View class="gap-8">
      {[1, 3, 5].map((at) => (
        <View class="w-full sm:max-w-[560px] self-center gap-2">
          <Text class="text-xs text-muted-foreground">
            {at > 4 ? "step 5: every step done" : \`step \${at}\`}
          </Text>
          <Stepper
            step={at}
            orientation="horizontal"
            accessibilityLabel={\`Setup, step \${at}\`}
          >
            <StepperItem step={1}>
              <Text>Project</Text>
            </StepperItem>
            <StepperItem step={2}>
              <Text>Team</Text>
            </StepperItem>
            <StepperItem step={3}>
              <Text>Domain</Text>
            </StepperItem>
            <StepperItem step={4}>
              <Text>Deploy</Text>
            </StepperItem>
          </Stepper>
        </View>
      ))}
    </View>
  );
}`,
    rust: ``,
  },

  progress: {
    tsx: `import { Text, View } from "nsh";
import { Stepper, StepperItem } from "nsh-ui";

export function StepperProgress() {
  return (
    <View class="w-full sm:max-w-[560px] self-center">
      <Stepper
        step={3}
        orientation="horizontal"
        accessibilityLabel="Order status"
      >
        <StepperItem step={1} description="Dec 2">
          <Text>Ordered</Text>
        </StepperItem>
        <StepperItem step={2} description="Dec 3">
          <Text>Shipped</Text>
        </StepperItem>
        <StepperItem step={3} description="Expected Dec 5">
          <Text>Out for delivery</Text>
        </StepperItem>
        <StepperItem step={4}>
          <Text>Delivered</Text>
        </StepperItem>
      </Stepper>
    </View>
  );
}`,
    rust: ``,
  },
};
