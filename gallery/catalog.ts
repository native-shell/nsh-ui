// Every page of the gallery, in the sidebar's groups and order.

import type { JSX } from "nsh";
import { AccordionPage } from "./pages/accordion";
import { AlertPage } from "./pages/alert";
import { AlertDialogPage } from "./pages/alert-dialog";
import { AvatarPage } from "./pages/avatar";
import { BadgePage } from "./pages/badge";
import { BreadcrumbGalleryPage } from "./pages/breadcrumb";
import { ButtonPage } from "./pages/button";
import { ButtonGroupPage } from "./pages/button-group";
import { CalendarPage } from "./pages/calendar";
import { CardPage } from "./pages/card";
import { ChartPage } from "./pages/chart";
import { AreaSmall, ChartAreaPage } from "./pages/chart-area";
import { BarSmall, ChartBarPage } from "./pages/chart-bar";
import { ChartInteractionPage, InteractionSmall } from "./pages/chart-interaction";
import { ChartLinePage, LineSmall } from "./pages/chart-line";
import { ChartLivePage, LiveSmall } from "./pages/chart-live";
import { CheckboxPage } from "./pages/checkbox";
import { ColorsPage } from "./pages/colors";
import { ComboboxPage } from "./pages/combobox";
import { ComponentsPage } from "./pages/components";
import { CommandPage } from "./pages/command";
import { ContextMenuPage } from "./pages/context-menu";
import { CustomizePage } from "./pages/customize";
import { DataTablePage } from "./pages/data-table";
import { DatePickerPage } from "./pages/date-picker";
import { DescriptionListPage } from "./pages/description-list";
import { DialogPage } from "./pages/dialog";
import { DropdownMenuPage } from "./pages/dropdown-menu";
import { EmptyPage } from "./pages/empty";
import { FieldPage } from "./pages/field";
import { FileUploadPage } from "./pages/file-upload";
import { GlassPage } from "./pages/glass";
import { HomePage } from "./pages/home";
import { HoverCardPage } from "./pages/hover-card";
import { IconsPage } from "./pages/icons";
import { InputPage } from "./pages/input";
import { InputGroupPage } from "./pages/input-group";
import { FilterChipPage } from "./pages/filter-chip";
import { ItemPage } from "./pages/item";
import { KbdPage } from "./pages/kbd";
import { LabelPage } from "./pages/label";
import { NumberInputPage } from "./pages/number-input";
import { PaginationPage } from "./pages/pagination";
import { PopoverPage } from "./pages/popover";
import { ProgressPage } from "./pages/progress";
import { RadioGroupPage } from "./pages/radio-group";
import { ResizablePage } from "./pages/resizable";
import { ScrollAreaPage } from "./pages/scroll-area";
import { SelectPage } from "./pages/select";
import { SelectionBarPage } from "./pages/selection-bar";
import { SeparatorPage } from "./pages/separator";
import { SheetPage } from "./pages/sheet";
import { ShimmerPage } from "./pages/shimmer";
import { SizesPage } from "./pages/sizes";
import { SkeletonPage } from "./pages/skeleton";
import { SkillPage } from "./pages/skill";
import { SliderPage } from "./pages/slider";
import { SpinnerPage } from "./pages/spinner";
import { StepperPage } from "./pages/stepper";
import { SwitchPage } from "./pages/switch";
import { TablePage } from "./pages/table";
import { TabsPage } from "./pages/tabs";
import { TextareaPage } from "./pages/textarea";
import { TimeFieldPage } from "./pages/time-field";
import { ToastPage } from "./pages/toast";
import { TogglePage } from "./pages/toggle";
import { ToggleGroupPage } from "./pages/toggle-group";
import { TooltipPage } from "./pages/tooltip";
import { TreePage } from "./pages/tree";
import { TypographyPage } from "./pages/typography";

export interface PageEntry {
  id: string;
  label: string;
  /** What it is called away from its group in the sidebar: "Bar" of the charts is "Bar Chart" in the tab and the pager. */
  title?: string;
  /** Its sentence, for the page and for what a link to it shows. */
  line?: string;
  page: () => JSX.Element;
  /** The page takes the window's width (the home page, the theme editor, the components' overview). */
  wide?: boolean;
}

/** The page of one type of chart: one file with its examples (`ui/chart-type-page.tsx`), and this entry. */
export interface ChartEntry extends PageEntry {
  title: string;
  line: string;
  /** It in small, for its card on the charts' overview. */
  small: () => JSX.Element;
}

export interface PageGroup {
  title: string;
  pages: PageEntry[];
}

// `website/scripts/gallery-heads.ts` reads these as text, in this order.
export const chartPages: ChartEntry[] = [
  {
    id: "chart-line",
    label: "Line",
    title: "Line Chart",
    line: "How values change, one line or several.",
    page: ChartLinePage,
    small: LineSmall,
  },
  {
    id: "chart-area",
    label: "Area",
    title: "Area Chart",
    line: "A line over its fill, alone or stacked.",
    page: ChartAreaPage,
    small: AreaSmall,
  },
  {
    id: "chart-bar",
    label: "Bar",
    title: "Bar Chart",
    line: "Amounts side by side, stacked or across.",
    page: ChartBarPage,
    small: BarSmall,
  },
  {
    id: "chart-live",
    label: "Live",
    title: "Live Chart",
    line: "A stream that scrolls as rows arrive.",
    page: ChartLivePage,
    small: LiveSmall,
  },
  {
    id: "chart-interaction",
    label: "Interaction",
    title: "Chart Interaction",
    line: "Rows that open, ranges, goals, periods and tooltips.",
    page: ChartInteractionPage,
    small: InteractionSmall,
  },
];

export const catalog: PageGroup[] = [
  {
    title: "Overview",
    pages: [
      { id: "home", label: "Home", page: HomePage, wide: true },
      { id: "components", label: "Components", page: ComponentsPage, wide: true },
      { id: "customize", label: "Theme Studio", page: CustomizePage, wide: true },
      { id: "skill", label: "Agent skill", page: SkillPage },
    ],
  },
  {
    title: "Components",
    pages: [
      { id: "accordion", label: "Accordion", page: AccordionPage },
      { id: "alert", label: "Alert", page: AlertPage },
      { id: "alert-dialog", label: "Alert Dialog", page: AlertDialogPage },
      { id: "avatar", label: "Avatar", page: AvatarPage },
      { id: "badge", label: "Badge", page: BadgePage },
      { id: "breadcrumb", label: "Breadcrumb", page: BreadcrumbGalleryPage },
      { id: "button", label: "Button", page: ButtonPage },
      { id: "button-group", label: "Button Group", page: ButtonGroupPage },
      { id: "calendar", label: "Calendar", page: CalendarPage },
      { id: "card", label: "Card", page: CardPage },
      { id: "chart", label: "Chart", page: ChartPage, wide: true },
      { id: "checkbox", label: "Checkbox", page: CheckboxPage },
      { id: "combobox", label: "Combobox", page: ComboboxPage },
      { id: "command", label: "Command", page: CommandPage },
      { id: "context-menu", label: "Context Menu", page: ContextMenuPage },
      { id: "data-table", label: "Data Table", page: DataTablePage },
      { id: "date-picker", label: "Date Picker", page: DatePickerPage },
      { id: "description-list", label: "Description List", page: DescriptionListPage },
      { id: "dialog", label: "Dialog", page: DialogPage },
      { id: "dropdown-menu", label: "Dropdown Menu", page: DropdownMenuPage },
      { id: "empty", label: "Empty", page: EmptyPage },
      { id: "field", label: "Field", page: FieldPage },
      { id: "file-upload", label: "File Upload", page: FileUploadPage },
      { id: "filter-chip", label: "Filter Chip", page: FilterChipPage },
      { id: "glass", label: "Glass", page: GlassPage },
      { id: "hover-card", label: "Hover Card", page: HoverCardPage },
      { id: "input", label: "Input", page: InputPage },
      { id: "input-group", label: "Input Group", page: InputGroupPage },
      { id: "item", label: "Item", page: ItemPage },
      { id: "kbd", label: "Kbd", page: KbdPage },
      { id: "label", label: "Label", page: LabelPage },
      { id: "number-input", label: "Number Input", page: NumberInputPage },
      { id: "pagination", label: "Pagination", page: PaginationPage },
      { id: "popover", label: "Popover", page: PopoverPage },
      { id: "progress", label: "Progress", page: ProgressPage },
      { id: "radio-group", label: "Radio Group", page: RadioGroupPage },
      { id: "resizable", label: "Resizable", page: ResizablePage },
      { id: "scroll-area", label: "Scroll Area", page: ScrollAreaPage },
      { id: "select", label: "Select", page: SelectPage },
      { id: "selection-bar", label: "Selection Bar", page: SelectionBarPage },
      { id: "separator", label: "Separator", page: SeparatorPage },
      { id: "sheet", label: "Sheet", page: SheetPage },
      { id: "shimmer", label: "Shimmer", page: ShimmerPage },
      { id: "skeleton", label: "Skeleton", page: SkeletonPage },
      { id: "slider", label: "Slider", page: SliderPage },
      { id: "spinner", label: "Spinner", page: SpinnerPage },
      { id: "stepper", label: "Stepper", page: StepperPage },
      { id: "switch", label: "Switch", page: SwitchPage },
      { id: "table", label: "Table", page: TablePage },
      { id: "tabs", label: "Tabs", page: TabsPage },
      { id: "textarea", label: "Textarea", page: TextareaPage },
      { id: "time-field", label: "Time Field", page: TimeFieldPage },
      { id: "toast", label: "Toast", page: ToastPage },
      { id: "toggle", label: "Toggle", page: TogglePage },
      { id: "toggle-group", label: "Toggle Group", page: ToggleGroupPage },
      { id: "tooltip", label: "Tooltip", page: TooltipPage },
      { id: "tree", label: "Tree", page: TreePage },
    ],
  },
  { title: "Charts", pages: chartPages.map((p) => ({ ...p, wide: true })) },
  {
    title: "Foundation",
    pages: [
      { id: "colors", label: "Colors", page: ColorsPage },
      { id: "typography", label: "Typography", page: TypographyPage },
      { id: "sizes", label: "Radius and sizes", page: SizesPage },
      { id: "icons", label: "Icons", page: IconsPage },
    ],
  },
];

export const pages = catalog.flatMap((g) => g.pages);
export const pageById = (id: string) => pages.find((p) => p.id === id) ?? pages[0];
export const componentPages = catalog[1].pages;
export const titleOf = (p: PageEntry) => p.title ?? p.label;
