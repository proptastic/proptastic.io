package kt.bill.fixed

import io.proptastic.Proptastic.forAll
import io.proptastic.Proptastic.integers
import io.proptastic.Proptastic.longs
import org.junit.jupiter.api.Assertions.assertEquals
import org.junit.jupiter.api.Test

/** The first people pay the leftover cents, so the shares add up to the bill. */
fun split(totalInCents: Long, people: Int): List<Long> =
    List(people) { totalInCents / people + if (it < totalInCents % people) 1 else 0 }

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
