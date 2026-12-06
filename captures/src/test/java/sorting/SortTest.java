package sorting;

import static io.proptastic.Proptastic.*;
import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;

/** The Values card, and the Agents section, which shows the same failure as an agent reads it. */
class SortTest {
  @Test
  void sortKeepsSize() {
    // snippet: sort-property
    forAll(lists(integers()))
        .check(xs -> assertEquals(
            xs.size(), Sort.sort(xs).size()));
    // end snippet
  }
}
