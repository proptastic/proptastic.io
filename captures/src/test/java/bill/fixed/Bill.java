package bill.fixed;

import java.util.ArrayList;
import java.util.List;

/** The bill once it's fixed: the leftover cents go to the first few people, one each. */
final class Bill {
  private Bill() {}

  /** Each person's share of the bill, in cents. */
  static List<Long> split(long totalInCents, int people) {
    var shares = new ArrayList<Long>();
    for (int i = 0; i < people; i++) {
      shares.add(totalInCents / people + (i < totalInCents % people ? 1 : 0));
    }
    return shares;
  }
}
