forAll(lists(integers()))
    .check(xs -> assertEquals(
        xs.size(), Sort.sort(xs).size()));
