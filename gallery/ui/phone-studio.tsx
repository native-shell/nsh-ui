// The theme studio's preview on the phone (`preview.ts`): the stage's invoicing app as its phone app would be, edge to
// edge on the screen, with a tab bar under its three screens. All of it is the library's or in the theme's colors, so
// every edit in the panel shows here.

import { safeArea, Scroll, signal, Text, View, type JSX } from "nsh";
import { Badge, Button, Card, CardContent, Separator, Tabs, TabsList, TabsTrigger } from "nsh-ui";
import { FileText, Settings, Users } from "nsh-icon-lucide";
import { cssColor } from "../theme";
import { Glyph } from "./icons";
import { LargeTitle, phoneGround } from "./phone-app";
import { ActivityCard, DisplayCard, InviteCard, NotificationsCard, PlanCard } from "./showcase";
import { invoices, Stat } from "./stage";

const filters = ["All", "Open", "Paid", "Overdue"];

function Invoices() {
  const filter = signal("All");
  const rows = () => invoices.filter((r) => filter() === "All" || r.status === filter());
  return (
    <>
      <Card>
        <CardContent>
          <Stat bare label="Paid in November" value="$61,204.50" badge="+18.2%" note="on Oct" chart />
        </CardContent>
      </Card>
      <Card>
        {/* The filter in the card: its track is the ground's color. */}
        <CardContent class="gap-4">
          <Tabs value={filter()} onChange={(e) => filter.set(e.value)}>
            <TabsList class="w-full" accessibilityLabel="Invoice status">
              {filters.map((f) => (
                <TabsTrigger value={f} class="flex-1">
                  <Text>{f}</Text>
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <View>
            {(() =>
              rows().map((r, i) => (
                <View>
                  <If when={i > 0}>
                    <Separator class="my-3" />
                  </If>
                  <View class="flex-row items-center gap-3">
                    <View class="flex-1 min-w-0 gap-0.5">
                      <Text class="truncate text-base font-medium text-card-foreground">{r.customer}</Text>
                      <Text class="text-sm tabular-nums text-muted-foreground">{r.due === "—" ? r.id : `${r.id} · ${r.due}`}</Text>
                    </View>
                    <View class="items-end gap-1">
                      <Text class="text-base font-medium tabular-nums text-card-foreground">{r.amount}</Text>
                      <Badge variant={r.variant}>
                        <Text>{r.status}</Text>
                      </Badge>
                    </View>
                  </View>
                </View>
              )))()}
          </View>
        </CardContent>
      </Card>
    </>
  );
}

const screens: { title: string; icon: string; action?: string; body: () => JSX.Element }[] = [
  { title: "Invoices", icon: FileText, action: "New", body: () => <Invoices /> },
  {
    title: "Team",
    icon: Users,
    body: () => (
      <>
        <InviteCard />
        <ActivityCard />
      </>
    ),
  },
  {
    title: "Settings",
    icon: Settings,
    body: () => (
      <>
        <NotificationsCard />
        <PlanCard />
        <DisplayCard />
      </>
    ),
  },
];

const shown = signal(0);

function TabBar() {
  return (
    <View
      class="flex-row"
      role="tablist"
      style={{ backgroundColor: cssColor("card"), borderTopWidth: 0.5, borderColor: cssColor("border"), paddingBottom: safeArea().bottom }}
    >
      {screens.map((s, i) => {
        const tint = () => (shown() === i ? "text-primary" : "text-muted-foreground");
        return (
          <View
            class="h-[52px] flex-1 items-center justify-center gap-1"
            role="tab"
            accessibilityLabel={s.title}
            accessibilityState={{ selected: shown() === i }}
            onPress={() => shown.set(i)}
          >
            <Glyph icon={s.icon} size={22} class={tint()} />
            <Text class={`font-medium ${tint()}`} style={{ fontSize: 10.5, lineHeight: 13 }}>{s.title}</Text>
          </View>
        );
      })}
    </View>
  );
}

export function PhoneStudio() {
  return (
    <View class="flex-1" style={{ backgroundColor: phoneGround() }}>
      {(() => {
        const screen = screens[shown()];
        return (
          <Scroll class="flex-1" contentClass="gap-4 px-4 pt-3 pb-6">
            <View class="flex-row items-center justify-between">
              <LargeTitle class="-mx-4">{screen.title}</LargeTitle>
              <If when={screen.action}>
                <Button size="sm" icon="plus">
                  <Text>{screen.action!}</Text>
                </Button>
              </If>
            </View>
            {screen.body()}
          </Scroll>
        );
      })()}
      <TabBar />
    </View>
  );
}
