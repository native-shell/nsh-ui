//! `Chart` and its parts (`docs/components/chart.md`), behind the crate's
//! `chart` feature. Their tokens are declared without it too: a theme file
//! that sets one is right in every app, and `themes/default.json` is one file.

#[cfg(feature = "chart")]
mod parts;
#[cfg(feature = "chart")]
pub use parts::*;

use crate::{
    theme::{
        seeds::SPACING,
        semantic::{BORDER, MUTED_FOREGROUND, PRIMARY, PRIMARY_FOREGROUND},
    },
    tokens,
};

tokens! {
    /// A chart's height where the app sets none.
    CHART_HEIGHT: Length = "chart-height" => |t| t.length(SPACING) * 60.0,
    /// The size of a chart's labels: the axes', the legend's, the tooltip's.
    CHART_FONT_SIZE: Length = "chart-font-size" => |t| t.px(12.0),
    /// The axes' labels.
    CHART_AXIS_FOREGROUND: Color = "chart-axis-foreground" => |t| t.color(MUTED_FOREGROUND),
    /// The space between the axes' labels and the plot.
    CHART_AXIS_GAP: Length = "chart-axis-gap" => |t| t.length(SPACING) * 2.0,
    /// The grid's lines.
    CHART_GRID: Color = "chart-grid" => |t| t.color(BORDER),
    /// The width of the lines.
    CHART_LINE_WIDTH: Length = "chart-line-width" => |t| t.px(2.0),
    /// The corner radius of a bar's end.
    CHART_BAR_RADIUS: Length = "chart-bar-radius" => |t| t.px(4.0),
    /// The gap between two bars side by side, between the fills of a stack and
    /// between the segments of a bar.
    CHART_BAR_GAP: Length = "chart-bar-gap" => |t| t.px(2.0),
    /// The size of a point's dot.
    CHART_DOT_SIZE: Length = "chart-dot-size" => |t| t.px(8.0),
    /// The one color of a chart: what is lit has it, and the other marks shades
    /// of it.
    CHART_HIGHLIGHT: Color = "chart-highlight" => |t| t.color(PRIMARY),
    /// The words on its tag, and a line where it is over a lit bar.
    CHART_HIGHLIGHT_FOREGROUND: Color = "chart-highlight-foreground" => |t| {
        t.color(PRIMARY_FOREGROUND)
    },
}
