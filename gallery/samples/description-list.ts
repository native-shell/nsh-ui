// Generated from `../pages/description-list.tsx` and `tests/samples/description_list.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { Text, View } from "nsh";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
  Tooltip,
} from "nsh-ui";

function Pair(props: { term: string; details: string }) {
  return (
    <DescriptionItem>
      <DescriptionTerm>
        <Text>{props.term}</Text>
      </DescriptionTerm>
      <DescriptionDetails>
        <Text>{props.details}</Text>
      </DescriptionDetails>
    </DescriptionItem>
  );
}

export function DescriptionListOverview() {
  return (
    <Card class="w-full sm:max-w-[440px]">
      <CardHeader>
        <CardTitle>
          <Text>Order A-1024</Text>
        </CardTitle>
        <CardDescription>
          <Text>Placed on Dec 12, 2026.</Text>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <DescriptionList accessibilityLabel="Order details">
          <DescriptionItem>
            <DescriptionTerm>
              <Text>Status</Text>
            </DescriptionTerm>
            <DescriptionDetails>
              <Badge variant="secondary">
                <Text>Shipped</Text>
              </Badge>
            </DescriptionDetails>
          </DescriptionItem>
          <Pair term="Customer" details="Ada Lovelace" />
          <DescriptionItem>
            <DescriptionTerm>
              <Text>Tracking</Text>
            </DescriptionTerm>
            <DescriptionDetails>
              <View class="w-full flex-row items-center gap-2">
                <Text class="min-w-0 shrink tabular-nums">
                  1Z 999 AA1 0123 4567 84
                </Text>
                <Button
                  size="xs"
                  variant="ghost"
                  icon="copy"
                  iconOnly
                  accessibilityLabel="Copy tracking number"
                  tooltip={
                    <Tooltip>
                      <Text>Copy tracking number</Text>
                    </Tooltip>
                  }
                />
              </View>
            </DescriptionDetails>
          </DescriptionItem>
          <Pair
            term="Shipping address"
            details="12 St James's Square, London SW1Y 4LB, United Kingdom"
          />
          <DescriptionItem>
            <DescriptionTerm>
              <Text>Total</Text>
            </DescriptionTerm>
            <DescriptionDetails>
              <Text class="font-medium tabular-nums">$1,280.00</Text>
            </DescriptionDetails>
          </DescriptionItem>
        </DescriptionList>
      </CardContent>
    </Card>
  );
}`,
    rust: ``,
  },

  above: {
    tsx: `import { Text } from "nsh";
import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
} from "nsh-ui";

function Pair(props: { term: string; details: string }) {
  return (
    <DescriptionItem>
      <DescriptionTerm>
        <Text>{props.term}</Text>
      </DescriptionTerm>
      <DescriptionDetails>
        <Text>{props.details}</Text>
      </DescriptionDetails>
    </DescriptionItem>
  );
}

export function DescriptionListAbove() {
  return (
    <DescriptionList
      class="max-w-[520px]"
      orientation="vertical"
      columns={2}
      accessibilityLabel="Profile"
    >
      <Pair term="Name" details="Ada Lovelace" />
      <Pair term="Role" details="Analyst" />
      <Pair term="Email" details="ada@example.com" />
      <Pair term="Phone" details="+44 20 7946 0000" />
      <DescriptionItem class="col-span-2">
        <DescriptionTerm>
          <Text>About</Text>
        </DescriptionTerm>
        <DescriptionDetails>
          <Text>
            Writes the notes that explain how the engine computes, and which
            numbers it can reach.
          </Text>
        </DescriptionDetails>
      </DescriptionItem>
    </DescriptionList>
  );
}`,
    rust: ``,
  },

  sizes: {
    tsx: `import { Text, View } from "nsh";
import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
} from "nsh-ui";

const sizes = ["xs", "sm", "md", "lg"] as const;

function Pair(props: { term: string; details: string }) {
  return (
    <DescriptionItem>
      <DescriptionTerm>
        <Text>{props.term}</Text>
      </DescriptionTerm>
      <DescriptionDetails>
        <Text>{props.details}</Text>
      </DescriptionDetails>
    </DescriptionItem>
  );
}

export function DescriptionListSizes() {
  return (
    <View class="flex-row flex-wrap items-center gap-x-10 gap-y-6">
      {sizes.map((size) => (
        <DescriptionList class="w-full sm:w-[256px]" size={size}>
          <Pair term="Size" details="2.4 MB" />
          <Pair term="Modified" details="Dec 1, 2026" />
        </DescriptionList>
      ))}
    </View>
  );
}`,
    rust: ``,
  },

  edgesBetweenRows: {
    tsx: `import { Text } from "nsh";
import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
} from "nsh-ui";

const file = [
  { term: "Size", details: "2.4 MB" },
  { term: "Created", details: "Mar 12, 2026" },
  { term: "Modified", details: "Dec 1, 2026" },
  { term: "Owner", details: "Ada Lovelace" },
];

export function DescriptionListEdgesBetweenRows() {
  return (
    <DescriptionList class="max-w-[440px]">
      {file.map((f) => (
        <DescriptionItem class="border-b border-border pb-3 last:border-b-0 last:pb-0">
          <DescriptionTerm>
            <Text>{f.term}</Text>
          </DescriptionTerm>
          <DescriptionDetails>
            <Text>{f.details}</Text>
          </DescriptionDetails>
        </DescriptionItem>
      ))}
    </DescriptionList>
  );
}`,
    rust: ``,
  },

  plain: {
    tsx: `import { Text } from "nsh";
import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
} from "nsh-ui";

const file = [
  { term: "Size", details: "2.4 MB" },
  { term: "Created", details: "Mar 12, 2026" },
  { term: "Modified", details: "Dec 1, 2026" },
  { term: "Owner", details: "Ada Lovelace" },
];

function Pair(props: { term: string; details: string }) {
  return (
    <DescriptionItem>
      <DescriptionTerm>
        <Text>{props.term}</Text>
      </DescriptionTerm>
      <DescriptionDetails>
        <Text>{props.details}</Text>
      </DescriptionDetails>
    </DescriptionItem>
  );
}

export function DescriptionListPlain() {
  return (
    <DescriptionList class="w-full sm:w-[280px]">
      {file.map((f) => (
        <Pair term={f.term} details={f.details} />
      ))}
    </DescriptionList>
  );
}`,
    rust: ``,
  },

  dense: {
    tsx: `import { Text } from "nsh";
import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
  ThemeScope,
} from "nsh-ui";

const file = [
  { term: "Size", details: "2.4 MB" },
  { term: "Created", details: "Mar 12, 2026" },
  { term: "Modified", details: "Dec 1, 2026" },
  { term: "Owner", details: "Ada Lovelace" },
];

function Pair(props: { term: string; details: string }) {
  return (
    <DescriptionItem>
      <DescriptionTerm>
        <Text>{props.term}</Text>
      </DescriptionTerm>
      <DescriptionDetails>
        <Text>{props.details}</Text>
      </DescriptionDetails>
    </DescriptionItem>
  );
}

export function DescriptionListDense() {
  return (
    <ThemeScope
      tokens={{
        "description-list-term-width": "80px",
        "description-list-row-gap": "4px",
      }}
    >
      <DescriptionList class="w-full sm:w-[280px]">
        {file.map((f) => (
          <Pair term={f.term} details={f.details} />
        ))}
      </DescriptionList>
    </ThemeScope>
  );
}`,
    rust: ``,
  },
};
