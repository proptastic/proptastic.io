package kt.leapyear

import io.proptastic.Domain
import io.proptastic.Model.answer
import io.proptastic.Model.outcome
import io.proptastic.Model
import io.proptastic.Proptastic.forAll
import io.proptastic.Proptastic.integers
import io.proptastic.Proptastic.java
import org.junit.jupiter.api.Test

// snippet: calendar
/** Every fourth year is a leap year, but a century isn't. */
fun isLeap(year: Int): Boolean =
    year % 4 == 0 && year % 100 != 0
// end snippet

/** The leap-year rule as a model: two outcomes, or the rule's four cases. */
object LeapYearModel {
    /** The rule's four cases, each with whether it's a leap year. */
    enum class Case(val label: String, val about: String, val leap: Boolean) {
        COMMON("common", "not a multiple of 4", false),
        LEAP("leap", "a multiple of 4, not of 100", true),
        CENTURY("century", "a multiple of 100, not of 400", false),
        EVERY_400TH("every-400th", "a multiple of 400", true),
    }

    private fun decide(year: Int): Case = when {
        year % 400 == 0 -> Case.EVERY_400TH
        year % 100 == 0 -> Case.CENTURY
        year % 4 == 0 -> Case.LEAP
        else -> Case.COMMON
    }

    /** The model with two outcomes, `leap` and `common`. */
    fun process(): Model = java(LeapYearModel::class.java, "answers")

    /** The model with the rule's four cases as its outcomes. */
    fun byRule(): Model = java(LeapYearModel::class.java, "cases")

    /** The model's outcomes, then an answer for each year in, `[2000]`. */
    @JvmStatic
    fun main(arguments: Array<String>) {
        val byCase = arguments.firstOrNull() == "cases"
        val outcomes =
            if (byCase) Case.entries.map { outcome(it.label, it.about) }
            else listOf(outcome("leap", "a leap year"), outcome("common", "not a leap year"))
        Model.serve("Calendar.isLeap", outcomes) { values ->
            val found = decide((values[0] as Long).toInt())
            answer(if (byCase) found.label else if (found.leap) "leap" else "common", found.leap)
        }
    }
}

/** The Steps and models card, and How sure, in Kotlin. */
class LeapYearTest {
    /** Years from 1 to 3,000. */
    private fun years(): Domain<Int> = integers().atLeast(1).atMost(3_000)

    /** Years from 1 to 3,000, with the rule's edges drawn often. */
    private fun yearsAndCenturies(): Domain<Int> =
        integers().atLeast(1).atMost(3_000).edges(100, 400, 1900, 2000)

    /** Run with PROPTASTIC_TRIES=10, then 100: How sure's first two cards. */
    @Test
    fun calendarFollowsTheModel() {
        forAll(years()).follows(LeapYearModel.process(), ::isLeap)
    }

    @Test
    fun everyCase() {
        // snippet: every-case
        val model = LeapYearModel.byRule()
        forAll(yearsAndCenturies())
            .tries(1_000)
            .follows(model, ::isLeap)
        // end snippet
    }
}
