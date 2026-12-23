package kt.bill

// snippet: bill
/** Each person's share of the bill, in cents. */
fun split(totalInCents: Long, people: Int): List<Long> =
    List(people) { totalInCents / people }
// end snippet
