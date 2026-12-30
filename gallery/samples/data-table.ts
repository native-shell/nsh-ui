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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
  },
};
