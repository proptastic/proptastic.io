package bill;

import java.util.Collections;
import java.util.List;

/** A restaurant bill, shared out, as the problem section shows it. */
final class Bill {
  private Bill() {}

  // snippet: bill
  /** Each person's share of the bill, in cents. */
  static List<Long> split(long totalInCents, int people) {
    return Collections.nCopies(people, totalInCents / people);
  }

  // end snippet
}
