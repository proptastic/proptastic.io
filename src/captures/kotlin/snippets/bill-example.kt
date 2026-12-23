@Test
fun aBillOf1000SplitsBetweenFour() {
    val shares = split(1000, 4)
    assertEquals(listOf(250L, 250L, 250L, 250L), shares)
}
