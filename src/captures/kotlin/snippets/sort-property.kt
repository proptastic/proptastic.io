forAll(lists(integers())).check { xs ->
    assertEquals(xs.size, sort(xs).size)
}
