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
import { scheme, screenColor } from "../theme";
import { lineColor } from "./chart-colors";
import { toHex } from "./color";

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

/** The charts drawn in lines; bars are wide enough in any color. */
const inLines = new Set(["live", "range", "devices", "forecast"]);

/** `live`: whether the section is in view, which is when the live chart runs. */
export function ChartsDemo(props: { places: Place[]; live: boolean; onDrawn: () => void }) {
  let drawn = false;
  const laidOut = (height: number) => {
    if (drawn || height <= 0) return;
    drawn = true;
    setTimeout(props.onDrawn, 100);
  };
  /** The theme's colors; on a light page those of the charts drawn in lines, as far as they show on it. */
  const lines = (): Record<string, string> => {
    if (scheme() === "dark") return {};
    const ground = screenColor("background");
    if (!ground) return {};
    return Object.fromEntries(
      ["chart-1", "chart-2", "chart-3"].flatMap((name) => {
        const color = screenColor(name);
        return color ? [[name, lineColor(toHex(color), toHex(ground))]] : [];
      }),
    );
  };
  return (
    <View class="absolute inset-0">
        <Each of={props.places} key={(p) => p.id}>
          {(place) => (
            <View
              class="absolute"
              style={{ left: place().x, top: place().y, width: place().width, height: place().height }}
              onLayout={(e) => laidOut(e.bounds.size.height)}
            >
              <ThemeScope tokens={inLines.has(place().id) ? lines() : {}}>
                {charts[place().id]?.({ get live() { return props.live; } })}
              </ThemeScope>
            </View>
          )}
        </Each>
    </View>
  );
}
