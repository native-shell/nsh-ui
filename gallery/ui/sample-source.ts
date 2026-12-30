// The home page's sample as text (no NSH): `InviteCard` (`sample.tsx`) as the
// site shows its source, imports left out. The two must stay the same code,
// as must the Rust and `tests/samples/home.rs`, which a test holds it to.

export const INVITE_FILE = { tsx: "invite-card.tsx", rust: "invite_card.rs" };

export const INVITE_SOURCE = {
  tsx: `
export function InviteCard() {
  const email = signal("");
  return (
    <Card>
      <CardHeader>
        <CardTitle><Text>Invite a teammate</Text></CardTitle>
        <CardDescription><Text>They join every project.</Text></CardDescription>
      </CardHeader>
      <CardContent class="gap-2">
        <Label><Text>Email</Text></Label>
        <Input placeholder="ada@northwind.dev" value={email()}
          onChange={(e) => email.set(e.value)} />
      </CardContent>
      <CardFooter class="justify-end gap-2">
        <Button variant="outline"><Text>Cancel</Text></Button>
        <Button disabled={!email().includes("@")}><Text>Send invite</Text></Button>
      </CardFooter>
    </Card>
  );
}
`,
  rust: `
#[component]
pub fn InviteCard() -> impl IntoElement {
    let email = signal(String::new());
    card()
        .child(
            card_header()
                .child(card_title().child("Invite a teammate"))
                .child(card_description().child("They join every project.")),
        )
        .child(
            card_content().gap_2().child(label().child("Email")).child(
                input()
                    .placeholder("ada@northwind.dev")
                    .accessibility_label("Email")
                    .value(move || Some(email.get().into()))
                    .on_change(move |value: &String| email.set(value.clone())),
            ),
        )
        .child(
            card_footer()
                .justify_end()
                .gap_2()
                .child(button().variant(ButtonVariant::Outline).child("Cancel"))
                .child(
                    button()
                        .disabled(move || !email.get().contains('@'))
                        .child("Send invite"),
                ),
        )
}
`,
};
