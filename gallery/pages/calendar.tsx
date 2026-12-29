// The Calendar page: a stay booked over two months, sizes, a single date
// with days that cannot be picked, ranges, a calendar in a card, the app's
// labels under the days, the week's first day.

import { signal, Text, View } from "nsh";
import {
  Badge,
  Button,
  Calendar,
  type CalendarValue,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  type Size,
} from "nsh-ui";
import samples from "../samples/calendar";
import { Demo, Demos, Page, Section } from "../ui/layout";
import { narrow } from "../ui/screen";
import { TokensSection } from "../ui/tokens";

const sizes: Size[] = ["xs", "sm", "md", "lg"];

/**
 * The calendar's edge in its scene. On a phone seven 44-point days take the scene's width: the scene's own frame is
 * the edge, and `lg`'s 48-point days get a narrower padding.
 */
const frame = () => (narrow() ? "" : "rounded-lg border border-border");

/** The scene's sides: none on a phone, for the same reason. */
const sides = () => (narrow() ? "px-0" : "");

/** `YYYY-MM-DD` of a date's local fields. */
function isoDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** The local date of an ISO date. */
function fromIsoDate(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

/** The nights between two ISO dates. */
function nights(start: string, end: string): number {
  return Math.round((fromIsoDate(end).getTime() - fromIsoDate(start).getTime()) / 86_400_000);
}

/** `Dec 20` of an ISO date. */
function short(s: string): string {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const d = fromIsoDate(s);
  return `${months[d.getMonth()]} ${d.getDate()}`;
}

export function CalendarPage() {
  return (
    <Page
      eyebrow="Components"
      title="Calendar"
      description="A month's days to pick a date or a range from, on the page itself: months side by side, days that cannot be picked, the month and year views behind the toggles, and the week starting on the user's day."
    >
      <Demo code={samples.overview} phone="flush" hero class={narrow() ? "p-0" : ""}>
        <StayCard />
      </Demo>

      <Section
        title="Sizes"
        description="The cells are the control heights, so a calendar of a size lines up with a button of it. On touch screens every cell is at least 44 tall."
      >
        <Demo code={samples.sizes} class={`items-stretch ${sides()}`}>
          <View class={`w-full ${narrow() ? "items-center" : "flex-row flex-wrap items-start"} gap-6`}>
            {(narrow() ? sizes.slice(2) : sizes).map((size) => (
              <View class="gap-2">
                <Text class="text-xs text-muted-foreground">{size}</Text>
                <Calendar class={`${frame()} ${narrow() && size === "lg" ? "px-1" : ""}`} size={size} defaultValue="2026-11-12" />
              </View>
            ))}
          </View>
        </Demo>
      </Section>

      <Section
        title="A single date"
        description="A press picks a day; today has its own square. Days that cannot be picked are dimmed and skipped by the keys: here weekends, and every day before today."
      >
        <SingleDemo />
      </Section>

      <Section
        title="Ranges"
        description="The first press starts a range and the second ends it; between them the pointer previews it. The band rounds at each week's ends, and a range of one day is a single square."
      >
        <Demos>
          <RangeDemo />
          <Demo code={samples.dayRange} label="A one-day range" class={sides()}>
            <Calendar class={frame()} range defaultValue={["2026-11-18", "2026-11-18"]} />
          </Demo>
        </Demos>
      </Section>

      <Section
        title="In a card"
        description="Inside a Card or a Popover the calendar has no fill of its own: the surface around it shows through."
      >
        <Demo code={samples.inCard} phone="flush" class={narrow() ? "p-0" : ""}>
          <Card class={card()}>
            <CardHeader>
              <CardTitle>
                <Text>Publish date</Text>
              </CardTitle>
              <CardDescription>
                <Text>The post goes live at 9:00 on this day.</Text>
              </CardDescription>
            </CardHeader>
            <CardContent class={content()}>
              <Calendar defaultValue="2026-12-03" />
            </CardContent>
          </Card>
        </Demo>
      </Section>

      <Section
        title="The app's labels"
        description="renderItem draws a day's label, here a price under the number; the library still draws the cell, the band and every state."
      >
        <PricesDemo />
      </Section>

      <Section
        title="The week's first day"
        description="Left out, the week starts on the user's day from the system's settings. firstDayOfWeek sets it: Sunday 0, Monday 1."
      >
        <Demo code={samples.firstDay} row={!narrow()} label="Sunday (0), Monday (1)" class={sides()}>
          {[0, 1].map((first) => (
            <Calendar class={frame()} size="sm" firstDayOfWeek={first} defaultValue="2026-11-26" />
          ))}
        </Demo>
      </Section>

      <TokensSection
        prefix="calendar"
        component="Calendar"
        note="The day's hover, corners and focus ring are the ghost Button's tokens. DatePicker draws its calendar with these tokens too."
      />
    </Page>
  );
}

/** A card around a calendar: on a phone the card's padding and the scene's leave a week no room, so it fills the scene. */
const card = () => (narrow() ? "w-full border-0 bg-transparent shadow-none" : "w-fit");
const content = () => (narrow() ? "items-center px-0" : "");

/** A stay over two months: the nights so far, and a reservation. */
function StayCard() {
  const stay = signal<CalendarValue>(["2026-12-20", "2027-01-03"]);
  const range = () => {
    const v = stay();
    return Array.isArray(v) && v[0] && v[1] ? { start: v[0], end: v[1] } : null;
  };
  return (
    <Card class={card()}>
      <CardHeader>
        <CardTitle>
          <Text>Cabin by the lake</Text>
        </CardTitle>
        <CardDescription>
          <Text>Pick your arrival and departure.</Text>
        </CardDescription>
      </CardHeader>
      <CardContent class={content()}>
        <Calendar range numberOfMonths={2} value={stay()} onChange={(e) => stay.set(e.value)} />
      </CardContent>
      <CardFooter class="justify-between gap-4">
        <View class="gap-0.5">
          <Text class="text-sm font-medium text-foreground">
            {range() ? `${short(range()!.start)} – ${short(range()!.end)}` : "No dates yet"}
          </Text>
          <Text class="text-sm text-muted-foreground">
            {range() ? `${nights(range()!.start, range()!.end)} nights` : "Choose two days"}
          </Text>
        </View>
        <Button disabled={!range()}>
          <Text>Reserve</Text>
        </Button>
      </CardFooter>
    </Card>
  );
}

/** One date, weekends and past days out of reach. */
function SingleDemo() {
  const today = isoDate(new Date());
  const day = signal<CalendarValue>(null);
  return (
    <Demo code={samples.single} label={`value: ${day() ?? "null"}`} class={sides()}>
      <Calendar
        class={frame()}
        value={day()}
        onChange={(e) => day.set(e.value)}
        disabledMatcher={(date) => date < today || [0, 6].includes(fromIsoDate(date).getDay())}
      />
    </Demo>
  );
}

/** A range, reported once it is complete. */
function RangeDemo() {
  const period = signal<CalendarValue>(["2026-11-09", "2026-11-20"]);
  const label = () => {
    const v = period();
    return Array.isArray(v) && v[0] && v[1] ? `${v[0]} → ${v[1]}` : "none";
  };
  return (
    <Demo code={samples.range} label={`value: ${label()}`} class={sides()}>
      <Calendar class={frame()} range value={period()} onChange={(e) => period.set(e.value)} />
    </Demo>
  );
}

/** Fares by day: cheaper midweek. */
function PricesDemo() {
  const day = signal<CalendarValue>("2026-11-18");
  const fare = (iso: string | null | undefined) => {
    if (!iso) return "";
    const weekday = fromIsoDate(iso).getDay();
    return weekday === 2 || weekday === 3 ? "$89" : weekday === 5 || weekday === 6 ? "$149" : "$119";
  };
  return (
    <Demo code={samples.prices} label={`fare: ${fare(typeof day() === "string" ? (day() as string) : null)}`} row={!narrow()} class={sides()}>
      <Calendar
        class={`${frame()} ${narrow() ? "px-1" : ""}`}
        size="lg"
        value={day()}
        onChange={(e) => day.set(e.value)}
        renderItem={(entry) => (
          <View class="items-center">
            <Text>{String(entry.value)}</Text>
            <Text class="text-[10px] leading-3 opacity-70">{fare(entry.date)}</Text>
          </View>
        )}
      />
      <Badge variant="secondary">
        <Text>Lisbon, midweek from $89</Text>
      </Badge>
    </Demo>
  );
}
