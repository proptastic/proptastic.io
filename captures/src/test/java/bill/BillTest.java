package bill;

import static io.proptastic.Proptastic.*;
import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.Test;

/** The bill-splitting story: the example test that passes, and the property that doesn't. */
class BillTest {
  // snippet: bill-example
  @Test
  void aBillOf1000SplitsBetweenFour() {
    var shares = Bill.split(1000, 4);

    assertEquals(List.of(250L, 250L, 250L, 250L), shares);
  }

  // end snippet

  // snippet: bill-property
  @Test
  void splittingABillKeepsEveryCent() {
    // which inputs: any bill, between any 1 to 12 people
    forAll(longs().atLeast(0).atMost(100_000),
            integers().atLeast(1).atMost(12))
        .check(
            (totalInCents, people) -> {
              // split it, then add up what everyone paid
              var shares = Bill.split(totalInCents, people);
              long paid = shares.stream()
                  .mapToLong(Long::longValue)
                  .sum();

              // the rule: together they paid the whole bill
              assertEquals(totalInCents, paid);
            });
  }

  // end snippet

  /** The failure's pin line, pasted in: on the split as it is, the pin fails first. */
  @Test
  void thePinRunsFirst() {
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
  }
}
