package kt.sorting

import io.proptastic.Proptastic.forAll
import io.proptastic.Proptastic.integers
import io.proptastic.Proptastic.lists
import org.junit.jupiter.api.Assertions.assertEquals
import org.junit.jupiter.api.Test

/** The numbers, smallest first: by way of a set, which drops a repeated one. */
fun sort(numbers: List<Int>): List<Int> = numbers.toSortedSet().toList()

/** The Values card, and the Agents section, in Kotlin. */
class SortTest {
    @Test
    fun sortKeepsSize() {
        // snippet: sort-property
        forAll(lists(integers())).check { xs ->
            assertEquals(xs.size, sort(xs).size)
        }
        // end snippet
    }
}
