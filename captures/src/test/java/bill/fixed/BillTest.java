package bill.fixed;

import static io.proptastic.Proptastic.*;
import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;

/** The property once the bill is fixed, its pin kept: it passes. */
class BillTest {
  @Test
  void splittingABillKeepsEveryCent() {
    // snippet: bill-pinned
    forAll(longs().atLeast(0).atMost(100_000),
            integers().atLeast(1).atMost(12))
        .example(/* totalInCents */ 1L, /* people */ 2)
        .check(
            (totalInCents, people) -> {
              var shares = Bill.split(totalInCents, people);
              long paid = shares.stream()
                  .mapToLong(Long::longValue)
                  .sum();

              assertEquals(totalInCents, paid);
            });
    // end snippet
  }
}
