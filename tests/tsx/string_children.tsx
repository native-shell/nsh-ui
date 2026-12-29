// The components whose string children are words in the root's text style:
// a string beside the same words in a `Text`, one following a signal, and
// one beside an element.
import { mount, signal, Text, View } from "nsh";
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator, Button, Icon, Input,
  InputGroup, InputGroupAddon, type InputRef, Label, Pagination, Progress,
} from "nsh-ui";

const name = signal<InputRef>();
const next = signal(false);

function App() {
  return (
    <View style={{ width: 400 }}>
      <Button onPress={() => next.set(true)}>Next</Button>

      <Label htmlFor={name()}>Project name</Label>
      <Input ref={name} accessibilityLabel="Name box" />
      <Label>
        <Text>Wrapped label</Text>
      </Label>
      <Label testID="locked" disabled>
        Locked
      </Label>
      <Label>
        <View testID="mark" style={{ width: 12, height: 12 }} />
        Marked
      </Label>
      <Label>{next() ? "New label" : "Old label"}</Label>

      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/">Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator testID="slash">/</BreadcrumbSeparator>
          <BreadcrumbItem>
            <BreadcrumbLink href="/docs">
              <Text>Docs</Text>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator testID="icon">
            <Icon name="minus" />
          </BreadcrumbSeparator>
          <BreadcrumbItem>
            <BreadcrumbLink href="/files">
              <View testID="folder" style={{ width: 12, height: 12 }} />
              Files
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator testID="switch">{next() ? "|" : null}</BreadcrumbSeparator>
          <BreadcrumbItem>
            <BreadcrumbPage>{next() ? "New page" : "Old page"}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <InputGroup>
        <InputGroupAddon>https://</InputGroupAddon>
        <Input accessibilityLabel="Site box" />
        <InputGroupAddon align="inlineEnd">
          <Text>.com</Text>
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <Input accessibilityLabel="Message box" />
        <InputGroupAddon align="blockEnd">
          <Text class="flex-1">12 / 280</Text>
          <View testID="send" style={{ width: 12, height: 12 }} />
          {next() ? "Sent" : "Draft"}
        </InputGroupAddon>
      </InputGroup>

      <Progress value={66} class="text-sm text-muted-foreground">
        {next() ? "3 of 3 files" : "2 of 3 files"}
      </Progress>
      <Progress value={66}>
        <Text class="text-sm text-muted-foreground text-right">Wrapped value</Text>
      </Progress>

      <Pagination compact page={3} totalPages={12} class="text-sm text-muted-foreground">
        {next() ? "4 / 12" : "3 / 12"}
      </Pagination>
    </View>
  );
}

mount(App);
