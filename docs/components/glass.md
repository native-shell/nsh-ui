# Glass

Status: implemented, under review. A surface of the system's Liquid Glass that floats over content, and the theme's
`glass`, which draws what floats and what is operated in the library on the same material.

## Usage

- What floats over content that moves beneath it: a message composer over a conversation, a toolbar over a map or a
  photo, a notice over a list.
- An app in the Liquid Glass style: set `glass` to 1 in its theme file. The components of "What `glass` draws" follow,
  with nothing to change where they are used.
- Search terms: liquid glass, frosted glass, translucent panel, blur, vibrancy, floating bar.

## When not to use

- A pressable pill ("3 new messages"): a `Button` with `shape="round"`, which `glass` draws on glass that answers
  the press.
- A whole window or pane. The system composites the glass again on every frame, and one as large as the window can halve
  the frame rate while the page scrolls: fill the window with a plain color, and keep glass to small floating parts.
- Cards, settings groups and rows in the page: [`Card`](card.md). Glass is for what lies over the page.
- Inside another `Glass`: the tints and rims double.

## Built on

NSH's `glassEffect`, `glassTintColor` and `backdropFilter`, on a `view`. `nsh/base` has no counterpart. No behavior: not
focusable, no presses.

### Implementation

`foundation::glass` chooses the material by the system and draws it, for `Glass`, for the popup surface
(`foundation::popup`) and for the controls:

| System | Surface | Control with `glass` 1 |
|---|---|---|
| iOS 26, macOS 26, Android 13 and later | `regular` glass | `regular` glass that answers the press (macOS from 27) |
| Earlier iOS and macOS, Android 12, Windows, the web | A blur under the fill at 80% | Flat |
| Linux, earlier Android; a popup on Windows, whose window blurs nothing behind it | The flat surface: fill, edge, shadow | Flat |

- **No fill over the material** while the system shows its tint. NSH draws a view's background over its glass, and even a
  translucent one flattens it. The fill's color is the glass's tint instead.
- **The tint** of a surface is its fill at 34% when light and at 55% when dark: at less, bright text behind a dark surface
  reads through the text on it. A main and a `destructive` button keep all of theirs, as the system's prominent one;
  `secondary` and `outline` 20%: more would cover the material's rim, which is their only edge on a white page.
- **`regular`, not `clear`**: with Reduce Transparency on, macOS draws `clear` as an opaque dark gray, in the light
  appearance too, and dark text on it cannot be read.
- **An edge and a lift of its own**: a hairline and one soft shadow. On a white page, and in a popup's own window on
  macOS, the material alone shows no edge. A dark surface's light line is inside its edge, since the glass refracts one
  outside it into bright smears. A button has neither: it swells under the press, and a fixed line would not follow. An
  `invalid` or `selected` one keeps its state's edge, and hover shows in the tint.
- **One layer.** On a `Glass` or in a popup, `secondary` and `outline` buttons are flat; the main action and
  `destructive` stay glass, as a composer's send button.
- **One piece for a joined row**: parts side by side show a seam, as NSH has no container that merges them (NSH gaps).

### What `glass` draws

| Component | With `glass` 1 |
|---|---|
| `Button` | The fill is the glass's tint; `ghost` and `link` stay flat |
| `ButtonGroup`, a joined `outline` `ToggleGroup` | One piece of glass behind the row. A quiet item has no fill at rest; a `default` button and an item that is on keep theirs |
| `Toggle`, `ToggleGroup` with `spacing`: `outline` | As an `outline` button. On, its `toggle-pressed` fill is over the glass |
| `Switch`, `Slider` | The thumb is a capsule; a `Slider`'s has no edge but a soft shadow all around. While held it is bare glass and grows over its track |
| `Popover`, `HoverCard`, `DropdownMenu`, `ContextMenu`, `Select`'s and `Combobox`'s lists, `DatePicker`'s calendar | The surface, also as a sheet on a phone |
| `SelectionBar` | The bar |

A thumb is solid at rest because the system's is: `UISwitch` and `UISlider` turn to glass only under the finger. So does
`UISegmentedControl`, but `Tabs`' selected segment stays solid (NSH gaps). A `Switch` has the system's shape too: a track
2.25 times as wide as it is tall, around a thumb 1.55 times as wide. The shape holds on every system; the glass needs one
that draws it.

Not the system's: the sizes. `size` keeps its heights, and turning glass on resizes no control but a `Switch`, whose
shape is wider (`md` on a touch screen: 54 x 24, not 40 x 22; `lg` is the system's 63 x 28). On macOS a
system button is 20, 24, 28 or 36 points tall, on iOS 28, 34 or 50.

### macOS: a window that is not in use

macOS drops the tint of glass in a window without the keyboard, and shows its own main buttons gray there. A `default` or
`destructive` button is then drawn as a `secondary` one, whose label reads on gray; every other tint is painted over
the material, the same share of the color. The panel of a popup is such a window until a view in it has the focus, though
its app is in use: what lies in one is always painted, and keeps its color.

## API

### `Glass`

| TSX | Rust | Type | Description |
|---|---|---|---|
| `children` | `.child(..)` | string, elements | What lies on the glass. A string shows as the same words in a `Text` do (conventions.md, "Strings in a container") |
| `class` / `style` | `class` / `style` | | The root, which is the surface: its corners (`rounded-full`), place and padding |

No events and no parts. Another color is `style={{ glassTintColor: … }}`, or `popover` in a `ThemeScope`, which every
system follows.

## Variants and sizes

None. Its corners are `radius-xl` until `class` sets others.

## States

None of its own: it is not interactive.

## Pointer and touch

Same look.

## Accessibility

No role. With Reduce Transparency on, the system draws `regular` glass as a plain light or dark fill, which its text reads
on.

## Tokens

Generated from the code's declarations (`NSH_UI_WRITE=1 cargo test --test tokens`); a test keeps it current.

<!-- tokens:glass -->
| Token | Type | Derived default | Value |
|---|---|---|---|
| `glass` | number | `0` | 0 |
<!-- /tokens -->

What `glass` draws is listed above. `Glass` is glass whatever its value. `Glass` reads `popover`, `popover-foreground`,
`popover-border`, `radius-xl`, `border-width` and `shadow`.

## Examples

```tsx
import { Button, Glass } from "nsh-ui";

<Glass class="absolute inset-x-4 bottom-4 rounded-full flex-row items-center justify-between py-1.5 pl-4 pr-1.5">
  Write a message
  <Button class="rounded-full" size="sm" iconOnly icon="arrow-right" accessibilityLabel="Send" />
</Glass>
```

```rust
use nsh_ui::{IconName, Size, button, glass};

glass().absolute().left_4().right_4().bottom_4().rounded_full().flex_row().items_center().justify_between()
    .py(px(6.0)).pl_4().pr(px(6.0))
    .child("Write a message")
    .child(button().rounded_full().size(Size::Sm).icon_only(true)
        .icon(IconName::ArrowRight).accessibility_label("Send"))
```

An app's theme file, in the Liquid Glass style:

```json
{ "cssVars": { "theme": { "glass": "1", "button-radius": "9999px", "popover-radius": "14px" } } }
```

**Looking at it.** A headless test and `app.screenshot` do not draw the material, and a locked Mac draws it gray. Judge it
over moving content, light and dark, in a window in use, or in the iOS simulator with `xcrun simctl io booted screenshot`.

## NSH gaps

- An app cannot ask which backend draws it. The GPUI one draws no glass and no blur, but reports the system's own version,
  so there `Glass`, and what `glass` 1 draws, has too little of a fill: an app that ships on GPUI keeps `glass` at 0.
- NSH does not tell an app that Reduce Transparency is on, so the blur that stands in for glass stays a blur.
- Glass has no container that merges pieces near each other (`UIGlassContainerEffect`, `NSGlassEffectContainerView`).
- `nsh/base`'s `Tab` reports a press once it ends, not as it begins, so the selected segment of `Tabs` cannot turn to
  glass while it is held.
- On macOS a popup's panel draws its glass as an unused window's until a view in it has the focus, and nothing says which.

## Decisions

1. **One component and one token.** A `variant="glass"` on `Button` and a `glass` prop on each popup would say per use
   what is a style of the whole app. A token follows "Styles are tokens" (CONTRIBUTING.md), and a `ThemeScope` narrows it.
2. **No tint prop**: a surface's color is its fill token's, a button's its variant's.
3. **Modal panels, sheets, toasts and fields keep their fills.** A form is read and filled in, and stacked toasts would be
   glass over glass.
4. **The library draws its controls; only the material is the system's.** Native controls would take neither the tokens nor
   `class`, and would leave the other systems a second look to keep up with. Their look is followed where it shows most:
   what is glass and when, the thumbs' shape, and the colors of an unused window.
