// Written by `website/scripts/registry.ts` from `gallery/create.ts`: do not edit.
var compact_default = {
  $schema: "https://ui.shadcn.com/schema/registry-item.json",
  name: "compact",
  type: "registry:style",
  title: "Compact",
  description: "Controls 28 points high instead of 32, for dense desktop windows.",
  cssVars: {
    theme: {
      "control-height": "28px"
    }
  }
};
var console_default = {
  $schema: "https://ui.shadcn.com/schema/registry-item.json",
  name: "console",
  type: "registry:style",
  title: "Console",
  description: "A back office's paper: white panels in a hairline, 32-point controls, quiet gray for nearly everything, and the primary color kept for the main action, the current tab and an applied filter.",
  cssVars: {
    theme: {
      radius: "10px",
      "text-control-sm": "12px",
      "input-font-size-sm": "14px",
      "menu-item-font-size-sm": "14px",
      "font-weight-semibold": "500",
      "button-radius": "10px",
      "button-padding-x-xs": "8px",
      "button-padding-x-sm": "10px",
      "button-padding-x-md": "10px",
      "button-padding-x-lg": "10px",
      "button-with-icon-padding-x-reduction-xs": "2px",
      "button-with-icon-padding-x-reduction-sm": "4px",
      "button-with-icon-padding-x-reduction-md": "2px",
      "button-with-icon-padding-x-reduction-lg": "2px",
      "toggle-radius": "10px",
      "toggle-padding-x-sm": "10px",
      "toggle-padding-x-md": "10px",
      "toggle-padding-x-lg": "10px",
      "filter-chip-radius": "10px",
      "input-radius": "10px",
      "input-padding-x-xs": "8px",
      "input-padding-x-sm": "10px",
      "input-padding-x-md": "10px",
      "input-padding-x-lg": "10px",
      "card-radius": "14px",
      "card-padding": "16px",
      "card-gap": "16px",
      "card-header-gap": "4px",
      "card-title-font-size": "16px",
      "card-shadow": "0",
      "alert-radius": "10px",
      "alert-padding-x": "10px",
      "alert-padding-y": "8px",
      "alert-gap": "8px",
      "popover-radius": "10px",
      "popover-padding": "16px",
      "popover-header-gap": "2px",
      "menu-item-radius": "8px",
      "menu-item-padding-x": "6px",
      "menu-item-gap": "6px",
      "tooltip-radius": "8px",
      "dialog-radius": "22px",
      "dialog-padding": "20px",
      "dialog-title-font-size": "16px",
      "dialog-shadow": "3",
      "dialog-max-width": "384px",
      "tabs-list-padding": "2px",
      "tabs-trigger-radius": "8px",
      "tabs-trigger-padding-x": "12px",
      "table-cell-padding-y": "8px",
      "table-head-height-md": "40px",
      "item-radius": "10px",
      "field-choice-card-radius": "10px",
      "slider-track-thickness": "4px",
      "slider-thumb-size": "12px",
      "slider-thumb-shadow": "0",
      "progress-height": "8px",
      "scale-active": "1",
      "input-shadow": "0",
      "button-outline-shadow": "0",
      "toggle-outline-shadow": "0",
      "checkbox-shadow": "0",
      "switch-shadow": "0",
      "radio-group-item-shadow": "0",
      "ring-width": "2px",
      "ring-opacity": "0.25",
      "badge-radius": "9999px",
      "popover-shadow": "4",
      "tabs-trigger-font-weight": "400",
      "tabs-trigger-selected-font-weight": "500",
      "tabs-trigger-selected-shadow": "1",
      "tabs-line-gap": "24px",
      "menu-item-match-font-weight": "600",
      "slider-thumb-ring-width": "2px",
      "sheet-header-gap": "2px"
    },
    light: {
      "button-link-foreground": "var(--primary)",
      "card-border": "color-mix(in oklab, var(--foreground) 10%, transparent)",
      "popover-border": "color-mix(in oklab, var(--foreground) 10%, transparent)",
      dialog: "var(--popover)",
      "dialog-border": "color-mix(in oklab, var(--foreground) 10%, transparent)",
      "dialog-overlay": "oklch(0 0 0 / 25%)",
      "sheet-overlay": "oklch(0 0 0 / 25%)",
      "button-default-hover": "color-mix(in oklab, var(--primary) 80%, transparent)",
      "button-secondary-hover": "color-mix(in oklab, var(--secondary) 95%, var(--foreground))",
      "button-ghost-hover": "var(--muted)",
      "button-outline-hover": "var(--muted)",
      "button-destructive": "color-mix(in oklab, var(--destructive) 10%, transparent)",
      "button-destructive-foreground": "#b41d21",
      "button-destructive-hover": "color-mix(in oklab, var(--destructive) 20%, transparent)",
      "badge-destructive": "#fff3f0",
      "badge-destructive-foreground": "#b41d21",
      "toggle-hover": "var(--muted)",
      "toggle-hover-foreground": "var(--foreground)",
      "toggle-pressed": "var(--muted)",
      "toggle-outline-hover": "var(--muted)",
      progress: "color-mix(in oklab, var(--primary) 20%, transparent)",
      "slider-thumb": "#ffffff",
      "slider-thumb-border": "var(--ring)",
      "select-icon-foreground": "var(--muted-foreground)",
      "checkbox-border": "color-mix(in oklab, var(--foreground) 18%, transparent)",
      "radio-group-item-border": "color-mix(in oklab, var(--foreground) 18%, transparent)",
      destructive: "#df5247",
      success: "#57ad54",
      warning: "#f68a36",
      info: "#3f8de5",
      "badge-success": "#edf7ec",
      "badge-success-foreground": "#277729",
      "badge-warning": "#fff8ed",
      "badge-warning-foreground": "#b84908",
      "badge-info": "#edf7ff",
      "badge-info-foreground": "#0959b5",
      "filter-chip-applied": "color-mix(in oklab, var(--primary) 10%, transparent)",
      "filter-chip-applied-border": "color-mix(in oklab, var(--primary) 25%, transparent)",
      "filter-chip-value-foreground": "var(--primary)",
      "tabs-line-border": "var(--border)",
      "tabs-line-indicator": "var(--primary)",
      "table-head-foreground": "var(--muted-foreground)",
      sheet: "var(--popover)",
      switch: "color-mix(in oklab, var(--foreground) 18%, transparent)",
      "tabs-trigger-foreground": "var(--muted-foreground)",
      "filter-chip-border": "var(--border)"
    },
    dark: {
      "button-link-foreground": "var(--primary)",
      "card-border": "color-mix(in oklab, var(--foreground) 10%, transparent)",
      "popover-border": "color-mix(in oklab, var(--foreground) 10%, transparent)",
      dialog: "var(--popover)",
      "dialog-border": "color-mix(in oklab, var(--foreground) 10%, transparent)",
      "dialog-overlay": "oklch(0 0 0 / 50%)",
      "sheet-overlay": "oklch(0 0 0 / 50%)",
      "button-default-hover": "color-mix(in oklab, var(--primary) 80%, transparent)",
      "button-secondary-hover": "color-mix(in oklab, var(--secondary) 95%, var(--foreground))",
      "button-ghost-hover": "color-mix(in oklab, var(--muted) 50%, transparent)",
      "button-outline-hover": "color-mix(in oklab, var(--input) 50%, transparent)",
      "button-destructive": "color-mix(in oklab, var(--destructive) 20%, transparent)",
      "button-destructive-foreground": "#fd9487",
      "button-destructive-hover": "color-mix(in oklab, var(--destructive) 30%, transparent)",
      "badge-destructive": "color-mix(in oklab, var(--destructive) 20%, transparent)",
      "badge-destructive-foreground": "#fd9487",
      "toggle-hover": "var(--muted)",
      "toggle-hover-foreground": "var(--foreground)",
      "toggle-pressed": "var(--muted)",
      "toggle-outline-hover": "var(--muted)",
      progress: "color-mix(in oklab, var(--primary) 20%, transparent)",
      "slider-thumb": "#ffffff",
      "slider-thumb-border": "var(--ring)",
      "select-icon-foreground": "var(--muted-foreground)",
      "checkbox-border": "color-mix(in oklab, var(--foreground) 24%, transparent)",
      "radio-group-item-border": "color-mix(in oklab, var(--foreground) 24%, transparent)",
      destructive: "#fc6b5f",
      success: "#5fc25d",
      warning: "#ffa449",
      info: "#48a6fd",
      "badge-success": "color-mix(in oklab, var(--success) 20%, transparent)",
      "badge-success-foreground": "#83d17f",
      "badge-warning": "color-mix(in oklab, var(--warning) 20%, transparent)",
      "badge-warning-foreground": "#ffc076",
      "badge-info": "color-mix(in oklab, var(--info) 20%, transparent)",
      "badge-info-foreground": "#76befd",
      "filter-chip-applied": "color-mix(in oklab, var(--primary) 10%, transparent)",
      "filter-chip-applied-border": "color-mix(in oklab, var(--primary) 25%, transparent)",
      "filter-chip-value-foreground": "var(--button-link-foreground)",
      "tabs-line-border": "var(--border)",
      "tabs-line-indicator": "var(--primary)",
      "table-head-foreground": "var(--muted-foreground)",
      sheet: "var(--popover)",
      switch: "color-mix(in oklab, var(--foreground) 24%, transparent)",
      "tabs-trigger-foreground": "var(--muted-foreground)",
      "filter-chip-border": "var(--border)"
    }
  }
};
var crisp_default = {
  $schema: "https://ui.shadcn.com/schema/registry-item.json",
  name: "crisp",
  type: "registry:style",
  title: "Crisp",
  description: "White cards that float over a tinted page, tight corners, and secondary controls washed in the primary color.",
  cssVars: {
    theme: {
      radius: "8px",
      "button-radius": "6px",
      "input-radius": "6px",
      "toggle-radius": "6px",
      "filter-chip-radius": "6px",
      "card-radius": "12px",
      "card-shadow": "3",
      "card-padding": "24px",
      "badge-radius": "5px",
      "button-outline-shadow": "1",
      "toggle-outline-shadow": "1",
      "input-shadow": "1",
      "popover-shadow": "4",
      "tabs-trigger-selected-shadow": "2",
      "font-weight-semibold": "650"
    },
    light: {
      "card-border": "transparent",
      "button-secondary": "color-mix(in oklab, var(--primary) 9%, transparent)",
      "button-secondary-foreground": "color-mix(in oklab, var(--primary) 75%, var(--foreground))",
      "button-secondary-hover": "color-mix(in oklab, var(--primary) 15%, transparent)",
      "badge-secondary": "color-mix(in oklab, var(--primary) 9%, transparent)",
      "badge-secondary-foreground": "color-mix(in oklab, var(--primary) 75%, var(--foreground))",
      "badge-outline-border": "color-mix(in oklab, var(--primary) 35%, transparent)",
      "badge-outline-foreground": "color-mix(in oklab, var(--primary) 75%, var(--foreground))",
      "tabs-list": "color-mix(in oklab, var(--primary) 9%, transparent)",
      "tabs-trigger-foreground": "color-mix(in oklab, var(--primary) 35%, var(--foreground))",
      "tabs-trigger-selected-foreground": "color-mix(in oklab, var(--primary) 75%, var(--foreground))",
      "toggle-pressed": "color-mix(in oklab, var(--primary) 15%, transparent)",
      "toggle-pressed-foreground": "color-mix(in oklab, var(--primary) 75%, var(--foreground))",
      "slider-track": "color-mix(in oklab, var(--primary) 15%, transparent)",
      "select-trigger-hover": "color-mix(in oklab, var(--primary) 5%, transparent)",
      "input-background": "var(--card)",
      "button-outline": "var(--card)",
      "tabs-trigger-selected": "var(--card)"
    },
    dark: {
      "card-border": "color-mix(in oklab, var(--primary) 12%, transparent)",
      "button-secondary": "color-mix(in oklab, var(--primary) 14%, transparent)",
      "button-secondary-foreground": "color-mix(in oklab, var(--primary) 65%, var(--foreground))",
      "button-secondary-hover": "color-mix(in oklab, var(--primary) 22%, transparent)",
      "badge-secondary": "color-mix(in oklab, var(--primary) 14%, transparent)",
      "badge-secondary-foreground": "color-mix(in oklab, var(--primary) 65%, var(--foreground))",
      "badge-outline-border": "color-mix(in oklab, var(--primary) 35%, transparent)",
      "badge-outline-foreground": "color-mix(in oklab, var(--primary) 65%, var(--foreground))",
      "tabs-list": "color-mix(in oklab, var(--primary) 14%, transparent)",
      "tabs-trigger-foreground": "color-mix(in oklab, var(--primary) 35%, var(--foreground))",
      "tabs-trigger-selected-foreground": "color-mix(in oklab, var(--primary) 65%, var(--foreground))",
      "toggle-pressed": "color-mix(in oklab, var(--primary) 22%, transparent)",
      "toggle-pressed-foreground": "color-mix(in oklab, var(--primary) 65%, var(--foreground))",
      "slider-track": "color-mix(in oklab, var(--primary) 22%, transparent)",
      "select-trigger-hover": "color-mix(in oklab, var(--primary) 5%, transparent)",
      "input-background": "var(--background)",
      "button-outline": "var(--secondary)",
      "tabs-trigger-selected": "color-mix(in oklab, var(--primary) 30%, transparent)"
    }
  }
};
var editorial_default = {
  $schema: "https://ui.shadcn.com/schema/registry-item.json",
  name: "editorial",
  type: "registry:style",
  title: "Editorial",
  description: "Set like a printed page: wide margins, medium-weight titles, warm hairlines, quiet second buttons and no shadows.",
  cssVars: {
    theme: {
      radius: "8px",
      "control-height": "36px",
      "card-padding": "28px",
      "card-gap": "24px",
      "card-header-gap": "8px",
      "card-title-font-size": "20px",
      "dialog-title-font-size": "24px",
      "dialog-padding": "32px",
      "font-weight-semibold": "500",
      "icon-stroke-width": "1.5",
      "field-group-gap": "20px",
      "button-padding-x-md": "18px",
      "badge-radius": "4px",
      "card-radius": "8px",
      "table-cell-padding-x": "4px",
      "card-shadow": "0",
      "input-shadow": "0",
      "button-outline-shadow": "0",
      "toggle-outline-shadow": "0",
      "checkbox-shadow": "0",
      "switch-shadow": "0",
      "radio-group-item-shadow": "0",
      "tabs-trigger-selected-shadow": "0",
      "popover-shadow": "2",
      "button-radius": "6px",
      "toggle-radius": "6px",
      "filter-chip-radius": "6px",
      "input-radius": "6px",
      "checkbox-radius": "3px",
      "popover-radius": "8px",
      "dialog-radius": "12px",
      "menu-item-match-font-weight": "600"
    },
    light: {
      "card-border": "var(--border)",
      "button-outline": "var(--card)",
      "button-outline-border": "color-mix(in oklab, var(--foreground) 20%, transparent)",
      "input-background": "var(--card)",
      "input-border": "color-mix(in oklab, var(--foreground) 25%, transparent)",
      "badge-secondary": "var(--muted)",
      "tabs-list": "var(--muted)",
      "tabs-list-border": "transparent",
      "tabs-trigger-selected": "var(--card)",
      "button-link-foreground": "var(--primary)",
      "checkbox-border": "color-mix(in oklab, var(--foreground) 35%, transparent)",
      "radio-group-item-border": "color-mix(in oklab, var(--foreground) 35%, transparent)",
      "toggle-pressed": "color-mix(in oklab, var(--primary) 12%, transparent)",
      "toggle-pressed-foreground": "var(--button-link-foreground)",
      "table-head-foreground": "var(--muted-foreground)",
      dialog: "var(--popover)",
      sheet: "var(--popover)"
    },
    dark: {
      "card-border": "var(--border)",
      "button-outline": "var(--card)",
      "button-outline-border": "color-mix(in oklab, var(--foreground) 20%, transparent)",
      "input-background": "var(--background)",
      "input-border": "color-mix(in oklab, var(--foreground) 25%, transparent)",
      "badge-secondary": "var(--muted)",
      "tabs-list": "var(--muted)",
      "tabs-list-border": "transparent",
      "tabs-trigger-selected": "color-mix(in oklab, var(--foreground) 14%, transparent)",
      "button-link-foreground": "var(--primary)",
      "checkbox-border": "color-mix(in oklab, var(--foreground) 35%, transparent)",
      "radio-group-item-border": "color-mix(in oklab, var(--foreground) 35%, transparent)",
      "toggle-pressed": "color-mix(in oklab, var(--primary) 20%, transparent)",
      "toggle-pressed-foreground": "var(--button-link-foreground)",
      "table-head-foreground": "var(--muted-foreground)",
      dialog: "var(--popover)",
      sheet: "var(--popover)"
    }
  }
};
var market_default = {
  $schema: "https://ui.shadcn.com/schema/registry-item.json",
  name: "market",
  type: "registry:style",
  title: "Market",
  description: "A quote page's calm: white panels with a thin edge and no shadow, capsule buttons, a framed row of ranges, a heavy line under the current tab and chips that turn to solid ink.",
  cssVars: {
    theme: {
      radius: "8px",
      "button-radius": "9999px",
      "button-padding-x-md": "20px",
      "button-font-weight": "600",
      "toggle-radius": "6px",
      "filter-chip-radius": "6px",
      "input-radius": "8px",
      "badge-radius": "4px",
      "card-radius": "12px",
      "card-padding": "20px",
      "card-gap": "20px",
      "card-header-gap": "4px",
      "dialog-radius": "18px",
      "popover-radius": "12px",
      "popover-shadow": "3",
      "tabs-list-radius": "6px",
      "tabs-list-padding": "3px",
      "tabs-trigger-radius": "4px",
      "tabs-trigger-padding-x": "10px",
      "tabs-trigger-selected-font-weight": "600",
      "tabs-line-gap": "16px",
      "tabs-line-indicator-width": "3px",
      "field-group-gap": "18px",
      "card-shadow": "0",
      "input-shadow": "0",
      "button-outline-shadow": "0",
      "toggle-outline-shadow": "0",
      "checkbox-shadow": "0",
      "switch-shadow": "0",
      "radio-group-item-shadow": "0",
      "tabs-trigger-selected-shadow": "0"
    },
    light: {
      "card-border": "var(--border)",
      "input-background": "var(--card)",
      "button-outline": "var(--card)",
      "tabs-list": "var(--background)",
      "tabs-list-border": "var(--border)",
      "tabs-trigger-foreground": "var(--muted-foreground)",
      "tabs-trigger-selected": "color-mix(in oklab, var(--foreground) 9%, transparent)",
      "tabs-trigger-selected-foreground": "var(--foreground)",
      "tabs-trigger-selected-border": "transparent",
      "tabs-line-indicator": "var(--foreground)",
      "tabs-line-border": "var(--border)",
      "toggle-pressed": "color-mix(in oklab, var(--primary) 12%, transparent)",
      "toggle-pressed-foreground": "var(--foreground)",
      "tabs-outline-selected-border": "var(--foreground)",
      "tabs-outline-selected-foreground": "var(--foreground)",
      "table-head-foreground": "var(--muted-foreground)",
      "button-default-hover": "color-mix(in oklab, var(--primary) 86%, #ffffff)",
      "menu-item-focus": "color-mix(in oklab, var(--primary) 12%, transparent)",
      success: "#00cc92",
      warning: "#ff9729",
      info: "#2a97fe",
      dialog: "var(--popover)",
      sheet: "var(--popover)"
    },
    dark: {
      "card-border": "var(--border)",
      "input-background": "var(--background)",
      "button-outline": "var(--background)",
      "tabs-list": "var(--background)",
      "tabs-list-border": "var(--border)",
      "tabs-trigger-foreground": "var(--muted-foreground)",
      "tabs-trigger-selected": "color-mix(in oklab, var(--foreground) 18%, transparent)",
      "tabs-trigger-selected-foreground": "var(--foreground)",
      "tabs-trigger-selected-border": "transparent",
      "tabs-line-indicator": "var(--foreground)",
      "tabs-line-border": "var(--border)",
      "toggle-pressed": "color-mix(in oklab, var(--primary) 20%, transparent)",
      "toggle-pressed-foreground": "var(--foreground)",
      "tabs-outline-selected-border": "var(--foreground)",
      "tabs-outline-selected-foreground": "var(--foreground)",
      "table-head-foreground": "var(--muted-foreground)",
      "button-default-hover": "color-mix(in oklab, var(--primary) 75%, var(--background))",
      "menu-item-focus": "color-mix(in oklab, var(--primary) 20%, transparent)",
      success: "#00cc92",
      warning: "#ff9729",
      info: "#2a97fe",
      dialog: "var(--popover)",
      sheet: "var(--popover)"
    }
  }
};
var nsh_default = {
  $schema: "https://ui.shadcn.com/schema/registry-item.json",
  name: "nsh",
  type: "registry:style",
  title: "NSH",
  description: "NSH's own look, as on nsh.dev: large gray panels without an edge, capsules, medium-weight titles, and green kept for what matters.",
  cssVars: {
    theme: {
      radius: "10px",
      "control-height": "36px",
      "button-radius": "9999px",
      "toggle-radius": "9999px",
      "filter-chip-radius": "9999px",
      "input-radius": "8px",
      "checkbox-radius": "4px",
      "card-radius": "28px",
      "card-padding": "28px",
      "card-title-font-size": "18px",
      "font-weight-semibold": "500",
      "dialog-radius": "28px",
      "popover-radius": "14px",
      "menu-padding": "6px",
      "tabs-list-radius": "9999px",
      "tabs-list-padding": "2px",
      "tabs-metric-radius": "20px",
      "alert-radius": "16px",
      "toast-radius": "16px",
      "card-shadow": "0",
      "input-shadow": "0",
      "button-outline-shadow": "0",
      "toggle-outline-shadow": "0",
      "checkbox-shadow": "0",
      "switch-shadow": "0",
      "radio-group-item-shadow": "0",
      "tabs-trigger-selected-shadow": "1",
      "button-font-weight": "400",
      "ring-width": "1px",
      "ring-opacity": "1",
      "button-padding-x-xs": "10px",
      "tabs-trigger-padding-x": "12px",
      "toggle-padding-x-md": "10px"
    },
    light: {
      background: "#ffffff",
      foreground: "#0e1412",
      card: "#f4f6f5",
      "card-foreground": "#0e1412",
      popover: "#ffffff",
      "popover-foreground": "#0e1412",
      primary: "#84e755",
      "primary-foreground": "#0b2203",
      secondary: "#e6ebe8",
      "secondary-foreground": "#0e1412",
      muted: "#f1f4f2",
      "muted-foreground": "#5a6560",
      accent: "#e9edeb",
      "accent-foreground": "#0e1412",
      destructive: "#c22d2b",
      "destructive-foreground": "#ffffff",
      border: "#dfe4e1",
      input: "#d0d7d3",
      ring: "#82d45c",
      "chart-1": "#62dc2e",
      "chart-2": "#33bfff",
      "chart-3": "#945efc",
      "chart-4": "#ffc724",
      "chart-5": "#2b6eff",
      sidebar: "#ffffff",
      "sidebar-foreground": "#0e1412",
      "sidebar-primary": "#84e755",
      "sidebar-primary-foreground": "#0b2203",
      "sidebar-accent": "#f3f4f4",
      "sidebar-accent-foreground": "#0e1412",
      "sidebar-border": "#dfe4e1",
      "sidebar-ring": "#82d45c",
      "card-border": "transparent",
      "checkbox-checked": "var(--foreground)",
      "checkbox-checked-foreground": "var(--background)",
      "radio-group-item-dot": "var(--foreground)",
      "slider-range": "var(--foreground)",
      "button-destructive": "color-mix(in oklab, var(--destructive) 8%, transparent)",
      "badge-destructive": "color-mix(in oklab, var(--destructive) 10%, transparent)",
      "button-link-foreground": "var(--foreground)",
      "tabs-metric-selected-foreground": "var(--foreground)",
      "tabs-metric-indicator": "var(--foreground)",
      "tabs-outline-selected-foreground": "var(--foreground)",
      "tabs-outline-selected-border": "var(--foreground)",
      "field-choice-card-checked-border": "var(--foreground)",
      "input-background": "#ffffff",
      checkbox: "#ffffff",
      "radio-group-item": "#ffffff",
      "button-outline": "#fcfdfc",
      "button-outline-border": "rgb(70 92 83 / 26%)",
      "toggle-outline": "#ffffff",
      "tabs-trigger-selected": "#ffffff",
      "switch-checked-thumb": "#ffffff",
      "switch-thumb": "#ffffff",
      "slider-thumb": "#ffffff",
      "tabs-list": "#e9edeb",
      "toggle-pressed": "color-mix(in oklab, var(--foreground) 12%, transparent)",
      "slider-track": "color-mix(in oklab, var(--foreground) 12%, transparent)",
      "button-ghost-foreground": "var(--muted-foreground)",
      "toggle-foreground": "var(--muted-foreground)",
      "tabs-trigger-foreground": "var(--muted-foreground)",
      "badge-secondary": "var(--secondary)",
      "badge-secondary-foreground": "var(--muted-foreground)",
      "badge-outline-foreground": "var(--muted-foreground)",
      "button-destructive-foreground": "var(--destructive)",
      "button-destructive-hover": "color-mix(in oklab, var(--destructive) 13%, transparent)",
      "badge-destructive-foreground": "var(--destructive)",
      "avatar-fallback": "var(--secondary)",
      "item-media": "var(--secondary)",
      "empty-media": "var(--secondary)",
      "stepper-indicator": "var(--secondary)",
      "filter-chip-applied": "var(--secondary)",
      "combobox-chip": "var(--secondary)",
      kbd: "#e9edeb",
      dialog: "var(--popover)",
      sheet: "var(--popover)",
      "calendar-day-foreground": "var(--foreground)"
    },
    dark: {
      background: "#0a0c0c",
      foreground: "#f2f5f3",
      card: "#111414",
      "card-foreground": "#f2f5f3",
      popover: "#191d1c",
      "popover-foreground": "#f2f5f3",
      primary: "#64e437",
      "primary-foreground": "#0b2203",
      secondary: "#1f2524",
      "secondary-foreground": "#f2f5f3",
      muted: "#1b201f",
      "muted-foreground": "#98a39d",
      accent: "#212726",
      "accent-foreground": "#f2f5f3",
      destructive: "#ff8583",
      "destructive-foreground": "#3d0504",
      border: "#252b29",
      input: "#303735",
      ring: "#529a34",
      "chart-1": "#62dc2e",
      "chart-2": "#33bfff",
      "chart-3": "#a87cff",
      "chart-4": "#ffc724",
      "chart-5": "#5b8dff",
      sidebar: "#0a0c0c",
      "sidebar-foreground": "#f2f5f3",
      "sidebar-primary": "#64e437",
      "sidebar-primary-foreground": "#0b2203",
      "sidebar-accent": "#191b1b",
      "sidebar-accent-foreground": "#f2f5f3",
      "sidebar-border": "#1c2120",
      "sidebar-ring": "#529a34",
      "card-border": "transparent",
      "checkbox-checked": "var(--foreground)",
      "checkbox-checked-foreground": "var(--background)",
      "radio-group-item-dot": "var(--foreground)",
      "slider-range": "var(--foreground)",
      "button-destructive": "color-mix(in oklab, var(--destructive) 8%, transparent)",
      "badge-destructive": "color-mix(in oklab, var(--destructive) 15%, transparent)",
      "button-link-foreground": "var(--foreground)",
      "tabs-metric-selected-foreground": "var(--foreground)",
      "tabs-metric-indicator": "var(--foreground)",
      "tabs-outline-selected-foreground": "var(--foreground)",
      "tabs-outline-selected-border": "var(--foreground)",
      "field-choice-card-checked-border": "var(--foreground)",
      "input-background": "#111414",
      checkbox: "#111414",
      "radio-group-item": "#111414",
      "button-outline": "#202624",
      "button-outline-border": "rgb(214 232 224 / 16%)",
      "toggle-outline": "#202624",
      "tabs-trigger-selected": "#2b3230",
      "switch-checked-thumb": "#ffffff",
      "switch-thumb": "#ffffff",
      "slider-thumb": "#ffffff",
      "tabs-list": "#191d1c",
      "toggle-pressed": "color-mix(in oklab, var(--foreground) 22%, transparent)",
      "slider-track": "color-mix(in oklab, var(--foreground) 14%, transparent)",
      "button-ghost-foreground": "var(--muted-foreground)",
      "toggle-foreground": "var(--muted-foreground)",
      "tabs-trigger-foreground": "var(--muted-foreground)",
      "badge-secondary": "var(--secondary)",
      "badge-secondary-foreground": "var(--muted-foreground)",
      "badge-outline-foreground": "var(--muted-foreground)",
      "button-destructive-foreground": "var(--destructive)",
      "button-destructive-hover": "color-mix(in oklab, var(--destructive) 13%, transparent)",
      "badge-destructive-foreground": "var(--destructive)",
      "avatar-fallback": "var(--secondary)",
      "item-media": "var(--secondary)",
      "empty-media": "var(--secondary)",
      "stepper-indicator": "var(--secondary)",
      "filter-chip-applied": "var(--secondary)",
      "combobox-chip": "var(--secondary)",
      kbd: "color-mix(in oklab, var(--foreground) 12%, transparent)",
      dialog: "var(--popover)",
      sheet: "var(--popover)",
      "calendar-day-foreground": "var(--foreground)"
    }
  }
};
var shadcn_default = {
  $schema: "https://ui.shadcn.com/schema/registry-item.json",
  name: "shadcn",
  type: "registry:style",
  title: "shadcn",
  description: "The look of shadcn/ui as it ships today (its Nova style): 32-point controls with 10-point corners, tight padding, a hairline ring for an edge and destructive in a tint.",
  cssVars: {
    theme: {
      radius: "10px",
      "text-control-sm": "12.8px",
      "input-font-size-sm": "14px",
      "menu-item-font-size-sm": "14px",
      "font-weight-semibold": "500",
      "button-radius": "10px",
      "button-padding-x-xs": "8px",
      "button-padding-x-sm": "10px",
      "button-padding-x-md": "10px",
      "button-padding-x-lg": "10px",
      "button-with-icon-padding-x-reduction-xs": "2px",
      "button-with-icon-padding-x-reduction-sm": "4px",
      "button-with-icon-padding-x-reduction-md": "2px",
      "button-with-icon-padding-x-reduction-lg": "2px",
      "toggle-radius": "10px",
      "toggle-padding-x-sm": "10px",
      "toggle-padding-x-md": "10px",
      "toggle-padding-x-lg": "10px",
      "filter-chip-radius": "10px",
      "input-radius": "10px",
      "input-padding-x-xs": "8px",
      "input-padding-x-sm": "10px",
      "input-padding-x-md": "10px",
      "input-padding-x-lg": "10px",
      "card-radius": "14px",
      "card-padding": "16px",
      "card-gap": "16px",
      "card-header-gap": "4px",
      "card-title-font-size": "16px",
      "card-shadow": "0",
      "alert-radius": "10px",
      "alert-padding-x": "10px",
      "alert-padding-y": "8px",
      "alert-gap": "8px",
      "popover-radius": "10px",
      "popover-padding": "10px",
      "popover-header-gap": "2px",
      "menu-item-radius": "8px",
      "menu-item-padding-x": "6px",
      "menu-item-gap": "6px",
      "tooltip-radius": "8px",
      "dialog-radius": "14px",
      "dialog-padding": "16px",
      "dialog-title-font-size": "16px",
      "dialog-shadow": "0",
      "dialog-max-width": "384px",
      "tabs-list-padding": "3px",
      "tabs-trigger-radius": "8px",
      "tabs-trigger-padding-x": "6px",
      "table-cell-padding-y": "8px",
      "table-head-height-md": "40px",
      "item-radius": "10px",
      "field-choice-card-radius": "10px",
      "slider-track-thickness": "4px",
      "slider-thumb-size": "12px",
      "slider-thumb-shadow": "0",
      "progress-height": "4px",
      "scale-active": "1",
      "input-shadow": "0",
      "button-outline-shadow": "0",
      "toggle-outline-shadow": "0",
      "checkbox-shadow": "0",
      "switch-shadow": "0",
      "radio-group-item-shadow": "0",
      "menu-item-match-font-weight": "600",
      "slider-thumb-ring-width": "3px",
      "sheet-header-gap": "2px"
    },
    light: {
      "card-border": "color-mix(in oklab, var(--foreground) 10%, transparent)",
      "popover-border": "color-mix(in oklab, var(--foreground) 10%, transparent)",
      dialog: "var(--popover)",
      "dialog-border": "color-mix(in oklab, var(--foreground) 10%, transparent)",
      "dialog-overlay": "oklch(0 0 0 / 10%)",
      "sheet-overlay": "oklch(0 0 0 / 10%)",
      "button-default-hover": "color-mix(in oklab, var(--primary) 80%, transparent)",
      "button-secondary-hover": "color-mix(in oklab, var(--secondary) 95%, var(--foreground))",
      "button-ghost-hover": "var(--muted)",
      "button-outline-hover": "var(--muted)",
      "button-destructive": "color-mix(in oklab, var(--destructive) 10%, transparent)",
      "button-destructive-foreground": "var(--destructive)",
      "button-destructive-hover": "color-mix(in oklab, var(--destructive) 20%, transparent)",
      "badge-destructive": "color-mix(in oklab, var(--destructive) 10%, transparent)",
      "badge-destructive-foreground": "var(--destructive)",
      "toggle-hover": "var(--muted)",
      "toggle-hover-foreground": "var(--foreground)",
      "toggle-pressed": "var(--muted)",
      "toggle-outline-hover": "var(--muted)",
      progress: "var(--muted)",
      "slider-thumb": "#ffffff",
      "slider-thumb-border": "var(--ring)",
      "select-icon-foreground": "var(--muted-foreground)",
      sheet: "var(--popover)"
    },
    dark: {
      "card-border": "color-mix(in oklab, var(--foreground) 10%, transparent)",
      "popover-border": "color-mix(in oklab, var(--foreground) 10%, transparent)",
      dialog: "var(--popover)",
      "dialog-border": "color-mix(in oklab, var(--foreground) 10%, transparent)",
      "dialog-overlay": "oklch(0 0 0 / 10%)",
      "sheet-overlay": "oklch(0 0 0 / 10%)",
      "button-default-hover": "color-mix(in oklab, var(--primary) 80%, transparent)",
      "button-secondary-hover": "color-mix(in oklab, var(--secondary) 95%, var(--foreground))",
      "button-ghost-hover": "color-mix(in oklab, var(--muted) 50%, transparent)",
      "button-outline-hover": "color-mix(in oklab, var(--input) 50%, transparent)",
      "button-destructive": "color-mix(in oklab, var(--destructive) 20%, transparent)",
      "button-destructive-foreground": "var(--destructive)",
      "button-destructive-hover": "color-mix(in oklab, var(--destructive) 30%, transparent)",
      "badge-destructive": "color-mix(in oklab, var(--destructive) 20%, transparent)",
      "badge-destructive-foreground": "var(--destructive)",
      "toggle-hover": "var(--muted)",
      "toggle-hover-foreground": "var(--foreground)",
      "toggle-pressed": "var(--muted)",
      "toggle-outline-hover": "var(--muted)",
      progress: "var(--muted)",
      "slider-thumb": "#ffffff",
      "slider-thumb-border": "var(--ring)",
      "select-icon-foreground": "var(--muted-foreground)",
      sheet: "var(--popover)"
    }
  }
};
var sharp_default = {
  $schema: "https://ui.shadcn.com/schema/registry-item.json",
  name: "sharp",
  type: "registry:style",
  title: "Sharp",
  description: "Drawn with a ruler: no corner is round, nothing casts a shadow, and what is chosen turns to solid ink.",
  cssVars: {
    theme: {
      radius: "0px",
      "text-control": "13px",
      "icon-stroke-width": "2.5",
      "card-padding": "20px",
      "card-gap": "20px",
      "card-title-font-size": "14px",
      "badge-radius": "0px",
      "switch-radius": "0px",
      "avatar-radius": "0px",
      "progress-radius": "0px",
      "tabs-outline-radius": "0px",
      "scrollbar-thumb-radius": "0px",
      "checkbox-radius": "0px",
      "card-radius": "0px",
      "card-shadow": "0",
      "input-shadow": "0",
      "button-outline-shadow": "0",
      "toggle-outline-shadow": "0",
      "checkbox-shadow": "0",
      "switch-shadow": "0",
      "radio-group-item-shadow": "0",
      "tabs-trigger-selected-shadow": "0",
      "popover-shadow": "0",
      "dialog-shadow": "0",
      "toast-shadow": "0",
      "tabs-list-padding": "0px",
      "scale-active": "1",
      duration: "90",
      "card-description-font-size": "13px",
      "dialog-description-font-size": "13px",
      "alert-title-font-size": "13px",
      "alert-description-font-size": "13px",
      "field-description-font-size": "12px",
      "field-error-font-size": "12px",
      "sheet-description-font-size": "13px",
      "dialog-title-font-size": "15px"
    },
    light: {
      "card-border": "color-mix(in oklab, var(--foreground) 22%, transparent)",
      "tabs-list": "transparent",
      "tabs-list-border": "color-mix(in oklab, var(--foreground) 22%, transparent)",
      "tabs-trigger-selected": "var(--foreground)",
      "tabs-trigger-selected-foreground": "var(--background)",
      "toggle-pressed": "var(--foreground)",
      "toggle-pressed-foreground": "var(--background)",
      "menu-item-focus": "var(--foreground)",
      "menu-item-focus-foreground": "var(--background)",
      "menu-item-description-focus-foreground": "var(--background)",
      "input-background": "transparent",
      "input-border": "color-mix(in oklab, var(--foreground) 22%, transparent)",
      "button-outline-border": "color-mix(in oklab, var(--foreground) 22%, transparent)",
      "toggle-outline-border": "color-mix(in oklab, var(--foreground) 22%, transparent)",
      "filter-chip-border": "color-mix(in oklab, var(--foreground) 22%, transparent)",
      "checkbox-border": "color-mix(in oklab, var(--foreground) 45%, transparent)",
      "radio-group-item-border": "color-mix(in oklab, var(--foreground) 45%, transparent)",
      "popover-border": "color-mix(in oklab, var(--foreground) 22%, transparent)",
      "dialog-border": "color-mix(in oklab, var(--foreground) 22%, transparent)",
      "alert-border": "color-mix(in oklab, var(--foreground) 22%, transparent)",
      switch: "color-mix(in oklab, var(--foreground) 35%, transparent)",
      "menu-shortcut-focus-foreground": "var(--background)",
      dialog: "var(--popover)",
      sheet: "var(--popover)"
    },
    dark: {
      "card-border": "color-mix(in oklab, var(--foreground) 22%, transparent)",
      "tabs-list": "transparent",
      "tabs-list-border": "color-mix(in oklab, var(--foreground) 22%, transparent)",
      "tabs-trigger-selected": "var(--foreground)",
      "tabs-trigger-selected-foreground": "var(--background)",
      "toggle-pressed": "var(--foreground)",
      "toggle-pressed-foreground": "var(--background)",
      "menu-item-focus": "var(--foreground)",
      "menu-item-focus-foreground": "var(--background)",
      "menu-item-description-focus-foreground": "var(--background)",
      "input-background": "transparent",
      "input-border": "color-mix(in oklab, var(--foreground) 22%, transparent)",
      "button-outline-border": "color-mix(in oklab, var(--foreground) 22%, transparent)",
      "toggle-outline-border": "color-mix(in oklab, var(--foreground) 22%, transparent)",
      "filter-chip-border": "color-mix(in oklab, var(--foreground) 22%, transparent)",
      "checkbox-border": "color-mix(in oklab, var(--foreground) 45%, transparent)",
      "radio-group-item-border": "color-mix(in oklab, var(--foreground) 45%, transparent)",
      "popover-border": "color-mix(in oklab, var(--foreground) 22%, transparent)",
      "dialog-border": "color-mix(in oklab, var(--foreground) 22%, transparent)",
      "alert-border": "color-mix(in oklab, var(--foreground) 22%, transparent)",
      switch: "color-mix(in oklab, var(--foreground) 35%, transparent)",
      "menu-shortcut-focus-foreground": "var(--background)",
      dialog: "var(--popover)",
      sheet: "var(--popover)"
    }
  }
};
var showcase_default = {
  $schema: "https://ui.shadcn.com/schema/registry-item.json",
  name: "showcase",
  type: "registry:style",
  title: "Showcase",
  description: "A product page's tiles: large round panels on a pale gray, capsule buttons in regular weight, outlines in the link's color and one soft shadow.",
  cssVars: {
    theme: {
      radius: "12px",
      "control-height": "36px",
      "button-radius": "9999px",
      "button-padding-x-md": "16px",
      "button-font-weight": "400",
      "toggle-radius": "9999px",
      "filter-chip-radius": "9999px",
      "input-radius": "12px",
      "card-radius": "28px",
      "card-padding": "28px",
      "card-gap": "20px",
      "card-header-gap": "6px",
      "card-title-font-size": "21px",
      "card-shadow": "3",
      "alert-radius": "18px",
      "toast-radius": "18px",
      "item-radius": "14px",
      "popover-radius": "18px",
      "menu-padding": "6px",
      "popover-shadow": "4",
      "dialog-radius": "28px",
      "dialog-padding": "32px",
      "dialog-title-font-size": "24px",
      "tabs-list-radius": "9999px",
      "tabs-list-padding": "3px",
      "tabs-trigger-font-weight": "400",
      "tabs-metric-radius": "18px",
      "tooltip-radius": "8px",
      "tabs-trigger-selected-shadow": "1",
      "input-shadow": "0",
      "button-outline-shadow": "0",
      "toggle-outline-shadow": "0",
      "checkbox-shadow": "0",
      "switch-shadow": "0",
      "radio-group-item-shadow": "0"
    },
    light: {
      "button-link-foreground": "var(--primary)",
      "card-border": "transparent",
      "input-background": "var(--card)",
      "input-border": "color-mix(in oklab, var(--muted-foreground) 75%, transparent)",
      checkbox: "var(--card)",
      "checkbox-border": "color-mix(in oklab, var(--muted-foreground) 75%, transparent)",
      "radio-group-item": "var(--card)",
      "radio-group-item-border": "color-mix(in oklab, var(--muted-foreground) 75%, transparent)",
      "button-default-hover": "color-mix(in oklab, var(--primary) 95%, #ffffff)",
      "button-outline": "transparent",
      "button-outline-foreground": "var(--button-link-foreground)",
      "button-outline-border": "var(--button-link-foreground)",
      "button-outline-hover": "var(--primary)",
      "button-outline-hover-foreground": "var(--primary-foreground)",
      "tabs-trigger-selected": "var(--card)",
      "toggle-pressed": "var(--foreground)",
      "toggle-pressed-foreground": "var(--background)",
      "switch-thumb": "#ffffff",
      "switch-checked-thumb": "#ffffff",
      dialog: "var(--popover)",
      sheet: "var(--popover)"
    },
    dark: {
      "button-link-foreground": "var(--primary)",
      "card-border": "transparent",
      "input-background": "var(--muted)",
      "input-border": "color-mix(in oklab, var(--muted-foreground) 75%, transparent)",
      checkbox: "var(--muted)",
      "checkbox-border": "color-mix(in oklab, var(--muted-foreground) 75%, transparent)",
      "radio-group-item": "var(--muted)",
      "radio-group-item-border": "color-mix(in oklab, var(--muted-foreground) 75%, transparent)",
      "button-default-hover": "color-mix(in oklab, var(--primary) 95%, #ffffff)",
      "button-outline": "transparent",
      "button-outline-foreground": "var(--button-link-foreground)",
      "button-outline-border": "var(--button-link-foreground)",
      "button-outline-hover": "var(--primary)",
      "button-outline-hover-foreground": "var(--primary-foreground)",
      "tabs-trigger-selected": "color-mix(in oklab, var(--foreground) 22%, transparent)",
      "toggle-pressed": "var(--foreground)",
      "toggle-pressed-foreground": "var(--background)",
      "switch-thumb": "#ffffff",
      "switch-checked-thumb": "#ffffff",
      dialog: "var(--popover)",
      sheet: "var(--popover)"
    }
  }
};
var soft_default = {
  $schema: "https://ui.shadcn.com/schema/registry-item.json",
  name: "soft",
  type: "registry:style",
  title: "Soft",
  description: "Round and quiet: capsule buttons, fields filled instead of outlined, cards with large corners and no edge.",
  cssVars: {
    theme: {
      radius: "14px",
      "control-height": "36px",
      "button-radius": "9999px",
      "toggle-radius": "9999px",
      "filter-chip-radius": "9999px",
      "input-radius": "12px",
      "input-shadow": "0",
      "button-outline-shadow": "0",
      "toggle-outline-shadow": "0",
      "checkbox-shadow": "0",
      "radio-group-item-shadow": "0",
      "card-radius": "24px",
      "card-shadow": "2",
      "dialog-radius": "24px",
      "popover-radius": "16px",
      "menu-padding": "6px",
      "tabs-list-radius": "9999px",
      "tabs-list-padding": "3px",
      "tabs-metric-radius": "20px",
      "alert-radius": "18px",
      "toast-radius": "18px",
      "item-radius": "14px",
      "tooltip-radius": "10px",
      "scale-active": "0.96"
    },
    light: {
      "input-background": "var(--muted)",
      "input-border": "transparent",
      "file-upload-border": "var(--input)",
      "card-border": "transparent",
      "button-outline": "var(--card)",
      "select-trigger-hover": "var(--accent)",
      checkbox: "var(--muted)",
      "radio-group-item": "var(--muted)",
      "toggle-pressed": "color-mix(in oklab, var(--primary) 14%, transparent)",
      "toggle-pressed-foreground": "var(--foreground)",
      "tabs-trigger-selected": "var(--card)"
    },
    dark: {
      "input-background": "var(--muted)",
      "input-border": "transparent",
      "file-upload-border": "var(--input)",
      "card-border": "transparent",
      "button-outline": "transparent",
      "select-trigger-hover": "var(--accent)",
      checkbox: "var(--muted)",
      "radio-group-item": "var(--muted)",
      "toggle-pressed": "color-mix(in oklab, var(--primary) 14%, transparent)",
      "toggle-pressed-foreground": "var(--foreground)",
      "tabs-trigger-selected": "var(--accent)"
    }
  }
};

var styles = [
  { id: "classic", label: "Classic", line: "The library's own proportions", file: null },
  { id: "nsh", label: "NSH", line: "Large gray panels, capsules", file: nsh_default },
  { id: "market", label: "Market", line: "Thin edges, framed ranges, ink chips", file: market_default },
  { id: "soft", label: "Soft", line: "Filled fields, capsules, large corners", file: soft_default },
  { id: "crisp", label: "Crisp", line: "Floating cards, tinted controls", file: crisp_default },
  { id: "sharp", label: "Sharp", line: "Square corners and hairlines", file: sharp_default },
  { id: "editorial", label: "Editorial", line: "Generous margins, warm hairlines", file: editorial_default },
  { id: "shadcn", label: "shadcn", line: "shadcn/ui's Nova: tight, hairlines", file: shadcn_default },
  { id: "console", label: "Console", line: "White panels, color for what matters", file: console_default },
  { id: "showcase", label: "Showcase", line: "Round tiles, capsules, soft shadows", file: showcase_default }
];
var bases = [
  { id: "neutral", label: "Neutral", hue: 0, chroma: 0, page: 1, dark: [0.145, 0.205] },
  {
    id: "zinc",
    label: "Zinc",
    hue: 286,
    chroma: 0.008,
    page: 1,
    dark: [0.141, 0.21],
    exact: {
      light: { foreground: "#18181b", primary: "#18181b", "primary-foreground": "#fafafa", secondary: "#f4f4f5", muted: "#f4f4f5", accent: "#f4f4f5", "muted-foreground": "#71717a", border: "#e4e4e7", input: "#e4e4e7", ring: "#a1a1aa", sidebar: "#fafafa", "sidebar-accent": "#ececee" },
      dark: { background: "#09090b", foreground: "#fafafa", card: "#18181b", popover: "#18181b", primary: "#e4e4e7", "primary-foreground": "#18181b", secondary: "#27272a", muted: "#27272a", accent: "#27272a", "muted-foreground": "#a1a1aa", border: "#2e2e32", input: "#3f3f46", ring: "#71717a", sidebar: "#18181b", "sidebar-accent": "#27272a" }
    }
  },
  { id: "slate", label: "Slate", hue: 257, chroma: 0.02, page: 0.984, dark: [0.17, 0.218] },
  {
    id: "ink",
    label: "Ink",
    hue: 265,
    chroma: 0.008,
    page: 0.985,
    dark: [0.145, 0.195],
    night: [268, 0.024],
    exact: {
      light: { background: "#f9fafb", foreground: "#070a13", secondary: "#f0f2f4", muted: "#f0f2f4", accent: "#e9ecef", "muted-foreground": "#696e77", border: "#dbdde1", input: "#dbdde1", sidebar: "#ffffff", "sidebar-accent": "#f3f5f6" },
      dark: { background: "#070a13", foreground: "#ffffff", card: "#232834", popover: "#232834", secondary: "#31353f", muted: "#31353f", accent: "#393e46", "muted-foreground": "#9fa0a3", border: "#393e46", input: "#393e46", sidebar: "#0a0e1a", "sidebar-accent": "#1a1e28" }
    }
  },
  { id: "mist", label: "Mist", hue: 165, chroma: 0.01, page: 1, dark: [0.15, 0.19] },
  { id: "mauve", label: "Mauve", hue: 303, chroma: 0.02, page: 0.974, dark: [0.172, 0.218] },
  { id: "stone", label: "Stone", hue: 60, chroma: 0.008, page: 1, dark: [0.147, 0.21] },
  { id: "sand", label: "Sand", hue: 85, chroma: 0.022, page: 0.968, dark: [0.175, 0.215], night: [52, 0.012] },
  {
    id: "silver",
    label: "Silver",
    hue: 286,
    chroma: 0.004,
    page: 0.97,
    dark: [0, 0.232],
    exact: {
      light: { background: "#f5f5f7", foreground: "#1d1d1f", primary: "#1d1d1f", secondary: "#e8e8ed", muted: "#ededf2", accent: "#e8e8ed", "muted-foreground": "#6e6e73", border: "#d2d2d7", input: "#d2d2d7", ring: "#86868b", sidebar: "#fafafc", "sidebar-accent": "#e8e8ed" },
      dark: { background: "#000000", foreground: "#f5f5f7", card: "#1d1d1f", popover: "#272729", primary: "#f5f5f7", "primary-foreground": "#1d1d1f", secondary: "#333336", muted: "#2f2f32", accent: "#37373a", "muted-foreground": "#a1a1a6", border: "#424245", input: "#56565a", ring: "#86868b", sidebar: "#161617", "sidebar-accent": "#272729" }
    }
  },
  {
    id: "parchment",
    label: "Parchment",
    hue: 95,
    chroma: 0.01,
    page: 0.965,
    dark: [0.19, 0.235],
    exact: {
      light: { background: "#f5f4ed", foreground: "#141413", card: "#faf9f5", popover: "#fdfcf9", primary: "#3d3d3a", "primary-foreground": "#faf9f5", secondary: "#e8e6dc", muted: "#f0eee6", accent: "#eceadf", "muted-foreground": "#5e5c55", border: "#e0ddd1", input: "#d3d0c2", ring: "#8f8c7f", sidebar: "#f0eee6", "sidebar-accent": "#e8e6dc" },
      dark: { background: "#141413", foreground: "#f0eee6", card: "#1f1f1d", popover: "#282826", primary: "#e8e6dc", "primary-foreground": "#141413", secondary: "#30302e", muted: "#2a2a28", accent: "#363633", "muted-foreground": "#a8a598", border: "#343431", input: "#4a4944", ring: "#7d7a6e", sidebar: "#1a1a18", "sidebar-accent": "#2a2a28" }
    }
  }
];
var oklch = (l, c, h, alpha) => `oklch(${+l.toFixed(3)} ${+c.toFixed(4)} ${c === 0 ? 0 : h}${alpha === undefined ? "" : ` / ${alpha}%`})`;
function withExact(vars, exact) {
  if (!exact)
    return vars;
  const out = { ...vars, ...exact };
  const same = [
    ["foreground", ["card-foreground", "popover-foreground", "secondary-foreground", "accent-foreground", "sidebar-foreground", "sidebar-accent-foreground"]],
    ["primary", ["sidebar-primary"]],
    ["primary-foreground", ["sidebar-primary-foreground"]],
    ["border", ["sidebar-border"]],
    ["ring", ["sidebar-ring"]]
  ];
  for (const [from, to] of same)
    if (exact[from])
      for (const name of to)
        out[name] = exact[from];
  return out;
}
function baseVars(b) {
  const g = (l, k = 1) => oklch(l, b.chroma * k, b.hue);
  const [nh, nc] = b.night ?? [b.hue, b.chroma];
  const n = (l, k = 1) => oklch(l, nc * k, nh);
  const [page, card] = b.dark;
  const fill = card + 0.062;
  const light = {
    background: g(b.page, b.page === 1 ? 0 : b.hue > 200 && b.hue < 290 ? 0.28 : 0.5),
    foreground: g(0.17, 1.2),
    card: b.page === 1 ? "oklch(1 0 0)" : g(b.id === "sand" ? 0.988 : 1, b.id === "sand" ? 0.4 : 0),
    "card-foreground": g(0.17, 1.2),
    popover: g(b.id === "sand" ? 0.988 : 1, b.id === "sand" ? 0.4 : 0),
    "popover-foreground": g(0.17, 1.2),
    primary: g(0.24, 1.6),
    "primary-foreground": g(0.985, 0.2),
    secondary: g(0.948, 0.7),
    "secondary-foreground": g(0.24, 1.6),
    muted: g(0.955, 0.6),
    "muted-foreground": g(0.515, 1.5),
    accent: g(0.938, 0.8),
    "accent-foreground": g(0.24, 1.6),
    border: g(0.908, 0.8),
    input: g(0.872, 1),
    ring: g(0.68, 1.6),
    sidebar: g(b.page === 1 ? 0.985 : b.page - 0.012, 0.6),
    "sidebar-foreground": g(0.17, 1.2),
    "sidebar-primary": g(0.24, 1.6),
    "sidebar-primary-foreground": g(0.985, 0.2),
    "sidebar-accent": g(0.93, 0.8),
    "sidebar-accent-foreground": g(0.24, 1.6),
    "sidebar-border": g(0.908, 0.8),
    "sidebar-ring": g(0.68, 1.6)
  };
  const dark = {
    background: n(page),
    foreground: n(0.97, 0.3),
    card: n(card),
    "card-foreground": n(0.97, 0.3),
    popover: n(card + 0.025),
    "popover-foreground": n(0.97, 0.3),
    primary: n(0.93, 0.5),
    "primary-foreground": n(0.2),
    secondary: n(fill),
    "secondary-foreground": n(0.97, 0.3),
    muted: n(fill),
    "muted-foreground": n(0.72, 1.1),
    accent: n(fill + 0.025, 1.1),
    "accent-foreground": n(0.97, 0.3),
    border: n(card + 0.085),
    input: n(card + 0.14),
    ring: n(0.56, 1.3),
    sidebar: n(page + 0.018),
    "sidebar-foreground": n(0.97, 0.3),
    "sidebar-primary": n(0.93, 0.5),
    "sidebar-primary-foreground": n(0.2),
    "sidebar-accent": n(fill),
    "sidebar-accent-foreground": n(0.97, 0.3),
    "sidebar-border": n(card + 0.06),
    "sidebar-ring": n(0.56, 1.3)
  };
  return { light: withExact(light, b.exact?.light), dark: withExact(dark, b.exact?.dark) };
}
var WHITE = "#ffffff";
var accent = (id, label, hue, light, dark, inkOnLight = false) => ({
  id,
  label,
  hue,
  chroma: light[1],
  pale: inkOnLight,
  light: [oklch(light[0], light[1], hue), inkOnLight ? oklch(0.22, 0.05, hue) : WHITE],
  dark: [oklch(dark[0], dark[1], hue), oklch(0.2, 0.04, hue)]
});
var accents = [
  accent("red", "Red", 25, [0.56, 0.21], [0.7, 0.17]),
  accent("orange", "Orange", 45, [0.56, 0.165], [0.75, 0.155]),
  accent("clay", "Clay", 38, [0.5, 0.125], [0.73, 0.105]),
  accent("amber", "Amber", 78, [0.8, 0.165], [0.83, 0.16], true),
  accent("lime", "Lime", 128, [0.84, 0.2], [0.87, 0.21], true),
  accent("emerald", "Emerald", 160, [0.51, 0.125], [0.77, 0.15]),
  accent("teal", "Teal", 188, [0.5, 0.09], [0.78, 0.125]),
  {
    id: "longbridge",
    label: "Longbridge",
    hue: 190,
    chroma: 0.12,
    pale: true,
    light: ["#00b8b8", WHITE],
    dark: ["#00f0b4", "#070a13"],
    charts: ["#00b8b8", "#0ab6ff", "#5c74ff", "#ffa51f", "#ec55b7"],
    link: ["#007a80", "#00f0b4"],
    ring: ["#00b8b8", "#00f0b4"]
  },
  accent("sky", "Sky", 235, [0.53, 0.13], [0.77, 0.13]),
  { id: "blue", label: "Blue", hue: 256, chroma: 0.195, light: ["#0071e3", WHITE], dark: ["#0071e3", WHITE], link: ["#0066cc", "#2997ff"], ring: ["#0071e3", "#2997ff"] },
  {
    id: "violet",
    label: "Violet",
    hue: 286,
    chroma: 0.24,
    light: ["#7245f2", WHITE],
    dark: ["#7245f2", WHITE],
    charts: ["#7e6cfa", "#ef5a9c", "#fccc1b", "#37c2a0", "#ffa449"],
    link: ["#6d5ad4", "#adadff"],
    ring: ["#4136c8", "#918eff"]
  },
  accent("fuchsia", "Fuchsia", 322, [0.56, 0.235], [0.76, 0.17]),
  accent("rose", "Rose", 8, [0.56, 0.21], [0.74, 0.16]),
  {
    id: "inkblue",
    label: "Ink blue",
    hue: 256,
    chroma: 0.075,
    light: ["#1b365d", "#faf9f5"],
    dark: ["#84aad6", "#141413"],
    charts: ["#5b7fa8", "#b8ac8f", "#8fa9c6", "#7d7a6e", "#3f6594"],
    link: ["#1b365d", "#9dbde2"],
    ring: ["#5b7fa8", "#5b7fa8"]
  }
];
function accentVars(a) {
  const side = ([fill, text], ring, link) => ({
    primary: fill,
    "primary-foreground": text,
    ring,
    "sidebar-primary": fill,
    "sidebar-primary-foreground": text,
    "sidebar-ring": ring,
    ...a.pale ? {
      "button-link-foreground": link ?? "var(--foreground)",
      "tabs-metric-selected-foreground": "var(--foreground)",
      "tabs-outline-selected-foreground": "var(--foreground)"
    } : link ? { "button-link-foreground": link, "tabs-metric-selected-foreground": link, "tabs-outline-selected-foreground": link } : {}
  });
  return {
    light: side(a.light, a.ring?.[0] ?? oklch(0.7, a.chroma * 0.7, a.hue), a.link?.[0]),
    dark: side(a.dark, a.ring?.[1] ?? oklch(0.56, a.chroma * 0.65, a.hue), a.link?.[1])
  };
}
function chartVars(a) {
  if (a.charts) {
    const own = Object.fromEntries(a.charts.map((c, i) => [`chart-${i + 1}`, c]));
    return { light: own, dark: own };
  }
  const ramp = (steps) => Object.fromEntries(steps.map(([l, k], i) => [`chart-${i + 1}`, oklch(l, a.chroma * k, a.hue)]));
  return {
    light: ramp([[0.86, 0.35], [0.75, 0.65], [0.65, 0.9], [0.55, 0.95], [0.44, 0.75]]),
    dark: ramp([[0.88, 0.35], [0.79, 0.6], [0.7, 0.8], [0.6, 0.85], [0.5, 0.75]])
  };
}
var find = (list, id) => list.find((o) => o.id === id);
var DEFAULT = { id: "default", label: "Default", vars: {} };
var px = (n) => `${Math.max(0, n)}px`;
var withoutCorners = (vars) => vars && { ...vars, theme: Object.fromEntries(Object.entries(vars.theme ?? {}).filter(([name]) => !name.endsWith("radius"))) };
var radius = (id, label, r) => ({
  id,
  label,
  vars: {
    theme: r === 0 ? Object.fromEntries(Object.entries(find(styles, "sharp")?.file?.cssVars.theme ?? {}).filter(([name]) => name.endsWith("radius"))) : { radius: px(r) }
  }
});
var radii = [{ ...DEFAULT, label: "As the style" }, radius("none", "None", 0), radius("small", "Small", 6), radius("medium", "Medium", 10), radius("large", "Large", 16)];
var fonts = [
  { id: "system", label: "System", family: '-apple-system, system-ui, "Segoe UI", sans-serif' },
  { id: "humanist", label: "Humanist", family: '"Avenir Next", Avenir, "Segoe UI", "Noto Sans", sans-serif' },
  { id: "serif", label: "Serif", family: 'Charter, "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif' },
  { id: "mono", label: "Mono", family: 'ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, monospace' },
  { id: "figtree", label: "Figtree", family: 'Figtree, "Avenir Next", system-ui, sans-serif' },
  { id: "geist", label: "Geist", family: 'Geist, "Helvetica Neue", system-ui, sans-serif' },
  { id: "inter", label: "Inter", family: "Inter, -apple-system, system-ui, sans-serif" }
];
var fontVars = (name, id) => {
  const family = find(fonts, id)?.family;
  return family ? { theme: { [name]: family } } : {};
};
var icons = ["Lucide", "Tabler", "Phosphor", "Remix"].map((label, i) => ({
  id: label.toLowerCase(),
  label: label === "Remix" ? "Remix Icon" : label,
  vars: i === 0 ? {} : { theme: { "icon-library": String(i) } }
}));
var menus = [
  { id: "default", label: "Solid" },
  { id: "inverted", label: "Inverted", inverted: true },
  { id: "translucent", label: "Translucent", translucent: true },
  { id: "inverted-translucent", label: "Inverted translucent", inverted: true, translucent: true }
];
var menuAccents = [
  { id: "default", label: "Subtle" },
  { id: "bold", label: "Bold" }
];
var DESTRUCTIVE = { light: "oklch(0.577 0.245 27.325)", dark: "oklch(0.704 0.191 22.216)" };
function colorOf(look, side, name, seen = []) {
  const value = look[side]?.[name] ?? (name === "destructive" ? DESTRUCTIVE[side] : baseVars(bases[0])[side][name]);
  if (value === undefined || seen.includes(name))
    throw new Error(`no color ${name} for a menu`);
  return value.replace(/var\(--([a-z0-9-]+)\)/g, (_, ref) => colorOf(look, side, ref, [...seen, name]));
}
function menuVars(look, menu, bold) {
  const side = (here) => {
    const there = menu?.inverted ? here === "light" ? "dark" : "light" : here;
    const color = (name) => there === here ? `var(--${name})` : colorOf(look, there, name);
    const through = (name, percent) => `color-mix(in oklab, ${color(name)} ${percent}%, transparent)`;
    const vars = {};
    if (menu?.inverted) {
      Object.assign(vars, {
        menu: color("popover"),
        "menu-foreground": color("popover-foreground"),
        "menu-border": color("border"),
        "menu-muted-foreground": color("muted-foreground"),
        "menu-placeholder-foreground": color("muted-foreground"),
        "menu-separator": color("border"),
        "menu-item-focus": color("accent"),
        "menu-item-focus-foreground": color("accent-foreground"),
        "menu-item-description-focus-foreground": color("accent-foreground"),
        "menu-item-destructive-foreground": color("destructive"),
        "menu-item-destructive-focus": through("destructive", 20),
        "tree-item-selected": "var(--accent)",
        "tree-item-selected-foreground": "var(--accent-foreground)",
        "tree-item-chevron-foreground": "var(--muted-foreground)",
        "time-field-segment-focus": "var(--accent)",
        "time-field-segment-focus-foreground": "var(--accent-foreground)"
      });
    }
    if (menu?.translucent) {
      Object.assign(vars, {
        menu: through("popover", 72),
        "menu-border": through("popover-foreground", 12),
        "menu-separator": through("popover-foreground", 10),
        "menu-item-focus": through("popover-foreground", 10),
        "menu-item-focus-foreground": color("popover-foreground"),
        "menu-item-description-focus-foreground": color("popover-foreground")
      });
    }
    if (bold) {
      Object.assign(vars, {
        "menu-item-focus": color("primary"),
        "menu-item-focus-foreground": color("primary-foreground"),
        "menu-item-description-focus-foreground": color("primary-foreground"),
        "menu-shortcut-focus-foreground": color("primary-foreground"),
        "menu-item-check-focus-foreground": color("primary-foreground")
      });
    }
    return vars;
  };
  return { theme: menu?.translucent ? { "menu-backdrop-blur": "24px" } : {}, light: side("light"), dark: side("dark") };
}
var axes = {
  style: { label: "Style", options: styles },
  base: { label: "Base Color", options: [{ id: "default", label: "As the style" }, ...bases] },
  accent: { label: "Theme", options: [{ id: "default", label: "As the base color" }, ...accents] },
  chart: { label: "Chart Color", options: [{ id: "default", label: "As the theme" }, ...accents] },
  heading: { label: "Heading", options: [{ id: "default", label: "As the font" }, ...fonts] },
  font: { label: "Font", options: fonts },
  icon: { label: "Icon Library", options: icons },
  radius: { label: "Radius", options: radii },
  menu: { label: "Menu", options: menus },
  menuAccent: { label: "Menu Accent", options: menuAccents }
};
var axisNames = Object.keys(axes);
var plain = {
  style: "classic",
  base: "default",
  accent: "default",
  chart: "default",
  heading: "default",
  font: "system",
  icon: "lucide",
  radius: "default",
  menu: "default",
  menuAccent: "default"
};
var look = (id, label, choices) => ({ id, label, choices: { ...plain, ...choices } });
var looks = [
  look("neutral", "Neutral", { style: "shadcn", font: "geist" }),
  look("nsh", "NSH", { style: "nsh", font: "figtree" }),
  look("longbridge", "Longbridge", { style: "market", base: "ink", accent: "longbridge" }),
  look("violet", "Violet", { style: "console", base: "zinc", accent: "violet", font: "inter" }),
  look("blue", "Blue", { style: "showcase", base: "silver", accent: "blue" }),
  look("paper", "Paper", { style: "editorial", base: "parchment", accent: "inkblue", font: "serif" }),
  look("mono", "Mono", { style: "sharp", base: "zinc", font: "mono" })
];
function merge(files) {
  const out = {};
  for (const file of files) {
    for (const part of ["theme", "light", "dark"]) {
      const vars = file?.[part];
      if (vars && Object.keys(vars).length > 0)
        out[part] = { ...out[part], ...vars };
    }
  }
  return out;
}
function palette(base, accentId, chart = "default") {
  const b = find(bases, base);
  const a = find(accents, accentId);
  const c = find(accents, chart === "default" ? accentId : chart);
  return merge([b && baseVars(b), a && accentVars(a), c && chartVars(c)]);
}
function compose(c) {
  const style = find(styles, c.style)?.file?.cssVars;
  const shape = merge(c.radius === DEFAULT.id ? [style] : [withoutCorners(style), find(radii, c.radius)?.vars]);
  const look = merge([
    shape,
    palette(c.base, c.accent, c.chart),
    find(icons, c.icon)?.vars,
    c.font === plain.font ? null : fontVars("font-sans", c.font),
    fontVars("font-heading", c.heading)
  ]);
  return merge([look, menuVars(look, find(menus, c.menu), c.menuAccent === "bold")]);
}
var densities = [
  { id: "default", label: "Default", file: null },
  { id: "compact", label: "Compact", file: compact_default }
];
var DIGITS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
var fieldsOfCode = [
  ["style", 5],
  ["accent", 6],
  ["base", 5],
  ["font", 5],
  ["chart", 6],
  ["radius", 3],
  ["density", 2],
  ["icon", 3],
  ["heading", 5],
  ["menu", 3],
  ["menuAccent", 2]
];
var optionsOf = (name) => name === "density" ? densities : axes[name].options;
function decode(code) {
  if (!/^b[0-9A-Za-z]{1,8}$/.test(code))
    return null;
  let n = 0;
  for (const digit of code.slice(1))
    n = n * 62 + DIGITS.indexOf(digit);
  const choices = { ...plain };
  let density = "default";
  for (const [name, bits] of fieldsOfCode) {
    const option = optionsOf(name)[n % 2 ** bits];
    if (!option)
      return null;
    if (name === "density")
      density = option.id;
    else
      choices[name] = option.id;
    n = Math.floor(n / 2 ** bits);
  }
  return n === 0 ? { choices, density } : null;
}
function themeOf(code) {
  const look = decode(code);
  return look && merge([compose(look.choices), densities.find((d) => d.id === look.density)?.file?.cssVars]);
}
export {
  themeOf
};
