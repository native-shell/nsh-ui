# Glass

Status: implemented, under review. A surface of the system's Liquid Glass that floats over content, and the theme's
`glass`, which draws the library's popups, menus and buttons on the same material.

## Usage

- What floats over content that moves beneath it: a message composer over a conversation, a toolbar over a map or a
  photo, a notice over a list.
- An app in the Liquid Glass style: set `glass` to 1 in its theme file. Buttons, menus, popovers and the lists of
  `Select` and `Combobox` follow, with nothing to change where they are used.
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
(`foundation::popup`) and for `Button`:

| System | Surface | Button with `glass` 1 |
|---|---|---|
| iOS 26, macOS 26, Android 13 and later | `regular` glass | `regular` glass that answers the press (macOS from 27) |
| Earlier iOS and macOS, Android 12, Windows, the web | A blur under the fill at 80% | Flat |
| Linux, earlier Android; a popup on Windows, whose window blurs nothing behind it | The flat surface: fill, edge, shadow | Flat |

- **No fill over the material.** NSH draws a view's background over its glass, and even a translucent one turns it into
  a flat gray slab. The fill's color is the glass's tint instead.
- **The tint** of a surface is its fill at 34% when light and at 55% when dark: at less, bright text behind a dark surface
  reads through the text on it. A main button keeps at most 80% of its fill, and stays visibly glass under a label in
  the page's color; `destructive` 90%, for its white label's contrast; `secondary` and `outline` 56%.
- **`regular`, not `clear`**: with Reduce Transparency on, macOS draws `clear` as an opaque dark gray, in the light
  appearance too, and dark text on it cannot be read.
- **An edge and a lift of its own**: a hairline and one soft shadow. On a white page, and in a popup's own window on
  macOS, the material alone shows no edge. A dark surface's light line is inside its edge, since the glass refracts one
  outside it into bright smears. A button has neither: it swells under the press, and a fixed line would not follow. An `invalid` or `selected` one
  keeps its state's edge, and hover shows in the tint.
- **One layer.** On a `Glass` or in a popup, `secondary` and `outline` buttons are flat; the main action and
  `destructive` stay glass, as a composer's send button.
- A button joined in a `ButtonGroup` is flat: glass parts side by side show a seam.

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

`glass` draws `Button`, `Popover`, `HoverCard`, `DropdownMenu`, `ContextMenu`, `Select`'s and `Combobox`'s lists and
`DatePicker`'s calendar on glass. `Glass` is glass whatever its value. `Glass` reads `popover`, `popover-foreground`,
`popover-border`, `radius-xl`, `border-width` and `shadow`.

## Examples

```tsx
import { Button, Glass } from "nsh-ui";

<Glass class="absolute inset-x-4 bottom-4 rounded-full flex-row items-center justify-between py-1.5 pl-4 pr-1.5">
  Write a message
  <Button shape="round" size="sm" iconOnly icon="arrow-right" accessibilityLabel="Send" />
</Glass>
```

```rust
use nsh_ui::{ButtonShape, IconName, Size, button, glass};

glass().absolute().left_4().right_4().bottom_4().rounded_full().flex_row().items_center().justify_between()
    .py(px(6.0)).pl_4().pr(px(6.0))
    .child("Write a message")
    .child(button().shape(ButtonShape::Round).size(Size::Sm).icon_only(true)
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

## Decisions

1. **One component and one token.** A `variant="glass"` on `Button` and a `glass` prop on each popup would say per use
   what is a style of the whole app. A token follows "Styles are tokens" (CONTRIBUTING.md), and a `ThemeScope` narrows it.
2. **No tint prop**: a surface's color is its fill token's, a button's its variant's.
3. **Modal panels, sheets, toasts and fields keep their fills.** A form is read and filled in, and stacked toasts would be
   glass over glass.
