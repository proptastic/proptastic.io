package sorting;

import java.util.ArrayList;
import java.util.List;
import java.util.TreeSet;

final class Sort {
  private Sort() {}

  // snippet: sort
  /** The numbers, smallest first: by way of a set, which drops a repeated one. */
  static List<Integer> sort(List<Integer> numbers) {
    return new ArrayList<>(new TreeSet<>(numbers));
  }

  // end snippet
}
