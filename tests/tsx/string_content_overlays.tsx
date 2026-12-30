// The overlays' panels, each with a string as its content: open while its
// button is the last pressed.
import { mount, signal, View } from "nsh";
import {
  AlertDialog, AlertDialogContent, Button, Dialog, DialogContent, HoverCard, Popover, Sheet, SheetContent,
} from "nsh-ui";

const shown = signal("");
const Open = ({ name }: { name: string }) => <Button onPress={() => shown.set(name)}>{name}</Button>;

function App() {
  return (
    <View style={{ width: 800, alignItems: "flex-start" }}>
      {["popover", "hover", "dialog", "alert", "sheet"].map((name) => <Open name={name} />)}
      <Popover open={shown() === "popover"} trigger={<View style={{ width: 20, height: 20 }} />}>
        Anyone with the link
      </Popover>
      <HoverCard open={shown() === "hover"} trigger={<View style={{ width: 20, height: 20 }} />}>
        Joined in December
      </HoverCard>
      <Dialog open={shown() === "dialog"}>
        <DialogContent>Saved to your account</DialogContent>
      </Dialog>
      <AlertDialog open={shown() === "alert"}>
        <AlertDialogContent>Delete three files?</AlertDialogContent>
      </AlertDialog>
      <Sheet open={shown() === "sheet"}>
        <SheetContent>Filters of this list</SheetContent>
      </Sheet>
    </View>
  );
}

mount(App);
