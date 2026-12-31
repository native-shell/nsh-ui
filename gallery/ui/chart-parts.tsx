// The parts a chart is put together from, each with its props and events, folded: generated from the API tables of the
// component's spec (`website/scripts/samples.ts`).

import { signal, Text, View } from "nsh";
import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from "nsh-ui";
import parts from "../api/chart";
import { contentWidth, narrow } from "./screen";

/** A cell of the tables, its code in the code's face. */
function Cell(props: { children: string; class?: string; width?: number }) {
  return (
    <Text class={`text-muted-foreground ${props.width ? "" : "flex-1"}`} style={{ fontSize: 13, lineHeight: 20, width: props.width }}>
      {props.children.split("`").map((part, i) =>
        i % 2 ? (
          <Text class={`font-mono ${props.class ?? "text-foreground"}`} style={{ fontSize: 12 }}>
            {part}
          </Text>
        ) : (
          part
        ),
      )}
    </Text>
  );
}

/** Rows of cells, each column but the last of a width; one under the other where there is no room beside. */
function Table(props: { head: string[]; widths: number[]; rows: string[][] }) {
  const beside = () => contentWidth(true) >= 860;
  return (
    <View>
      <If when={beside()}>
        <View class="flex-row gap-5 border-b border-border pb-2">
          {props.head.map((name, i) => (
            <Text class={`text-xs font-medium text-muted-foreground ${props.widths[i] ? "" : "flex-1"}`} style={{ width: props.widths[i] }}>
              {name}
            </Text>
          ))}
        </View>
      </If>
      {props.rows.map((row, at) => (
        <View class={`py-2.5 ${beside() ? "flex-row gap-5" : "gap-1"} ${at > 0 ? "border-t border-border/60" : ""}`}>
          {beside()
            ? row.map((cell, i) => (
                <Cell width={props.widths[i]} class={i === 1 ? "text-muted-foreground" : undefined}>
                  {cell}
                </Cell>
              ))
            : [
                <View class="flex-row flex-wrap items-baseline" style={{ columnGap: 12 }}>
                  {row.slice(0, -1).map((cell, i) => (
                    <If when={cell && cell !== "—"}>
                      <Text class={`font-mono ${i === 0 ? "text-foreground" : "text-muted-foreground"}`} style={{ fontSize: 12, lineHeight: 20 }}>
                        {`${i === 2 ? "= " : ""}${cell.replaceAll("`", "")}`}
                      </Text>
                    </If>
                  ))}
                </View>,
                <View class="flex-row">
                  <Cell>{row[row.length - 1]}</Cell>
                </View>,
              ]}
        </View>
      ))}
    </View>
  );
}

export function ChartParts() {
  const open = signal<string[]>([]);
  return (
    <Accordion value={open()} multiple onChange={(e) => open.set(e.value)} class="rounded-xl border border-border bg-background px-5">
      {parts.map((part) => (
        <AccordionItem value={part.name}>
          <AccordionTrigger accessibilityLabel={part.name}>
            <View class={`flex-1 ${narrow() ? "gap-0.5" : "flex-row items-baseline"}`}>
              <Text class="font-mono text-foreground" style={{ width: narrow() ? undefined : 148, fontSize: 13, lineHeight: 20 }}>
                {part.name}
              </Text>
              <Text class={`${narrow() ? "" : "flex-1"} font-normal text-muted-foreground`} style={{ fontSize: 13.5, lineHeight: 20 }}>
                {part.line[0].toUpperCase() + part.line.slice(1)}
              </Text>
            </View>
          </AccordionTrigger>
          <AccordionPanel class="gap-6 pt-1 pb-5">
            <Table
              head={["Prop", "Type", "Default", "Description"]}
              widths={[210, 250, 110]}
              rows={part.props.map((p) => [p.name, p.type, p.default, p.description])}
            />
            <If when={part.events.length > 0}>
              <Table head={["Event", "Payload", "When"]} widths={[210, 250]} rows={part.events.map((e) => [e.name, e.payload, e.when])} />
            </If>
          </AccordionPanel>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
