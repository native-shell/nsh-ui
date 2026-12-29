# Label

Status: implemented (P1). Used in forms with [Input](input.md) / [Textarea](textarea.md); a Label draws no frame and
follows only its field's `disabled` (its own, or the control `htmlFor` names). The `label-*` tokens are also read by the `label` parts of Checkbox, Switch and
RadioGroup ([Tokens](#tokens)).

## Usage

The text naming a control: a form field's name, the words beside a Checkbox or a Switch. The look: 14, medium weight, a
line height of 1, in a row with icons or controls. Pressing a Label moves the focus to the field it names (`htmlFor`).

## When not to use

| Need | Use instead |
|---|---|
| The words beside a Checkbox, a Switch or a RadioGroup item | Their children (the `label` part of those components, in their specs): pressing the words toggles them and screen readers get the name; no separate Label beside them |
| A field's description, error, required mark, count | Form / Field (P3: FieldLabel, FieldDescription, FieldError); `Text` in P1 |
| Body text, headings, group titles | `Text` with Tailwind classes (`text-sm`, `font-semibold`, ...) |
| A small status or count | Badge |

## Built on

No `nsh/base` component and no host element: a Label is a `view` in a row around the app's children, written in this
library. It does what a web `<label>` does, and only that: pressing it focuses the control its `for` names, and a
double click selects no text:

- With `htmlFor` naming a control, pressing the Label focuses a text control (an `Input`, a `Textarea`, a `Select`'s
  trigger: as its ref's `focus()`) and presses a checkbox-like one (a `Checkbox` or a `Switch` toggles and reports
  `onChange`, as a browser's `<label>` does); not while the Label or the control is disabled. A checkbox-like control
  is also focused as a press on it would focus it: where a press focuses what it lands on (Windows, Linux, the web,
  Android), not on macOS and iOS; the pointer's focus draws no ring. A text control's text is never selected by it
  (only `selectTextOnFocus` does that): the caret goes to the end on macOS and stays where it was elsewhere, and a
  field that has the focus already is left as it is.
- Its text is not selectable (`select-none`), so a double click selects nothing.

## API

### Props

| TSX | Rust | Type | Default | Notes |
|---|---|---|---|---|
| `children` | `.child(..)` / `.children(..)` | string, elements | — | The label: string children are its words, elements (an icon, a Badge) sit beside them, spaced by `gap`. Long words wrap ([Long labels](#long-labels)) |
| `htmlFor` | `html_for` | TSX: `InputRef \| TextareaRef \| SelectRef \| ComboboxRef \| CheckboxRef \| SwitchRef \| DatePickerRef \| NumberInputRef`; Rust: `FieldRef`, from a `ComponentRef` of one of those | — | What a press focuses or presses. Named as React's `htmlFor`. A Label before its control gets the ref through a signal (below). Inside a [Field](field.md), `FieldLabel` names the field's control without it |
| `disabled` | `disabled` | `boolean` | `false` | Dimmed (`opacity-disabled`), presses do nothing. The Label is also dimmed while the control `htmlFor` names is disabled (by its own `disabled`, its `Field`'s or its `FieldSet`'s), as CSS's `peer-disabled` would do; NSH has no `peer-*`, so the control tells it (G3). Pass `disabled` for a label that names no control |
| `class` | `class` | `string` | — | The root's classes, merged last |
| `style` | `style` | `StyleProp<ViewStyle>` / `Style` | — | The root's style; a text `color` or `fontSize` here reaches the text inside |

**A ref made after the Label.** TSX makes elements in order, and reads a plain variable once: `htmlFor={field}` on a
Label above `<Input ref={field}>` reads it before the Input sets it, and stays empty. Keep the ref in a signal, which
`ref` fills and `htmlFor={field()}` follows:

```tsx
const field = signal<InputRef>();
<Label htmlFor={field()}>Email</Label>
<Input ref={field} accessibilityLabel="Email" />
```

A Label after its field may take a plain variable. Rust has no such order: a `ComponentRef` is found when the Label is
pressed.

No `size`, `variant`, `required` or `invalid`: a label is text, and those belong to the field. A required mark and red
text on errors belong to Field (P3; its label turns `text-destructive` when invalid).

### Events

None. (Focusing or pressing on a press is `htmlFor`'s built-in behavior and reports nothing; an app that wants something else uses
a `View` with `onPress`.)

### Parts

The root alone (a `view`, a row). The text styles (size, weight, color, line height) are set on the root and inherited
by the text inside (the one a string child is set in, or the app's `Text`), so `class` / `style` on the root restyle it;
there is no `textClass`.

## Variants and sizes

No variants. **No `size`**: one size, `text-sm`, over fields of every size; a small label beside a
small field uses `class="text-xs"`.

### Long labels

A label is as wide as its words, up to its parent's width, where a string wraps between its words and inside one
longer than the line; an icon or a Badge beside it keeps its size.

- Beside the control of a horizontal [Field](field.md) it shrinks to share the row, no narrower than its longest word,
  as a `FieldLabel` does.
- In a row of the app's it keeps its width, up to the row's: a control there does not shrink either, and would leave a
  short label no room. `class="shrink"` lets it wrap beside what follows it.
- A `Text` child, and any text from Rust, is the app's own element and lays itself out: `<Text class="shrink">` wraps,
  `<Text class="shrink truncate">` is cut to one line; `text(..).flex_shrink(1.0)` in Rust.
- Wrapped lines are as far apart as the text is tall (`leading-none`, [States](#states)), which is tight for more than
  one line: a label expected to wrap takes a taller line (`class="leading-5"`), as `FieldLabel` has.

## States

| State | Look | Classes |
|---|---|---|
| Rest | Text `label-font-size` (14), weight `label-font-weight` (500), color `label-foreground` (`foreground`), line height = text size (`leading-none`); a row, centered, children `label-gap` (8) apart; text not selectable | `flex items-center gap-2 text-sm leading-none font-medium select-none` |
| hover | Unchanged; the arrow cursor (not the hand: it is no link; gpui-kit's Design Guides) | none |
| active (pressed) | Unchanged, no press feedback (it is no button); the effect is the field taking the focus and showing its ring | none |
| focus-visible | Does not apply: a Label takes no focus | — |
| disabled | `opacity-disabled` (0.5) over all; a press focuses nothing. From its own `disabled`, or while the control `htmlFor` names is disabled | `peer-disabled:opacity-50 group-data-[disabled=true]:opacity-50 group-data-[disabled=true]:pointer-events-none` |
| invalid / loading | Do not apply ([API](#api)) | — |

`peer-disabled:cursor-not-allowed` is not copied: on desktops a disabled control's label keeps the arrow cursor (as a
disabled Input).

A line height equal to the text size is a deliberate `leading-none`, an exception to "components set no line heights
of their own". The font is taller than that line, so descenders (g, j, y) and the marks above capitals (Å) pass the
Label's box, and show there, as in a browser. On macOS and iOS NSH cuts them at the box ([NSH gaps](#nsh-gaps), G4).
The Label does not take foundation's line height (20) for that: it would move every field below a label by 6. The
gallery shows a label with descenders and labels in Chinese, Japanese and Korean, their boxes shaded.

## Pointer and touch

| | Pointer | Touch |
|---|---|---|
| Text | 14 | 14 (not the fields' 16 on touch: a label is `text-sm` on narrow screens too; 16 only keeps a browser from zooming into a field) |
| Hit area | The label's box | The label's box, **not padded to 44**: it is no control of its own, its field already meets the target, and padding would take presses from the fields above and below |
| A larger hit area | Where nothing pressable is directly above or below, `class="-my-1 py-1"`: the box grows 4 above and below (14 to 22) and the negative margin gives the room back, so neither the text nor the field moves. A press there focuses the field | The same |
| Press | A full click (on release) focuses the field, as a browser's `<label>` click | The same (on a tap's release), showing the software keyboard; a scrolling drag does not trigger it |

## Accessibility

- **No accessibility relation.** NSH has no labelledby ([Input's NSH gaps](input.md#nsh-gaps), G1), so a Label cannot be
  its field's screen reader name. The Label is read as plain text, and the field's name is the field's
  `accessibilityLabel`.
- The Label is not hidden from screen readers (see [Decisions](#decisions)).
- Not a Tab stop and not a button: no `button` role, never reached by the keyboard (the field it focuses is in the Tab
  order itself).

## Tokens

Generated from the code's declarations (`NSH_UI_WRITE=1 cargo test --test tokens`); a test keeps it current.
Values are those of `nsh/base`'s default theme.

<!-- tokens:label -->
| Token | Type | Derived default | Value |
|---|---|---|---|
| `label-font-size` | length | `text-control-md` | 14 |
| `label-font-weight` | number | `font-weight-medium` | 500 |
| `label-foreground` | color | `foreground` |  |
| `label-gap` | length | `spacing × 2` | 8 |
<!-- /tokens -->

`label-font-size` follows `text-control-md` rather than Tailwind's fixed `text-sm` (14), so a theme that sets the
`text-control` seed to 13 for a compact density shrinks labels with their fields. Both default to 14, so nothing
differs visibly by default.

The `label` parts of the choice controls (Checkbox, Switch, RadioGroup items) read `label-foreground` and
`label-font-weight`, with their own `font-size-<size>` rather than `label-font-size` (they have `size`, a Label does
not). Changing `label-foreground` therefore changes those controls' label text too.

Disabled uses the semantic `opacity-disabled`, with no token of its own.

## Examples

TSX:

```tsx
import { signal, Text, View } from "nsh";
import { Badge, Checkbox, Input, type InputRef, Label } from "nsh-ui";

const name = signal<InputRef>();

<View class="gap-2">
  <Label htmlFor={name()}>Display name</Label>
  <Input ref={name} placeholder="Ada" accessibilityLabel="Display name" />
</View>

// With another element (Badge's API is its own spec's)
<Label htmlFor={name()}>
  API key <Badge variant="secondary">Beta</Badge>
</Label>

// Dimmed with the field it names: no `disabled` of its own needed
<Label htmlFor={name()}>Display name</Label>
<Input ref={name} disabled={locked()} accessibilityLabel="Display name" />

// No Label beside a Checkbox: the words are its children
<Checkbox checked={terms()} onChange={({ checked }) => terms.set(checked)}>
  <Text>Accept terms and conditions</Text>
</Checkbox>
```

Rust:

```rust
use nsh_core::prelude::*;
use nsh_ui::{Input, input, label};

fn display_name(locked: Signal<bool>) -> impl IntoElement {
    let name = component_ref::<Input>();
    view()
        .gap_2()
        // Dimmed with the field it names.
        .child(label().html_for(name).child("Display name"))
        .child(
            input()
                .component_ref(&name)
                .placeholder("Ada")
                .disabled(locked)
                .accessibility_label("Display name"),
        )
}
```

(The Checkbox follows [checkbox.md](checkbox.md): its label is its children, its event NSH's `onChange({ checked })`.)

## NSH gaps

- **G1 No labelledby**: [Input's NSH gaps](input.md#nsh-gaps). To screen readers a Label is text.
- **G2 A component prop taking another component's ref** (verified when building). A TSX ref of a Rust component is
  an object carrying its host node as `node`; `htmlFor` takes it (`FieldRef`) and keeps the node. Rust cannot reach a
  component's methods from its node, so each control registers itself under its host while it is mounted
  (`foundation::field`'s `join`), with what a label's press does to it, and a press does that to the control found
  there ([Input's G2](input.md#nsh-gaps)). Rust converts a `ComponentRef` of each control, resolved on each press, so a
  ref put on the control after the Label is made works. In TSX a ref read before the control sets it is empty: the API
  above passes it through a signal.
- **G3 No `peer-*`.** NSH does not support `peer-*` variants, so a Label cannot style itself from its field's
  `disabled`. Workaround: each control registers whether it is disabled with what a label's press does to it (G2), as
  a value a binding can follow, and a Label dims while the control `htmlFor` names is disabled, a control mounted
  after the Label included; inside a [Field](field.md), `FieldLabel` takes the field's `disabled`, which the control
  takes too, so the app writes it once.
- **G4 On macOS and iOS a text is cut at its box when its line is shorter than its font** (seen on macOS with NSH
  0.11.0 and 0.11.1). A browser, and NSH on Windows, Linux (since 0.11.1) and Android, draw the glyphs past the box;
  on macOS a text's layer is as tall as its box, with room below for underlines only, so `leading-none` text loses the
  bottom of g, j and y, and the top of Å. Any `Text` with a `lineHeight` equal to its `fontSize` shows it.
  longbridge/nsh#8706 (open) draws the descenders whole, not yet what passes the top. No workaround in the library: a
  taller line would move the layout on every platform. An app that wants them whole before then gives the Label
  `class="leading-5"`, 6 points taller. `CardTitle` and `DialogTitle` have the same line height and the same gap;
  `FieldLabel` and `FieldTitle` (20) have room for the glyphs.

## Decisions

Settled in the 2026-11-26 review:

- A Label is not hidden from screen readers: they read the label's text and then "Display name, text field", in exchange
  for a field that still has a name when the app forgets `accessibilityLabel`.
- `label-font-size` follows `text-control-md`, changing with the density seed.
- The choice controls' label parts read `label-foreground` and `label-font-weight` ([Tokens](#tokens)).

Added later:

- **No `hitSlop` prop; a larger hit area is a class.** A Label's hit area is its box, as a DOM `<label>`'s in Radix
  and React Aria (neither has a hit-area prop; shadcn/ui widens a small target with a class, `after:-inset-2`). The
  app's `class` reaches the pressed view, so `-my-1 py-1` widens the box without moving anything
  ([Pointer and touch](#pointer-and-touch)). The library does not do it by default: it cannot see what is above and
  below a label, the app can.
