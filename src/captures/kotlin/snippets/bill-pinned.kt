forAll(longs().atLeast(0).atMost(100_000),
        integers().atLeast(1).atMost(12))
    .example(/* totalInCents */ 1L, /* people */ 2)
    .check { totalInCents, people ->
        val paid = split(totalInCents, people).sum()
        assertEquals(totalInCents, paid)
    }
