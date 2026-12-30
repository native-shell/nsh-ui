// Words among a `Pagination`'s items, longer than the room the items leave
// (Previous and Next keep their width), and short ones.
import { mount, View } from "nsh";
import { Pagination } from "nsh-ui";

const Box = (props: { width: number; children: any }) => <View style={{ width: props.width }}>{props.children}</View>;

function App() {
  return (
    <View>
      <Box width={300}>
        <Pagination testID="short" compact page={3} totalPages={12} accessibilityLabel="Short">
          3 / 12
        </Pagination>
        <Pagination testID="alone" compact page={3} totalPages={12} accessibilityLabel="Alone">
          Page 3 of 12, sorted by the date of the last change
        </Pagination>
        <Pagination testID="beside" compact page={3} totalPages={12} accessibilityLabel="Beside">
          <View testID="mark" style={{ width: 12, height: 12 }} />
          Page 3 of 12, sorted by the name of the owner
        </Pagination>
      </Box>
      <Box width={400}>
        <Pagination testID="pages" page={2} totalPages={3} accessibilityLabel="Pages">
          Three pages, sorted by the date of the last change
        </Pagination>
      </Box>
      <Box width={200}>
        <Pagination testID="tight" compact page={7} totalPages={12} accessibilityLabel="Tight">
          Page 7 of 12
        </Pagination>
      </Box>
    </View>
  );
}

mount(App);
