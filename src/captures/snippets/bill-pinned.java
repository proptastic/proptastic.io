forAll(longs().atLeast(0).atMost(100_000),
        integers().atLeast(1).atMost(12))
    .example(/* totalInCents */ 1L, /* people */ 2)
    .check(
        (totalInCents, people) -> {
          var shares = Bill.split(totalInCents, people);
          long paid = shares.stream()
              .mapToLong(Long::longValue)
              .sum();

          assertEquals(totalInCents, paid);
        });
