// Generated from `../pages/calendar.tsx` and `tests/samples/calendar.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Button,
  Calendar,
  type CalendarValue,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "nsh-ui";

function fromIsoDate(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function nights(start: string, end: string): number {
  return Math.round(
    (fromIsoDate(end).getTime() - fromIsoDate(start).getTime()) / 86_400_000,
  );
}

function short(s: string): string {
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const d = fromIsoDate(s);
  return \`\${months[d.getMonth()]} \${d.getDate()}\`;
}

export function CalendarOverview() {
  const stay = signal<CalendarValue>(["2026-12-20", "2027-01-03"]);
  const range = () => {
    const v = stay();
    return Array.isArray(v) && v[0] && v[1] ? { start: v[0], end: v[1] } : null;
  };
  return (
    <Card class="w-fit">
      <CardHeader>
        <CardTitle>
          <Text>Cabin by the lake</Text>
        </CardTitle>
        <CardDescription>
          <Text>Pick your arrival and departure.</Text>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Calendar
          range
          numberOfMonths={2}
          value={stay()}
          onChange={(e) => stay.set(e.value)}
        />
      </CardContent>
      <CardFooter class="justify-between gap-4">
        <View class="gap-0.5">
          <Text class="text-sm font-medium text-foreground">
            {range()
              ? \`\${short(range()!.start)} – \${short(range()!.end)}\`
              : "No dates yet"}
          </Text>
          <Text class="text-sm text-muted-foreground">
            {range()
              ? \`\${nights(range()!.start, range()!.end)} nights\`
              : "Choose two days"}
          </Text>
        </View>
        <Button disabled={!range()}>
          <Text>Reserve</Text>
        </Button>
      </CardFooter>
    </Card>
  );
}`,
    rust: ``,
  },

  sizes: {
    tsx: `import { Text, View } from "nsh";
import { Calendar, type Size } from "nsh-ui";

const sizes: Size[] = ["xs", "sm", "md", "lg"];

export function CalendarSizes() {
  return (
    <View class="w-full flex-row flex-wrap items-start gap-6">
      {sizes.map((size) => (
        <View class="gap-2">
          <Text class="text-xs text-muted-foreground">{size}</Text>
          <Calendar
            class="rounded-lg border border-border"
            size={size}
            defaultValue="2026-11-12"
          />
        </View>
      ))}
    </View>
  );
}`,
    rust: ``,
  },

  dayRange: {
    tsx: `import { Calendar } from "nsh-ui";

export function CalendarDayRange() {
  return (
    <Calendar
      class="rounded-lg border border-border"
      range
      defaultValue={["2026-11-18", "2026-11-18"]}
    />
  );
}`,
    rust: ``,
  },

  inCard: {
    tsx: `import { Text } from "nsh";
import {
  Calendar,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "nsh-ui";

export function CalendarInCard() {
  return (
    <Card class="w-fit">
      <CardHeader>
        <CardTitle>
          <Text>Publish date</Text>
        </CardTitle>
        <CardDescription>
          <Text>The post goes live at 9:00 on this day.</Text>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Calendar defaultValue="2026-12-03" />
      </CardContent>
    </Card>
  );
}`,
    rust: ``,
  },

  firstDay: {
    tsx: `import { View } from "nsh";
import { Calendar } from "nsh-ui";

export function CalendarFirstDay() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      {[0, 1].map((first) => (
        <Calendar
          class="rounded-lg border border-border"
          size="sm"
          firstDayOfWeek={first}
          defaultValue="2026-11-26"
        />
      ))}
    </View>
  );
}`,
    rust: ``,
  },

  single: {
    tsx: `import { signal } from "nsh";
import { Calendar, type CalendarValue } from "nsh-ui";

function isoDate(d: Date): string {
  return \`\${d.getFullYear()}-\${String(d.getMonth() + 1).padStart(2, "0")}-\${String(d.getDate()).padStart(2, "0")}\`;
}

function fromIsoDate(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function CalendarSingle() {
  const today = isoDate(new Date());
  const day = signal<CalendarValue>(null);
  return (
    <Calendar
      class="rounded-lg border border-border"
      value={day()}
      onChange={(e) => day.set(e.value)}
      disabledMatcher={(date) =>
        date < today || [0, 6].includes(fromIsoDate(date).getDay())
      }
    />
  );
}`,
    rust: ``,
  },

  range: {
    tsx: `import { signal } from "nsh";
import { Calendar, type CalendarValue } from "nsh-ui";

export function CalendarRange() {
  const period = signal<CalendarValue>(["2026-11-09", "2026-11-20"]);
  return (
    <Calendar
      class="rounded-lg border border-border"
      range
      value={period()}
      onChange={(e) => period.set(e.value)}
    />
  );
}`,
    rust: ``,
  },

  prices: {
    tsx: `import { signal, Text, View } from "nsh";
import { Badge, Calendar, type CalendarValue } from "nsh-ui";

function fromIsoDate(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function CalendarPrices() {
  const day = signal<CalendarValue>("2026-11-18");
  const fare = (iso: string | null | undefined) => {
    if (!iso) return "";
    const weekday = fromIsoDate(iso).getDay();
    return weekday === 2 || weekday === 3
      ? "$89"
      : weekday === 5 || weekday === 6
        ? "$149"
        : "$119";
  };
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Calendar
        class="rounded-lg border border-border"
        size="lg"
        value={day()}
        onChange={(e) => day.set(e.value)}
        renderItem={(entry) => (
          <View class="items-center">
            <Text>{String(entry.value)}</Text>
            <Text class="text-[10px] leading-3 opacity-70">
              {fare(entry.date)}
            </Text>
          </View>
        )}
      />
      <Badge variant="secondary">
        <Text>Lisbon, midweek from $89</Text>
      </Badge>
    </View>
  );
}`,
    rust: ``,
  },
};
