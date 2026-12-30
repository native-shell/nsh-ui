// Generated from `../pages/dialog.tsx` and `tests/samples/dialog.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { signal, type Signal, Text, View } from "nsh";
import {
  Button,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  type InputRef,
  Label,
} from "nsh-ui";

function ProfileFields(props: { name?: Signal<InputRef | undefined> }) {
  const name = props.name ?? signal<InputRef>();
  const username = signal<InputRef>();
  return (
    <View class="gap-4">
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

export function DialogOverview() {
  return (
    <DialogContent class="max-w-md">
      <DialogHeader>
        <DialogTitle>
          <Text>Edit profile</Text>
        </DialogTitle>
        <DialogDescription>
          <Text>
            Make changes to your profile here. Click save when you're done.
          </Text>
        </DialogDescription>
      </DialogHeader>
      <ProfileFields />
      <DialogFooter>
        <DialogClose>
          <Text>Cancel</Text>
        </DialogClose>
        <Button>
          <Text>Save changes</Text>
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    Input, button, dialog_close, dialog_content, dialog_description,
    dialog_footer, dialog_header, dialog_title, input, label,
};

fn profile_fields() -> impl IntoElement {
    let name = component_ref::<Input>();
    let username = component_ref::<Input>();
    view()
        .gap_4()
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
pub fn DialogOverview() -> impl IntoElement {
    dialog_content()
        .style(|s| s.max_w(px(448.0)))
        .child(
            dialog_header()
                .child(dialog_title().child("Edit profile"))
                .child(dialog_description().child(
                    "Make changes to your profile here. Click save when you're \\
                     done.",
                )),
        )
        .child(profile_fields())
        .child(
            dialog_footer()
                .child(dialog_close().child("Cancel"))
                .child(button().child("Save changes")),
        )
}`,
  },

  open: {
    tsx: `import { Scroll, signal, type Signal, Text, View } from "nsh";
import {
  Button,
  Checkbox,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  type InputRef,
  Label,
  Textarea,
  toast,
} from "nsh-ui";

const terms = [
  "These terms apply to your use of the service and every workspace you join.",
  "You keep the rights to what you upload. You give us the rights we need to store it, show it to the people you share it with, and keep backups.",
  "Payments renew each month until you cancel. Cancelling stops the next renewal; the current month stays paid.",
  "We may change these terms. We tell you by email 30 days before a change that affects you, and you may leave before it applies.",
  "We keep logs for 90 days to find faults and abuse, then delete them. Exports and deletion are in your settings.",
  "Either of us may end this agreement at any time. When it ends, you can export your data for 30 days.",
];

function ProfileFields(props: { name?: Signal<InputRef | undefined> }) {
  const name = props.name ?? signal<InputRef>();
  const username = signal<InputRef>();
  return (
    <View class="gap-4">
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

function EditProfileDialog() {
  return (
    <Dialog
      trigger={
        <Button variant="outline">
          <Text>Edit profile</Text>
        </Button>
      }
    >
      <DialogContent class="max-w-md">
        <DialogHeader>
          <DialogTitle>
            <Text>Edit profile</Text>
          </DialogTitle>
          <DialogDescription>
            <Text>
              Make changes to your profile here. Click save when you're done.
            </Text>
          </DialogDescription>
        </DialogHeader>
        <ProfileFields />
        <DialogFooter>
          <DialogClose>
            <Text>Cancel</Text>
          </DialogClose>
          <DialogClose
            variant="default"
            onPress={() => toast("Profile saved", { kind: "success" })}
          >
            <Text>Save changes</Text>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function TermsDialog() {
  const agreed = signal(false);
  return (
    <Dialog
      trigger={
        <Button variant="outline">
          <Text>Terms of service</Text>
        </Button>
      }
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            <Text>Terms of service</Text>
          </DialogTitle>
          <DialogDescription>
            <Text>Last updated March 2025.</Text>
          </DialogDescription>
        </DialogHeader>
        <Scroll class="max-h-[240px]" contentClass="gap-3 pr-3">
          {[...terms, ...terms].map((t, i) => (
            <Text class="text-sm leading-6">{\`\${i + 1}. \${t}\`}</Text>
          ))}
        </Scroll>
        <Checkbox checked={agreed()} onChange={(e) => agreed.set(e.checked)}>
          <Text>I have read and accept the terms</Text>
        </Checkbox>
        <DialogFooter>
          <DialogClose>
            <Text>Decline</Text>
          </DialogClose>
          <DialogClose variant="default" disabled={!agreed()}>
            <Text>Accept</Text>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ShareDialog() {
  return (
    <Dialog
      trigger={
        <Button variant="outline">
          <Text>Share link</Text>
        </Button>
      }
    >
      <DialogContent closeButton={false} class="max-w-[448px]">
        <DialogHeader>
          <DialogTitle>
            <Text>Share link</Text>
          </DialogTitle>
          <DialogDescription>
            <Text>Anyone who has this link will be able to view this.</Text>
          </DialogDescription>
        </DialogHeader>
        <Input
          defaultValue="https://example.com/docs/installation"
          accessibilityLabel="Link"
          readonly
        />
        <DialogFooter class="justify-start">
          <DialogClose variant="secondary">
            <Text>Close</Text>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function FeedbackDialog() {
  const text = signal("");
  return (
    <Dialog
      trigger={
        <Button variant="ghost">
          <Text>Send feedback</Text>
        </Button>
      }
      closeOnBackdropPress={false}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            <Text>Send feedback</Text>
          </DialogTitle>
          <DialogDescription>
            <Text>
              A press outside does not close this one: what you typed stays.
            </Text>
          </DialogDescription>
        </DialogHeader>
        <Textarea
          placeholder="Tell us what you think…"
          accessibilityLabel="Feedback"
          value={text()}
          onChange={(e) => text.set(e.value)}
        />
        <DialogFooter>
          <DialogClose>
            <Text>Cancel</Text>
          </DialogClose>
          <DialogClose
            variant="default"
            disabled={text().trim() === ""}
            onPress={() => {
              toast("Thanks for the feedback", {
                description: \`\${text().length} characters sent.\`,
              });
              text.set("");
            }}
          >
            <Text>Send</Text>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function DialogOpen() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <EditProfileDialog />
      <TermsDialog />
      <ShareDialog />
      <FeedbackDialog />
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    ButtonVariant, Input, ToastKind, button, checkbox, dialog, dialog_close,
    dialog_content, dialog_description, dialog_footer, dialog_header,
    dialog_title, input, label, textarea, toast,
};

const TERMS: [&str; 6] = [
    "These terms apply to your use of the service and every workspace you \\
     join.",
    "You keep the rights to what you upload. You give us the rights we need to \\
     store it, show it to the people you share it with, and keep backups.",
    "Payments renew each month until you cancel. Cancelling stops the next \\
     renewal; the current month stays paid.",
    "We may change these terms. We tell you by email 30 days before a change \\
     that affects you, and you may leave before it applies.",
    "We keep logs for 90 days to find faults and abuse, then delete them. \\
     Exports and deletion are in your settings.",
    "Either of us may end this agreement at any time. When it ends, you can \\
     export your data for 30 days.",
];

fn profile_fields() -> impl IntoElement {
    let name = component_ref::<Input>();
    let username = component_ref::<Input>();
    view()
        .gap_4()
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

fn edit_profile_dialog() -> impl IntoElement {
    dialog()
        .trigger(
            button()
                .variant(ButtonVariant::Outline)
                .child("Edit profile"),
        )
        .child(
            dialog_content()
                .style(|s| s.max_w(px(448.0)))
                .child(
                    dialog_header()
                        .child(dialog_title().child("Edit profile"))
                        .child(dialog_description().child(
                            "Make changes to your profile here. Click save \\
                             when you're done.",
                        )),
                )
                .child(profile_fields())
                .child(
                    dialog_footer()
                        .child(dialog_close().child("Cancel"))
                        .child(
                            dialog_close()
                                .variant(ButtonVariant::Default)
                                .on_press(|_: &_| {
                                    toast("Profile saved")
                                        .kind(ToastKind::Success)
                                        .show();
                                })
                                .child("Save changes"),
                        ),
                ),
        )
}

fn terms_dialog() -> impl IntoElement {
    let agreed = signal(false);
    dialog()
        .trigger(
            button()
                .variant(ButtonVariant::Outline)
                .child("Terms of service"),
        )
        .child(
            dialog_content()
                .child(
                    dialog_header()
                        .child(dialog_title().child("Terms of service"))
                        .child(
                            dialog_description()
                                .child("Last updated March 2025."),
                        ),
                )
                .child(scroll().max_h(px(240.0)).child(
                    view().gap_3().pr_3().children(
                        [TERMS, TERMS].concat().into_iter().enumerate().map(
                            |(i, term)| {
                                text(format!("{}. {term}", i + 1))
                                    .text_sm()
                                    .line_height(px(24.0))
                            },
                        ),
                    ),
                ))
                .child(
                    checkbox()
                        .checked(agreed)
                        .on_change(move |checked: &bool| agreed.set(*checked))
                        .child("I have read and accept the terms"),
                )
                .child(
                    dialog_footer()
                        .child(dialog_close().child("Decline"))
                        .child(
                            dialog_close()
                                .variant(ButtonVariant::Default)
                                .disabled(move || !agreed.get())
                                .child("Accept"),
                        ),
                ),
        )
}

fn share_dialog() -> impl IntoElement {
    dialog()
        .trigger(button().variant(ButtonVariant::Outline).child("Share link"))
        .child(
            dialog_content()
                .close_button(false)
                .style(|s| s.max_w(px(448.0)))
                .child(
                    dialog_header()
                        .child(dialog_title().child("Share link"))
                        .child(dialog_description().child(
                            "Anyone who has this link will be able to view \\
                             this.",
                        )),
                )
                .child(
                    input()
                        .default_value("https://example.com/docs/installation")
                        .accessibility_label("Link")
                        .readonly(true),
                )
                .child(
                    dialog_footer().justify_start().child(
                        dialog_close()
                            .variant(ButtonVariant::Secondary)
                            .child("Close"),
                    ),
                ),
        )
}

fn feedback_dialog() -> impl IntoElement {
    let feedback = signal(SharedString::default());
    let send = move |_: &_| {
        let count = feedback.with(|f| f.chars().count());
        toast("Thanks for the feedback")
            .description(format!("{count} characters sent."))
            .show();
        feedback.set(SharedString::default());
    };
    dialog()
        .trigger(
            button()
                .variant(ButtonVariant::Ghost)
                .child("Send feedback"),
        )
        .close_on_backdrop_press(false)
        .child(
            dialog_content()
                .child(
                    dialog_header()
                        .child(dialog_title().child("Send feedback"))
                        .child(dialog_description().child(
                            "A press outside does not close this one: what you \\
                             typed stays.",
                        )),
                )
                .child(
                    textarea()
                        .placeholder("Tell us what you think…")
                        .accessibility_label("Feedback")
                        .value(move || feedback.get())
                        .on_change(move |value: &String| {
                            feedback.set(value.clone().into())
                        }),
                )
                .child(
                    dialog_footer()
                        .child(dialog_close().child("Cancel"))
                        .child(
                            dialog_close()
                                .variant(ButtonVariant::Default)
                                .disabled(move || {
                                    feedback.with(|f| f.trim().is_empty())
                                })
                                .on_press(send)
                                .child("Send"),
                        ),
                ),
        )
}

#[component]
pub fn DialogOpen() -> impl IntoElement {
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_3()
        .child(edit_profile_dialog())
        .child(terms_dialog())
        .child(share_dialog())
        .child(feedback_dialog())
}`,
  },

  placement: {
    tsx: `import { Scroll, signal, Text, View } from "nsh";
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
} from "nsh-ui";

const terms = [
  "These terms apply to your use of the service and every workspace you join.",
  "You keep the rights to what you upload. You give us the rights we need to store it, show it to the people you share it with, and keep backups.",
  "Payments renew each month until you cancel. Cancelling stops the next renewal; the current month stays paid.",
  "We may change these terms. We tell you by email 30 days before a change that affects you, and you may leave before it applies.",
  "We keep logs for 90 days to find faults and abuse, then delete them. Exports and deletion are in your settings.",
  "Either of us may end this agreement at any time. When it ends, you can export your data for 30 days.",
];

const pages = [
  "Installation",
  "Theming",
  "Dark mode",
  "Tokens",
  "Typography",
  "Dialog",
  "Dropdown menu",
  "Toast",
];

function SearchDialog() {
  const query = signal("");
  const found = () =>
    pages.filter((page) => page.toLowerCase().includes(query().toLowerCase()));
  return (
    <Dialog
      trigger={
        <Button variant="outline">
          <Text>Search the docs</Text>
        </Button>
      }
    >
      <DialogContent placement="top" closeButton={false} class="gap-3">
        <DialogHeader>
          <DialogTitle>
            <Text>Search the docs</Text>
          </DialogTitle>
        </DialogHeader>
        <Input
          value={query()}
          onChange={({ value }) => query.set(value)}
          placeholder="Type a page's name"
          accessibilityLabel="Search"
        />
        <View class="gap-1">
          {found().length === 0 ? (
            <Text class="text-muted-foreground">No page by that name.</Text>
          ) : null}
          {found().map((page) => (
            <Text class="py-1">{page}</Text>
          ))}
        </View>
      </DialogContent>
    </Dialog>
  );
}

function PreviewDialog() {
  return (
    <Dialog
      trigger={
        <Button variant="outline">
          <Text>Full screen</Text>
        </Button>
      }
    >
      <DialogContent placement="fullScreen">
        <DialogHeader>
          <DialogTitle>
            <Text>Terms of service</Text>
          </DialogTitle>
          <DialogDescription>
            <Text>The whole window, for a text worth the room.</Text>
          </DialogDescription>
        </DialogHeader>
        <Scroll class="flex-1">
          <View class="gap-3">
            {terms.map((line) => (
              <Text class="text-muted-foreground">{line}</Text>
            ))}
          </View>
        </Scroll>
        <DialogFooter>
          <DialogClose>
            <Text>Done</Text>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function DialogPlacement() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <SearchDialog />
      <PreviewDialog />
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{
    ButtonVariant, button, dialog, dialog_close, dialog_content,
    dialog_description, dialog_footer, dialog_header, dialog_title, input,
};

const TERMS: [&str; 6] = [
    "These terms apply to your use of the service and every workspace you \\
     join.",
    "You keep the rights to what you upload. You give us the rights we need to \\
     store it, show it to the people you share it with, and keep backups.",
    "Payments renew each month until you cancel. Cancelling stops the next \\
     renewal; the current month stays paid.",
    "We may change these terms. We tell you by email 30 days before a change \\
     that affects you, and you may leave before it applies.",
    "We keep logs for 90 days to find faults and abuse, then delete them. \\
     Exports and deletion are in your settings.",
    "Either of us may end this agreement at any time. When it ends, you can \\
     export your data for 30 days.",
];

const PAGES: [&str; 8] = [
    "Installation",
    "Theming",
    "Dark mode",
    "Tokens",
    "Typography",
    "Dialog",
    "Dropdown menu",
    "Toast",
];

fn search_dialog() -> impl IntoElement {
    let query = signal(SharedString::default());
    let found = computed(move || {
        let query = query.get().to_lowercase();
        PAGES
            .into_iter()
            .filter(|page| page.to_lowercase().contains(&query))
            .collect::<Vec<_>>()
    });
    dialog()
        .trigger(
            button()
                .variant(ButtonVariant::Outline)
                .child("Search the docs"),
        )
        .child(
            dialog_content()
                .placement(nsh_ui::DialogPlacement::Top)
                .close_button(false)
                .style(|s| s.gap_3())
                .child(
                    dialog_header()
                        .child(dialog_title().child("Search the docs")),
                )
                .child(
                    input()
                        .value(move || query.get())
                        .on_change(move |value: &String| {
                            query.set(value.clone().into())
                        })
                        .placeholder("Type a page's name")
                        .accessibility_label("Search"),
                )
                .child(
                    view()
                        .gap_1()
                        .child(when(
                            move || found.with(Vec::is_empty),
                            || {
                                text("No page by that name.").text_color(
                                    move || theme().muted_foreground,
                                )
                            },
                        ))
                        .child(each(
                            found,
                            |page: &&str| *page,
                            |page, _| text(page.get_untracked()).py_1(),
                        )),
                ),
        )
}

fn preview_dialog() -> impl IntoElement {
    dialog()
        .trigger(
            button()
                .variant(ButtonVariant::Outline)
                .child("Full screen"),
        )
        .child(
            dialog_content()
                .placement(nsh_ui::DialogPlacement::FullScreen)
                .child(
                    dialog_header()
                        .child(dialog_title().child("Terms of service"))
                        .child(dialog_description().child(
                            "The whole window, for a text worth the room.",
                        )),
                )
                .child(scroll().flex_1().child(view().gap_3().children(
                    TERMS.map(|line| {
                        text(line).text_color(move || theme().muted_foreground)
                    }),
                )))
                .child(dialog_footer().child(dialog_close().child("Done"))),
        )
}

#[component]
pub fn DialogPlacement() -> impl IntoElement {
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_3()
        .child(search_dialog())
        .child(preview_dialog())
}`,
  },

  longContent: {
    tsx: `import { Scroll, signal, Text, View } from "nsh";
import {
  Button,
  Checkbox,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
} from "nsh-ui";

const shippingFields = [
  "Full name",
  "Company",
  "Street address",
  "Apartment, suite",
  "City",
  "State or province",
  "Postal code",
  "Country",
  "Phone",
  "Email",
  "Delivery notes",
];

export function DialogLongContent() {
  const billing = signal(true);
  return (
    <Dialog
      trigger={
        <Button variant="outline">
          <Text>Shipping address</Text>
        </Button>
      }
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            <Text>Shipping address</Text>
          </DialogTitle>
          <DialogDescription>
            <Text>
              Where the order goes. Tab moves through the fields and scrolls to
              each.
            </Text>
          </DialogDescription>
        </DialogHeader>
        <Scroll class="flex-auto" contentClass="gap-4">
          {shippingFields.map((field) => (
            <View class="gap-2">
              <Text class="text-sm font-medium">{field}</Text>
              <Input accessibilityLabel={field} placeholder={field} />
            </View>
          ))}
          <Checkbox
            checked={billing()}
            onChange={(e) => billing.set(e.checked)}
          >
            <Text>Use as the billing address</Text>
          </Checkbox>
        </Scroll>
        <DialogFooter>
          <DialogClose>
            <Text>Cancel</Text>
          </DialogClose>
          <DialogClose variant="default">
            <Text>Save address</Text>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    ButtonVariant, button, checkbox, dialog, dialog_close, dialog_content,
    dialog_description, dialog_footer, dialog_header, dialog_title, input,
};

const SHIPPING_FIELDS: [&str; 11] = [
    "Full name",
    "Company",
    "Street address",
    "Apartment, suite",
    "City",
    "State or province",
    "Postal code",
    "Country",
    "Phone",
    "Email",
    "Delivery notes",
];

#[component]
pub fn DialogLongContent() -> impl IntoElement {
    let billing = signal(true);
    let fields = SHIPPING_FIELDS.map(|field| {
        view()
            .gap_2()
            .child(text(field).text_sm().font_weight(FontWeight::MEDIUM))
            .child(input().accessibility_label(field).placeholder(field))
    });
    dialog()
        .trigger(
            button()
                .variant(ButtonVariant::Outline)
                .child("Shipping address"),
        )
        .child(
            dialog_content()
                .child(
                    dialog_header()
                        .child(dialog_title().child("Shipping address"))
                        .child(dialog_description().child(
                            "Where the order goes. Tab moves through the \\
                             fields and scrolls to each.",
                        )),
                )
                .child(
                    scroll().flex_auto().child(
                        view().gap_4().children(fields).child(
                            checkbox()
                                .checked(billing)
                                .on_change(move |checked: &bool| {
                                    billing.set(*checked)
                                })
                                .child("Use as the billing address"),
                        ),
                    ),
                )
                .child(
                    dialog_footer()
                        .child(dialog_close().child("Cancel"))
                        .child(
                            dialog_close()
                                .variant(ButtonVariant::Default)
                                .child("Save address"),
                        ),
                ),
        )
}`,
  },

  bottomSheet: {
    tsx: `import { Text, View } from "nsh";
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  ThemeScope,
  toast,
} from "nsh-ui";

function BottomSheetDialog(props: {
  label: string;
  footerLayout: number;
  presentation?: number;
}) {
  return (
    <ThemeScope
      tokens={{
        "dialog-presentation": props.presentation ?? 1,
        "sheet-radius": "16px",
        "sheet-footer-layout": props.footerLayout,
        "dialog-close-button-visible": 0,
      }}
    >
      <Dialog
        closeOnSwipe
        trigger={
          <Button variant="outline">
            <Text>{props.label}</Text>
          </Button>
        }
      >
        <DialogContent grabber>
          <DialogHeader>
            <DialogTitle>
              <Text>Discard this draft?</Text>
            </DialogTitle>
            <DialogDescription>
              <Text>
                Your changes will be lost. Press Keep editing to go back.
              </Text>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose>
              <Text>Keep editing</Text>
            </DialogClose>
            <DialogClose
              variant="destructive"
              onPress={() => toast("Draft discarded")}
            >
              <Text>Discard</Text>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </ThemeScope>
  );
}

export function DialogBottomSheet() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <BottomSheetDialog label="Stacked buttons" footerLayout={3} />
      <BottomSheetDialog label="Buttons in a row" footerLayout={2} />
      <BottomSheetDialog
        label="On phones only"
        footerLayout={2}
        presentation={2}
      />
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    ButtonVariant, ScopeTokens, button, dialog, dialog_close, dialog_content,
    dialog_description, dialog_footer, dialog_header, dialog_title,
    theme_scope, toast,
};

fn bottom_sheet_dialog(
    label: &'static str,
    footer_layout: i32,
    presentation: i32,
) -> impl IntoElement {
    theme_scope()
        .tokens(
            ScopeTokens::new()
                .set("dialog-presentation", presentation)
                .set("sheet-radius", "16px")
                .set("sheet-footer-layout", footer_layout)
                .set("dialog-close-button-visible", 0),
        )
        .child(
            dialog()
                .close_on_swipe(true)
                .trigger(button().variant(ButtonVariant::Outline).child(label))
                .child(
                    dialog_content()
                        .grabber(true)
                        .child(
                            dialog_header()
                                .child(
                                    dialog_title().child("Discard this draft?"),
                                )
                                .child(dialog_description().child(
                                    "Your changes will be lost. Press Keep \\
                                     editing to go back.",
                                )),
                        )
                        .child(
                            dialog_footer()
                                .child(dialog_close().child("Keep editing"))
                                .child(
                                    dialog_close()
                                        .variant(ButtonVariant::Destructive)
                                        .on_press(|_: &_| {
                                            toast("Draft discarded").show();
                                        })
                                        .child("Discard"),
                                ),
                        ),
                ),
        )
}

#[component]
pub fn DialogBottomSheet() -> impl IntoElement {
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_3()
        .child(bottom_sheet_dialog("Stacked buttons", 3, 1))
        .child(bottom_sheet_dialog("Buttons in a row", 2, 1))
        .child(bottom_sheet_dialog("On phones only", 2, 2))
}`,
  },

  controlled: {
    tsx: `import { signal, type Signal, Text, View } from "nsh";
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  type InputRef,
  Label,
} from "nsh-ui";

function ProfileFields(props: { name?: Signal<InputRef | undefined> }) {
  const name = props.name ?? signal<InputRef>();
  const username = signal<InputRef>();
  return (
    <View class="gap-4">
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

export function DialogControlled() {
  const open = signal(false);
  const log = signal<string[]>([]);
  const first = signal<InputRef>();
  const note = (entry: string) => log.set([...log().slice(-3), entry]);
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Button onPress={() => open.set(true)}>
        <Text>Open from the app</Text>
      </Button>
      <Dialog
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
        <DialogContent class="max-w-md">
          <DialogHeader>
            <DialogTitle>
              <Text>Edit profile</Text>
            </DialogTitle>
            <DialogDescription>
              <Text>The name field has the focus as it opens.</Text>
            </DialogDescription>
          </DialogHeader>
          <ProfileFields name={first} />
          <DialogFooter>
            <DialogClose>
              <Text>Cancel</Text>
            </DialogClose>
            <DialogClose variant="default">
              <Text>Save changes</Text>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    ButtonVariant, DialogEvent, Input, InputApi, button, dialog, dialog_close,
    dialog_content, dialog_description, dialog_footer, dialog_header,
    dialog_title, input, label,
};

fn profile_fields(name: ComponentRef<Input>) -> impl IntoElement {
    let username = component_ref::<Input>();
    view()
        .gap_4()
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
pub fn DialogControlled() -> impl IntoElement {
    let open = signal(false);
    let log = signal(Vec::<String>::new());
    let first = component_ref::<Input>();
    let note = move |entry: String| {
        log.update(|log| {
            log.push(entry);
            log.drain(..log.len().saturating_sub(4));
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
            dialog()
                .open(move || open.get())
                .on_open_change(move |e: &DialogEvent| {
                    let DialogEvent::OpenChange(next, reason) = e else {
                        return;
                    };
                    open.set(*next);
                    note(format!("open_change: {next} ({reason:?})"));
                })
                .on_open(move || {
                    if let Some(name) = first.api::<InputApi>() {
                        name.focus();
                    }
                    note("open".into());
                })
                .on_close(move || note("close".into()))
                .child(
                    dialog_content()
                        .style(|s| s.max_w(px(448.0)))
                        .child(
                            dialog_header()
                                .child(dialog_title().child("Edit profile"))
                                .child(dialog_description().child(
                                    "The name field has the focus as it opens.",
                                )),
                        )
                        .child(profile_fields(first))
                        .child(
                            dialog_footer()
                                .child(dialog_close().child("Cancel"))
                                .child(
                                    dialog_close()
                                        .variant(ButtonVariant::Default)
                                        .child("Save changes"),
                                ),
                        ),
                ),
        )
}`,
  },

  events: {
    tsx: `import { signal, Text, View } from "nsh";

export function DialogEvents() {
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
pub fn DialogEvents() -> impl IntoElement {
    let log = signal(Vec::<SharedString>::new());
    view()
        .gap_4()
        .items_start()
        .child(when(
            move || log.with(Vec::is_empty),
            || {
                text("Nothing yet")
                    .text_sm()
                    .text_color(move || theme().muted_foreground)
            },
        ))
        .child(dynamic(move || {
            let mono =
                move || theme().font_mono.clone().unwrap_or("monospace".into());
            let line = |entry| {
                text(entry)
                    .font_family(mono)
                    .text_xs()
                    .text_color(move || theme().foreground)
            };
            log.get().into_iter().map(line).collect::<Vec<_>>()
        }))
}`,
  },
};
