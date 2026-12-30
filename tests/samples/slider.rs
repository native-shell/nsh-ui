//! The Slider page's examples.

samples! {
    overview: SliderOverview,
    range: SliderRange,
    priceFilter: SliderPriceFilter,
    marks: SliderMarks,
    ticks: SliderTicks,
    percent: SliderPercent,
    hours: SliderHours,
    steps: SliderSteps,
    changeEnd: SliderChangeEnd,
    vertical: SliderVertical,
    disabled: SliderDisabled,
    disabledMarks: SliderDisabledMarks,
    parts: SliderParts,
}

mod overview {
    use nsh_base::theme;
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
    }
}

mod range {
    use nsh_base::theme;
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
                            format!("${} – ${}", price.start(), price.end())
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
    }
}

mod priceFilter {
    use nsh_base::theme;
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
    }
}

mod marks {
    use nsh_base::theme;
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
    }
}

mod ticks {
    use nsh_base::theme;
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
    }
}

mod percent {
    use nsh_base::theme;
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
    }
}

mod hours {
    use nsh_core::prelude::*;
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
    }
}

mod steps {
    use nsh_base::theme;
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
    }
}

mod changeEnd {
    use nsh_base::theme;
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
    }
}

mod vertical {
    use nsh_base::theme;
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
    }
}

mod disabled {
    use nsh_core::prelude::*;
    use nsh_ui::{SliderValue, slider};

    #[component]
    pub fn SliderDisabled() -> impl IntoElement {
        view().w_full().max_w(px(280.0)).child(
            slider()
                .disabled(true)
                .value(Some(SliderValue::Single(40.0)))
                .accessibility_label("Locked"),
        )
    }
}

mod disabledMarks {
    use nsh_core::prelude::*;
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
    }
}

mod parts {
    use nsh_base::theme;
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
    }
}
