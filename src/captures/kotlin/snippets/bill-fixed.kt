/** Each person's share. The first few pay the leftover cents. */
fun split(totalInCents: Long, people: Int): List<Long> {
    val share = totalInCents / people
    val leftOver = totalInCents % people
    return List(people) { person ->
        if (person < leftOver) share + 1 else share
    }
}
