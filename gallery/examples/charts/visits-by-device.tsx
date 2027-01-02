import { Chart, ChartArea, ChartAxis, ChartGrid, ChartHighlight, ChartLegend } from "nsh-ui";

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const desktop = [1860, 2050, 2370, 2230, 2490, 2640, 2410, 2380, 2890, 3120, 3340, 3010];
const mobile = [980, 1200, 1320, 1590, 1630, 1840, 2160, 2290, 2080, 2270, 2460, 2720];
const tablet = [420, 460, 540, 500, 610, 580, 690, 720, 640, 700, 760, 810];
const visits = months.map((month, i) => ({ month, desktop: desktop[i], mobile: mobile[i], tablet: tablet[i] }));

export function VisitsByDevice() {
  return (
    <Chart
      data={visits}
      x="month"
      series={[
        { key: "desktop", label: "Desktop" },
        { key: "mobile", label: "Mobile" },
        { key: "tablet", label: "Tablet" },
      ]}
      accessibilityLabel="Visits by device"
      class="h-96"
    >
      <ChartGrid />
      <ChartAxis placement="left" />
      <ChartAxis />
      <ChartArea stack="all" variant="solid" />
      <ChartHighlight scope="series" seriesKey="mobile" />
      <ChartLegend />
    </Chart>
  );
}
