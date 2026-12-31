<!-- Generated from docs/components/glass.md by `NSH_UI_WRITE=1 cargo test --test skill`: edit that file, not this one. -->

# Glass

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

## API

### `Glass`

| TSX | Rust | Type | Description |
|---|---|---|---|
| `children` | `.child(..)` | string, elements | What lies on the glass. A string shows as the same words in a `Text` do (conventions.md, "Strings in a container") |
| `class` / `style` | `class` / `style` | | The root, which is the surface: its corners (`rounded-full`), place and padding |

No events and no parts. Another color is `style={{ glassTintColor: … }}`, or `popover` in a `ThemeScope`, which every
system follows.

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

## Tokens

What a theme file or a `ThemeScope` can set for it (types, derived defaults and values in the full spec; how tokens work in [Theming](theming.md)): `glass`.

## Full spec

[docs/components/glass.md](https://github.com/native-shell/nsh-ui/blob/main/docs/components/glass.md) also has how it is built on `nsh/base`, its variants, sizes, states, accessibility, tokens, NSH gaps and design decisions.
