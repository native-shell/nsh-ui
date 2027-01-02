// The website's Charts page's examples, live in one frame over the page's
// section: the page lays out the headings and leaves a place for each chart,
// and this draws the charts in those places (`embed.tsx`). Their files are in
// `examples/charts/`.

import { type JSX, View } from "nsh";
import { ThemeScope } from "nsh-ui";
import { LiveRequests } from "../examples/charts/live-requests";
import { LoadForecast } from "../examples/charts/load-forecast";
import { OrderYear } from "../examples/charts/order-year";
import { SignupRange } from "../examples/charts/signup-range";
import { StepGoal } from "../examples/charts/step-goal";
import { TopPages } from "../examples/charts/top-pages";
import { VisitsByDevice } from "../examples/charts/visits-by-device";
import { scheme } from "../theme";
import { sites } from "./site-colors";

/** Where the page has room for chart `id`, in the frame's own coordinates. */
export interface Place {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

const charts: Record<string, (props: { live: boolean }) => JSX.Element> = {
  open: () => <OrderYear />,
  live: (props) => <LiveRequests live={props.live} />,
  range: () => <SignupRange />,
  goal: () => <StepGoal />,
  pages: () => <TopPages />,
  devices: () => <VisitsByDevice />,
  forecast: () => <LoadForecast />,
};

/** `live`: whether the section is in view, which is when the live chart runs. */
export function ChartsDemo(props: { places: Place[]; live: boolean; onDrawn: () => void }) {
  let drawn = false;
  const laidOut = (height: number) => {
    if (drawn || height <= 0) return;
    drawn = true;
    setTimeout(props.onDrawn, 100);
  };
  return (
    // The charts stand on the page, whose ground is not the theme's.
    <ThemeScope tokens={{ background: sites[scheme()].ground }}>
      <View class="absolute inset-0">
        <Each of={props.places} key={(p) => p.id}>
          {(place) => (
            <View
              class="absolute"
              style={{ left: place().x, top: place().y, width: place().width, height: place().height }}
              onLayout={(e) => laidOut(e.bounds.size.height)}
            >
              {charts[place().id]?.({ get live() { return props.live; } })}
            </View>
          )}
        </Each>
      </View>
    </ThemeScope>
  );
}
