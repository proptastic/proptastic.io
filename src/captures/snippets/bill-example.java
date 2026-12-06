@Test
void aBillOf1000SplitsBetweenFour() {
  var shares = Bill.split(1000, 4);

  assertEquals(List.of(250L, 250L, 250L, 250L), shares);
}
