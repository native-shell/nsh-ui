// Words too long for their box, each box 200 wide, in the components whose
// words sit in a row: a `Label`, a `BreadcrumbLink`, a `BreadcrumbPage`.
import { mount, View } from "nsh";
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator, Field, Input, Label,
  Popover, Select, Switch,
} from "nsh-ui";

const Box = ({ children }: { children: any }) => <View style={{ width: 200 }}>{children}</View>;
const Row = ({ children }: { children: any }) => <View style={{ width: 200, flexDirection: "row" }}>{children}</View>;
const Mark = (props: { testID: string }) => <View testID={props.testID} style={{ width: 12, height: 12 }} />;

function App() {
  return (
    <View style={{ width: 400 }}>
      <Box>
        <Label>Who may open the shared reports of this project</Label>
      </Box>
      <View style={{ width: 200, alignItems: "flex-start" }}>
        <Label>Who may change the shared reports of this project</Label>
        <Label testID="short">Short name</Label>
      </View>
      <Box>
        <Label>
          <Mark testID="mark" />
          Who may delete the shared reports of this project
        </Label>
      </Box>
      <Box>
        <Label>Donaudampfschifffahrtsgesellschaft</Label>
      </Box>
      <Box>
        <Field orientation="horizontal">
          <Label>Share the reports of this project with everyone</Label>
          <Switch testID="switch" accessibilityLabel="Share" />
        </Field>
      </Box>
      <Box>
        <Field orientation="horizontal">
          <Label testID="plan">Plan</Label>
          <Select class="w-full" items={[]} accessibilityLabel="Plan box" />
        </Field>
      </Box>
      <Row>
        <Label testID="project">Project name</Label>
        <Input accessibilityLabel="Project box" />
      </Row>

      <Box>
        <Breadcrumb>
          <BreadcrumbList testID="trail">
            <BreadcrumbItem>
              <BreadcrumbLink href="/">Home</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator testID="separator" />
            <BreadcrumbItem>
              <BreadcrumbLink href="/docs">Docs</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbItem>
              <BreadcrumbLink href="/reports">Quarterly reports of every project in here</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbItem>
              <BreadcrumbLink href="/team">
                <Mark testID="icon" />
                Everyone who works on the quarterly reports
              </BreadcrumbLink>
              <Mark testID="menu" />
            </BreadcrumbItem>
            <BreadcrumbItem>
              <BreadcrumbLink href="/word">Rindfleischetikettierungsgesetz</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbItem>
              <BreadcrumbPage>Who may open the quarterly reports of a project</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </Box>
      <Popover
        trigger={
          <BreadcrumbLink testID="trigger" class="w-40">
            Choose one of the quarterly reports
          </BreadcrumbLink>
        }
      />
    </View>
  );
}

mount(App);
