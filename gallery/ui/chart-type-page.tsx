// The page of one type of chart (`catalog.ts`'s `chartPages`): its most typical use across the page, then the other
// ways to draw it, each a card that opens large with its code. A type's own file is its examples.

import { View } from "nsh";
import { pageById, titleOf } from "../catalog";
import { type Example, ExampleDialog, ExampleGrid, GAP, LargeExample } from "./examples";
import { Page } from "./layout";

export function ChartTypePage(props: { id: string; examples: Example[] }) {
  const entry = pageById(props.id);
  const [typical, ...others] = props.examples;
  return (
    <>
      <Page eyebrow="Charts" title={titleOf(entry)} description={entry.line!}>
        <View style={{ gap: GAP }}>
          <LargeExample example={typical} />
          <ExampleGrid examples={others} />
        </View>
      </Page>
      <ExampleDialog examples={props.examples} />
    </>
  );
}
