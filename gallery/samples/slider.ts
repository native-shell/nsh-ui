// Generated from `../pages/slider.tsx` and `tests/samples/slider.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { Sun, Volume2 } from "nsh-icon-lucide";
import { Slider } from "nsh-ui";

export function SliderOverview() {
  const volume = signal(62);
  const brightness = signal(80);
  const balance = signal(0);
  return (
    <View class="w-full sm:max-w-[400px] gap-6 rounded-xl border border-border bg-card p-6">
      <View class="gap-1">
        <Text class="text-base font-semibold text-card-foreground">
          Sound and display
        </Text>
        <Text class="text-sm text-muted-foreground">
          Changes apply as you drag.
        </Text>
      </View>
      <View class="gap-3">
        <View class="flex-row items-center gap-2">
          <Icon icon={Volume2} size={16} class="text-muted-foreground" />
          <Text class="flex-1 text-sm font-medium text-card-foreground">
            Volume
          </Text>
          <Text class="text-sm tabular-nums text-muted-foreground">{\`\${volume()}%\`}</Text>
        </View>
        <Slider
          value={volume()}
          onChange={(e) => volume.set(e.value as number)}
          accessibilityLabel="Volume"
        />
      </View>
      <View class="gap-3">
        <View class="flex-row items-center gap-2">
          <Icon icon={Sun} size={16} class="text-muted-foreground" />
          <Text class="flex-1 text-sm font-medium text-card-foreground">
            Brightness
          </Text>
          <Text class="text-sm tabular-nums text-muted-foreground">{\`\${brightness()}%\`}</Text>
        </View>
        <Slider
          value={brightness()}
          onChange={(e) => brightness.set(e.value as number)}
          accessibilityLabel="Brightness"
        />
      </View>
      <View class="gap-3">
        <View class="flex-row items-center justify-between">
          <Text class="text-sm font-medium text-card-foreground">Balance</Text>
          <Text class="text-sm tabular-nums text-muted-foreground">
            {balance() === 0
              ? "Center"
              : balance() < 0
                ? \`L \${-balance()}\`
                : \`R \${balance()}\`}
          </Text>
        </View>
        <Slider
          min={-10}
          max={10}
          value={balance()}
          onChange={(e) => balance.set(e.value as number)}
          accessibilityLabel="Balance"
        />
      </View>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_icon::icon;
use nsh_icon_lucide::Lucide;
use nsh_ui::{SliderValue, slider};

#[component]
pub fn SliderOverview() -> impl IntoElement {
    let volume = signal(62.0);
    let brightness = signal(80.0);
    let balance = signal(0.0);
    view()
        .w_full()
        .max_w(px(400.0))
        .gap_6()
        .rounded_xl()
        .border_1()
        .border_color(move || theme().border)
        .bg(move || theme().card)
        .p_6()
        .child(
            view()
                .gap_1()
                .child(
                    text("Sound and display")
                        .text_base()
                        .font_weight(FontWeight::SEMIBOLD)
                        .text_color(move || theme().card_foreground),
                )
                .child(
                    text("Changes apply as you drag.")
                        .text_sm()
                        .text_color(move || theme().muted_foreground),
                ),
        )
        .children(
            [
                (Lucide::Volume2, "Volume", volume),
                (Lucide::Sun, "Brightness", brightness),
            ]
            .map(|(glyph, label, level)| {
                view()
                    .gap_3()
                    .child(
                        view()
                            .flex_row()
                            .items_center()
                            .gap_2()
                            .child(
                                icon(glyph).size(px(16.0)).text_color(
                                    move || theme().muted_foreground,
                                ),
                            )
                            .child(
                                text(label)
                                    .flex_1()
                                    .text_sm()
                                    .font_weight(FontWeight::MEDIUM)
                                    .text_color(move || {
                                        theme().card_foreground
                                    }),
                            )
                            .child(
                                text(move || format!("{}%", level.get()))
                                    .text_sm()
                                    .tabular_nums()
                                    .text_color(move || {
                                        theme().muted_foreground
                                    }),
                            ),
                    )
                    .child(
                        slider()
                            .value(move || {
                                Some(SliderValue::Single(level.get()))
                            })
                            .on_change(move |value: &SliderValue| {
                                level.set(value.end());
                            })
                            .accessibility_label(label),
                    )
            }),
        )
        .child(
            view()
                .gap_3()
                .child(
                    view()
                        .flex_row()
                        .items_center()
                        .justify_between()
                        .child(
                            text("Balance")
                                .text_sm()
                                .font_weight(FontWeight::MEDIUM)
                                .text_color(move || theme().card_foreground),
                        )
                        .child(
                            text(move || match balance.get() {
                                0.0 => "Center".to_owned(),
                                left if left < 0.0 => format!("L {}", -left),
                                right => format!("R {right}"),
                            })
                            .text_sm()
                            .tabular_nums()
                            .text_color(move || theme().muted_foreground),
                        ),
                )
                .child(
                    slider()
                        .min(-10.0)
                        .max(10.0)
                        .value(move || Some(SliderValue::Single(balance.get())))
                        .on_change(move |value: &SliderValue| {
                            balance.set(value.end());
                        })
                        .accessibility_label("Balance"),
                ),
        )
}`,
  },

  range: {
    tsx: `import { signal, Text, View } from "nsh";
import { Slider } from "nsh-ui";

export function SliderRange() {
  const price = signal<[number, number]>([200, 750]);
  return (
    <View class="w-full sm:max-w-[360px] gap-3">
      <View class="flex-row items-center justify-between">
        <Text class="text-sm font-medium text-foreground">Price</Text>
        <Text class="text-sm tabular-nums text-muted-foreground">{\`$\${price()[0]} – $\${price()[1]}\`}</Text>
      </View>
      <Slider
        min={0}
        max={1000}
        step={50}
        value={price()}
        onChange={(e) => price.set(e.value as [number, number])}
        startAccessibilityLabel="Minimum price"
        accessibilityLabel="Maximum price"
      />
      <View class="flex-row justify-between">
        <Text class="text-xs text-muted-foreground">$0</Text>
        <Text class="text-xs text-muted-foreground">$1000</Text>
      </View>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{SliderValue, slider};

#[component]
pub fn SliderRange() -> impl IntoElement {
    let price = signal(SliderValue::Range(200.0, 750.0));
    view()
        .w_full()
        .max_w(px(360.0))
        .gap_3()
        .child(
            view()
                .flex_row()
                .items_center()
                .justify_between()
                .child(
                    text("Price")
                        .text_sm()
                        .font_weight(FontWeight::MEDIUM)
                        .text_color(move || theme().foreground),
                )
                .child(
                    text(move || {
                        let price = price.get();
                        format!("\${} – \${}", price.start(), price.end())
                    })
                    .text_sm()
                    .tabular_nums()
                    .text_color(move || theme().muted_foreground),
                ),
        )
        .child(
            slider()
                .min(0.0)
                .max(1000.0)
                .step(50.0)
                .value(move || Some(price.get()))
                .on_change(move |value: &SliderValue| price.set(*value))
                .start_accessibility_label("Minimum price")
                .accessibility_label("Maximum price"),
        )
        .child(view().flex_row().justify_between().children(
            ["$0", "$1000"].map(|end| {
                text(end)
                    .text_xs()
                    .text_color(move || theme().muted_foreground)
            }),
        ))
}`,
  },

  priceFilter: {
    tsx: `import { signal, Text, View } from "nsh";
import { Input, Label, Slider } from "nsh-ui";

const nightly = [
  2, 5, 9, 16, 27, 38, 46, 51, 49, 44, 38, 33, 28, 24, 20, 17, 14, 12, 10, 9, 8,
  7, 6, 5, 5, 4, 4, 3, 3, 3, 2, 2, 2, 1, 1, 2, 1, 1, 0, 3,
];

const stays = nightly.reduce((a, b) => a + b, 0);

function staysIn(lo: number, hi: number) {
  const width = 1000 / nightly.length;
  return Math.round(
    nightly.reduce((sum, n, i) => {
      const from = i * width;
      const covered = Math.max(
        0,
        Math.min(hi, from + width) - Math.max(lo, from),
      );
      return sum + (n * covered) / width;
    }, 0),
  );
}

export function SliderPriceFilter() {
  const range = signal<[number, number]>([100, 450]);
  const minText = signal("100");
  const maxText = signal("450");
  const show = (v: [number, number]) => {
    range.set(v);
    minText.set(String(v[0]));
    maxText.set(String(v[1]));
  };
  const parse = (text: string) => {
    const n = Number(text.replace(/[^\\d.]/g, ""));
    return text.trim() !== "" && Number.isFinite(n) ? n : null;
  };
  // A typed end moves its thumb while it is a number within reach; on
  // Return or leaving the field it is held to the bounds and the other end,
  // and written back as the slider shows it.
  const typed = (end: 0 | 1, text: string, commit: boolean) => {
    const n = parse(text);
    const [lo, hi] = range();
    if (n === null) {
      if (commit) show([lo, hi]);
      return;
    }
    const at = Math.round(n / 10) * 10;
    const next: [number, number] =
      end === 0
        ? [Math.min(Math.max(at, 0), hi), hi]
        : [lo, Math.max(Math.min(at, 1000), lo)];
    if (commit) show(next);
    else if (end === 0 ? n >= 0 && n <= hi : n >= lo && n <= 1000)
      range.set(next);
  };
  return (
    <View class="w-full sm:max-w-[400px] gap-5 rounded-xl border border-border bg-card p-6">
      <View class="gap-1">
        <Text class="text-base font-semibold text-card-foreground">
          Price range
        </Text>
        <Text class="text-sm text-muted-foreground">
          {\`Nightly prices, fees included · \${staysIn(range()[0], range()[1])} of \${stays} stays\`}
        </Text>
      </View>
      <Slider
        min={0}
        max={1000}
        step={10}
        histogram={nightly}
        value={range()}
        onChange={(e) => show(e.value as [number, number])}
        startAccessibilityLabel="Minimum price"
        accessibilityLabel="Maximum price"
      />
      <View class="flex-row items-end gap-3">
        <View class="flex-1 gap-2">
          <Label>
            <Text>Minimum ($)</Text>
          </Label>
          <Input
            value={minText()}
            keyboardType="number-pad"
            onChange={(e) => {
              minText.set(e.value);
              typed(0, e.value, false);
            }}
            onSubmit={(e) => typed(0, e.value, true)}
            onBlur={() => typed(0, minText(), true)}
            accessibilityLabel="Minimum price"
          />
        </View>
        <Text class="pb-2 text-muted-foreground">–</Text>
        <View class="flex-1 gap-2">
          <Label>
            <Text>Maximum ($)</Text>
          </Label>
          <Input
            value={maxText()}
            keyboardType="number-pad"
            onChange={(e) => {
              maxText.set(e.value);
              typed(1, e.value, false);
            }}
            onSubmit={(e) => typed(1, e.value, true)}
            onBlur={() => typed(1, maxText(), true)}
            accessibilityLabel="Maximum price"
          />
        </View>
      </View>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{SliderValue, input, label, slider};

const NIGHTLY: &[f64] = &[
    2.0, 5.0, 9.0, 16.0, 27.0, 38.0, 46.0, 51.0, 49.0, 44.0, 38.0, 33.0, 28.0,
    24.0, 20.0, 17.0, 14.0, 12.0, 10.0, 9.0, 8.0, 7.0, 6.0, 5.0, 5.0, 4.0, 4.0,
    3.0, 3.0, 3.0, 2.0, 2.0, 2.0, 1.0, 1.0, 2.0, 1.0, 1.0, 0.0, 3.0,
];

fn stays_in(lo: f64, hi: f64) -> f64 {
    let width = 1000.0 / NIGHTLY.len() as f64;
    let stays = NIGHTLY.iter().enumerate().map(|(i, n)| {
        let from = i as f64 * width;
        let covered = (hi.min(from + width) - lo.max(from)).max(0.0);
        n * covered / width
    });
    stays.sum::<f64>().round()
}

fn parse(text: &str) -> Option<f64> {
    text.replace(|c: char| !c.is_ascii_digit() && c != '.', "")
        .parse()
        .ok()
}

#[component]
pub fn SliderPriceFilter() -> impl IntoElement {
    let range = signal(SliderValue::Range(100.0, 450.0));
    let min_text = signal(SharedString::from("100"));
    let max_text = signal(SharedString::from("450"));
    let show = move |value: SliderValue| {
        range.set(value);
        min_text.set(value.start().to_string().into());
        max_text.set(value.end().to_string().into());
    };
    // A typed end moves its thumb while it is a number within reach; on
    // Return or leaving the field it is held to the bounds and the other end,
    // and written back as the slider shows it.
    let typed = move |start: bool, text: &str, commit: bool| {
        let (lo, hi) = (range.get().start(), range.get().end());
        let Some(n) = parse(text) else {
            if commit {
                show(range.get());
            }
            return;
        };
        let at = (n / 10.0).round() * 10.0;
        let (next, within) = if start {
            (
                SliderValue::Range(at.max(0.0).min(hi), hi),
                n >= 0.0 && n <= hi,
            )
        } else {
            (
                SliderValue::Range(lo, at.min(1000.0).max(lo)),
                n >= lo && n <= 1000.0,
            )
        };
        if commit {
            show(next);
        } else if within {
            range.set(next);
        }
    };
    let field = move |title: &'static str,
                      name: &'static str,
                      value: Signal<SharedString>,
                      start: bool| {
        view().flex_1().gap_2().child(label().child(title)).child(
            input()
                .value(move || Some(value.get()))
                .keyboard_type(KeyboardType::Number)
                .on_change(move |text: &String| {
                    value.set(text.clone().into());
                    typed(start, text, false);
                })
                .on_submit(move |text: &String| typed(start, text, true))
                .on_blur(move || typed(start, &value.get(), true))
                .accessibility_label(name),
        )
    };
    view()
        .w_full()
        .max_w(px(400.0))
        .gap_5()
        .rounded_xl()
        .border_1()
        .border_color(move || theme().border)
        .bg(move || theme().card)
        .p_6()
        .child(
            view()
                .gap_1()
                .child(
                    text("Price range")
                        .text_base()
                        .font_weight(FontWeight::SEMIBOLD)
                        .text_color(move || theme().card_foreground),
                )
                .child(
                    text(move || {
                        format!(
                            "Nightly prices, fees included · {} of {} stays",
                            stays_in(range.get().start(), range.get().end()),
                            NIGHTLY.iter().sum::<f64>(),
                        )
                    })
                    .text_sm()
                    .text_color(move || theme().muted_foreground),
                ),
        )
        .child(
            slider()
                .min(0.0)
                .max(1000.0)
                .step(10.0)
                .histogram(NIGHTLY)
                .value(move || Some(range.get()))
                .on_change(move |value: &SliderValue| show(*value))
                .start_accessibility_label("Minimum price")
                .accessibility_label("Maximum price"),
        )
        .child(
            view()
                .flex_row()
                .items_end()
                .gap_3()
                .child(field("Minimum ($)", "Minimum price", min_text, true))
                .child(
                    text("–")
                        .pb_2()
                        .text_color(move || theme().muted_foreground),
                )
                .child(field("Maximum ($)", "Maximum price", max_text, false)),
        )
}`,
  },

  marks: {
    tsx: `import { signal, Text, View } from "nsh";
import { Slider } from "nsh-ui";

export function SliderMarks() {
  const volume = signal(50);
  return (
    <View class="w-full sm:max-w-[320px] gap-3">
      <View class="flex-row items-center justify-between">
        <Text class="text-sm font-medium text-foreground">Alert volume</Text>
        <Text class="text-sm tabular-nums text-muted-foreground">{\`\${volume()}%\`}</Text>
      </View>
      <Slider
        step={25}
        value={volume()}
        onChange={(e) => volume.set(e.value as number)}
        marks={[
          { value: 0, label: "0" },
          { value: 25, label: "25" },
          { value: 50, label: "50" },
          { value: 75, label: "75" },
          { value: 100, label: "100" },
        ]}
        accessibilityLabel="Alert volume"
      />
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{SliderMark, SliderValue, slider};

#[component]
pub fn SliderMarks() -> impl IntoElement {
    let volume = signal(50.0);
    view()
        .w_full()
        .max_w(px(320.0))
        .gap_3()
        .child(
            view()
                .flex_row()
                .items_center()
                .justify_between()
                .child(
                    text("Alert volume")
                        .text_sm()
                        .font_weight(FontWeight::MEDIUM)
                        .text_color(move || theme().foreground),
                )
                .child(
                    text(move || format!("{}%", volume.get()))
                        .text_sm()
                        .tabular_nums()
                        .text_color(move || theme().muted_foreground),
                ),
        )
        .child(
            slider()
                .step(25.0)
                .value(move || Some(SliderValue::Single(volume.get())))
                .on_change(move |value: &SliderValue| volume.set(value.end()))
                .marks([
                    SliderMark::new(0.0).label("0"),
                    SliderMark::new(25.0).label("25"),
                    SliderMark::new(50.0).label("50"),
                    SliderMark::new(75.0).label("75"),
                    SliderMark::new(100.0).label("100"),
                ])
                .accessibility_label("Alert volume"),
        )
}`,
  },

  ticks: {
    tsx: `import { signal, Text, View } from "nsh";
import { Slider } from "nsh-ui";

export function SliderTicks() {
  const size = signal(16);
  return (
    <View class="w-full sm:max-w-[320px] gap-3">
      <View class="flex-row items-center justify-between">
        <Text class="text-sm font-medium text-foreground">Text size</Text>
        <Text class="text-sm tabular-nums text-muted-foreground">{\`\${size()} pt\`}</Text>
      </View>
      <Slider
        min={12}
        max={24}
        step={2}
        value={size()}
        onChange={(e) => size.set(e.value as number)}
        marks={[
          { value: 12, label: "Smaller" },
          14,
          16,
          18,
          20,
          22,
          { value: 24, label: "Larger" },
        ]}
        accessibilityLabel="Text size"
      />
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{SliderMark, SliderValue, slider};

#[component]
pub fn SliderTicks() -> impl IntoElement {
    let size = signal(16.0);
    view()
        .w_full()
        .max_w(px(320.0))
        .gap_3()
        .child(
            view()
                .flex_row()
                .items_center()
                .justify_between()
                .child(
                    text("Text size")
                        .text_sm()
                        .font_weight(FontWeight::MEDIUM)
                        .text_color(move || theme().foreground),
                )
                .child(
                    text(move || format!("{} pt", size.get()))
                        .text_sm()
                        .tabular_nums()
                        .text_color(move || theme().muted_foreground),
                ),
        )
        .child(
            slider()
                .min(12.0)
                .max(24.0)
                .step(2.0)
                .value(move || Some(SliderValue::Single(size.get())))
                .on_change(move |value: &SliderValue| size.set(value.end()))
                .marks([
                    SliderMark::new(12.0).label("Smaller"),
                    14.0.into(),
                    16.0.into(),
                    18.0.into(),
                    20.0.into(),
                    22.0.into(),
                    SliderMark::new(24.0).label("Larger"),
                ])
                .accessibility_label("Text size"),
        )
}`,
  },

  percent: {
    tsx: `import { Text, View } from "nsh";
import { Slider } from "nsh-ui";

export function SliderPercent() {
  return (
    <View class="w-full sm:max-w-[320px] gap-3 pt-8">
      <Text class="text-sm font-medium text-foreground">Layer opacity</Text>
      <Slider
        bubble="auto"
        formatValue={(v) => \`\${v}%\`}
        defaultValue={80}
        accessibilityLabel="Layer opacity"
      />
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{SliderBubble, SliderFormat, slider};

#[component]
pub fn SliderPercent() -> impl IntoElement {
    view()
        .w_full()
        .max_w(px(320.0))
        .gap_3()
        .pt_8()
        .child(
            text("Layer opacity")
                .text_sm()
                .font_weight(FontWeight::MEDIUM)
                .text_color(move || theme().foreground),
        )
        .child(
            slider()
                .bubble(SliderBubble::Auto)
                .format_value(SliderFormat::new(|v| format!("{v}%").into()))
                .default_value(80.0)
                .accessibility_label("Layer opacity"),
        )
}`,
  },

  hours: {
    tsx: `import { signal, View } from "nsh";
import { Slider } from "nsh-ui";

export function SliderHours() {
  const hours = signal<[number, number]>([9, 17]);
  return (
    <View class="w-full sm:max-w-[320px] gap-3 pt-8">
      <Slider
        min={0}
        max={24}
        bubble="always"
        formatValue={(v) => \`\${String(v).padStart(2, "0")}:00\`}
        value={hours()}
        onChange={(e) => hours.set(e.value as [number, number])}
        marks={[
          { value: 0, label: "00:00" },
          6,
          { value: 12, label: "12:00" },
          18,
          { value: 24, label: "24:00" },
        ]}
        startAccessibilityLabel="From"
        accessibilityLabel="Until"
      />
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{SliderBubble, SliderFormat, SliderMark, SliderValue, slider};

#[component]
pub fn SliderHours() -> impl IntoElement {
    let hours = signal(SliderValue::Range(9.0, 17.0));
    view().w_full().max_w(px(320.0)).gap_3().pt_8().child(
        slider()
            .min(0.0)
            .max(24.0)
            .bubble(SliderBubble::Always)
            .format_value(SliderFormat::new(|v| format!("{v:02}:00").into()))
            .value(move || Some(hours.get()))
            .on_change(move |value: &SliderValue| hours.set(*value))
            .marks([
                SliderMark::new(0.0).label("00:00"),
                6.0.into(),
                SliderMark::new(12.0).label("12:00"),
                18.0.into(),
                SliderMark::new(24.0).label("24:00"),
            ])
            .start_accessibility_label("From")
            .accessibility_label("Until"),
    )
}`,
  },

  steps: {
    tsx: `import { signal, Text, View } from "nsh";
import { Slider } from "nsh-ui";

const qualities = ["Draft", "Good", "Better", "Best", "Lossless"];

export function SliderSteps() {
  const quality = signal(2);
  return (
    <View class="w-full sm:max-w-[280px] gap-3">
      <View class="flex-row items-center justify-between">
        <Text class="text-sm font-medium text-foreground">Export quality</Text>
        <Text class="text-sm text-muted-foreground">
          {qualities[quality()]}
        </Text>
      </View>
      <Slider
        max={qualities.length - 1}
        step={1}
        value={quality()}
        onChange={(e) => quality.set(e.value as number)}
        accessibilityLabel="Export quality"
      />
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{SliderValue, slider};

const QUALITIES: [&str; 5] = ["Draft", "Good", "Better", "Best", "Lossless"];

#[component]
pub fn SliderSteps() -> impl IntoElement {
    let quality = signal(2.0);
    view()
        .w_full()
        .max_w(px(280.0))
        .gap_3()
        .child(
            view()
                .flex_row()
                .items_center()
                .justify_between()
                .child(
                    text("Export quality")
                        .text_sm()
                        .font_weight(FontWeight::MEDIUM)
                        .text_color(move || theme().foreground),
                )
                .child(
                    text(move || QUALITIES[quality.get() as usize])
                        .text_sm()
                        .text_color(move || theme().muted_foreground),
                ),
        )
        .child(
            slider()
                .max((QUALITIES.len() - 1) as f64)
                .step(1.0)
                .value(move || Some(SliderValue::Single(quality.get())))
                .on_change(move |value: &SliderValue| quality.set(value.end()))
                .accessibility_label("Export quality"),
        )
}`,
  },

  changeEnd: {
    tsx: `import { signal, Text, View } from "nsh";
import { Slider } from "nsh-ui";

export function SliderChangeEnd() {
  const size = signal(14);
  const saved = signal(14);
  return (
    <View class="w-full sm:max-w-[280px] gap-3">
      <View class="flex-row items-center justify-between">
        <Text class="text-sm font-medium text-foreground">Font size</Text>
        <Text class="text-sm tabular-nums text-muted-foreground">{\`\${size()} pt, saved \${saved()}\`}</Text>
      </View>
      <Slider
        min={10}
        max={24}
        step={2}
        value={size()}
        onChange={(e) => size.set(e.value as number)}
        onChangeEnd={(e) => saved.set(e.value as number)}
        accessibilityLabel="Font size"
      />
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{SliderValue, slider};

#[component]
pub fn SliderChangeEnd() -> impl IntoElement {
    let size = signal(14.0);
    let saved = signal(14.0);
    view()
        .w_full()
        .max_w(px(280.0))
        .gap_3()
        .child(
            view()
                .flex_row()
                .items_center()
                .justify_between()
                .child(
                    text("Font size")
                        .text_sm()
                        .font_weight(FontWeight::MEDIUM)
                        .text_color(move || theme().foreground),
                )
                .child(
                    text(move || {
                        format!("{} pt, saved {}", size.get(), saved.get())
                    })
                    .text_sm()
                    .tabular_nums()
                    .text_color(move || theme().muted_foreground),
                ),
        )
        .child(
            slider()
                .min(10.0)
                .max(24.0)
                .step(2.0)
                .value(move || Some(SliderValue::Single(size.get())))
                .on_change(move |value: &SliderValue| size.set(value.end()))
                .on_change_end(move |value: &SliderValue| {
                    saved.set(value.end())
                })
                .accessibility_label("Font size"),
        )
}`,
  },

  vertical: {
    tsx: `import { signal, Text, View } from "nsh";
import { Slider } from "nsh-ui";

const bands = [
  { label: "60", value: 4 },
  { label: "250", value: 2 },
  { label: "1k", value: 0 },
  { label: "4k", value: -2 },
  { label: "16k", value: 3 },
];

function Band(props: { label: string; value: number }) {
  const gain = signal(props.value);
  return (
    <View class="items-center gap-2">
      <Text class="text-sm tabular-nums text-muted-foreground">{\`\${gain() > 0 ? "+" : ""}\${gain()}\`}</Text>
      <View class="h-48">
        <Slider
          axis="vertical"
          min={-6}
          max={6}
          value={gain()}
          onChange={(e) => gain.set(e.value as number)}
          accessibilityLabel={\`\${props.label} Hz\`}
        />
      </View>
      <Text class="text-xs text-muted-foreground">{props.label}</Text>
    </View>
  );
}

export function SliderVertical() {
  return (
    <View class="flex-row items-end gap-8">
      {bands.map((b) => (
        <Band label={b.label} value={b.value} />
      ))}
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::{geometry::Axis, prelude::*};
use nsh_ui::{SliderValue, slider};

const BANDS: [(&str, f64); 5] = [
    ("60", 4.0),
    ("250", 2.0),
    ("1k", 0.0),
    ("4k", -2.0),
    ("16k", 3.0),
];

fn band(label: &'static str, value: f64) -> impl IntoElement {
    let gain = signal(value);
    view()
        .items_center()
        .gap_2()
        .child(
            text(move || {
                let gain = gain.get();
                let sign = if gain > 0.0 { "+" } else { "" };
                format!("{sign}{gain}")
            })
            .text_sm()
            .tabular_nums()
            .text_color(move || theme().muted_foreground),
        )
        .child(
            view().h_48().child(
                slider()
                    .axis(Axis::Vertical)
                    .min(-6.0)
                    .max(6.0)
                    .value(move || Some(SliderValue::Single(gain.get())))
                    .on_change(move |value: &SliderValue| gain.set(value.end()))
                    .accessibility_label(format!("{label} Hz")),
            ),
        )
        .child(
            text(label)
                .text_xs()
                .text_color(move || theme().muted_foreground),
        )
}

#[component]
pub fn SliderVertical() -> impl IntoElement {
    view()
        .flex_row()
        .items_end()
        .gap_8()
        .children(BANDS.map(|(label, value)| band(label, value)))
}`,
  },

  disabled: {
    tsx: `import { View } from "nsh";
import { Slider } from "nsh-ui";

export function SliderDisabled() {
  return (
    <View class="w-full sm:max-w-[280px]">
      <Slider disabled value={40} accessibilityLabel="Locked" />
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{SliderValue, slider};

#[component]
pub fn SliderDisabled() -> impl IntoElement {
    view().w_full().max_w(px(280.0)).child(
        slider()
            .disabled(true)
            .value(Some(SliderValue::Single(40.0)))
            .accessibility_label("Locked"),
    )
}`,
  },

  disabledMarks: {
    tsx: `import { View } from "nsh";
import { Slider } from "nsh-ui";

const nightly = [
  2, 5, 9, 16, 27, 38, 46, 51, 49, 44, 38, 33, 28, 24, 20, 17, 14, 12, 10, 9, 8,
  7, 6, 5, 5, 4, 4, 3, 3, 3, 2, 2, 2, 1, 1, 2, 1, 1, 0, 3,
];

export function SliderDisabledMarks() {
  return (
    <View class="w-full sm:max-w-[280px]">
      <Slider
        disabled
        min={0}
        max={1000}
        step={10}
        value={[150, 600]}
        histogram={nightly}
        marks={[
          { value: 0, label: "$0" },
          500,
          { value: 1000, label: "$1,000" },
        ]}
        startAccessibilityLabel="Minimum price"
        accessibilityLabel="Maximum price"
      />
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{SliderMark, SliderValue, slider};

const NIGHTLY: &[f64] = &[
    2.0, 5.0, 9.0, 16.0, 27.0, 38.0, 46.0, 51.0, 49.0, 44.0, 38.0, 33.0, 28.0,
    24.0, 20.0, 17.0, 14.0, 12.0, 10.0, 9.0, 8.0, 7.0, 6.0, 5.0, 5.0, 4.0, 4.0,
    3.0, 3.0, 3.0, 2.0, 2.0, 2.0, 1.0, 1.0, 2.0, 1.0, 1.0, 0.0, 3.0,
];

#[component]
pub fn SliderDisabledMarks() -> impl IntoElement {
    view().w_full().max_w(px(280.0)).child(
        slider()
            .disabled(true)
            .min(0.0)
            .max(1000.0)
            .step(10.0)
            .value(Some(SliderValue::Range(150.0, 600.0)))
            .histogram(NIGHTLY)
            .marks([
                SliderMark::new(0.0).label("$0"),
                500.0.into(),
                SliderMark::new(1000.0).label("$1,000"),
            ])
            .start_accessibility_label("Minimum price")
            .accessibility_label("Maximum price"),
    )
}`,
  },

  parts: {
    tsx: `import { View } from "nsh";
import { Slider } from "nsh-ui";

export function SliderParts() {
  return (
    <View class="w-full sm:max-w-[280px]">
      <Slider
        defaultValue={65}
        rangeClass="bg-muted-foreground"
        thumbClass="border-muted-foreground"
        accessibilityLabel="Battery limit"
      />
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::slider;

#[component]
pub fn SliderParts() -> impl IntoElement {
    view().w_full().max_w(px(280.0)).child(
        slider()
            .default_value(65.0)
            .range_style(|s| s.bg(move || theme().muted_foreground))
            .thumb_style(|s| s.border_color(move || theme().muted_foreground))
            .accessibility_label("Battery limit"),
    )
}`,
  },
};
