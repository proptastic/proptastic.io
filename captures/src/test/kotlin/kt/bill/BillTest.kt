package kt.bill

import io.proptastic.Proptastic.forAll
import io.proptastic.Proptastic.integers
import io.proptastic.Proptastic.longs
import org.junit.jupiter.api.Assertions.assertEquals
import org.junit.jupiter.api.Test

/** The bill-splitting story in Kotlin: the example test that passes, and the property that doesn't. */
class BillTest {
    // snippet: bill-example
    @Test
    fun aBillOf1000SplitsBetweenFour() {
        val shares = split(1000, 4)
        assertEquals(listOf(250L, 250L, 250L, 250L), shares)
    }
    // end snippet

    // snippet: bill-property
    @Test
    fun splittingABillKeepsEveryCent() {
        // which inputs: any bill, between any 1 to 12 people
        forAll(longs().atLeast(0).atMost(100_000),
                integers().atLeast(1).atMost(12))
            .check { totalInCents, people ->
                // split it, then add up what everyone paid
                val paid = split(totalInCents, people).sum()
                // the rule: together they paid the whole bill
                assertEquals(totalInCents, paid)
            }
    }
    // end snippet
}
