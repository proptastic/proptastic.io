@Test
void splittingABillKeepsEveryCent() {
  // which inputs: any bill, between any 1 to 12 people
  forAll(longs().atLeast(0).atMost(100_000),
          integers().atLeast(1).atMost(12))
      .check(
          (totalInCents, people) -> {
            // split it, then add up what everyone paid
            var shares = Bill.split(totalInCents, people);
            long paid = shares.stream()
                .mapToLong(Long::longValue)
                .sum();

            // the rule: together they paid the whole bill
            assertEquals(totalInCents, paid);
          });
}
