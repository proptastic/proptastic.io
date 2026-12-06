package leapyear;

import static io.proptastic.Proptastic.*;

import io.proptastic.Domain;
import org.junit.jupiter.api.Test;

/** The Steps and models card, and How sure: a calendar that forgets every 400th year. */
class LeapYearTest {
  /** Years from 1 to 3,000. */
  static Domain<Integer> years() {
    return integers().atLeast(1).atMost(3_000);
  }

  /** Years from 1 to 3,000, with the rule's edges drawn often. */
  static Domain<Integer> yearsAndCenturies() {
    return years().edges(100, 400, 1900, 2000);
  }

  /** Run with PROPTASTIC_TRIES=10, then 100: How sure's first two cards. */
  @Test
  void calendarFollowsTheModel() {
    forAll(years()).follows(LeapYearModel.process(), Calendar::isLeap);
  }

  @Test
  void everyCase() {
    // snippet: every-case
    var model = LeapYearModel.byRule();
    forAll(yearsAndCenturies())
        .tries(1_000)
        .follows(model, Calendar::isLeap);
    // end snippet
  }
}
