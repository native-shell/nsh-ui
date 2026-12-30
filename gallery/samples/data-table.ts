// Generated from `../pages/data-table.tsx` and `tests/samples/data_table.rs` by `website/scripts/samples.ts`.

export default {
  tenThousandRows: {
    tsx: `import { View } from "nsh";
import { DataTable, type DataTableColumn } from "nsh-ui";

const symbols = [
  "AAPL",
  "MSFT",
  "NVDA",
  "TSLA",
  "AMZN",
  "GOOG",
  "META",
  "NFLX",
  "AMD",
  "INTC",
];

const quotes = Array.from({ length: 10_000 }, (_, i) => {
  const base = 50 + ((i * 37) % 450);
  const change = (((i * 53) % 200) - 100) / 25;
  return {
    symbol: \`\${symbols[i % symbols.length]}.\${Math.floor(i / symbols.length)}\`,
    last: base.toFixed(2),
    change: Math.round(change * 100) / 100,
    volume: String(((i * 7919) % 900_000) + 1000),
  };
});

const quoteColumns: DataTableColumn[] = [
  { key: "symbol", title: "Symbol", width: 120, fixed: "left" },
  { key: "last", title: "Last", align: "end", width: 100 },
  {
    key: "change",
    title: "Change",
    align: "end",
    width: 100,
    positiveClass: "text-green-600",
    negativeClass: "text-red-600",
  },
  { key: "volume", title: "Volume", align: "end", width: 120 },
  { key: "open", title: "Open", align: "end", width: 100 },
  { key: "high", title: "High", align: "end", width: 100 },
  { key: "low", title: "Low", align: "end", width: 100 },
  { key: "exchange", title: "Exchange", width: 120 },
];

export function DataTableTenThousandRows() {
  return (
    <View class="w-full sm:max-w-[560px] self-center">
      <DataTable
        class="h-[320px]"
        accessibilityLabel="Quotes"
        columns={quoteColumns
          .slice(0, 4)
          .map((c) => ({
            ...c,
            fixed: undefined,
            grow: c.key === "symbol" ? 1 : undefined,
          }))}
        data={quotes}
      />
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{DataTableAlign, DataTableColumn, DataTableRows, data_table};

const SYMBOLS: [&str; 10] = [
    "AAPL", "MSFT", "NVDA", "TSLA", "AMZN", "GOOG", "META", "NFLX", "AMD",
    "INTC",
];

struct Quote {
    symbol: String,
    last: f64,
    change: f64,
    volume: usize,
}

fn quotes(count: usize) -> Vec<Quote> {
    (0..count)
        .map(|i| {
            let change = ((i * 53 % 200) as f64 - 100.0) / 25.0;
            Quote {
                symbol: format!("{}.{}", SYMBOLS[i % 10], i / 10),
                last: (50 + i * 37 % 450) as f64,
                change: (change * 100.0).round() / 100.0,
                volume: i * 7919 % 900_000 + 1000,
            }
        })
        .collect()
}

// \`DataTableColumn\` may get more fields: it is made from its default.
fn column(
    key: &'static str,
    title: &'static str,
    width: f32,
) -> DataTableColumn {
    let mut column = DataTableColumn::default();
    column.key = key.into();
    column.title = Some(title.into());
    column.width = Some(px(width));
    column
}

fn number(
    key: &'static str,
    title: &'static str,
    width: f32,
) -> DataTableColumn {
    let mut column = column(key, title, width);
    column.align = DataTableAlign::End;
    column
}

fn columns() -> Vec<DataTableColumn> {
    let mut symbol = column("symbol", "Symbol", 120.0);
    symbol.grow = Some(1.0);
    let mut change = number("change", "Change", 100.0);
    change.positive_class = Some("text-green-600".into());
    change.negative_class = Some("text-red-600".into());
    vec![
        symbol,
        number("last", "Last", 100.0),
        change,
        number("volume", "Volume", 120.0),
    ]
}

fn rows(quotes: &[Quote]) -> DataTableRows {
    DataTableRows::new(quotes.len())
        .texts("symbol", quotes.iter().map(|q| &q.symbol))
        .texts("last", quotes.iter().map(|q| format!("{:.2}", q.last)))
        .numbers("change", quotes.iter().map(|q| q.change))
        .texts("volume", quotes.iter().map(|q| q.volume.to_string()))
}

#[component]
pub fn DataTableTenThousandRows() -> impl IntoElement {
    view().w_full().max_w(px(560.0)).self_center().child(
        data_table()
            .h(px(320.0))
            .accessibility_label("Quotes")
            .columns(columns())
            .data(rows(&quotes(10_000))),
    )
}`,
  },

  fixedColumns: {
    tsx: `import { View } from "nsh";
import { DataTable, type DataTableColumn } from "nsh-ui";

const symbols = [
  "AAPL",
  "MSFT",
  "NVDA",
  "TSLA",
  "AMZN",
  "GOOG",
  "META",
  "NFLX",
  "AMD",
  "INTC",
];

const quotes = Array.from({ length: 10_000 }, (_, i) => {
  const base = 50 + ((i * 37) % 450);
  const change = (((i * 53) % 200) - 100) / 25;
  return {
    symbol: \`\${symbols[i % symbols.length]}.\${Math.floor(i / symbols.length)}\`,
    last: base.toFixed(2),
    change: Math.round(change * 100) / 100,
    volume: String(((i * 7919) % 900_000) + 1000),
  };
});

const quoteColumns: DataTableColumn[] = [
  { key: "symbol", title: "Symbol", width: 120, fixed: "left" },
  { key: "last", title: "Last", align: "end", width: 100 },
  {
    key: "change",
    title: "Change",
    align: "end",
    width: 100,
    positiveClass: "text-green-600",
    negativeClass: "text-red-600",
  },
  { key: "volume", title: "Volume", align: "end", width: 120 },
  { key: "open", title: "Open", align: "end", width: 100 },
  { key: "high", title: "High", align: "end", width: 100 },
  { key: "low", title: "Low", align: "end", width: 100 },
  { key: "exchange", title: "Exchange", width: 120 },
];

const wideRows = quotes.slice(0, 60).map((q, i) => ({
  ...q,
  open: (Number(q.last) - 1.2).toFixed(2),
  high: (Number(q.last) + 2.4).toFixed(2),
  low: (Number(q.last) - 3.1).toFixed(2),
  exchange: i % 2 === 0 ? "NASDAQ" : "NYSE",
}));

export function DataTableFixedColumns() {
  return (
    <View class="w-full sm:max-w-[640px] self-center">
      <DataTable
        class="h-[300px]"
        accessibilityLabel="Quotes, wide"
        columns={quoteColumns.map((c) =>
          c.key === "volume" ? { ...c, autoFit: true } : c,
        )}
        data={wideRows}
        stripe
        rowHeader
      />
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{DataTableAlign, DataTableColumn, DataTableRows, data_table};

const SYMBOLS: [&str; 10] = [
    "AAPL", "MSFT", "NVDA", "TSLA", "AMZN", "GOOG", "META", "NFLX", "AMD",
    "INTC",
];

struct Quote {
    symbol: String,
    last: f64,
    change: f64,
    volume: usize,
}

fn quotes(count: usize) -> Vec<Quote> {
    (0..count)
        .map(|i| {
            let change = ((i * 53 % 200) as f64 - 100.0) / 25.0;
            Quote {
                symbol: format!("{}.{}", SYMBOLS[i % 10], i / 10),
                last: (50 + i * 37 % 450) as f64,
                change: (change * 100.0).round() / 100.0,
                volume: i * 7919 % 900_000 + 1000,
            }
        })
        .collect()
}

// \`DataTableColumn\` may get more fields: it is made from its default.
fn column(
    key: &'static str,
    title: &'static str,
    width: f32,
) -> DataTableColumn {
    let mut column = DataTableColumn::default();
    column.key = key.into();
    column.title = Some(title.into());
    column.width = Some(px(width));
    column
}

fn number(
    key: &'static str,
    title: &'static str,
    width: f32,
) -> DataTableColumn {
    let mut column = column(key, title, width);
    column.align = DataTableAlign::End;
    column
}

fn columns() -> Vec<DataTableColumn> {
    let mut symbol = column("symbol", "Symbol", 120.0);
    symbol.fixed = true.into();
    let mut change = number("change", "Change", 100.0);
    change.positive_class = Some("text-green-600".into());
    change.negative_class = Some("text-red-600".into());
    let mut volume = number("volume", "Volume", 120.0);
    volume.auto_fit = true;
    vec![
        symbol,
        number("last", "Last", 100.0),
        change,
        volume,
        number("open", "Open", 100.0),
        number("high", "High", 100.0),
        number("low", "Low", 100.0),
        column("exchange", "Exchange", 120.0),
    ]
}

fn rows(quotes: &[Quote]) -> DataTableRows {
    let price = |offset: f64| {
        quotes
            .iter()
            .map(move |q| format!("{:.2}", q.last + offset))
    };
    let exchanges = ["NASDAQ", "NYSE"].into_iter().cycle();
    DataTableRows::new(quotes.len())
        .texts("symbol", quotes.iter().map(|q| &q.symbol))
        .texts("last", price(0.0))
        .numbers("change", quotes.iter().map(|q| q.change))
        .texts("volume", quotes.iter().map(|q| q.volume.to_string()))
        .texts("open", price(-1.2))
        .texts("high", price(2.4))
        .texts("low", price(-3.1))
        .texts("exchange", exchanges.take(quotes.len()))
}

#[component]
pub fn DataTableFixedColumns() -> impl IntoElement {
    view().w_full().max_w(px(640.0)).self_center().child(
        data_table()
            .h(px(300.0))
            .accessibility_label("Quotes, wide")
            .columns(columns())
            .data(rows(&quotes(60)))
            .stripe(true)
            .row_header(true),
    )
}`,
  },

  rangesCells: {
    tsx: `import { View } from "nsh";
import { DataTable, type DataTableColumn } from "nsh-ui";

const symbols = [
  "AAPL",
  "MSFT",
  "NVDA",
  "TSLA",
  "AMZN",
  "GOOG",
  "META",
  "NFLX",
  "AMD",
  "INTC",
];

const quotes = Array.from({ length: 10_000 }, (_, i) => {
  const base = 50 + ((i * 37) % 450);
  const change = (((i * 53) % 200) - 100) / 25;
  return {
    symbol: \`\${symbols[i % symbols.length]}.\${Math.floor(i / symbols.length)}\`,
    last: base.toFixed(2),
    change: Math.round(change * 100) / 100,
    volume: String(((i * 7919) % 900_000) + 1000),
  };
});

const quoteColumns: DataTableColumn[] = [
  { key: "symbol", title: "Symbol", width: 120, fixed: "left" },
  { key: "last", title: "Last", align: "end", width: 100 },
  {
    key: "change",
    title: "Change",
    align: "end",
    width: 100,
    positiveClass: "text-green-600",
    negativeClass: "text-red-600",
  },
  { key: "volume", title: "Volume", align: "end", width: 120 },
  { key: "open", title: "Open", align: "end", width: 100 },
  { key: "high", title: "High", align: "end", width: 100 },
  { key: "low", title: "Low", align: "end", width: 100 },
  { key: "exchange", title: "Exchange", width: 120 },
];

const wideRows = quotes.slice(0, 60).map((q, i) => ({
  ...q,
  open: (Number(q.last) - 1.2).toFixed(2),
  high: (Number(q.last) + 2.4).toFixed(2),
  low: (Number(q.last) - 3.1).toFixed(2),
  exchange: i % 2 === 0 ? "NASDAQ" : "NYSE",
}));

export function DataTableRangesCells() {
  return (
    <View class="w-full sm:max-w-[640px] self-center">
      <DataTable
        class="h-[240px]"
        accessibilityLabel="Quotes, cells"
        columns={quoteColumns}
        data={wideRows}
        rowHeader
        cellSelectable
        cellRangeSelectable
        selection={{
          row: 1,
          column: 1,
          range: { start: { row: 1, column: 1 }, end: { row: 3, column: 3 } },
        }}
      />
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    DataTableAlign, DataTableCellPosition, DataTableCellRange, DataTableColumn,
    DataTableRows, DataTableSelection, data_table,
};

const SYMBOLS: [&str; 10] = [
    "AAPL", "MSFT", "NVDA", "TSLA", "AMZN", "GOOG", "META", "NFLX", "AMD",
    "INTC",
];

struct Quote {
    symbol: String,
    last: f64,
    change: f64,
    volume: usize,
}

fn quotes(count: usize) -> Vec<Quote> {
    (0..count)
        .map(|i| {
            let change = ((i * 53 % 200) as f64 - 100.0) / 25.0;
            Quote {
                symbol: format!("{}.{}", SYMBOLS[i % 10], i / 10),
                last: (50 + i * 37 % 450) as f64,
                change: (change * 100.0).round() / 100.0,
                volume: i * 7919 % 900_000 + 1000,
            }
        })
        .collect()
}

// \`DataTableColumn\` may get more fields: it is made from its default.
fn column(
    key: &'static str,
    title: &'static str,
    width: f32,
) -> DataTableColumn {
    let mut column = DataTableColumn::default();
    column.key = key.into();
    column.title = Some(title.into());
    column.width = Some(px(width));
    column
}

fn number(
    key: &'static str,
    title: &'static str,
    width: f32,
) -> DataTableColumn {
    let mut column = column(key, title, width);
    column.align = DataTableAlign::End;
    column
}

fn columns() -> Vec<DataTableColumn> {
    let mut symbol = column("symbol", "Symbol", 120.0);
    symbol.fixed = true.into();
    let mut change = number("change", "Change", 100.0);
    change.positive_class = Some("text-green-600".into());
    change.negative_class = Some("text-red-600".into());
    vec![
        symbol,
        number("last", "Last", 100.0),
        change,
        number("volume", "Volume", 120.0),
        number("open", "Open", 100.0),
        number("high", "High", 100.0),
        number("low", "Low", 100.0),
        column("exchange", "Exchange", 120.0),
    ]
}

fn rows(quotes: &[Quote]) -> DataTableRows {
    let price = |offset: f64| {
        quotes
            .iter()
            .map(move |q| format!("{:.2}", q.last + offset))
    };
    let exchanges = ["NASDAQ", "NYSE"].into_iter().cycle();
    DataTableRows::new(quotes.len())
        .texts("symbol", quotes.iter().map(|q| &q.symbol))
        .texts("last", price(0.0))
        .numbers("change", quotes.iter().map(|q| q.change))
        .texts("volume", quotes.iter().map(|q| q.volume.to_string()))
        .texts("open", price(-1.2))
        .texts("high", price(2.4))
        .texts("low", price(-3.1))
        .texts("exchange", exchanges.take(quotes.len()))
}

#[component]
pub fn DataTableRangesCells() -> impl IntoElement {
    let start = DataTableCellPosition::new(1, 1);
    let end = DataTableCellPosition::new(3, 3);
    let mut selection = DataTableSelection::default();
    selection.row = Some(start.row);
    selection.column = Some(start.column);
    selection.range = Some(DataTableCellRange::new(start, end));
    view().w_full().max_w(px(640.0)).self_center().child(
        data_table()
            .h(px(240.0))
            .accessibility_label("Quotes, cells")
            .columns(columns())
            .data(rows(&quotes(60)))
            .row_header(true)
            .cell_selectable(true)
            .cell_range_selectable(true)
            .selection(selection),
    )
}`,
  },

  sizes: {
    tsx: `import { View } from "nsh";
import { DataTable, type DataTableColumn, type Size } from "nsh-ui";

const sizes: Size[] = ["xs", "sm", "md", "lg"];

const rowHeight: Record<Size, number> = { xs: 24, sm: 28, md: 32, lg: 36 };

const fitRows = (size: Size, rows: number) =>
  \`h-[\${(rows + 1) * rowHeight[size] + 6}px]\`;

type Payment = { id: string; status: string; email: string; amount: number };

const allPayments: Payment[] = [
  {
    id: "m5gr84i9",
    status: "Success",
    email: "ken99@example.com",
    amount: 316,
  },
  {
    id: "3u1reuv4",
    status: "Success",
    email: "abe45@example.com",
    amount: 242,
  },
  {
    id: "derv1ws0",
    status: "Processing",
    email: "monserrat44@example.com",
    amount: 837,
  },
  {
    id: "5kma53ae",
    status: "Success",
    email: "silas22@example.com",
    amount: 874,
  },
  {
    id: "bhqecj4p",
    status: "Failed",
    email: "carmella@example.com",
    amount: 721,
  },
  {
    id: "p0r8k2sd",
    status: "Pending",
    email: "olivia.martin@example.com",
    amount: 129,
  },
  {
    id: "x7c1v9qa",
    status: "Success",
    email: "jackson.lee@example.com",
    amount: 560,
  },
];

const paymentColumns: DataTableColumn[] = [
  { key: "status", title: "Status", width: 120 },
  { key: "email", title: "Email", sortable: true, grow: 1, minWidth: 180 },
  { key: "amount", title: "Amount", align: "end", sortable: true, width: 110 },
];

const money = (n: number) => \`$\${n.toFixed(2)}\`;

export function DataTableSizes() {
  return (
    <View class="gap-4">
      {sizes.map((size) => (
        <View class="flex-row flex-wrap items-center gap-3">
          <View class="flex-1">
            <DataTable
              size={size}
              class={fitRows(size, 2)}
              accessibilityLabel={\`Payments, \${size}\`}
              columns={paymentColumns}
              data={allPayments
                .slice(0, 2)
                .map((p) => ({ ...p, amount: money(p.amount) }))}
              scrollbar={false}
            />
          </View>
        </View>
      ))}
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    DataTableAlign, DataTableColumn, DataTableRows, Size, data_table,
};

/// The sizes, each with its rows' height.
const SIZES: [(Size, f32); 4] = [
    (Size::Xs, 24.0),
    (Size::Sm, 28.0),
    (Size::Md, 32.0),
    (Size::Lg, 36.0),
];

struct Payment {
    status: &'static str,
    email: &'static str,
    amount: f64,
}

const PAYMENTS: [Payment; 2] = [
    Payment {
        status: "Success",
        email: "ken99@example.com",
        amount: 316.0,
    },
    Payment {
        status: "Success",
        email: "abe45@example.com",
        amount: 242.0,
    },
];

// \`DataTableColumn\` may get more fields: it is made from its default.
fn column(key: &'static str, title: &'static str) -> DataTableColumn {
    let mut column = DataTableColumn::default();
    column.key = key.into();
    column.title = Some(title.into());
    column
}

fn columns() -> Vec<DataTableColumn> {
    let mut status = column("status", "Status");
    status.width = Some(px(120.0));
    let mut email = column("email", "Email");
    email.sortable = true;
    email.grow = Some(1.0);
    email.min_width = Some(px(180.0));
    let mut amount = column("amount", "Amount");
    amount.align = DataTableAlign::End;
    amount.sortable = true;
    amount.width = Some(px(110.0));
    vec![status, email, amount]
}

fn table_rows(payments: &[Payment]) -> DataTableRows {
    DataTableRows::new(payments.len())
        .texts("status", payments.iter().map(|p| p.status))
        .texts("email", payments.iter().map(|p| p.email))
        .texts(
            "amount",
            payments.iter().map(|p| format!("\${:.2}", p.amount)),
        )
}

#[component]
pub fn DataTableSizes() -> impl IntoElement {
    view().gap_4().children(SIZES.map(|(size, row_height)| {
        // The titles, the rows and the edges.
        let height = (PAYMENTS.len() + 1) as f32 * row_height + 6.0;
        view().flex_row().flex_wrap().items_center().gap_3().child(
            view().flex_1().child(
                data_table()
                    .size(size)
                    .h(px(height))
                    .accessibility_label(format!("Payments, {}", size.as_str()))
                    .columns(columns())
                    .data(table_rows(&PAYMENTS))
                    .scrollbar(false),
            ),
        )
    }))
}`,
  },

  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Badge,
  Button,
  DataTable,
  type DataTableColumn,
  type DataTableSort,
  Input,
  type Size,
} from "nsh-ui";

const rowHeight: Record<Size, number> = { xs: 24, sm: 28, md: 32, lg: 36 };

const fitRows = (size: Size, rows: number) =>
  \`h-[\${(rows + 1) * rowHeight[size] + 6}px]\`;

type Payment = { id: string; status: string; email: string; amount: number };

const allPayments: Payment[] = [
  {
    id: "m5gr84i9",
    status: "Success",
    email: "ken99@example.com",
    amount: 316,
  },
  {
    id: "3u1reuv4",
    status: "Success",
    email: "abe45@example.com",
    amount: 242,
  },
  {
    id: "derv1ws0",
    status: "Processing",
    email: "monserrat44@example.com",
    amount: 837,
  },
  {
    id: "5kma53ae",
    status: "Success",
    email: "silas22@example.com",
    amount: 874,
  },
  {
    id: "bhqecj4p",
    status: "Failed",
    email: "carmella@example.com",
    amount: 721,
  },
  {
    id: "p0r8k2sd",
    status: "Pending",
    email: "olivia.martin@example.com",
    amount: 129,
  },
  {
    id: "x7c1v9qa",
    status: "Success",
    email: "jackson.lee@example.com",
    amount: 560,
  },
];

const paymentColumns: DataTableColumn[] = [
  { key: "status", title: "Status", width: 120 },
  { key: "email", title: "Email", sortable: true, grow: 1, minWidth: 180 },
  { key: "amount", title: "Amount", align: "end", sortable: true, width: 110 },
];

const money = (n: number) => \`$\${n.toFixed(2)}\`;

const statusVariant = (s: string) =>
  s === "Failed" ? "destructive" : "outline";

export function DataTableOverview() {
  const filter = signal("");
  const sort = signal<DataTableSort | null>(null);
  const picked = signal<string[]>([]);
  const rows = () => {
    const f = filter().toLowerCase();
    const list = allPayments.filter((p) => p.email.includes(f));
    const s = sort();
    if (!s) return list;
    const dir = s.direction === "descending" ? -1 : 1;
    return [...list].sort((a, b) =>
      s.key === "amount"
        ? (a.amount - b.amount) * dir
        : a.email.localeCompare(b.email) * dir,
    );
  };
  return (
    <View class="w-full sm:max-w-[640px] self-center gap-4">
      <View class="flex-row items-center justify-between gap-2">
        <View class="min-w-0 max-w-64 flex-1">
          <Input
            placeholder="Filter emails…"
            accessibilityLabel="Filter emails"
            value={filter()}
            onChange={(e) => filter.set(e.value)}
          />
        </View>
        <Button
          variant="outline"
          disabled={picked().length === 0}
          onPress={() => picked.set([])}
        >
          <Text>Clear selection</Text>
        </Button>
      </View>
      <DataTable
        class={fitRows("md", allPayments.length)}
        accessibilityLabel="Payments"
        columns={paymentColumns}
        data={rows().map((p) => ({ ...p, amount: money(p.amount) }))}
        sort={sort()}
        onSortChange={({ sort: next }) => sort.set(next)}
        rowSelectable={false}
        checkboxColumn
        checkedRows={rows().map((p) => picked().includes(p.id))}
        onCheckedChange={({ row, checked }) => {
          const id = rows()[row].id;
          picked.set(
            checked ? [...picked(), id] : picked().filter((x) => x !== id),
          );
        }}
        onCheckedAllChange={({ checked }) =>
          picked.set(checked ? rows().map((p) => p.id) : [])
        }
        renderCell={(cell) =>
          cell.key === "status" ? (
            <View class="flex-row">
              <Badge variant={statusVariant(cell.text)}>
                <Text>{cell.text}</Text>
              </Badge>
            </View>
          ) : (
            <Text
              class={\`truncate \${cell.key === "amount" ? "text-right tabular-nums" : ""}\`}
            >
              {cell.text}
            </Text>
          )
        }
        empty={<Text>No results.</Text>}
      />
      <Text class="text-sm text-muted-foreground">{\`\${picked().length} of \${rows().length} row(s) selected.\`}</Text>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{
    BadgeVariant, ButtonVariant, DataTableAlign, DataTableCell,
    DataTableColumn, DataTableEvent, DataTableRows, DataTableSort,
    DataTableSortDirection, badge, button, data_table, input,
};

const ROW_HEIGHT: f32 = 32.0;

#[derive(Clone, Copy, PartialEq)]
struct Payment {
    id: &'static str,
    status: &'static str,
    email: &'static str,
    amount: f64,
}

const PAYMENTS: [Payment; 7] = [
    Payment {
        id: "m5gr84i9",
        status: "Success",
        email: "ken99@example.com",
        amount: 316.0,
    },
    Payment {
        id: "3u1reuv4",
        status: "Success",
        email: "abe45@example.com",
        amount: 242.0,
    },
    Payment {
        id: "derv1ws0",
        status: "Processing",
        email: "monserrat44@example.com",
        amount: 837.0,
    },
    Payment {
        id: "5kma53ae",
        status: "Success",
        email: "silas22@example.com",
        amount: 874.0,
    },
    Payment {
        id: "bhqecj4p",
        status: "Failed",
        email: "carmella@example.com",
        amount: 721.0,
    },
    Payment {
        id: "p0r8k2sd",
        status: "Pending",
        email: "olivia.martin@example.com",
        amount: 129.0,
    },
    Payment {
        id: "x7c1v9qa",
        status: "Success",
        email: "jackson.lee@example.com",
        amount: 560.0,
    },
];

// \`DataTableColumn\` may get more fields: it is made from its default.
fn column(key: &'static str, title: &'static str) -> DataTableColumn {
    let mut column = DataTableColumn::default();
    column.key = key.into();
    column.title = Some(title.into());
    column
}

fn columns() -> Vec<DataTableColumn> {
    let mut status = column("status", "Status");
    status.width = Some(px(120.0));
    let mut email = column("email", "Email");
    email.sortable = true;
    email.grow = Some(1.0);
    email.min_width = Some(px(180.0));
    let mut amount = column("amount", "Amount");
    amount.align = DataTableAlign::End;
    amount.sortable = true;
    amount.width = Some(px(110.0));
    vec![status, email, amount]
}

fn table_rows(payments: &[Payment]) -> DataTableRows {
    DataTableRows::new(payments.len())
        .texts("status", payments.iter().map(|p| p.status))
        .texts("email", payments.iter().map(|p| p.email))
        .texts(
            "amount",
            payments.iter().map(|p| format!("\${:.2}", p.amount)),
        )
}

fn sorted(mut payments: Vec<Payment>, sort: &DataTableSort) -> Vec<Payment> {
    payments.sort_by(|a, b| {
        let order = if sort.key == "amount" {
            a.amount.total_cmp(&b.amount)
        } else {
            a.email.cmp(b.email)
        };
        match sort.direction {
            DataTableSortDirection::Ascending => order,
            DataTableSortDirection::Descending => order.reverse(),
        }
    });
    payments
}

fn cell(cell: &DataTableCell) -> AnyElement {
    if cell.key == "status" {
        let variant = if cell.text == "Failed" {
            BadgeVariant::Destructive
        } else {
            BadgeVariant::Outline
        };
        view()
            .flex_row()
            .child(badge().variant(variant).child(cell.text.clone()))
            .into_element()
    } else {
        text(cell.text.clone())
            .truncate()
            .when(cell.key == "amount", |s| s.text_right().tabular_nums())
            .into_element()
    }
}

#[component]
pub fn DataTableOverview() -> impl IntoElement {
    let filter = signal(String::new());
    let sort = signal(None::<DataTableSort>);
    let picked = signal(Vec::<&str>::new());
    let rows = computed(move || {
        let filter = filter.get().to_lowercase();
        let rows = PAYMENTS
            .into_iter()
            .filter(|p| p.email.contains(&filter))
            .collect();
        match sort.get() {
            Some(sort) => sorted(rows, &sort),
            None => rows,
        }
    });
    view()
        .w_full()
        .max_w(px(640.0))
        .self_center()
        .gap_4()
        .child(
            view()
                .flex_row()
                .items_center()
                .justify_between()
                .gap_2()
                .child(
                    view().min_w_0().max_w_64().flex_1().child(
                        input()
                            .placeholder("Filter emails…")
                            .accessibility_label("Filter emails")
                            .value(move || Some(filter.get().into()))
                            .on_change(move |value: &String| {
                                filter.set(value.clone());
                            }),
                    ),
                )
                .child(
                    button()
                        .variant(ButtonVariant::Outline)
                        .disabled(move || picked.with(Vec::is_empty))
                        .on_press(move |_: &_| picked.set(Vec::new()))
                        .child("Clear selection"),
                ),
        )
        .child(
            data_table()
                // The titles, the rows and the edges.
                .h(px((PAYMENTS.len() + 1) as f32 * ROW_HEIGHT + 6.0))
                .accessibility_label("Payments")
                .columns(columns())
                .data(move || rows.with(|rows| table_rows(rows)))
                .sort(move || sort.get())
                .on_sort_change(move |next: &Option<DataTableSort>| {
                    sort.set(next.clone());
                })
                .row_selectable(false)
                .checkbox_column(true)
                .checked_rows(move || {
                    let picked = picked.get();
                    rows.with(|rows| {
                        rows.iter()
                            .map(|p| picked.contains(&p.id))
                            .collect::<Vec<_>>()
                    })
                })
                .on_checked_change(move |event: &DataTableEvent| {
                    if let DataTableEvent::CheckedChange(row, checked) = event {
                        let id = rows.with(|rows| rows[*row as usize].id);
                        picked.update(|picked| {
                            if *checked {
                                picked.push(id);
                            } else {
                                picked.retain(|x| *x != id);
                            }
                        });
                    }
                })
                .on_checked_all_change(move |checked: &bool| {
                    picked.set(if *checked {
                        rows.with(|rows| rows.iter().map(|p| p.id).collect())
                    } else {
                        Vec::new()
                    });
                })
                .render_cell(cell)
                .empty(text("No results.")),
        )
        .child(
            text(move || {
                format!(
                    "{} of {} row(s) selected.",
                    picked.with(Vec::len),
                    rows.with(Vec::len)
                )
            })
            .text_sm()
            .text_color(move || theme().muted_foreground),
        )
}`,
  },

  empty: {
    tsx: `import { signal, Text, View } from "nsh";
import { Button, DataTable, type DataTableColumn, Spinner } from "nsh-ui";

type Payment = { id: string; status: string; email: string; amount: number };

const allPayments: Payment[] = [
  {
    id: "m5gr84i9",
    status: "Success",
    email: "ken99@example.com",
    amount: 316,
  },
  {
    id: "3u1reuv4",
    status: "Success",
    email: "abe45@example.com",
    amount: 242,
  },
  {
    id: "derv1ws0",
    status: "Processing",
    email: "monserrat44@example.com",
    amount: 837,
  },
  {
    id: "5kma53ae",
    status: "Success",
    email: "silas22@example.com",
    amount: 874,
  },
  {
    id: "bhqecj4p",
    status: "Failed",
    email: "carmella@example.com",
    amount: 721,
  },
  {
    id: "p0r8k2sd",
    status: "Pending",
    email: "olivia.martin@example.com",
    amount: 129,
  },
  {
    id: "x7c1v9qa",
    status: "Success",
    email: "jackson.lee@example.com",
    amount: 560,
  },
];

const paymentColumns: DataTableColumn[] = [
  { key: "status", title: "Status", width: 120 },
  { key: "email", title: "Email", sortable: true, grow: 1, minWidth: 180 },
  { key: "amount", title: "Amount", align: "end", sortable: true, width: 110 },
];

const money = (n: number) => \`$\${n.toFixed(2)}\`;

export function DataTableEmpty() {
  const loading = signal(true);
  return (
    <View class="w-full sm:max-w-[640px] self-center flex-row flex-wrap gap-6">
      <View class="min-w-[260px] flex-1">
        <DataTable
          class="h-[180px]"
          accessibilityLabel="Payments, none"
          columns={paymentColumns}
          data={[]}
          empty={<Text>No results.</Text>}
        />
      </View>
      <View class="min-w-[260px] flex-1 gap-3">
        <DataTable
          class="h-[180px]"
          accessibilityLabel="Payments, loading"
          columns={paymentColumns}
          data={
            loading()
              ? []
              : allPayments
                  .slice(0, 3)
                  .map((p) => ({ ...p, amount: money(p.amount) }))
          }
          loading={loading()}
          loadingView={
            <View class="flex-1 items-center justify-center">
              <Spinner />
            </View>
          }
          empty={<Text>No results.</Text>}
        />
        <Button
          variant="outline"
          size="sm"
          class="self-start"
          onPress={() => loading.set(!loading())}
        >
          <Text>{loading() ? "Finish loading" : "Load again"}</Text>
        </Button>
      </View>
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    ButtonVariant, DataTableAlign, DataTableColumn, DataTableRows, Size,
    button, data_table, spinner,
};

struct Payment {
    status: &'static str,
    email: &'static str,
    amount: f64,
}

const PAYMENTS: [Payment; 3] = [
    Payment {
        status: "Success",
        email: "ken99@example.com",
        amount: 316.0,
    },
    Payment {
        status: "Success",
        email: "abe45@example.com",
        amount: 242.0,
    },
    Payment {
        status: "Processing",
        email: "monserrat44@example.com",
        amount: 837.0,
    },
];

// \`DataTableColumn\` may get more fields: it is made from its default.
fn column(key: &'static str, title: &'static str) -> DataTableColumn {
    let mut column = DataTableColumn::default();
    column.key = key.into();
    column.title = Some(title.into());
    column
}

fn columns() -> Vec<DataTableColumn> {
    let mut status = column("status", "Status");
    status.width = Some(px(120.0));
    let mut email = column("email", "Email");
    email.sortable = true;
    email.grow = Some(1.0);
    email.min_width = Some(px(180.0));
    let mut amount = column("amount", "Amount");
    amount.align = DataTableAlign::End;
    amount.sortable = true;
    amount.width = Some(px(110.0));
    vec![status, email, amount]
}

fn table_rows(payments: &[Payment]) -> DataTableRows {
    DataTableRows::new(payments.len())
        .texts("status", payments.iter().map(|p| p.status))
        .texts("email", payments.iter().map(|p| p.email))
        .texts(
            "amount",
            payments.iter().map(|p| format!("\${:.2}", p.amount)),
        )
}

#[component]
pub fn DataTableEmpty() -> impl IntoElement {
    let loading = signal(true);
    view()
        .w_full()
        .max_w(px(640.0))
        .self_center()
        .flex_row()
        .flex_wrap()
        .gap_6()
        .child(
            view().min_w(px(260.0)).flex_1().child(
                data_table()
                    .h(px(180.0))
                    .accessibility_label("Payments, none")
                    .columns(columns())
                    .empty(text("No results.")),
            ),
        )
        .child(
            view()
                .min_w(px(260.0))
                .flex_1()
                .gap_3()
                .child(
                    data_table()
                        .h(px(180.0))
                        .accessibility_label("Payments, loading")
                        .columns(columns())
                        .data(move || {
                            table_rows(if loading.get() {
                                &[]
                            } else {
                                &PAYMENTS
                            })
                        })
                        .loading(loading)
                        .loading_view(
                            view()
                                .flex_1()
                                .items_center()
                                .justify_center()
                                .child(spinner()),
                        )
                        .empty(text("No results.")),
                )
                .child(
                    button()
                        .variant(ButtonVariant::Outline)
                        .size(Size::Sm)
                        .self_start()
                        .on_press(move |_: &_| loading.set(!loading.get()))
                        .child(text(move || {
                            if loading.get() {
                                "Finish loading"
                            } else {
                                "Load again"
                            }
                        })),
                ),
        )
}`,
  },
};
