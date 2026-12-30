// Generated from `../pages/sheet.tsx` and `tests/samples/sheet.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { signal, type Signal, Text, View } from "nsh";
import {
  Input,
  type InputRef,
  Label,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  toast,
} from "nsh-ui";

function ProfileFields(props: { name?: Signal<InputRef | undefined> }) {
  const name = props.name ?? signal<InputRef>();
  const username = signal<InputRef>();
  return (
    <View class="gap-4 px-4">
      <View class="gap-2">
        <Label htmlFor={name()}>
          <Text>Name</Text>
        </Label>
        <Input ref={name} defaultValue="Pedro Duarte" />
      </View>
      <View class="gap-2">
        <Label htmlFor={username()}>
          <Text>Username</Text>
        </Label>
        <Input ref={username} defaultValue="@peduarte" />
      </View>
    </View>
  );
}

function ProfileBody() {
  return (
    <>
      <SheetHeader>
        <SheetTitle>
          <Text>Edit profile</Text>
        </SheetTitle>
        <SheetDescription>
          <Text>
            Make changes to your profile here. Click save when you're done.
          </Text>
        </SheetDescription>
      </SheetHeader>
      <ProfileFields />
      <SheetFooter>
        <SheetClose
          variant="default"
          onPress={() => toast("Profile saved", { kind: "success" })}
        >
          <Text>Save changes</Text>
        </SheetClose>
        <SheetClose>
          <Text>Close</Text>
        </SheetClose>
      </SheetFooter>
    </>
  );
}

export function SheetOverview() {
  return (
    <SheetContent class="h-[420px]">
      <ProfileBody />
    </SheetContent>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    ButtonVariant, Input, ToastKind, input, label, sheet_close, sheet_content,
    sheet_description, sheet_footer, sheet_header, sheet_title, toast,
};

fn profile_fields() -> impl IntoElement {
    let name = component_ref::<Input>();
    let username = component_ref::<Input>();
    view()
        .gap_4()
        .px_4()
        .child(
            view()
                .gap_2()
                .child(label().html_for(name).child("Name"))
                .child(
                    input().component_ref(&name).default_value("Pedro Duarte"),
                ),
        )
        .child(
            view()
                .gap_2()
                .child(label().html_for(username).child("Username"))
                .child(
                    input().component_ref(&username).default_value("@peduarte"),
                ),
        )
}

#[component]
pub fn SheetOverview() -> impl IntoElement {
    sheet_content()
        .style(|s| s.h(px(420.0)))
        .child(
            sheet_header()
                .child(sheet_title().child("Edit profile"))
                .child(sheet_description().child(
                    "Make changes to your profile here. \\
                     Click save when you're done.",
                )),
        )
        .child(profile_fields())
        .child(
            sheet_footer()
                .child(
                    sheet_close()
                        .variant(ButtonVariant::Default)
                        .on_press(|_: &_| {
                            toast("Profile saved")
                                .kind(ToastKind::Success)
                                .show();
                        })
                        .child("Save changes"),
                )
                .child(sheet_close().child("Close")),
        )
}`,
  },

  edges: {
    tsx: `import { signal, type Signal, Text, View } from "nsh";
import {
  Button,
  Input,
  type InputRef,
  Label,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  toast,
} from "nsh-ui";

function ProfileFields(props: { name?: Signal<InputRef | undefined> }) {
  const name = props.name ?? signal<InputRef>();
  const username = signal<InputRef>();
  return (
    <View class="gap-4 px-4">
      <View class="gap-2">
        <Label htmlFor={name()}>
          <Text>Name</Text>
        </Label>
        <Input ref={name} defaultValue="Pedro Duarte" />
      </View>
      <View class="gap-2">
        <Label htmlFor={username()}>
          <Text>Username</Text>
        </Label>
        <Input ref={username} defaultValue="@peduarte" />
      </View>
    </View>
  );
}

function ProfileBody() {
  return (
    <>
      <SheetHeader>
        <SheetTitle>
          <Text>Edit profile</Text>
        </SheetTitle>
        <SheetDescription>
          <Text>
            Make changes to your profile here. Click save when you're done.
          </Text>
        </SheetDescription>
      </SheetHeader>
      <ProfileFields />
      <SheetFooter>
        <SheetClose
          variant="default"
          onPress={() => toast("Profile saved", { kind: "success" })}
        >
          <Text>Save changes</Text>
        </SheetClose>
        <SheetClose>
          <Text>Close</Text>
        </SheetClose>
      </SheetFooter>
    </>
  );
}

function EditProfileSheet() {
  return (
    <Sheet
      trigger={
        <Button variant="outline">
          <Text>Right</Text>
        </Button>
      }
    >
      <SheetContent>
        <ProfileBody />
      </SheetContent>
    </Sheet>
  );
}

const places = ["Inbox", "Drafts", "Sent", "Archive", "Trash"];

function NavigationSheet() {
  const current = signal("Inbox");
  return (
    <Sheet
      trigger={
        <Button variant="outline">
          <Text>Left</Text>
        </Button>
      }
    >
      <SheetContent side="left">
        <SheetHeader>
          <SheetTitle>
            <Text>Mail</Text>
          </SheetTitle>
        </SheetHeader>
        <View class="gap-1 px-2">
          {places.map((place) => (
            <SheetClose
              variant={current() === place ? "secondary" : "ghost"}
              class="justify-start"
              onPress={() => current.set(place)}
            >
              <Text>{place}</Text>
            </SheetClose>
          ))}
        </View>
      </SheetContent>
    </Sheet>
  );
}

function SearchSheet() {
  return (
    <Sheet
      trigger={
        <Button variant="outline">
          <Text>Top</Text>
        </Button>
      }
    >
      <SheetContent side="top">
        <SheetHeader>
          <SheetTitle>
            <Text>Search</Text>
          </SheetTitle>
          <SheetDescription>
            <Text>Find a page, a person or a file.</Text>
          </SheetDescription>
        </SheetHeader>
        <View class="px-4 pb-4">
          <Input placeholder="Type to search…" accessibilityLabel="Search" />
        </View>
      </SheetContent>
    </Sheet>
  );
}

function ActionsSheet() {
  return (
    <Sheet
      trigger={
        <Button variant="outline">
          <Text>Bottom</Text>
        </Button>
      }
    >
      <SheetContent side="bottom" closeButton={false}>
        <SheetHeader>
          <SheetTitle>
            <Text>Share this page</Text>
          </SheetTitle>
          <SheetDescription>
            <Text>Anyone who has the link will be able to view it.</Text>
          </SheetDescription>
        </SheetHeader>
        <SheetFooter class="pt-0">
          <SheetClose variant="default" onPress={() => toast("Link copied")}>
            <Text>Copy link</Text>
          </SheetClose>
          <SheetClose>
            <Text>Cancel</Text>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

export function SheetEdges() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <EditProfileSheet />
      <NavigationSheet />
      <SearchSheet />
      <ActionsSheet />
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    ButtonVariant, Input, ToastKind, button, input, label, sheet, sheet_close,
    sheet_content, sheet_description, sheet_footer, sheet_header, sheet_title,
    toast,
};

fn profile_fields() -> impl IntoElement {
    let name = component_ref::<Input>();
    let username = component_ref::<Input>();
    view()
        .gap_4()
        .px_4()
        .child(
            view()
                .gap_2()
                .child(label().html_for(name).child("Name"))
                .child(
                    input().component_ref(&name).default_value("Pedro Duarte"),
                ),
        )
        .child(
            view()
                .gap_2()
                .child(label().html_for(username).child("Username"))
                .child(
                    input().component_ref(&username).default_value("@peduarte"),
                ),
        )
}

fn edit_profile_sheet() -> impl IntoElement {
    sheet()
        .trigger(button().variant(ButtonVariant::Outline).child("Right"))
        .child(
            sheet_content()
                .child(
                    sheet_header()
                        .child(sheet_title().child("Edit profile"))
                        .child(sheet_description().child(
                            "Make changes to your profile here. \\
                             Click save when you're done.",
                        )),
                )
                .child(profile_fields())
                .child(
                    sheet_footer()
                        .child(
                            sheet_close()
                                .variant(ButtonVariant::Default)
                                .on_press(|_: &_| {
                                    toast("Profile saved")
                                        .kind(ToastKind::Success)
                                        .show();
                                })
                                .child("Save changes"),
                        )
                        .child(sheet_close().child("Close")),
                ),
        )
}

const PLACES: [&str; 5] = ["Inbox", "Drafts", "Sent", "Archive", "Trash"];

fn navigation_sheet() -> impl IntoElement {
    let current = signal("Inbox");
    sheet()
        .trigger(button().variant(ButtonVariant::Outline).child("Left"))
        .child(
            sheet_content()
                .side(Placement::Left)
                .child(sheet_header().child(sheet_title().child("Mail")))
                .child(view().gap_1().px_2().children(PLACES.map(|place| {
                    sheet_close()
                        .variant(move || {
                            if current.get() == place {
                                ButtonVariant::Secondary
                            } else {
                                ButtonVariant::Ghost
                            }
                        })
                        .justify_start()
                        .on_press(move |_: &_| current.set(place))
                        .child(place)
                }))),
        )
}

fn search_sheet() -> impl IntoElement {
    sheet()
        .trigger(button().variant(ButtonVariant::Outline).child("Top"))
        .child(
            sheet_content()
                .side(Placement::Top)
                .child(
                    sheet_header().child(sheet_title().child("Search")).child(
                        sheet_description()
                            .child("Find a page, a person or a file."),
                    ),
                )
                .child(
                    view().px_4().pb_4().child(
                        input()
                            .placeholder("Type to search…")
                            .accessibility_label("Search"),
                    ),
                ),
        )
}

fn actions_sheet() -> impl IntoElement {
    sheet()
        .trigger(button().variant(ButtonVariant::Outline).child("Bottom"))
        .child(
            sheet_content()
                .side(Placement::Bottom)
                .close_button(false)
                .child(
                    sheet_header()
                        .child(sheet_title().child("Share this page"))
                        .child(sheet_description().child(
                            "Anyone who has the link will be able to view it.",
                        )),
                )
                .child(
                    sheet_footer()
                        .pt_0()
                        .child(
                            sheet_close()
                                .variant(ButtonVariant::Default)
                                .on_press(|_: &_| {
                                    toast("Link copied").show();
                                })
                                .child("Copy link"),
                        )
                        .child(sheet_close().child("Cancel")),
                ),
        )
}

#[component]
pub fn SheetEdges() -> impl IntoElement {
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_3()
        .child(edit_profile_sheet())
        .child(navigation_sheet())
        .child(search_sheet())
        .child(actions_sheet())
}`,
  },

  longBody: {
    tsx: `import { Scroll, signal, Text, View } from "nsh";
import {
  Button,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  Switch,
} from "nsh-ui";

const settings = [
  ["Email notifications", "Get a message for every reply."],
  ["Push notifications", "On this device only."],
  ["Weekly digest", "A summary every Monday."],
  ["Mentions only", "Ignore the rest of a thread."],
  ["Sounds", "Play a sound for new messages."],
  ["Badges", "Count unread messages on the icon."],
  ["Previews", "Show the first line of a message."],
  ["Read receipts", "Let others know when you read."],
];

export function SheetLongBody() {
  // Controlled switches: each row's value, kept here.
  const on = settings.map((_, i) => signal(i % 3 !== 2));
  return (
    <Sheet
      trigger={
        <Button variant="outline">
          <Text>Notification settings</Text>
        </Button>
      }
    >
      <SheetContent>
        <SheetHeader>
          <SheetTitle>
            <Text>Notifications</Text>
          </SheetTitle>
          <SheetDescription>
            <Text>Choose what reaches you, and how.</Text>
          </SheetDescription>
        </SheetHeader>
        <Scroll class="flex-auto" contentClass="gap-5 px-4">
          {settings.map(([title, detail], i) => (
            <View class="flex-row items-center gap-3">
              <View class="flex-1 gap-1">
                <Text class="text-sm font-medium">{title}</Text>
                <Text class="text-sm text-muted-foreground">{detail}</Text>
              </View>
              <Switch
                checked={on[i]()}
                onChange={({ checked }) => on[i].set(checked)}
                accessibilityLabel={title}
              />
            </View>
          ))}
        </Scroll>
        <SheetFooter>
          <SheetClose variant="default">
            <Text>Done</Text>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{
    ButtonVariant, button, sheet, sheet_close, sheet_content,
    sheet_description, sheet_footer, sheet_header, sheet_title, switch,
};

const SETTINGS: [(&str, &str); 8] = [
    ("Email notifications", "Get a message for every reply."),
    ("Push notifications", "On this device only."),
    ("Weekly digest", "A summary every Monday."),
    ("Mentions only", "Ignore the rest of a thread."),
    ("Sounds", "Play a sound for new messages."),
    ("Badges", "Count unread messages on the icon."),
    ("Previews", "Show the first line of a message."),
    ("Read receipts", "Let others know when you read."),
];

#[component]
pub fn SheetLongBody() -> impl IntoElement {
    let rows = SETTINGS.iter().enumerate().map(|(i, (title, detail))| {
        // A controlled switch: the row's value, kept here.
        let on = signal(i % 3 != 2);
        view()
            .flex_row()
            .items_center()
            .gap_3()
            .child(
                view()
                    .flex_1()
                    .gap_1()
                    .child(
                        text(*title).text_sm().font_weight(FontWeight::MEDIUM),
                    )
                    .child(
                        text(*detail)
                            .text_sm()
                            .text_color(move || theme().muted_foreground),
                    ),
            )
            .child(
                switch()
                    .checked(on)
                    .on_change(move |checked: &bool| on.set(*checked))
                    .accessibility_label(*title),
            )
    });
    sheet()
        .trigger(
            button()
                .variant(ButtonVariant::Outline)
                .child("Notification settings"),
        )
        .child(
            sheet_content()
                .child(
                    sheet_header()
                        .child(sheet_title().child("Notifications"))
                        .child(
                            sheet_description()
                                .child("Choose what reaches you, and how."),
                        ),
                )
                .child(
                    scroll()
                        .flex_auto()
                        .child(view().gap_5().px_4().children(rows)),
                )
                .child(sheet_footer().child(
                    sheet_close().variant(ButtonVariant::Default).child("Done"),
                )),
        )
}`,
  },

  bottomSheet: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Button,
  Sheet,
  SheetClose,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  ThemeScope,
  toast,
} from "nsh-ui";

const accounts = ["Main account", "Savings", "Joint account"];

function PickSheet(props: {
  label: string;
  radius: number;
  overlap?: boolean;
}) {
  const picked = signal(accounts[0]);
  return (
    <ThemeScope
      tokens={{
        "sheet-radius": \`\${props.radius}px\`,
        "sheet-footer-layout": 2,
        "sheet-footer-gap": "12px",
        "sheet-close-icon-size": "20px",
        "sheet-close-foreground": "var(--muted-foreground)",
        "sheet-close-opacity": 1,
        "sheet-float-max-width": "560px",
        "sheet-safe-area-overlap": props.overlap ? 1 : 0,
      }}
    >
      <Sheet
        closeOnSwipe
        trigger={
          <Button variant="outline">
            <Text>{props.label}</Text>
          </Button>
        }
      >
        <SheetContent side="bottom" grabber>
          <SheetHeader>
            <SheetTitle>
              <Text>Choose an account</Text>
            </SheetTitle>
          </SheetHeader>
          <View class="px-4">
            {accounts.map((name) => (
              <Button
                variant={picked() === name ? "secondary" : "ghost"}
                class="justify-start"
                onPress={() => picked.set(name)}
              >
                <Text>{name}</Text>
              </Button>
            ))}
          </View>
          <SheetFooter>
            <SheetClose>
              <Text>Cancel</Text>
            </SheetClose>
            <SheetClose
              variant="default"
              onPress={() => toast(\`\${picked()} chosen\`)}
            >
              <Text>Confirm</Text>
            </SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </ThemeScope>
  );
}

export function SheetBottomSheet() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <PickSheet label="Square" radius={0} />
      <PickSheet label="Rounded" radius={20} />
      <PickSheet label="On the safe area" radius={20} overlap />
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    ButtonVariant, ScopeTokens, button, sheet, sheet_close, sheet_content,
    sheet_footer, sheet_header, sheet_title, theme_scope, toast,
};

const ACCOUNTS: [&str; 3] = ["Main account", "Savings", "Joint account"];

fn pick_sheet(
    label: &'static str,
    radius: u32,
    overlap: bool,
) -> impl IntoElement {
    let picked = signal(ACCOUNTS[0]);
    theme_scope()
        .tokens(
            ScopeTokens::new()
                .set("sheet-radius", format!("{radius}px"))
                .set("sheet-footer-layout", 2)
                .set("sheet-footer-gap", "12px")
                .set("sheet-close-icon-size", "20px")
                .set("sheet-close-foreground", "var(--muted-foreground)")
                .set("sheet-close-opacity", 1)
                .set("sheet-float-max-width", "560px")
                .set("sheet-safe-area-overlap", u8::from(overlap)),
        )
        .child(
            sheet()
                .close_on_swipe(true)
                .trigger(button().variant(ButtonVariant::Outline).child(label))
                .child(
                    sheet_content()
                        .side(Placement::Bottom)
                        .grabber(true)
                        .child(
                            sheet_header().child(
                                sheet_title().child("Choose an account"),
                            ),
                        )
                        .child(view().px_4().children(ACCOUNTS.map(|name| {
                            button()
                                .variant(move || {
                                    if picked.get() == name {
                                        ButtonVariant::Secondary
                                    } else {
                                        ButtonVariant::Ghost
                                    }
                                })
                                .justify_start()
                                .on_press(move |_: &_| picked.set(name))
                                .child(name)
                        })))
                        .child(
                            sheet_footer()
                                .child(sheet_close().child("Cancel"))
                                .child(
                                    sheet_close()
                                        .variant(ButtonVariant::Default)
                                        .on_press(move |_: &_| {
                                            toast(format!(
                                                "{} chosen",
                                                picked.get()
                                            ))
                                            .show();
                                        })
                                        .child("Confirm"),
                                ),
                        ),
                ),
        )
}

#[component]
pub fn SheetBottomSheet() -> impl IntoElement {
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_3()
        .child(pick_sheet("Square", 0, false))
        .child(pick_sheet("Rounded", 20, false))
        .child(pick_sheet("On the safe area", 20, true))
}`,
  },

  controlled: {
    tsx: `import { signal, type Signal, Text, View } from "nsh";
import {
  Button,
  Input,
  type InputRef,
  Label,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "nsh-ui";

function ProfileFields(props: { name?: Signal<InputRef | undefined> }) {
  const name = props.name ?? signal<InputRef>();
  const username = signal<InputRef>();
  return (
    <View class="gap-4 px-4">
      <View class="gap-2">
        <Label htmlFor={name()}>
          <Text>Name</Text>
        </Label>
        <Input ref={name} defaultValue="Pedro Duarte" />
      </View>
      <View class="gap-2">
        <Label htmlFor={username()}>
          <Text>Username</Text>
        </Label>
        <Input ref={username} defaultValue="@peduarte" />
      </View>
    </View>
  );
}

export function SheetControlled() {
  const open = signal(false);
  const log = signal<string[]>([]);
  const first = signal<InputRef>();
  const note = (entry: string) => log.set([...log().slice(-3), entry]);
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Button onPress={() => open.set(true)}>
        <Text>Open from the app</Text>
      </Button>
      <Sheet
        open={open()}
        onOpenChange={(e) => {
          open.set(e.open);
          note(\`openChange: \${e.open} (\${e.reason})\`);
        }}
        onOpen={() => {
          first()?.focus();
          note("open");
        }}
        onClose={() => note("close")}
      >
        <SheetContent>
          <SheetHeader>
            <SheetTitle>
              <Text>Edit profile</Text>
            </SheetTitle>
            <SheetDescription>
              <Text>The name field has the focus as it opens.</Text>
            </SheetDescription>
          </SheetHeader>
          <ProfileFields name={first} />
          <SheetFooter>
            <SheetClose variant="default">
              <Text>Save changes</Text>
            </SheetClose>
            <SheetClose>
              <Text>Cancel</Text>
            </SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    ButtonVariant, Input, InputApi, SheetEvent, button, input, label, sheet,
    sheet_close, sheet_content, sheet_description, sheet_footer, sheet_header,
    sheet_title,
};

fn profile_fields(name: ComponentRef<Input>) -> impl IntoElement {
    let username = component_ref::<Input>();
    view()
        .gap_4()
        .px_4()
        .child(
            view()
                .gap_2()
                .child(label().html_for(name).child("Name"))
                .child(
                    input().component_ref(&name).default_value("Pedro Duarte"),
                ),
        )
        .child(
            view()
                .gap_2()
                .child(label().html_for(username).child("Username"))
                .child(
                    input().component_ref(&username).default_value("@peduarte"),
                ),
        )
}

#[component]
pub fn SheetControlled() -> impl IntoElement {
    let open = signal(false);
    let log = signal(Vec::<String>::new());
    let first = component_ref::<Input>();
    let note = move |entry: String| {
        log.update(|log| {
            log.drain(..log.len().saturating_sub(3));
            log.push(entry);
        });
    };
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_3()
        .child(
            button()
                .on_press(move |_: &_| open.set(true))
                .child("Open from the app"),
        )
        .child(
            sheet()
                .open(move || Some(open.get()))
                .on_open_change(move |e: &SheetEvent| {
                    if let SheetEvent::OpenChange(next, reason) = e {
                        open.set(*next);
                        note(format!(
                            "openChange: {next} ({})",
                            reason.js_name()
                        ));
                    }
                })
                .on_open(move || {
                    if let Some(field) = first.api::<InputApi>() {
                        field.focus();
                    }
                    note("open".into());
                })
                .on_close(move || note("close".into()))
                .child(
                    sheet_content()
                        .child(
                            sheet_header()
                                .child(sheet_title().child("Edit profile"))
                                .child(sheet_description().child(
                                    "The name field has the focus as it opens.",
                                )),
                        )
                        .child(profile_fields(first))
                        .child(
                            sheet_footer()
                                .child(
                                    sheet_close()
                                        .variant(ButtonVariant::Default)
                                        .child("Save changes"),
                                )
                                .child(sheet_close().child("Cancel")),
                        ),
                ),
        )
}`,
  },

  events: {
    tsx: `import { signal, Text, View } from "nsh";

export function SheetEvents() {
  const log = signal<string[]>([]);
  return (
    <View class="gap-4 items-start">
      {log().length === 0 ? (
        <Text class="text-sm text-muted-foreground">Nothing yet</Text>
      ) : (
        log().map((l) => (
          <Text class="font-mono text-xs text-foreground">{l}</Text>
        ))
      )}
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;

#[component]
pub fn SheetEvents() -> impl IntoElement {
    let log = signal(Vec::<SharedString>::new());
    view().gap_4().items_start().child(
        when(
            move || log.with(Vec::is_empty),
            || {
                text("Nothing yet")
                    .text_sm()
                    .text_color(move || theme().muted_foreground)
            },
        )
        .otherwise(move || {
            each(log, SharedString::clone, |line, _| {
                text(line.get())
                    .font_family(move || {
                        theme().font_mono.clone().unwrap_or("monospace".into())
                    })
                    .text_xs()
                    .text_color(move || theme().foreground)
            })
        }),
    )
}`,
  },
};
