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
