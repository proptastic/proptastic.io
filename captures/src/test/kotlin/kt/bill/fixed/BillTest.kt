package kt.bill.fixed

import io.proptastic.Proptastic.forAll
import io.proptastic.Proptastic.integers
import io.proptastic.Proptastic.longs
import org.junit.jupiter.api.Assertions.assertEquals
import org.junit.jupiter.api.Test

// snippet: bill-fixed
/** Each person's share. The first few pay the leftover cents. */
fun split(totalInCents: Long, people: Int): List<Long> {
    val share = totalInCents / people
    val leftOver = totalInCents % people
    return List(people) { person ->
        if (person < leftOver) share + 1 else share
    }
}
// end snippet

/** The property once the bill is fixed, its pin kept: it passes. */
class BillTest {
    @Test
    fun splittingABillKeepsEveryCent() {
        // snippet: bill-pinned
        forAll(longs().atLeast(0).atMost(100_000),
                integers().atLeast(1).atMost(12))
            .example(/* totalInCents */ 1L, /* people */ 2)
            .check { totalInCents, people ->
                val paid = split(totalInCents, people).sum()
                assertEquals(totalInCents, paid)
            }
        // end snippet
    }
}
